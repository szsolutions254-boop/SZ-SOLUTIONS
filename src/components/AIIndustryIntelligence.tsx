import React from 'react';
import { 
  Building2, Users, Goal, Heart, Compass, ShieldAlert, Sparkles, BookOpen, 
  Layers, Palette, ClipboardList, CheckCircle2, ChevronRight, BarChart3, HelpCircle
} from 'lucide-react';
import { IndustryIntelligenceReport } from './AIWebsiteRegenEngine';

interface AIIndustryIntelligenceProps {
  report: IndustryIntelligenceReport;
  onRefreshReport?: () => void;
}

export default function AIIndustryIntelligence({ report, onRefreshReport }: AIIndustryIntelligenceProps) {
  return (
    <div className="space-y-6 text-left text-slate-300 font-mono text-xs">
      
      {/* Upper overview card */}
      <div className="bg-gradient-to-r from-purple-950/20 via-indigo-950/20 to-slate-950/40 border border-purple-500/20 p-5 rounded-2xl relative overflow-hidden">
        <div className="absolute top-2 right-2 flex items-center gap-1 bg-purple-500/10 text-purple-400 text-[8px] px-2 py-0.5 rounded-full border border-purple-500/20 font-bold uppercase">
          <Sparkles className="w-2.5 h-2.5 animate-pulse" />
          <span>Intelligence Engine</span>
        </div>

        <div className="space-y-1.5 max-w-2xl">
          <span className="text-slate-500 text-[8.5px] uppercase tracking-widest font-bold block">Target Industry Classification</span>
          <h2 className="text-lg font-bold text-white uppercase tracking-tight flex items-center gap-2">
            <Building2 className="w-5 h-5 text-purple-400" />
            <span>{report.industry}</span>
          </h2>
          <p className="text-[9.5px] text-slate-400 font-sans leading-relaxed">
            LeadHunter Pro AI detected this business entity as a high-potential <strong>{report.businessType}</strong>. Subsystem has synthesized custom local competition maps and high-converting CTA rules accordingly.
          </p>
        </div>
      </div>

      {/* Grid: 3 main analysis blocks */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Brand & Audience */}
        <div className="bg-slate-950/20 border border-slate-800 p-4.5 rounded-2xl space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-[10px] uppercase font-bold text-white tracking-wider flex items-center gap-1.5 border-b border-slate-850 pb-2">
              <Users className="w-3.5 h-3.5 text-cyan-400" />
              <span>Target Customers</span>
            </h3>
            <p className="text-[10px] text-slate-300 font-sans leading-relaxed">
              {report.targetCustomers}
            </p>
          </div>
          <div className="pt-3 border-t border-slate-850/50 space-y-1">
            <span className="text-slate-500 text-[8px] uppercase tracking-wider block">Personality Style</span>
            <span className="text-cyan-400 font-bold text-[9.5px] uppercase">{report.brandPersonality}</span>
          </div>
        </div>

        {/* Business Goals & Alignment */}
        <div className="bg-slate-950/20 border border-slate-800 p-4.5 rounded-2xl space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-[10px] uppercase font-bold text-white tracking-wider flex items-center gap-1.5 border-b border-slate-850 pb-2">
              <Goal className="w-3.5 h-3.5 text-amber-400" />
              <span>Business Goals</span>
            </h3>
            <p className="text-[10px] text-slate-300 font-sans leading-relaxed">
              {report.businessGoals}
            </p>
          </div>
          <div className="pt-3 border-t border-slate-850/50 space-y-1">
            <span className="text-slate-500 text-[8px] uppercase tracking-wider block">Customer Expectations</span>
            <span className="text-amber-400 font-sans text-[9px] line-clamp-1">{report.customerExpectations}</span>
          </div>
        </div>

        {/* Local Competitors Audit */}
        <div className="bg-slate-950/20 border border-slate-800 p-4.5 rounded-2xl space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-[10px] uppercase font-bold text-white tracking-wider flex items-center gap-1.5 border-b border-slate-850 pb-2">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
              <span>Local Market Competitors</span>
            </h3>
            <div className="space-y-2">
              {report.competitors.map((c, idx) => (
                <div key={idx} className="bg-slate-900/40 px-2.5 py-1.5 rounded border border-slate-850 flex items-center justify-between font-sans text-[9.5px]">
                  <span className="text-slate-300 font-bold truncate max-w-[130px]">{c}</span>
                  <span className="text-rose-400 bg-rose-500/10 text-[8px] font-mono px-1.5 py-0.5 rounded border border-rose-500/10 uppercase">Outranking</span>
                </div>
              ))}
            </div>
          </div>
          <span className="text-[8px] text-slate-500 italic block pt-1 border-t border-slate-850/50">Derived from local Maps citation data.</span>
        </div>

      </div>

      {/* Synthesis Reports list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        
        {/* Industry Layout & Theme Rules */}
        <div className="bg-[#050811] border border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-850 pb-2.5">
            <Palette className="w-4 h-4 text-purple-400" />
            <span>Industry Layout Synthesis</span>
          </h3>

          <div className="space-y-2">
            <div className="flex justify-between items-center py-1.5 border-b border-slate-850/50">
              <span className="text-slate-400 font-bold text-[9px]">Custom Layout Formula:</span>
              <span className="text-white font-bold">{report.layoutApplied}</span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-slate-850/50">
              <span className="text-slate-400 font-bold text-[9px]">Call-To-Action Formula:</span>
              <span className="text-white font-bold">{report.ctaApplied}</span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-slate-850/50">
              <span className="text-slate-400 font-bold text-[9px]">SEO Strategy Applied:</span>
              <span className="text-emerald-400 font-bold">Local Schema Injection</span>
            </div>
            <div className="flex justify-between items-center py-1.5">
              <span className="text-slate-400 font-bold text-[9px]">Trust Integration System:</span>
              <span className="text-cyan-400 font-bold">Sync 5-Star Reviews Grid</span>
            </div>
          </div>
        </div>

        {/* Catalog mapping details */}
        <div className="bg-[#050811] border border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-850 pb-2.5">
            <ClipboardList className="w-4 h-4 text-emerald-400" />
            <span>Target Catalog Mapping</span>
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 text-left">
              <span className="text-slate-500 text-[8.5px] uppercase tracking-wider block font-bold">Services Layer</span>
              <ul className="space-y-1.5 font-sans text-[9px] text-slate-300">
                {report.primaryServices.slice(0, 3).map((s, i) => (
                  <li key={i} className="flex items-start gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0 mt-0.5" />
                    <span className="line-clamp-1">{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 text-left">
              <span className="text-slate-500 text-[8.5px] uppercase tracking-wider block font-bold">Premium Core Products</span>
              <ul className="space-y-1.5 font-sans text-[9px] text-slate-300">
                {report.products.slice(0, 3).map((p, i) => (
                  <li key={i} className="flex items-start gap-1">
                    <CheckCircle2 className="w-3 h-3 text-cyan-500 shrink-0 mt-0.5" />
                    <span className="line-clamp-1">{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

      </div>

      {/* Verification footer */}
      <div className="bg-[#0a120b] border border-emerald-950/60 p-4 rounded-xl flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold">
          ✓
        </div>
        <p className="text-[9.5px] font-sans text-slate-300">
          <strong>No generic templates used.</strong> All elements, copywriting slogans, layout configurations, and trust triggers have been synthesized and optimized exclusively to match user expectations for the <strong>{report.industry}</strong> sector.
        </p>
      </div>

    </div>
  );
}
