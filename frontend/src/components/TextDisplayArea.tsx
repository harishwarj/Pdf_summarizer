import React, { useState } from 'react';
import { Copy, Download, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface TextDisplayAreaProps {
  title: string;
  content: string;
  placeholder: string;
  loading?: boolean;
  actions?: ('copy' | 'download')[];
}

const TextDisplayArea: React.FC<TextDisplayAreaProps> = ({
  title,
  content,
  placeholder,
  loading = false,
  actions = ['copy', 'download'],
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!content) return;
    
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      toast.success('Copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const handleDownload = () => {
    if (!content) return;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Downloaded successfully!');
  };

  return (
    <div className="bg-surface rounded-lg border border-gray-600 overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-gray-600">
        <h3 className="font-semibold text-text-primary">{title}</h3>
        {content && (
          <div className="flex space-x-2">
            {actions.includes('copy') && (
              <button
                onClick={handleCopy}
                className="p-2 text-text-secondary hover:text-text-primary transition-colors rounded-md hover:bg-gray-600"
                title="Copy to clipboard"
              >
                {copied ? (
                  <CheckCircle className="h-4 w-4 text-success" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            )}
            {actions.includes('download') && (
              <button
                onClick={handleDownload}
                className="p-2 text-text-secondary hover:text-text-primary transition-colors rounded-md hover:bg-gray-600"
                title="Download as text file"
              >
                <Download className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>
      <div className="p-4">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : content ? (
          <div className="prose prose-invert max-w-none">
            <p className="text-text-primary whitespace-pre-wrap leading-relaxed">{content}</p>
          </div>
        ) : (
          <p className="text-text-secondary italic py-8 text-center">{placeholder}</p>
        )}
      </div>
    </div>
  );
};

export default TextDisplayArea;