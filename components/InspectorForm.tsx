import React, { useState } from 'react';
import { AnalysisStatus } from '../types';

interface InspectorFormProps {
  onInspect: (url: string) => void;
  status: AnalysisStatus;
}

export const InspectorForm: React.FC<InspectorFormProps> = ({ onInspect, status }) => {
  const [url, setUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onInspect(url.trim());
    }
  };

  const isLoading = status === AnalysisStatus.LOADING;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8">
      <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4">
        <div className="flex-grow">
          <label htmlFor="url-input" className="sr-only">Webpage URL</label>
          <input
            id="url-input"
            type="url"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
            disabled={isLoading}
            className="w-full px-4 py-3 rounded-lg bg-amber-400 text-black placeholder:text-amber-900/60 font-medium focus:ring-4 focus:ring-amber-200 focus:outline-none transition-all"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading || !url}
          className={`px-6 py-3 rounded-lg font-bold transition-all transform active:scale-95 shadow-md border-2 border-transparent
            ${isLoading || !url 
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
              : 'bg-amber-400 text-black hover:bg-amber-500 hover:shadow-lg'
            }
          `}
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Inspecting...
            </span>
          ) : (
            'Run Inspection'
          )}
        </button>
      </form>
      <p className="mt-3 text-xs text-slate-500 text-center md:text-left">
        We'll fetch the public HTML and analyze it for accessibility and agent-readiness.
      </p>
    </div>
  );
};