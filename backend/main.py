import io
import logging
import os
from typing import List
from dotenv import load_dotenv
import google.generativeai as genai
from fastapi import FastAPI, File, UploadFile, HTTPException, Body
from pydantic import BaseModel
import pdfplumber
import numpy as np
from fastapi.middleware.cors import CORSMiddleware
import faiss
from sentence_transformers import SentenceTransformer

load_dotenv()
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

unified_index = None
document_chunks = []
single_document_store = {}

try:
    logger.info("Loading local models...")
    embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
    logger.info("Embedding model loaded successfully.")
except Exception as e:
    logger.error(f"Failed to load SentenceTransformer model: {e}")
    embedding_model = None

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY not found. Please set it in your .env file.")
genai.configure(api_key=GEMINI_API_KEY)

gemini_model = genai.GenerativeModel('gemini-1.5-flash-latest')
logger.info("Gemini API configured with model 'gemini-1.5-flash-latest'.")


app = FastAPI(
    title="PDF Summarizer by Harishwar",
    description="A single API for summarizing individual PDFs and for chatting with a multi-document AI agent.",
    version="3.0.0"
)

#For frontend ....
origins = [
    "http://localhost",
    "http://localhost:3000",      
    "http://localhost:5173",      
    
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],  
    allow_headers=["*"],  
)

class SingleDocQARequest(BaseModel):
    question: str
    context: str

class ChatbotRequest(BaseModel):
    question: str


def chunk_text_for_embedding(text: str, chunk_size: int = 1000, overlap: int = 100):
    from langchain.text_splitter import RecursiveCharacterTextSplitter
    text_splitter = RecursiveCharacterTextSplitter(chunk_size=chunk_size, chunk_overlap=overlap)
    return text_splitter.split_text(text)

def answer_question_with_gemini(question: str, context: str, prompt_template: str):
    prompt = prompt_template.format(context=context, question=question)
    try:
        response = gemini_model.generate_content(prompt)
        return response.text
    except Exception as e:
        logger.error(f"Gemini API call failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to get an answer from the Gemini API.")


SINGLE_DOC_PROMPT = """
Based ONLY on the following text, answer the user's question.
If the answer cannot be found in the text, respond with "The answer to this question is not found in the provided document."

---
DOCUMENT TEXT:
{context}
---
QUESTION:
{question}
"""

@app.post("/summarize-single-pdf/")
async def summarize_single_pdf(file: UploadFile = File(...)):
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Invalid file type. Please upload a PDF.")

    logger.info(f"Processing for summarization: {file.filename}")
    try:
        file_contents = await file.read()
        pdf_stream = io.BytesIO(file_contents)
        extracted_text = ""
        with pdfplumber.open(pdf_stream) as pdf:
            for page in pdf.pages:
                extracted_text += page.extract_text() + "\n"
        
        if not extracted_text.strip():
            raise HTTPException(status_code=400, detail="No text could be extracted.")

        single_document_store[file.filename] = extracted_text

        summary_prompt = f"Provide a concise summary of the following document:\n\n{extracted_text[:4000]}"
        summary_response = gemini_model.generate_content(summary_prompt)

        return {
            "filename": file.filename,
            "summary": summary_response.text,
            "message": "Use the full text from this response to ask questions at the /ask-single-document/ endpoint.",
            "full_text_for_qa": extracted_text
        }
    except Exception as e:
        logger.error(f"Error during summarization: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ask-single-document/")
async def ask_single_document(request: SingleDocQARequest):
    logger.info(f"Received single-doc question: '{request.question}'")
    answer = answer_question_with_gemini(request.question, request.context, SINGLE_DOC_PROMPT)
    return {"question": request.question, "answer": answer}

CHATBOT_PROMPT = """
You are an expert AI assistant. Based ONLY on the following context retrieved from multiple documents, provide a comprehensive answer to the user's question.
If the answer is not available in the context, state that clearly. Do not use any external knowledge.

CONTEXT:
---
{context}
---
QUESTION: {question}
"""

@app.post("/batch-process-pdfs/")
async def batch_process_pdfs(files: List[UploadFile] = File(...)):
    global unified_index, document_chunks
    logger.info(f"Starting batch processing for {len(files)} PDFs.")
    document_chunks = []
    
    for file in files:
        if file.content_type != "application/pdf": continue
        
        logger.info(f"Processing: {file.filename}")
        file_contents = await file.read()
        pdf_stream = io.BytesIO(file_contents)
        extracted_text = ""
        with pdfplumber.open(pdf_stream) as pdf:
            for page in pdf.pages:
                extracted_text += page.extract_text() + "\n"
        
        chunks = chunk_text_for_embedding(extracted_text)
        for chunk in chunks:
            document_chunks.append({'text': chunk, 'source': file.filename})

    if not document_chunks:
        raise HTTPException(status_code=400, detail="No text extracted from the provided PDFs.")

    logger.info(f"Creating embeddings for {len(document_chunks)} total chunks...")
    all_texts = [chunk['text'] for chunk in document_chunks]
    embeddings = embedding_model.encode(all_texts, convert_to_tensor=False)
    
    d = embeddings.shape[1]
    unified_index = faiss.IndexFlatL2(d)
    unified_index.add(np.array(embeddings, dtype=np.float32))
    
    logger.info(f"Knowledge base created successfully with {unified_index.ntotal} vectors.")
    return {
        "message": f"Knowledge base created from {len(files)} PDFs.",
        "total_chunks": len(document_chunks)
    }

@app.post("/chatbot/")
async def chatbot_query(request: ChatbotRequest):
    global unified_index, document_chunks
    logger.info(f"Received chatbot question: '{request.question}'")
    
    if unified_index is None:
        raise HTTPException(status_code=400, detail="Knowledge base not created. Please upload PDFs via /batch-process-pdfs/.")
    
    question_embedding = embedding_model.encode([request.question])
    k = 5
    distances, indices = unified_index.search(np.array(question_embedding, dtype=np.float32), k)
    
    retrieved_chunks = [document_chunks[i] for i in indices[0]]
    context = ""
    sources = set()
    for chunk in retrieved_chunks:
        context += f"Source: {chunk['source']}\nContent: {chunk['text']}\n---\n"
        sources.add(chunk['source'])
        
    answer = answer_question_with_gemini(request.question, context, CHATBOT_PROMPT)
    return {"question": request.question, "answer": answer, "sources": list(sources)}