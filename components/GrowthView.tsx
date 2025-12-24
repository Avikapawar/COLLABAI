
import React, { useState } from 'react';
import { MarketTrend, GrowthStrategy, BenchmarkData } from '../types';

interface GrowthViewProps {
  trends: MarketTrend[];
  strategy?: GrowthStrategy;
  benchmarks?: BenchmarkData[];
  onGenerateReport: () => void;
  isGenerating: boolean;
}

const GrowthView: React.FC<GrowthViewProps> = ({ trends, strategy, benchmarks, onGenerateReport, isGenerating }) => {
  return (
    <div className="space-y-12 animate-in fade-in zoom-in-95 duration-700 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-2">
          <span className="px-3 py-1 bg-brand-purple/10 text-brand-purple text-xs font-black uppercase tracking-[0.2em] rounded-full">Strategic Intelligence</span>
          <h2 className="text-6xl font-black text-brand-deep tracking-tighter">Growth Forecast</h2>
          <p className="text-gray-400 font-medium text-lg">AI-powered analytics for your next scaling phase.</p>
        </div>
        <button 
          onClick={onGenerateReport}
          disabled={isGenerating}
          className="px-8 py-4 bg-brand-deep text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-brand-deep/20 hover:-translate-y-1 active:translate-y-0 transition-all flex items-center gap-3 disabled:opacity-50"
        >
          {isGenerating ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
          )}
          {isGenerating ? 'Compiling Strategy...' : 'Generate Full Report'}
        </button>
      </div>

      {/* Benchmarking Section */}
      {benchmarks && benchmarks.length > 0 && (
        <section className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-2xl space-y-8 animate-in slide-in-from-bottom-5 duration-700">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-black text-brand-deep flex items-center gap-3">
              <span className="w-1.5 h-6 bg-brand-accent rounded-full"></span>
              Market Benchmarking
            </h3>
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Industry Average Comparison</span>
          </div>
          <div className="grid md:grid-cols-3 gap-10">
            {benchmarks.map((b, i) => {
              const percentage = Math.min((b.yourValue / b.marketAverage) * 50, 100);
              return (
                <div key={i} className="space-y-4">
                  <div className="flex justify-between items-end">
                    <span className="font-bold text-sm text-gray-500">{b.metric}</span>
                    <span className={`text-lg font-black ${b.yourValue >= b.marketAverage ? 'text-brand-accent' : 'text-brand-coral'}`}>
                      {b.yourValue > 1000 ? `${(b.yourValue/1000).toFixed(1)}k` : b.yourValue}
                    </span>
                  </div>
                  <div className="h-4 bg-gray-100 rounded-full overflow-hidden relative">
                    <div 
                      className="absolute top-0 left-0 h-full bg-brand-deep rounded-full transition-all duration-1000 ease-out"
                      style={{ width: `${percentage}%` }}
                    />
                    <div 
                      className="absolute top-0 h-full w-1 bg-brand-highlight z-10"
                      style={{ left: '50%' }}
                    />
                  </div>
                  <div className="flex justify-between text-[9px] font-black uppercase tracking-tighter text-gray-400">
                    <span>Your Metric</span>
                    <span>Market Baseline</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Trend Sidebar */}
        <div className="lg:col-span-2 grid md:grid-cols-2 gap-6">
          {trends.map((trend, i) => (
            <div key={i} className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-xl group hover:-translate-y-2 transition-all duration-500 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className="px-3 py-1 bg-brand-bg text-brand-deep text-[10px] font-black uppercase tracking-widest rounded-lg">
                    #{trend.tag}
                  </span>
                  <div className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border ${
                    trend.impact === 'High' ? 'bg-brand-coral/10 text-brand-coral border-brand-coral/20' : 'bg-brand-accent/10 text-brand-accent border-brand-accent/20'
                  }`}>
                    {trend.impact}
                  </div>
                </div>
                <h3 className="text-xl font-black text-brand-deep mb-3 group-hover:text-brand-accent transition-colors">{trend.title}</h3>
                <p className="text-gray-500 font-medium leading-relaxed text-sm">{trend.description}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-gray-50 flex items-center justify-between">
                 <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Sentiment: Positive</span>
                 <svg className="w-4 h-4 text-brand-accent" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd"></path></svg>
              </div>
            </div>
          ))}
        </div>

        {/* AI Roadmap */}
        <div className="bg-brand-deep p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-700">
             <svg className="w-40 h-40" fill="currentColor" viewBox="0 0 24 24"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path></svg>
          </div>
          <div className="relative z-10 space-y-8">
            <div>
              <h3 className="text-2xl font-black mb-2">Growth Roadmap</h3>
              <p className="text-brand-bg opacity-60 font-bold text-xs uppercase tracking-widest">{strategy?.timeline || '6-Month Projection'}</p>
            </div>
            
            <div className="space-y-10">
              {strategy?.steps.map((step, i) => (
                <div key={i} className="flex gap-6 items-start relative">
                  {i < strategy.steps.length - 1 && (
                    <div className="absolute left-[15px] top-10 bottom-[-40px] w-0.5 bg-brand-accent/30"></div>
                  )}
                  <div className="w-8 h-8 bg-brand-accent rounded-full flex items-center justify-center font-black text-sm shrink-0 shadow-lg shadow-brand-accent/20">
                    {i + 1}
                  </div>
                  <div>
                    <p className="text-sm font-bold leading-relaxed">{step}</p>
                  </div>
                </div>
              ))}
              {!strategy && (
                <div className="text-center py-10 opacity-40">
                   <p className="font-black italic">Click "Generate Report" to unlock your custom roadmap.</p>
                </div>
              )}
            </div>

            <button className="w-full py-4 mt-10 bg-white/10 hover:bg-white/20 border border-white/20 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all">
              Download Strategy Deck
            </button>
          </div>
        </div>
      </div>

      {trends.length === 0 && (
        <div className="text-center py-32 bg-white rounded-[3rem] border border-dashed border-gray-200">
          <p className="text-gray-400 font-black">Analyzing market data... Check back in a moment.</p>
        </div>
      )}
    </div>
  );
};

export default GrowthView;
