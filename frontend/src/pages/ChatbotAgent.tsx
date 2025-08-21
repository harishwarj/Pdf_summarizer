import React, { useState } from 'react';
import FileUpload from '../components/FileUpload';
import ChatInterface from '../components/ChatInterface';
import LoadingSpinner from '../components/LoadingSpinner';
import { RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

const ChatbotAgent: React.FC = () => {
  const [knowledgeBaseReady, setKnowledgeBaseReady] = useState(false);
  const [processing, setProcessing] = useState(false);

  const handleBatchUpload = async (files: File[]) => {
    if (files.length === 0) return;

    setProcessing(true);
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });

    try {
      const response = await fetch('http://127.0.0.1:8000/batch-process-pdfs/', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to process PDFs.');
      }

      const data = await response.json();
      setKnowledgeBaseReady(true);
      toast.success(data.message || `Successfully processed ${files.length} PDFs!`);
    } catch (error: any) {
      toast.error(error.message || 'An unknown error occurred during processing.');
    } finally {
      setProcessing(false);
    }
  };

  const handleChatMessage = async (message: string) => {
    try {
      const response = await fetch('http://127.0.0.1:8000/chatbot/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: message,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to get a response from the chatbot.');
      }

      const data = await response.json();
      return {
        answer: data.answer,
        sources: data.sources,
      };
    } catch (error: any) {
      toast.error(error.message);
      return {
        answer: "Sorry, I encountered an error. Please try asking again.",
        sources: [],
      };
    }
  };
 
  const handleReset = () => {
    setKnowledgeBaseReady(false);
    toast.success('Knowledge base reset. You can now upload new PDFs.');
  };

  if (processing) {
    return (
      <LoadingSpinner
        message="Processing PDFs and building vector store..."
        fullPage={true}
      />
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-text-primary mb-2">Multi-Document Chatbot Agent</h1>
        <p className="text-text-secondary">
          {!knowledgeBaseReady
            ? 'Upload multiple PDFs to create a knowledge base, then chat with your documents.'
            : 'Ask questions about your uploaded documents. The chatbot will search across all documents to provide comprehensive answers.'}
        </p>
      </div>

      {!knowledgeBaseReady ? (
        
        <div className="max-w-2xl mx-auto">
          <FileUpload
            label="Create the Chatbot's Knowledge Base"
            description="Upload all the PDF documents (up to 50) that the chatbot should learn from. This action will create a new knowledge base."
            onFileSelect={handleBatchUpload}
            multiple={true}
            maxFiles={50}
            maxSizeMB={50}
          />
        </div>
      ) : (
       
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-text-secondary">Knowledge base ready</span>
            </div>
            <button
              onClick={handleReset}
              className="flex items-center space-x-2 px-4 py-2 bg-secondary text-text-primary rounded-md hover:bg-gray-600 transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Reset and Upload New PDFs</span>
            </button>
          </div>

          <ChatInterface
            welcomeMessage="Knowledge base created. Ask me anything about the content of your documents."
            onSendMessage={handleChatMessage}
          />
        </div>
      )}
    </div>
  );
};

export default ChatbotAgent;