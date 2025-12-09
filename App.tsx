import React, { useState } from 'react';
import { InspectorForm } from './components/InspectorForm';
import { ReportDisplay } from './components/ReportDisplay';
import { fetchPageHtml } from './services/crawler';
import { analyzeHtmlWithGemini } from './services/gemini';
import { AnalysisStatus, AnalysisResult, AnalysisError } from './types';

const App: React.FC = () => {
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<AnalysisError | null>(null);

  const handleInspect = async (url: string) => {
    setStatus(AnalysisStatus.LOADING);
    setError(null);
    setResult(null);

    try {
      // 1. Fetch HTML (Client-side proxy fetch)
      const htmlContent = await fetchPageHtml(url);

      // 2. Send to Gemini
      const reportText = await analyzeHtmlWithGemini(url, htmlContent);

      setResult({
        url,
        reportText,
        timestamp: new Date().toISOString()
      });
      setStatus(AnalysisStatus.SUCCESS);
    } catch (err: any) {
      setError({ message: err.message || "An unexpected error occurred." });
      setStatus(AnalysisStatus.ERROR);
    }
  };

  const handleReset = () => {
    setStatus(AnalysisStatus.IDLE);
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-amber-100">
      
      {/* Header */}
      <header className="bg-black border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between relative">
          <button 
            onClick={handleReset}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity focus:outline-none focus:ring-2 focus:ring-amber-400 rounded-lg p-1 -ml-1 cursor-pointer"
            aria-label="Go to home"
          >
            
            {/* Logo Container */}
            <div className="w-8 h-8 bg-amber-400 rounded-lg flex items-center justify-center text-black font-bold text-lg shadow-sm">
              Ai
            </div>

            <h1 className="font-bold text-xl tracking-tight text-white">
              Agent-Ready <span className="text-white font-normal">Inspector</span>
            </h1>
          </button>
          <div className="text-sm text-gray-400 hidden sm:block">
            Powered by Gemini
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-12 relative z-0">
        
        {/* Intro */}
        <div className="text-center mb-10 pt-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-black mb-6 tracking-tight relative inline-block">
            <div className="relative inline-block px-2">
              <span className="relative z-10">Is your website ready for AI agents?</span>
              <span className="absolute bottom-1 left-0 w-full h-3 bg-amber-400 opacity-60 -rotate-1 rounded-sm z-0"></span>
            </div>
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed font-medium">
            See your site through an AI agent's eyes. Fix the structure that breaks them.
          </p>
        </div>

        {/* Input Form */}
        <InspectorForm onInspect={handleInspect} status={status} />

        {/* Error State */}
        {status === AnalysisStatus.ERROR && error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-8 flex items-start gap-4 animate-in fade-in slide-in-from-bottom-2">
            <div className="bg-red-100 p-2 rounded-full text-red-600 shrink-0">
               <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-red-900">Inspection Failed</h3>
              <p className="text-red-700 mt-1">{error.message}</p>
              <p className="text-red-600 text-sm mt-2">
                Tip: Ensure the URL is publicly accessible. Some sites block automated fetching.
              </p>
            </div>
          </div>
        )}

        {/* Success State - Report */}
        {status === AnalysisStatus.SUCCESS && result && (
          <ReportDisplay reportText={result.reportText} />
        )}

      </main>
      
      <footer className="py-8 text-center text-slate-400 text-sm">
        <p>&copy; {new Date().getFullYear()} Agent-Ready Inspector. Demo Preview.</p>
      </footer>
    </div>
  );
};

export default App;