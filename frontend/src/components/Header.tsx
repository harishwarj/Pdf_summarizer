import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FileText } from 'lucide-react';

const Header: React.FC = () => {
  const location = useLocation();

  const navLinks = [
    { name: 'Single PDF Tool', path: '/single-pdf-tool' },
    { name: 'Chatbot Agent', path: '/chatbot-agent' },
    { name: 'About Project', path: '/about-page' },
  ];

  return (
    <header className="bg-surface border-b border-gray-600 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
            <FileText className="h-8 w-8 text-primary" />
            <span className="text-xl font-semibold">PDF Summarizer by Harishwar</span>
          </Link>
          
          <nav className="hidden md:flex space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === link.path
                    ? 'text-primary bg-primary/10'
                    : 'text-text-secondary hover:text-text-primary hover:bg-gray-700'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="md:hidden">
            <button className="p-2 rounded-md text-text-secondary hover:text-text-primary hover:bg-gray-700">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;