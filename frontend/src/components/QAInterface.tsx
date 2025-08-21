import React, { useState } from 'react';
import { Send } from 'lucide-react';
import TextDisplayArea from './TextDisplayArea';
import toast from 'react-hot-toast';

interface QAInterfaceProps {
  disabled?: boolean;
  onSubmit: (question: string) => Promise<string>;
}

const QAInterface: React.FC<QAInterfaceProps> = ({ disabled = false, onSubmit }) => {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!question.trim()) {
      toast.error('Please enter a question');
      return;
    }

    setLoading(true);
    try {
      const response = await onSubmit(question);
      setAnswer(response);
      setQuestion('');
    } catch (error) {
      toast.error('Failed to get answer');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-surface rounded-lg border border-gray-600 p-4">
        <h3 className="font-semibold text-text-primary mb-4">Ask a Question About the Document</h3>
        <p className="text-text-secondary text-sm mb-4">
          Ask a question based on the content of the PDF you uploaded.
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex space-x-2">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Enter your question here..."
              disabled={disabled || loading}
              className="flex-1 px-4 py-2 bg-background border border-gray-600 rounded-md text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={disabled || loading || !question.trim()}
              className="px-4 py-2 bg-primary text-background rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              <Send className="h-4 w-4" />
              <span>Ask</span>
            </button>
          </div>
        </form>
      </div>

      <TextDisplayArea
        title="Answer"
        content={answer}
        placeholder="The answer will appear here."
        loading={loading}
        actions={['copy']}
      />
    </div>
  );
};

export default QAInterface;