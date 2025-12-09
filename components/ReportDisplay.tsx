import React, { useEffect, useState } from 'react';

interface ReportDisplayProps {
  reportText: string;
}

// Sub-component to handle the animation of individual score bars
const ScoreRow: React.FC<{ line: string }> = ({ line }) => {
  const [fillWidth, setFillWidth] = useState(0);

  // Robust parsing strategy:
  // Find "Number / 100" pattern anywhere in the string.
  // Group 1: The score number.
  const match = line.match(/(\d{1,3})\s*\/\s*100/);

  if (!match) {
    // Fallback: just render text if format is totally unrecognizable
    return <p className="mb-2 text-black leading-relaxed">{line}</p>;
  }

  const scoreStr = match[1];
  const score = Math.min(Math.max(parseInt(scoreStr, 10), 0), 100); // Clamp between 0-100
  
  // Extract Label (everything before the match)
  const matchIndex = match.index || 0;
  let label = line.substring(0, matchIndex).trim();
  // Cleanup label: remove common markdown bold/italic markers, trailing colons, or dashes
  label = label.replace(/[:\-–—]+$/, '').replace(/\*\*/g, '').trim();

  // Extract Description (everything after the full match "N / 100")
  let description = line.substring(matchIndex + match[0].length).trim();
  // Cleanup description: remove leading separators
  description = description.replace(/^[:\-–—]+\s*/, '').replace(/\*\*/g, '').trim();

  // Trigger animation after mount
  useEffect(() => {
    // Small delay to ensure browser renders 0% first, then transitions
    const timer = setTimeout(() => {
      setFillWidth(score);
    }, 100);
    return () => clearTimeout(timer);
  }, [score]);

  return (
    <div className="mb-8 animate-in slide-in-from-left-2 duration-500">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end mb-2 gap-1">
        <div className="font-bold text-black flex items-center gap-2 text-lg">
           {label}
        </div>
        <div className="font-mono font-bold text-xl text-black bg-amber-100 px-3 py-1 rounded border border-amber-200 shadow-sm">
          {score}<span className="text-base text-amber-800/60 font-medium ml-0.5">/100</span>
        </div>
      </div>
      
      {/* Progress Bar Container */}
      <div className="h-6 w-full bg-black rounded-md overflow-hidden p-1 shadow-md ring-1 ring-black/5">
         {/* Progress Bar Fill */}
         <div 
           className="h-full bg-amber-400 rounded-sm shadow-[0_0_15px_rgba(251,191,36,0.6)] transition-all duration-1000 ease-out relative" 
           style={{ width: `${fillWidth}%` }}
         >
            {/* Glossy overlay effect */}
            <div className="absolute top-0 left-0 w-full h-1/2 bg-white/20"></div>
         </div>
      </div>

      {description && (
        <p className="text-sm mt-3 text-slate-800 leading-relaxed italic border-l-4 border-amber-300 pl-3 py-1">
          {description}
        </p>
      )}
    </div>
  );
};

