
import React, { useState, useEffect, useMemo } from 'react';
import { UserRole, BrandProfile, CreatorProfile, MatchResult, GlobalAIInsight, MatchStatus, AppView, Conversation, MarketTrend, GrowthStrategy, BenchmarkData } from './types';
import { findDeepMatches, optimizeProfile, getGlobalInsight, getMarketTrends, generateDraftPitch, getGrowthStrategy, getBenchmarkData } from './services/geminiService';
import AIChatbot from './components/AIChatbot';
import MatchCard from './components/MatchCard';
import MessagesView from './components/MessagesView';
import GrowthView from './components/GrowthView';

const App: React.FC = () => {
  const [role, setRole] = useState<UserRole>(null);
  const [onboarded, setOnboarded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [globalInsight, setGlobalInsight] = useState<GlobalAIInsight | null>(null);
  const [filterStatus, setFilterStatus] = useState<MatchStatus | 'All'>('All');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [marketTrends, setMarketTrends] = useState<MarketTrend[]>([]);
  const [growthStrategy, setGrowthStrategy] = useState<GrowthStrategy | undefined>(undefined);
  const [benchmarks, setBenchmarks] = useState<BenchmarkData[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  // Form states
  const [brandForm, setBrandForm] = useState<BrandProfile>({
    name: '', industry: '', values: '', targetAudience: '', platforms: [],
    contentFormat: '', campaignGoals: '', budgetRange: '', timeline: '', creatorPreferences: ''
  });
  const [creatorForm, setCreatorForm] = useState<CreatorProfile>({
    name: '', niche: '', contentStyle: '', platforms: [], followers: '',
    engagement: '', audienceDemographics: '', collaborationPreferences: '', budgetExpectations: '', targetBrands: ''
  });

  const handleStartOnboarding = (selectedRole: UserRole) => {
    setRole(selectedRole);
  };

  const handleMatch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setOnboarded(true);
    const data = role === 'brand' ? brandForm : creatorForm;
    try {
      const [results, insight, trends, benchmarkData] = await Promise.all([
        findDeepMatches(role as any, data),
        getGlobalInsight(role as any, data),
        getMarketTrends(role as any, data),
        getBenchmarkData(role as any, data)
      ]);
      setMatches(results);
      setGlobalInsight(insight);
      setMarketTrends(trends);
      setBenchmarks(benchmarkData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    setIsGeneratingReport(true);
    const data = role === 'brand' ? brandForm : creatorForm;
    try {
      const strategy = await getGrowthStrategy(role as any, data);
      setGrowthStrategy(strategy);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const fastOptimize = async (field: string) => {
    const val = role === 'brand' ? brandForm.values : creatorForm.collaborationPreferences;
    const optimized = await optimizeProfile(val);
    if (role === 'brand') setBrandForm({ ...brandForm, values: optimized });
    else setCreatorForm({ ...creatorForm, collaborationPreferences: optimized });
  };

  const onSendMessage = (conversationId: string, text: string) => {
    setConversations(prev => prev.map(c => {
      if (c.id === conversationId) {
        return {
          ...c,
          lastMessage: text,
          messages: [...c.messages, { role: 'user', text, timestamp: new Date() }]
        };
      }
      return c;
    }));
  };

  const handleConnect = async (match: MatchResult) => {
    const existing = conversations.find(c => c.id === match.id);
    if (existing) {
      setActiveConversationId(match.id);
      setActiveView('messages');
      return;
    }

    const profile = role === 'brand' ? brandForm : creatorForm;
    const initialPitch = await generateDraftPitch(role as any, profile, match);

    const newConversation: Conversation = {
      id: match.id,
      participantName: match.name,
      lastMessage: "Conversation started",
      timestamp: new Date(),
      unread: false,
      avatarInitial: match.name.charAt(0),
      messages: [
        { 
          role: 'model', 
          text: `Hi ${profile.name}! I'm ${match.name}. I've reviewed your profile and I'm very excited about the possibility of collaborating.`, 
          timestamp: new Date() 
        },
        {
          role: 'user',
          text: initialPitch,
          timestamp: new Date()
        }
      ]
    };

    setConversations(prev => [newConversation, ...prev]);
    setActiveConversationId(match.id);
    setActiveView('messages');

    setMatches(prev => prev.map(m => m.id === match.id ? { ...m, status: 'In Discussion' } : m));
  };

  const handleLogout = () => {
    setRole(null);
    setOnboarded(false);
    setMatches([]);
    setConversations([]);
    setGlobalInsight(null);
    setGrowthStrategy(undefined);
    setBenchmarks([]);
    setActiveView('dashboard');
    setBrandForm({
      name: '', industry: '', values: '', targetAudience: '', platforms: [],
      contentFormat: '', campaignGoals: '', budgetRange: '', timeline: '', creatorPreferences: ''
    });
    setCreatorForm({
      name: '', niche: '', contentStyle: '', platforms: [], followers: '',
      engagement: '', audienceDemographics: '', collaborationPreferences: '', budgetExpectations: '', targetBrands: ''
    });
  };

  const filteredMatches = useMemo(() => {
    if (filterStatus === 'All') return matches;
    return matches.filter(m => m.status === filterStatus);
  }, [matches, filterStatus]);

  if (!role) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-brand-bg bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-brand-accent/10 via-brand-bg to-brand-bg">
        <div className="max-w-4xl w-full text-center space-y-12">
          <div className="space-y-4 animate-in fade-in zoom-in duration-1000">
            <h1 className="text-6xl md:text-8xl font-black text-brand-deep tracking-tighter hover:scale-105 transition-transform cursor-default">
              COLLAB<span className="text-brand-accent">AI</span>
            </h1>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto font-medium">
              Intelligence-first collaboration for brands and creators.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            <button 
              onClick={() => handleStartOnboarding('brand')}
              className="bg-white p-10 rounded-[2.5rem] border-2 border-transparent hover:border-brand-deep shadow-2xl group transition-all duration-500 hover:-translate-y-4 text-left space-y-6 animate-in slide-in-from-left-20 duration-700"
            >
              <div className="w-16 h-16 bg-brand-deep text-white rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all shadow-lg shadow-brand-deep/20">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
              </div>
              <div>
                <h3 className="text-3xl font-bold text-brand-dark mb-2">Brand</h3>
                <p className="text-gray-400 font-medium">Find creators who share your mission and reach your people.</p>
              </div>
            </button>
            <button 
              onClick={() => handleStartOnboarding('creator')}
              className="bg-white p-10 rounded-[2.5rem] border-2 border-transparent hover:border-brand-accent shadow-2xl group transition-all duration-500 hover:-translate-y-4 text-left space-y-6 animate-in slide-in-from-right-20 duration-700"
            >
              <div className="w-16 h-16 bg-brand-accent text-white rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:-rotate-6 transition-all shadow-lg shadow-brand-accent/20">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
              </div>
              <div>
                <h3 className="text-3xl font-bold text-brand-dark mb-2">Creator</h3>
                <p className="text-gray-400 font-medium">Partner with brands that value your creative voice.</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!onboarded) {
    return (
      <div className="min-h-screen p-6 bg-brand-bg flex flex-col">
        <nav className="max-w-7xl mx-auto w-full flex justify-between items-center py-6 animate-in fade-in slide-in-from-top-10 duration-500">
          <div className="text-3xl font-black text-brand-deep tracking-tighter">
            COLLAB<span className="text-brand-accent">AI</span>
          </div>
          <button onClick={() => setRole(null)} className="flex items-center gap-2 text-gray-400 hover:text-brand-deep font-bold transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
            Restart
          </button>
        </nav>
        <div className="max-w-4xl mx-auto w-full bg-white p-10 md:p-16 rounded-[3rem] shadow-2xl my-auto animate-in fade-in zoom-in duration-700 border border-gray-100">
          <div className="mb-12">
            <span className="text-xs font-black uppercase tracking-[0.3em] text-brand-accent mb-2 block">Step 1: Alignment</span>
            <h2 className="text-4xl font-black text-brand-deep mb-3 leading-tight">Tell us about your {role === 'brand' ? 'Brand Identity' : 'Creative Style'}</h2>
            <p className="text-gray-400 text-lg font-medium">Deep analysis begins with deep data.</p>
          </div>
          <form onSubmit={handleMatch} className="space-y-10">
            <div className="grid md:grid-cols-2 gap-10">
              <div className="space-y-2">
                <label className="text-sm font-black text-brand-deep uppercase tracking-widest px-1">Identity Name</label>
                <input 
                  required
                  className="w-full px-6 py-4 bg-brand-bg rounded-2xl border-2 border-transparent focus:border-brand-accent focus:bg-white focus:outline-none transition-all font-semibold"
                  placeholder={role === 'brand' ? "e.g. Nike, Startup X" : "e.g. Creative Alex"}
                  value={role === 'brand' ? brandForm.name : creatorForm.name}
                  onChange={(e) => role === 'brand' ? setBrandForm({...brandForm, name: e.target.value}) : setCreatorForm({...creatorForm, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-black text-brand-deep uppercase tracking-widest px-1">{role === 'brand' ? 'Market Sector' : 'Primary Niche'}</label>
                <input 
                  required
                  className="w-full px-6 py-4 bg-brand-bg rounded-2xl border-2 border-transparent focus:border-brand-accent focus:bg-white focus:outline-none transition-all font-semibold"
                  placeholder={role === 'brand' ? "e.g. Sustainable Fashion" : "e.g. Tech Reviews"}
                  value={role === 'brand' ? brandForm.industry : creatorForm.niche}
                  onChange={(e) => role === 'brand' ? setBrandForm({...brandForm, industry: e.target.value}) : setCreatorForm({...creatorForm, niche: e.target.value})}
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-sm font-black text-brand-deep uppercase tracking-widest">{role === 'brand' ? 'Mission & Core Values' : 'Unique Selling Proposition'}</label>
                <button type="button" onClick={() => fastOptimize('values')} className="text-xs font-black text-brand-accent hover:text-brand-deep flex items-center gap-2 transition-colors">
                  <span className="p-1 bg-brand-accent/10 rounded">AI Optimize</span>
                </button>
              </div>
              <textarea 
                required
                className="w-full px-6 py-4 bg-brand-bg rounded-2xl border-2 border-transparent focus:border-brand-accent focus:bg-white focus:outline-none transition-all font-semibold min-h-[120px] resize-none"
                placeholder="The more detail, the better the AI matching..."
                value={role === 'brand' ? brandForm.values : creatorForm.collaborationPreferences}
                onChange={(e) => role === 'brand' ? setBrandForm({...brandForm, values: e.target.value}) : setCreatorForm({...creatorForm, collaborationPreferences: e.target.value})}
              />
            </div>
            <div className="grid md:grid-cols-2 gap-10">
              <div className="space-y-2">
                <label className="text-sm font-black text-brand-deep uppercase tracking-widest px-1">{role === 'brand' ? 'Target Audience' : 'Metric (Avg Views/Likes)'}</label>
                <input 
                  required
                  className="w-full px-6 py-4 bg-brand-bg rounded-2xl border-2 border-transparent focus:border-brand-accent focus:bg-white focus:outline-none transition-all font-semibold"
                  value={role === 'brand' ? brandForm.targetAudience : creatorForm.followers}
                  onChange={(e) => role === 'brand' ? setBrandForm({...brandForm, targetAudience: e.target.value}) : setCreatorForm({...creatorForm, followers: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-black text-brand-deep uppercase tracking-widest px-1">Budget Expectation</label>
                <input 
                  required
                  className="w-full px-6 py-4 bg-brand-bg rounded-2xl border-2 border-transparent focus:border-brand-accent focus:bg-white focus:outline-none transition-all font-semibold"
                  placeholder="$USD Range"
                  value={role === 'brand' ? brandForm.budgetRange : creatorForm.budgetExpectations}
                  onChange={(e) => role === 'brand' ? setBrandForm({...brandForm, budgetRange: e.target.value}) : setCreatorForm({...creatorForm, budgetExpectations: e.target.value})}
                />
              </div>
            </div>
            <button 
              type="submit"
              className="w-full py-5 bg-brand-deep text-white rounded-2xl font-black text-xl shadow-2xl hover:shadow-brand-deep/40 hover:-translate-y-1 active:translate-y-0 transition-all flex items-center justify-center gap-4 group"
            >
              Analyze & Match
              <svg className="w-6 h-6 group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const statusOptions: (MatchStatus | 'All')[] = ['All', 'New', 'Applied', 'In Discussion', 'Completed'];

  return (
    <div className="min-h-screen bg-brand-bg pb-20 font-sans selection:bg-brand-accent selection:text-white">
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-40 backdrop-blur-md bg-white/80">
        <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
          <div className="text-3xl font-black text-brand-deep tracking-tighter">
            COLLAB<span className="text-brand-accent">AI</span>
          </div>
          <div className="hidden md:flex gap-8 items-center">
            <button 
              onClick={() => setActiveView('dashboard')}
              className={`font-black text-sm uppercase tracking-widest pb-1 transition-all ${activeView === 'dashboard' ? 'text-brand-deep border-b-4 border-brand-accent' : 'text-gray-400 hover:text-brand-deep'}`}
            >
              Dashboard
            </button>
            <button 
              onClick={() => setActiveView('messages')}
              className={`font-black text-sm uppercase tracking-widest pb-1 transition-all ${activeView === 'messages' ? 'text-brand-deep border-b-4 border-brand-accent' : 'text-gray-400 hover:text-brand-deep'}`}
            >
              Messages
            </button>
            <button 
              onClick={() => setActiveView('growth')}
              className={`font-black text-sm uppercase tracking-widest pb-1 transition-all ${activeView === 'growth' ? 'text-brand-deep border-b-4 border-brand-accent' : 'text-gray-400 hover:text-brand-deep'}`}
            >
              Growth
            </button>
            <div className="h-8 w-px bg-gray-100 mx-2"></div>
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 text-gray-400 hover:text-brand-coral font-black text-xs uppercase tracking-widest transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
              Logout
            </button>
            <div className="w-10 h-10 rounded-xl bg-brand-deep flex items-center justify-center text-white font-black text-lg shadow-lg rotate-3 group hover:rotate-0 transition-all cursor-pointer">
              {role === 'brand' ? brandForm.name.charAt(0) : creatorForm.name.charAt(0)}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 mt-12 space-y-12">
        {activeView === 'dashboard' && (
          <>
            {globalInsight && !loading && (
              <div className="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-xl flex flex-col md:flex-row items-center gap-10 animate-in fade-in slide-in-from-top-10 duration-1000">
                <div className="relative">
                    <div className="w-24 h-24 rounded-full border-8 border-brand-bg flex items-center justify-center relative overflow-hidden">
                      <div 
                        className="absolute inset-0 bg-brand-accent transition-all duration-1000 ease-out"
                        style={{ clipPath: `inset(${100 - globalInsight.marketFitScore}% 0 0 0)` }}
                      />
                      <span className="relative z-10 font-black text-2xl text-brand-deep">{globalInsight.marketFitScore}%</span>
                    </div>
                    <div className="absolute -bottom-2 -right-2 bg-brand-highlight text-[10px] font-black p-1 px-2 rounded-lg shadow-sm">FIT SCORE</div>
                </div>
                <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-1 bg-brand-purple/10 text-brand-purple text-[10px] font-black uppercase tracking-widest rounded">Market Insight</span>
                      <span className="px-2 py-1 bg-brand-highlight/10 text-brand-dark text-[10px] font-black uppercase tracking-widest rounded flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-brand-highlight rounded-full animate-ping"></span>
                        Trending: {globalInsight.trendingFactor}
                      </span>
                    </div>
                    <h3 className="text-2xl font-black text-brand-deep">AI Strategic Analysis</h3>
                    <p className="text-gray-500 font-medium leading-relaxed">{globalInsight.summary}</p>
                </div>
                <div className="hidden lg:block w-px h-20 bg-gray-100" />
                <div className="flex flex-col gap-2">
                    <button onClick={() => setOnboarded(false)} className="px-6 py-3 bg-brand-bg text-brand-deep rounded-xl text-sm font-black hover:bg-gray-200 transition-all">Refine Profile</button>
                    <button onClick={() => handleMatch()} disabled={loading} className="px-6 py-3 bg-brand-deep text-white rounded-xl text-sm font-black hover:opacity-90 transition-all disabled:opacity-50">Sync AI Data</button>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-8 border-b border-gray-100 pb-8">
              <div className="flex flex-col md:flex-row justify-between items-end gap-6">
                <div className="space-y-2">
                  <span className="px-3 py-1 bg-brand-accent/10 text-brand-accent text-xs font-black uppercase tracking-[0.2em] rounded-full">Intelligent Pairing</span>
                  <h2 className="text-5xl font-black text-brand-deep tracking-tighter">Matches for you</h2>
                  <p className="text-gray-400 font-medium">Ranked by creative alignment and market synergy.</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mr-2">Filter Status:</span>
                {statusOptions.map(status => (
                  <button
                    key={status}
                    onClick={() => setFilterStatus(status)}
                    className={`px-4 py-2 rounded-full text-xs font-black transition-all border ${
                      filterStatus === status 
                        ? 'bg-brand-deep text-white border-brand-deep shadow-md' 
                        : 'bg-white text-gray-400 border-gray-100 hover:border-brand-accent/30'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="bg-white rounded-3xl h-[400px] border border-gray-100 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-50/50 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 transition-all duration-500">
                {filteredMatches.map((m, idx) => (
                  <MatchCard 
                    key={m.id || idx} 
                    index={idx} 
                    match={m} 
                    role={role!} 
                    onConnect={() => handleConnect(m)}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {activeView === 'messages' && (
          <MessagesView 
            conversations={conversations} 
            role={role} 
            profile={role === 'brand' ? brandForm : creatorForm} 
            onSendMessage={onSendMessage}
            initialActiveId={activeConversationId}
          />
        )}

        {activeView === 'growth' && (
          <GrowthView 
            trends={marketTrends} 
            strategy={growthStrategy}
            benchmarks={benchmarks}
            onGenerateReport={handleGenerateReport}
            isGenerating={isGeneratingReport}
          />
        )}
      </main>

      <AIChatbot />
    </div>
  );
};

export default App;
