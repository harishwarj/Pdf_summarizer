import React from 'react';
import { FileText, Bot, Search, Zap } from 'lucide-react';

const AboutPage: React.FC = () => {
  return (
    <div className="animate-fade-in max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-text-primary mb-4">About This Project</h1>
        <p className="text-xl text-text-secondary leading-relaxed">
          Welcome to the PDF Summarizer by Harishwar, a powerful tool designed to help you interact 
          with your documents in two distinct ways: detailed analysis of a single document and 
          conversational Q&A with a knowledge base of multiple documents.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 mb-12">
        <div className="bg-surface rounded-lg border border-gray-600 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <FileText className="h-8 w-8 text-primary" />
            <h2 className="text-xl font-semibold text-text-primary">Single Document Processor</h2>
          </div>
          <p className="text-text-secondary mb-4">
            This tool is perfect for in-depth analysis of one document. You can:
          </p>
          <ul className="space-y-2 text-text-secondary">
            <li className="flex items-start space-x-2">
              <span className="text-primary mt-1">•</span>
              <span><strong>Generate a Summary:</strong> Quickly get the key points of a PDF.</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-primary mt-1">•</span>
              <span><strong>Perform Q&A:</strong> Ask specific questions and get answers derived strictly from the document's content.</span>
            </li>
          </ul>
        </div>

        <div className="bg-surface rounded-lg border border-gray-600 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Bot className="h-8 w-8 text-primary" />
            <h2 className="text-xl font-semibold text-text-primary">Multi-Document Chatbot Agent</h2>
          </div>
          <p className="text-text-secondary mb-4">
            This section transforms the application into a powerful AI agent. You can:
          </p>
          <ul className="space-y-2 text-text-secondary">
            <li className="flex items-start space-x-2">
              <span className="text-primary mt-1">•</span>
              <span><strong>Build a Knowledge Base:</strong> Upload up to 50 PDFs to create a unified vector store.</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-primary mt-1">•</span>
              <span><strong>Chat with Your Data:</strong> Ask questions in natural language with source citations.</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="bg-surface rounded-lg border border-gray-600 p-8 mb-8">
        <h2 className="text-2xl font-semibold text-text-primary mb-6">Core Technologies</h2>
        <p className="text-text-secondary mb-6">
          The backend is built with <strong>FastAPI</strong>, providing a high-performance API. 
          The core intelligence comes from a hybrid AI model architecture:
        </p>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center">
            <Zap className="h-12 w-12 text-primary mx-auto mb-3" />
            <h3 className="font-semibold text-text-primary mb-2">Google's Gemini 1.5 Flash</h3>
            <p className="text-sm text-text-secondary">
              Used for high-quality summarization, refinement, and generating answers.
            </p>
          </div>
          
          <div className="text-center">
            <Search className="h-12 w-12 text-primary mx-auto mb-3" />
            <h3 className="font-semibold text-text-primary mb-2">Vector Store (FAISS)</h3>
            <p className="text-sm text-text-secondary">
              Enables incredibly fast semantic search across thousands of text chunks.
            </p>
          </div>
          
          <div className="text-center">
            <Bot className="h-12 w-12 text-primary mx-auto mb-3" />
            <h3 className="font-semibold text-text-primary mb-2">Sentence Transformers</h3>
            <p className="text-sm text-text-secondary">
              Creates numerical embeddings that capture semantic meaning for vector storage.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg border border-gray-600 p-8">
        <h2 className="text-2xl font-semibold text-text-primary mb-4">How It Works</h2>
        <div className="prose prose-invert max-w-none">
          <p className="text-text-secondary mb-4">
            For the <strong>Single Document Processor</strong>, when you upload a PDF, the system extracts 
            the text, processes it through Gemini 1.5 Flash for summarization, and stores the full text 
            for Q&A functionality. You can then ask specific questions about the document content.
          </p>
          <p className="text-text-secondary">
            For the <strong>Multi-Document Chatbot Agent</strong>, all uploaded PDFs are processed into 
            text chunks, converted into embeddings using Sentence Transformers, and stored in a FAISS 
            vector database. When you ask a question, the system performs a semantic search to find 
            the most relevant chunks across all documents, then uses Gemini to synthesize a comprehensive 
            answer with source citations.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;