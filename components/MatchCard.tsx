
import React, { useState } from 'react';
import { MatchResult, MatchStatus } from '../types';
import { speakText } from '../services/geminiService';

interface MatchCardProps {
  match: MatchResult;
  role: 'brand' | 'creator';
  index: number;
  onConnect: () => Promise<void>;
}

const getStatusStyles = (status: MatchStatus) => {
  switch (status) {
    case 'New': return 'bg-brand-accent text-white border-brand-accent shadow-brand-accent/20';
    case 'Applied': return 'bg-brand-highlight text-brand-dark border-brand-highlight shadow-brand-highlight/20';
    case 'In Discussion': return 'bg-brand-purple text-white border-brand-purple shadow-brand-purple/20';
    case 'Completed': return 'bg-brand-coral text-white border-brand-coral shadow-brand-coral/20';
    default: return 'bg-gray-400 text-white border-gray-400';
  }
};

const MatchCard: React.FC<MatchCardProps> = ({ match, role, index, onConnect }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<MatchStatus>(match.status);
  const [showStatusMenu, setShowStatusMenu] = useState(false);

  const handleSpeak = async () => {
    setIsSpeaking(true);
    await speakText(match.reasoning);
    setIsSpeaking(false);
  };

  const handleConnectClick = async () => {
    setIsConnecting(true);
    try {
      await onConnect();
      setCurrentStatus('In Discussion');
    } catch (err) {
      console.error("Connection failed", err);
    } finally {
      setIsConnecting(false);
    }
  };

  const statusOptions: MatchStatus[] = ['New', 'Applied', 'In Discussion', 'Completed'];

  return (
    <div 
      className="bg-white rounded-3xl shadow-sm border border-gray-100 flex flex-col h-full hover:shadow-2xl transition-all duration-500 group overflow-hidden animate-in fade-in slide-in-from-bottom-10"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* Top Section: Profile Header */}
      <div className="p-6 pb-4 border-b border-gray-50 bg-white group-hover:bg-brand-bg transition-colors duration-500">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-deep to-brand-accent/40 flex items-center justify-center text-white text-2xl font-black overflow-hidden shadow-inner group-hover:rotate-3 transition-transform duration-300">
                {match.avatar ? <img src={match.avatar} alt={match.name} className="w-full h-full object-cover" /> : match.name.charAt(0)}
              </div>
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-sm">
                <div className="w-3 h-3 bg-brand-accent rounded-full animate-pulse" />
              </div>
            </div>
            <div className="relative">
              {/* Prominent Status Indicator with Interaction */}
              <div 
                className="relative inline-block mb-1"
                onMouseEnter={() => setShowStatusMenu(true)}
                onMouseLeave={() => setShowStatusMenu(false)}
              >
                <button 
                  className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-lg transition-all active:scale-95 ${getStatusStyles(currentStatus)}`}
                >
                  <span className="w-1.5 h-1.5 bg-white rounded-full mr-2 animate-pulse opacity-80" />
                  {currentStatus}
                  <svg className="w-3 h-3 ml-2 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Status Transition Menu */}
                {showStatusMenu && (
                  <div className="absolute top-full left-0 mt-1 w-40 bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <p className="px-3 py-1 text-[9px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-50 mb-1">Transition To</p>
                    {statusOptions.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => {
                          setCurrentStatus(opt);
                          setShowStatusMenu(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-[10px] font-bold uppercase tracking-wider hover:bg-gray-50 transition-colors ${opt === currentStatus ? 'text-brand-accent' : 'text-gray-500'}`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <h3 className="text-xl font-extrabold text-brand-dark group-hover:text-brand-deep transition-colors leading-none block">
                {match.name}
              </h3>
              <div className="flex gap-1.5 mt-2">
                {match.platforms?.map(p => (
                  <span key={p} className="px-1.5 py-0.5 bg-gray-100 text-[9px] uppercase font-bold text-gray-500 rounded tracking-tighter">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-brand-accent font-black text-2xl leading-none">{match.relevanceScore}%</div>
            <div className="text-[9px] uppercase text-gray-400 font-bold tracking-widest">Match</div>
          </div>
        </div>
      </div>

      {/* Middle Section: AI Intel Panel */}
      <div className="px-6 py-5 flex-1 flex flex-col gap-5">
        <div className="bg-brand-bg/50 rounded-2xl p-4 border border-brand-bg space-y-4">
          <div>
            <h4 className="text-[10px] uppercase font-black text-gray-400 mb-2 tracking-[0.1em] flex items-center gap-1.5">
              <span className="w-1 h-1 bg-brand-accent rounded-full" />
              AI Intel & Reasoning
            </h4>
            <p className="text-sm text-gray-700 leading-relaxed font-medium italic">
              "{match.reasoning}"
            </p>
          </div>

          <div className="pt-3 border-t border-brand-deep/5">
            <h4 className="text-[10px] uppercase font-black text-brand-accent mb-2 tracking-[0.1em] flex items-center gap-1.5">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd"></path></svg>
              Strategic Opportunity
            </h4>
            <p className="text-xs text-brand-deep font-bold leading-relaxed opacity-90">
              {match.strategicTip}
            </p>
          </div>
        </div>
        
        {/* Badges / Highlights */}
        <div className="flex flex-wrap gap-1.5">
          {match.highlights.map((h, i) => (
            <span 
              key={i} 
              className="text-[10px] px-2.5 py-1 bg-white text-gray-600 border border-gray-100 rounded-full font-bold shadow-sm transition-all duration-300 hover:scale-105 hover:shadow-md hover:border-brand-accent/30 hover:text-brand-accent cursor-default select-none"
            >
              {h}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom Section: Actions */}
      <div className="px-6 pb-6 pt-2 flex gap-3">
        <button 
          onClick={handleSpeak}
          disabled={isSpeaking}
          className="flex-1 py-3 px-4 rounded-xl bg-white border border-gray-100 text-brand-deep font-black text-[11px] uppercase tracking-widest hover:bg-brand-bg hover:border-brand-deep/10 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isSpeaking ? (
            <div className="flex gap-1 items-center">
              <span className="w-1.5 h-1.5 bg-brand-accent rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-brand-accent rounded-full animate-bounce delay-75"></span>
              <span className="w-1.5 h-1.5 bg-brand-accent rounded-full animate-bounce delay-150"></span>
            </div>
          ) : (
            <>
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path d="M11 5a1 1 0 112 0v10a1 1 0 11-2 0V5zM7 7a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1zM17 9a1 1 0 00-1 1v0a1 1 0 102 0V9a1 1 0 00-1-1zM3 9a1 1 0 00-1 1v0a1 1 0 102 0V9a1 1 0 00-1-1z"></path></svg>
              Analyze Audio
            </>
          )}
        </button>
        <button 
          onClick={handleConnectClick}
          disabled={isConnecting}
          className="flex-1 py-3 px-4 rounded-xl bg-brand-deep text-white font-black text-[11px] uppercase tracking-widest hover:bg-brand-dark shadow-xl shadow-brand-deep/20 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isConnecting ? (
            <>
              <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Linking...
            </>
          ) : (
            'Connect Now'
          )}
        </button>
      </div>
    </div>
  );
};

export default MatchCard;
