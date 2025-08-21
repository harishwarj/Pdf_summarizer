import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Header from './components/Header';
import SinglePdfTool from './pages/SinglePdfTool';
import ChatbotAgent from './pages/ChatbotAgent';
import AboutPage from './pages/AboutPage';

function App() {
  return (
    <div className="min-h-screen bg-background text-text-primary font-sans">
      <Router>
        <Header />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<SinglePdfTool />} />
            <Route path="/single-pdf-tool" element={<SinglePdfTool />} />
            <Route path="/chatbot-agent" element={<ChatbotAgent />} />
            <Route path="/about-page" element={<AboutPage />} />
          </Routes>
        </main>
        <Toaster 
          position="top-right"
          toastOptions={{
            style: {
              background: '#2D3748',
              color: '#E2E8F0',
              border: '1px solid #4A5568',
            },
            success: {
              iconTheme: {
                primary: '#48BB78',
                secondary: '#E2E8F0',
              },
            },
            error: {
              iconTheme: {
                primary: '#F56565',
                secondary: '#E2E8F0',
              },
            },
          }}
        />
      </Router>
    </div>
  );
}

export default App;