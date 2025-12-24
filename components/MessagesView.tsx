
import React, { useState, useEffect } from 'react';
import { Conversation, ChatMessage, UserRole, MatchResult } from '../types';
import { generateDraftPitch } from '../services/geminiService';

interface MessagesViewProps {
  conversations: Conversation[];
  role: UserRole;
  profile: any;
  onSendMessage: (conversationId: string, text: string) => void;
  initialActiveId: string | null;
}

const MessagesView: React.FC<MessagesViewProps> = ({ conversations, role, profile, onSendMessage, initialActiveId }) => {
  const [activeId, setActiveId] = useState<string | null>(initialActiveId || conversations[0]?.id || null);
  const [inputText, setInputText] = useState('');
  const [isGeneratingPitch, setIsGeneratingPitch] = useState(false);

  useEffect(() => {
    if (initialActiveId) {
      setActiveId(initialActiveId);
    }
  }, [initialActiveId]);

  const activeConversation = conversations.find(c => c.id === activeId);

  const handleSend = () => {
    if (!inputText.trim() || !activeId) return;
    onSendMessage(activeId, inputText);
    setInputText('');
  };

  const handleGeneratePitch = async () => {
    if (!activeId || !activeConversation) return;
    setIsGeneratingPitch(true);
    // Mocking a match object for the pitch generator based on active convo
    const mockMatch: any = { 
      name: activeConversation.participantName, 
      reasoning: "Interested in collaboration.", 
      strategicTip: "Focus on authenticity." 
    };
    const pitch = await generateDraftPitch(role as any, profile, mockMatch);
    setInputText(pitch);
    setIsGeneratingPitch(false);
  };

  return (
    <div className="flex h-[700px] bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-gray-100 animate-in fade-in slide-in-from-bottom-5 duration-700">
      {/* Sidebar */}
      <div className="w-80 border-r border-gray-50 flex flex-col bg-brand-bg/30">
        <div className="p-6 border-b border-gray-50">
          <h2 className="text-xl font-black text-brand-deep">Conversations</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.map(c => (
            <button
              key={c.id}
              onClick={() => setActiveId(c.id)}
              className={`w-full p-4 flex items-center gap-4 transition-all border-l-4 ${activeId === c.id ? 'bg-white border-brand-accent shadow-sm' : 'border-transparent hover:bg-white/50'}`}
            >
              <div className="w-12 h-12 rounded-xl bg-brand-deep text-white flex items-center justify-center font-black text-lg">
                {c.avatarInitial}
              </div>
              <div className="flex-1 text-left">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-brand-dark text-sm">{c.participantName}</span>
                  {c.unread && <span className="w-2 h-2 bg-brand-accent rounded-full"></span>}
                </div>
                <p className="text-xs text-gray-400 truncate font-medium">{c.lastMessage}</p>
              </div>
            </button>
          ))}
          {conversations.length === 0 && (
            <div className="p-10 text-center text-gray-400 font-medium text-sm">No conversations yet. Start a match!</div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      {activeConversation ? (
        <div className="flex-1 flex flex-col bg-white">
          <div className="p-6 border-b border-gray-50 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-deep text-white flex items-center justify-center font-black">
                {activeConversation.avatarInitial}
              </div>
              <h3 className="font-black text-brand-deep">{activeConversation.participantName}</h3>
            </div>
            <button 
              onClick={handleGeneratePitch}
              disabled={isGeneratingPitch}
              className="px-4 py-2 bg-brand-accent/10 text-brand-accent rounded-xl text-xs font-black uppercase tracking-widest hover:bg-brand-accent hover:text-white transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {isGeneratingPitch ? "Generating..." : "AI Pitch Helper"}
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd"></path></svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/30">
            {activeConversation.messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[70%] p-4 rounded-2xl shadow-sm text-sm font-medium leading-relaxed ${m.role === 'user' ? 'bg-brand-deep text-white rounded-tr-none' : 'bg-white text-gray-700 border border-gray-100 rounded-tl-none'}`}>
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <div className="p-6 border-t border-gray-50 flex gap-4 bg-white">
            <input 
              className="flex-1 bg-brand-bg rounded-2xl px-6 py-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-accent transition-all"
              placeholder="Type your message..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button 
              onClick={handleSend}
              className="w-14 h-14 bg-brand-deep text-white rounded-2xl flex items-center justify-center shadow-lg shadow-brand-deep/20 hover:scale-105 active:scale-95 transition-all"
            >
              <svg className="w-6 h-6 rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center bg-gray-50/30">
          <div className="text-center space-y-4">
             <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm border border-gray-100 text-gray-300">
               <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
             </div>
             <p className="text-gray-400 font-black text-lg">Select a conversation</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MessagesView;