export const ReportDisplay: React.FC<ReportDisplayProps> = ({ reportText }) => {
  const lines = reportText.split('\n');

  // Helper to format text with bolding logic within paragraphs
  const formatContent = (text: string) => {
    const processMarkdownBold = (str: string): React.ReactNode[] => {
      return str.split('**').map((part, i) => 
        i % 2 === 1 ? <strong key={i} className="font-black text-black">{part}</strong> : part
      );
    };

    // Case: Labeled lines (e.g., "✅ Status: Good")
    const colIndex = text.indexOf(':');
    if (colIndex !== -1 && colIndex < 60) {
        const boldPart = text.substring(0, colIndex + 1); // Include colon
        const rest = text.substring(colIndex + 1);
        return (
            <>
                <strong className="font-black text-black">{processMarkdownBold(boldPart)}</strong>
                <span className="text-black">{processMarkdownBold(rest)}</span>
            </>
        );
    }

    return <span className="text-black">{processMarkdownBold(text)}</span>;
  };

  const renderParagraph = (line: string, index: number) => (
      <p key={index} className="mb-2 text-black leading-relaxed">
        {formatContent(line)}
      </p>
  );

  const renderLine = (line: string, index: number) => {
    const trimmed = line.trim();
    
    if (!trimmed) {
      return <div key={index} className="h-3" />;
    }

    // Main Title
    if ((trimmed.startsWith('# ') && !trimmed.startsWith('##')) || trimmed.includes('Agent-Ready Inspector – Report')) {
        return (
             <div key={index} className="text-center mb-10 pb-6 border-b-4 border-black">
                <h1 className="text-3xl sm:text-4xl font-black text-black uppercase tracking-tight">
                    {trimmed.replace(/^#\s/, '').replace(/🕵️‍♂️/g, '')}
                </h1>
                <div className="flex justify-center mt-3 gap-2">
                   <span className="bg-black text-white text-xs font-mono px-3 py-1 uppercase tracking-widest font-bold">Analysis Complete</span>
                   <span className="bg-amber-400 text-black text-xs font-mono px-3 py-1 uppercase tracking-widest font-bold">Gemini 2.5</span>
                </div>
             </div>
        )
    }

    // Level 2 Headers (Styled Box)
    if (/^(##\s+)?\d+\.\s/.test(trimmed) && !/^\d+\.\d+\./.test(trimmed)) {
      const title = trimmed.replace(/^##\s+/, '').replace(/^\d+\.\s+/, '');
      const number = trimmed.match(/^\d+\./)?.[0] || '';
      return (
        <div key={index} className="mt-14 mb-8">
          <h2 className="inline-block relative group">
             {/* Shadow block */}
             <div className="absolute inset-0 bg-amber-400 translate-x-1.5 translate-y-1.5 rounded-sm border-2 border-black transition-transform group-hover:translate-x-2 group-hover:translate-y-2"></div>
             {/* Main block */}
             <div className="relative bg-black text-white px-6 py-3 text-xl font-bold rounded-sm border-2 border-black flex items-center gap-3">
               <span className="text-amber-400 font-mono">{number}</span>
               <span className="uppercase tracking-wide">{title}</span>
             </div>
          </h2>
        </div>
      );
    }
    
    // Level 3 Headers
    if (/^(###\s+)?\d+\.\d+/.test(trimmed)) {
      return (
        <h3 key={index} className="text-lg font-black text-black mt-8 mb-4 flex items-center gap-2">
          <span className="w-2 h-8 bg-amber-400 border border-black rounded-sm block"></span>
          {trimmed.replace(/^###\s+/, '')}
        </h3>
      );
    }

    // Scores
    if (/\d+\s*\/\s*100/.test(trimmed)) {
        return <ScoreRow key={index} line={trimmed} />;
    }

    // SPECIAL: Card-style Bullets for Top Strengths (✅) and Risks (⚠️)
    if (trimmed.match(/^[✅⚠️]/)) {
        const isRisk = trimmed.startsWith('⚠️');
        // Clean the content string: remove emoji and leading space
        const content = trimmed.replace(/^[✅⚠️]\s*/, '');
        
        return (
            <div key={index} className="mb-6 pl-1 sm:pl-0">
                <div className={`
                    relative group
                    bg-white border-2 border-black rounded-xl p-5
                    shadow-[6px_6px_0px_rgba(0,0,0,1)]
                    transition-transform duration-200 hover:-translate-y-1 hover:shadow-[8px_8px_0px_rgba(0,0,0,1)]
                    flex flex-col sm:flex-row gap-4 items-start
                `}>
                    {/* Icon Badge */}
                    <div className={`
                        shrink-0 w-12 h-12 flex items-center justify-center rounded-lg border-2 border-black text-2xl shadow-sm
                        ${isRisk ? 'bg-red-50' : 'bg-green-50'}
                    `}>
                        {isRisk ? '⚠️' : '✅'}
                    </div>

                    {/* Text Content */}
                    <div className="leading-relaxed text-black text-base flex-grow">
                        {formatContent(content)}
                    </div>
                </div>
            </div>
        );
    }

    // Standard/Other Bullets (e.g. within sections or numbered lists)
    const bulletMatch = trimmed.match(/^([-•*]|\d+\.|[🔴🟢🟡])\s/);
    if (bulletMatch || trimmed.match(/^[🔴🟢🟡]/)) {
       let content = trimmed;
       let isEmoji = false;
       
       if (trimmed.match(/^[-•*]\s/)) {
           // Standard bullet: remove marker
           content = trimmed.replace(/^[-•*]\s/, '');
       } else if (trimmed.match(/^\d+\.\s/)) {
           // Numbered list: treat as indented text
           return (
             <div key={index} className="flex items-start gap-3 mb-3 ml-2">
                 <div className="leading-relaxed text-black font-medium">
                   {formatContent(trimmed)}
                 </div>
             </div>
           )
       } else {
           // Other emoji bullet (mostly for sections 4.x)
           isEmoji = true;
       }
       
       return (
         <div key={index} className="flex items-start gap-4 mb-4 ml-1 sm:ml-2 group">
            <span className={`shrink-0 flex items-center justify-center transition-transform group-hover:scale-110 ${isEmoji ? 'mt-0.5 text-xl' : 'mt-2.5 w-2.5 h-2.5 rounded-full bg-amber-400 border border-black shadow-[2px_2px_0px_rgba(0,0,0,1)]'}`}>
              {!isEmoji && ""}
            </span>
            <div className="leading-relaxed text-black">
              {formatContent(content)}
            </div>
         </div>
       );
    }

    // Paragraph
    return renderParagraph(line, index);
  };

  return (
    <div className="bg-white rounded-xl shadow-[8px_8px_0px_rgba(0,0,0,1)] border-2 border-black overflow-hidden animate-fade-in relative mb-12">
      <div className="bg-slate-50 px-6 py-3 border-b-2 border-black flex justify-between items-center select-none">
        <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-slate-300 border border-black"></div>
            <div className="w-3 h-3 rounded-full bg-slate-300 border border-black"></div>
            <div className="w-3 h-3 rounded-full bg-slate-300 border border-black"></div>
        </div>
        <div className="text-[10px] font-mono font-bold text-slate-400 tracking-widest">REPORT.MD</div>
      </div>
      <div className="p-6 sm:p-10">
        <div className="list-none">
            {lines.map((line, idx) => renderLine(line, idx))}
        </div>
      </div>
    </div>
  );
};
