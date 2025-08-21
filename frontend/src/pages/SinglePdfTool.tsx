import React, { useState } from 'react';
import FileUpload from '../components/FileUpload';
import TextDisplayArea from '../components/TextDisplayArea';
import QAInterface from '../components/QAInterface';
import toast from 'react-hot-toast';

const SinglePdfTool: React.FC = () => {
  const [summary, setSummary] = useState('');
  const [fullText, setFullText] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [qaEnabled, setQaEnabled] = useState(false);

  
  const handleFileUpload = async (files: File[]) => {
    if (files.length === 0) return;

    const file = files[0];
    setSummaryLoading(true);
    setSummary('');
    setFullText('');
    setQaEnabled(false);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://127.0.0.1:8000/summarize-single-pdf/', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to process PDF.');
      }

      const data = await response.json();

      setSummary(data.summary);
      setFullText(data.full_text_for_qa); 
      setQaEnabled(true);
      toast.success('PDF processed successfully!');
    } catch (error: any) {
      toast.error(error.message || 'An unknown error occurred.');
    } finally {
      setSummaryLoading(false);
    }
  };
  
  const handleQuestionSubmit = async (question: string): Promise<string> => {
    try {
      const response = await fetch('http://127.0.0.1:8000/ask-single-document/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: question,
          context: fullText, 
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to get an answer.');
      }

      const data = await response.json();
      return data.answer; 
    } catch (error: any) {
      toast.error(error.message || 'An unknown error occurred.');
      return "Sorry, I couldn't get an answer. Please try again.";
    }
  };
 

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-text-primary mb-2">Single Document Processor</h1>
        <p className="text-text-secondary">
          Upload a PDF to generate a summary and ask questions about its content.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Upload Section */}
        <div className="space-y-6">
          <FileUpload
            label="Upload a Single PDF"
            description="Drag and drop a PDF file here or click to select a file. The summary and Q&A will appear on the right."
            onFileSelect={handleFileUpload}
            maxSizeMB={50}
            loading={summaryLoading}
          />
        </div>

        {/* Summary and Q&A Section */}
        <div className="space-y-6">
          <TextDisplayArea
            title="Generated Summary"
            content={summary}
            placeholder="Your summary will appear here after you upload a PDF."
            loading={summaryLoading}
          />

          <QAInterface
            disabled={!qaEnabled}
            onSubmit={handleQuestionSubmit}
          />
        </div>
      </div>
    </div>
  );
};

export default SinglePdfTool;