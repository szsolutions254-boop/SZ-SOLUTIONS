import React, { useState, useEffect } from 'react';
import { 
  Flame, ShieldAlert, AlertTriangle, RefreshCw, Sparkles, 
  CheckCircle, Copy, Code, Layers, FileText, Send, HelpCircle, 
  ArrowRight, Plus, History, Settings as SettingsIcon, Terminal as TerminalIcon,
  Briefcase, TrendingUp, Calendar, AlertCircle
} from 'lucide-react';
import { 
  MarketingAnalysis, MarketingPainPoint, MarketingStrategyFormula,
  MarketingSolution, MarketingCampaign, MarketingTask, MarketingAgentHandoff 
} from './MarketingSolverTypes';
import MarketingSolverForm from './MarketingSolverForm';
import MarketingSolverDashboard from './MarketingSolverDashboard';
import { apiFetch } from '../utils/api';

// Keep the concrete legacy pain points for 100% backward compatibility
interface LegacyPainPoint {
  id: 'ad-fatigue' | 'low-conversion-landers' | 'tracking-ios14' | 'client-churn-roi';
  category: string;
  title: string;
  description: string;
  threatLevel: 'CRITICAL' | 'HIGH' | 'SEVERE';
  frequency: string;
  rootCause: string;
  impactMetrics: string;
  defaultInput: string;
  defaultContext: string;
  inputPlaceholder: string;
  contextPlaceholder: string;
  inputLabel: string;
  contextLabel: string;
}

const CONCRETE_PAIN_POINTS: LegacyPainPoint[] = [
  {
    id: 'ad-fatigue',
    category: 'Paid Advertising',
    title: 'Ad Fatigue & Declining Click-Through Rates (CTR)',
    description: 'B2B and SaaS audiences quickly lose interest in static copy. Creative fatigue strikes in as little as 3–5 days, driving up Cost-Per-Click (CPC) and rendering campaigns unprofitable.',
    threatLevel: 'HIGH',
    frequency: '84% of growing agencies report this as a top daily threat',
    rootCause: 'Lack of emotional hook angles, visual visual monotony, or failure to iterate pattern-interrupt triggers frequently.',
    impactMetrics: 'Average CPC increase: +120% within 14 days of ad launch.',
    defaultInput: 'We are standardizing b2b software solutions for dentists to automate their inventory tracking, save time, and live stress-free.',
    defaultContext: 'Dental practice owners and regional clinical directors.',
    inputLabel: 'Pasted Dull Copy or Product Description',
    contextLabel: 'Target Market / Sector',
    inputPlaceholder: 'Paste your current non-converting ad copy or direct-response concept...',
    contextPlaceholder: 'Dentists, Local gym owners, E-commerce stores...'
  },
  {
    id: 'low-conversion-landers',
    category: 'Conversion Rate Optimization',
    title: 'Landing Page Bounce Rates & Low On-Page Conversions',
    description: 'SMEs spend hard-earned budget driving high-quality traffic to modern websites, only for users to bounce due to generic headlines, confusing value propositions, and high-friction form structures.',
    threatLevel: 'CRITICAL',
    frequency: '72% of digital marketing programs struggle with sub-2% CVR',
    rootCause: 'Feature-heavy talking rather than outcome-focused headlines, weak risk reversals, and lack of crisp bulletproof benefit structures.',
    impactMetrics: 'High burn rate: upwards of $120 spent per lead inquiry due to user bounces.',
    defaultInput: 'Our agency specializes in designing custom websites featuring responsive grids, high-performance SEO hosting, and premium layouts at a fixed monthly cost.',
    defaultContext: 'Get prospect dental offices to book a quick 15-minute diagnostic call over WhatsApp.',
    inputLabel: 'Current Website / Headline Text',
    contextLabel: 'Primary CTA/Goal',
    inputPlaceholder: 'Paste your existing landing page headline or generic agency value proposition...',
    contextPlaceholder: 'Book free audits, Schedule a diagnostic call via WhatsApp, Inquire about quotes...'
  },
  {
    id: 'tracking-ios14',
    category: 'AdTech & Analytics Attribution',
    title: 'iOS14+ Blocking & Discrepancies in Pixel Attribution',
    description: 'Since browser-level cookies and third-party tracking blocks took over, standard client-side browser pixels routinely miss up to 35% of campaign conversions. This ruins Meta and Google algorithms.',
    threatLevel: 'SEVERE',
    frequency: '91% of modern media buyers report attribution tracking decay',
    rootCause: 'Complete reliance on client-side browser Javascript tags which are easily blocked by AdBlockers, Safari ITP, and iOS App tracking rules.',
    impactMetrics: 'Misattributed ad budget: estimated 30% waste as algorithms fail to optimize for real buyers.',
    defaultInput: 'Meta/Facebook Pixel Standard Conversion API with Node.js',
    defaultContext: 'Express API backend proxy communicating first-party cookies to the Conversion Endpoint',
    inputLabel: 'Target Pixel System / Advertising Network',
    contextLabel: 'Marketer Backend Platform Stack',
    inputPlaceholder: 'e.g. Meta Conversions API (CAPI), TikTok Pixel, Google Ads Offline Conversion...',
    contextPlaceholder: 'Express backend, Firebase Firestore, Next.js API Routes, PHP custom pages...'
  },
  {
    id: 'client-churn-roi',
    category: 'Agency Accounts & Client Care',
    title: 'Client Retention Deficit & Lack of Tangible ROI proof',
    description: 'Clients regularly cancel agency retainer agreements after 30 to 60 days because they fail to connect cold lead delivery or digital improvements with absolute monetary revenue return.',
    threatLevel: 'HIGH',
    frequency: '65% average annual digital agency subscriber churn rate',
    rootCause: 'Sharing verbose, clinical CSV logs or technical vanity views rather than translating lead results into revenue/pipeline progression.',
    impactMetrics: 'Loss of recurring revenue: Standard agency account lifespan is constrained to just 3.2 months.',
    defaultInput: 'Discovered and formatted 18 high-fidelity qualified leads including missing emails and public maps scores for local home developers in under 5 minutes.',
    defaultContext: 'Target Local Builder client who is suspicious of outbound cold call value and considers reducing budget.',
    inputLabel: 'Core Agency Achievements/Deliverables done',
    contextLabel: 'Source of Client skepticism/objection',
    inputPlaceholder: 'List what you did (e.g. found 20 dentists, configured high-converting WhatsApp automation scheduler)...',
    contextPlaceholder: 'Client wants direct conversion tracking, complains leads are too cold, wants cheaper rates...'
  }
];

export default function DigitalMarketingAudit() {
  const [view, setView] = useState<'history' | 'new-analysis' | 'dashboard' | 'legacy'>('history');
  const [analyses, setAnalyses] = useState<MarketingAnalysis[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Active loaded analysis state bundle
  const [activeAnalysis, setActiveAnalysis] = useState<MarketingAnalysis | null>(null);
  const [painPoints, setPainPoints] = useState<MarketingPainPoint[]>([]);
  const [formulas, setFormulas] = useState<MarketingStrategyFormula[]>([]);
  const [solutions, setSolutions] = useState<MarketingSolution[]>([]);
  const [campaigns, setCampaigns] = useState<MarketingCampaign[]>([]);
  const [tasks, setTasks] = useState<MarketingTask[]>([]);
  const [handoffs, setHandoffs] = useState<MarketingAgentHandoff[]>([]);
  const [terminalCommands, setTerminalCommands] = useState<any[]>([]);

  // Legacy J.A.R.V.I.S Hook Generator states
  const [selectedPain, setSelectedPain] = useState<LegacyPainPoint>(CONCRETE_PAIN_POINTS[0]);
  const [legacyInputVal, setLegacyInputVal] = useState<string>(CONCRETE_PAIN_POINTS[0].defaultInput);
  const [legacyContextVal, setLegacyContextVal] = useState<string>(CONCRETE_PAIN_POINTS[0].defaultContext);
  const [legacySolution, setLegacySolution] = useState<string | null>(null);
  const [legacyCopied, setLegacyCopied] = useState(false);

  // Load user isolated analyses history on mount
  const fetchAnalysesHistory = async () => {
    try {
      setIsLoading(true);
      const res = await apiFetch('/api/marketing-solver/analyses?userId=user-1');
      const data = await res.json();
      if (data.success) {
        setAnalyses(data.analyses || []);
      }
    } catch (err: any) {
      console.error(err);
      setError("Failed to sync historical strategy databases.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalysesHistory();
  }, []);

  const handleLoadAnalysis = async (id: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await apiFetch(`/api/marketing-solver/analysis/${id}`);
      const data = await res.json();
      if (data.success) {
        setActiveAnalysis(data.analysis);
        setPainPoints(data.painPoints || []);
        setFormulas(data.formulas || []);
        setSolutions(data.solutions || []);
        setCampaigns(data.campaigns || []);
        setTasks(data.tasks || []);
        setHandoffs(data.handoffs || []);
        setTerminalCommands(data.terminalCommands || []);
        setView('dashboard');
      } else {
        setError(data.error || "Failed to load strategy details.");
      }
    } catch (err: any) {
      console.error(err);
      setError("Failed to communicate with strategy decoder server.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateAnalysis = async (formData: any) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiFetch('/api/marketing-solver/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          userId: 'user-1',
          workspaceId: 'workspace-default'
        })
      });

      const data = await res.json();
      if (data.success) {
        // Refresh history
        await fetchAnalysesHistory();
        // Load details immediately to present active dashboard
        await handleLoadAnalysis(data.analysis.id);
      } else {
        setError(data.error || "Fail to generate strategy. Please verify details.");
      }
    } catch (err: any) {
      console.error(err);
      setError("AI generation pipeline timed out. Please retry.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateCustomTask = async (title: string, description: string, assignedAgent: string) => {
    if (!activeAnalysis) return;
    try {
      const res = await apiFetch('/api/marketing-solver/task/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          analysisId: activeAnalysis.id,
          title,
          description,
          assigned_agent: assignedAgent
        })
      });
      const data = await res.json();
      if (!data.success) {
        console.error(data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTriggerAgentHandoff = async (painPointId: string, agentId: string, agentName: string, title: string, payload: any) => {
    if (!activeAnalysis) return;
    try {
      const res = await apiFetch('/api/marketing-solver/handoff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          analysisId: activeAnalysis.id,
          painPointId,
          agentId,
          agentName,
          taskTitle: title,
          payload,
          userId: 'user-1'
        })
      });
      const data = await res.json();
      if (!data.success) {
        console.error(data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Legacy hook generator solver trigger
  const handleSolveLegacyProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!legacyInputVal.trim()) return;
    setIsLoading(true);
    setLegacySolution(null);
    setError(null);
    try {
      const response = await apiFetch('/api/solve-marketing-problem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemId: selectedPain.id,
          inputData: legacyInputVal,
          contextInfo: legacyContextVal
        })
      });
      const data = await response.json();
      if (data.success && data.solution) {
        setLegacySolution(data.solution);
      } else {
        setError(data.error || 'Server error while generating legacy output.');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Network loss during legacy hook generation.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Main Navigation Action Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[10px] uppercase tracking-widest font-mono bg-[#DAA520]/10 text-[#DAA520] border border-[#DAA520]/20 mb-2">
            <Flame className="w-3.5 h-3.5" /> Growth Solver Suite
          </span>
          <h2 className="text-xl font-light text-white uppercase tracking-widest">
            Marketing Solver &mdash; <span className="font-bold text-[#DAA520]">Pain-Points Matrix</span>
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => { setView('history'); fetchAnalysesHistory(); }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono transition cursor-pointer flex items-center gap-1.5 border ${
              view === 'history' 
                ? 'bg-white/10 text-white border-white/10' 
                : 'bg-white/5 text-slate-400 border-transparent hover:text-white'
            }`}
            id="nav-solver-history"
          >
            <History className="w-3.5 h-3.5" /> Matrix Index
          </button>

          <button
            onClick={() => setView('legacy')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono transition cursor-pointer flex items-center gap-1.5 border ${
              view === 'legacy' 
                ? 'bg-white/10 text-white border-white/10' 
                : 'bg-white/5 text-slate-400 border-transparent hover:text-white'
            }`}
            id="nav-solver-legacy"
          >
            <Code className="w-3.5 h-3.5" /> Legacy Hook Generator
          </button>

          <button
            onClick={() => setView('new-analysis')}
            className="px-3.5 py-1.5 bg-gradient-to-r from-[#B8860B] to-[#DAA520] hover:from-[#DAA520] hover:to-[#FFD700] text-black font-mono font-bold rounded-lg text-xs tracking-wider cursor-pointer transition flex items-center gap-1.5"
            id="nav-solver-new"
          >
            <Plus className="w-4 h-4" /> New Matrix
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-950/20 border border-red-900/40 text-red-400 text-xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* VIEW PANEL CONTROLS */}
      
      {/* 1. HISTORY VIEW INDEX */}
      {view === 'history' && (
        <div className="space-y-6 animate-fade-in" id="view-solver-history">
          {isLoading && analyses.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <RefreshCw className="w-8 h-8 text-[#DAA520] animate-spin mx-auto" />
              <p className="text-xs font-mono text-[#DAA520] uppercase tracking-widest">Querying strategic databases...</p>
            </div>
          ) : analyses.length === 0 ? (
            <div className="bg-[#050505] border border-white/5 rounded-2xl p-12 text-center space-y-6">
              <div className="w-16 h-16 rounded-full bg-[#DAA520]/5 border border-[#DAA520]/20 flex items-center justify-center mx-auto">
                <Briefcase className="w-8 h-8 text-[#DAA520]" strokeWidth={1.2} />
              </div>
              <div className="space-y-2">
                <h3 className="text-base font-mono uppercase tracking-wider text-white">No Strategy Matrices Generated Yet</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto font-sans">
                  Generate your first fully personalized digital marketing matrix. Input your business niche parameters to activate J.A.R.V.I.S. scoring algorithms.
                </p>
              </div>
              <button
                onClick={() => setView('new-analysis')}
                className="px-5 py-2.5 bg-gradient-to-r from-[#B8860B] to-[#DAA520] hover:from-[#DAA520] hover:to-[#FFD700] text-black font-mono font-bold rounded-lg text-xs tracking-widest uppercase transition cursor-pointer"
                id="btn-solver-new-center"
              >
                + Generate First Growth Matrix
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {analyses.map((a) => (
                <div
                  key={a.id}
                  onClick={() => handleLoadAnalysis(a.id)}
                  className="bg-[#0C0C0C] border border-white/5 hover:border-[#DAA520]/30 rounded-xl p-5 cursor-pointer transition flex flex-col justify-between space-y-4 group relative overflow-hidden"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-mono text-[#DAA520] uppercase">FORM-GENERATED</span>
                      <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {new Date(a.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-white uppercase font-sans group-hover:text-[#DAA520] transition">
                      {a.business_info.name}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      Industry Niche: {a.business_info.industry} &bull; Target Budget: {a.business_info.monthlyBudget}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-slate-500">
                    <span>JARVIS Confidence: <strong className="text-emerald-400 font-bold">{a.confidence_score}%</strong></span>
                    <span className="text-slate-400 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      View Strategy &rarr;
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. NEW ANALYSIS FORM */}
      {view === 'new-analysis' && (
        <div className="animate-fade-in" id="view-solver-new-form">
          <MarketingSolverForm 
            onSubmit={handleCreateAnalysis} 
            isLoading={isLoading} 
          />
        </div>
      )}

      {/* 3. CORE ACTIVE STRATEGY DASHBOARD VIEW */}
      {view === 'dashboard' && activeAnalysis && (
        <div className="animate-fade-in" id="view-solver-dashboard">
          <MarketingSolverDashboard
            analysis={activeAnalysis}
            painPoints={painPoints}
            formulas={formulas}
            solutions={solutions}
            campaigns={campaigns}
            tasks={tasks}
            handoffs={handoffs}
            terminalCommands={terminalCommands}
            onRefresh={() => handleLoadAnalysis(activeAnalysis.id)}
            onAddTask={handleCreateCustomTask}
            onTriggerHandoff={handleTriggerAgentHandoff}
            onBackToHistory={() => setView('history')}
          />
        </div>
      )}

      {/* 4. LEGACY SINGLE PAIN GENERATOR (100% Backward Compatible) */}
      {view === 'legacy' && (
        <div className="space-y-6 animate-fade-in" id="view-solver-legacy-panel">
          <div className="border-l-4 border-amber-500 pl-4">
            <h3 className="text-sm font-mono uppercase text-amber-500 font-bold">LEGACY J.A.R.V.I.S. HOOK &amp; LANDING PAGE PERSUASION REFACTORER</h3>
            <p className="text-xs text-slate-400 mt-1">This tool remains active in your workspace to execute isolated single-pain calculations instantly.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CONCRETE_PAIN_POINTS.map((pain) => {
              const isActive = selectedPain.id === pain.id;
              
              let alertIcon = <AlertTriangle className="w-4 h-4 text-amber-500" />;
              if (pain.threatLevel === 'CRITICAL') {
                alertIcon = <Flame className="w-4 h-4 text-red-500 animate-pulse" />;
              }

              return (
                <div 
                  key={pain.id}
                  onClick={() => {
                    setSelectedPain(pain);
                    setLegacyInputVal(pain.defaultInput);
                    setLegacyContextVal(pain.defaultContext);
                    setLegacySolution(null);
                  }}
                  className={`border rounded-xl p-4 cursor-pointer transition flex flex-col justify-between space-y-3 ${
                    isActive 
                      ? 'border-[#DAA520] bg-slate-950/40 shadow-md' 
                      : 'border-white/5 bg-[#0C0C0C] hover:border-white/10'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[8px] font-mono text-slate-500 uppercase">{pain.category}</span>
                      <span className="text-[8px] font-mono text-red-400 font-bold">{pain.threatLevel} ID</span>
                    </div>
                    <div className="flex gap-1.5 items-center">
                      {alertIcon}
                      <h4 className="text-xs font-bold text-white truncate">{pain.title}</h4>
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-2">{pain.description}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interactive panel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 border border-white/5 rounded-xl bg-[#090909] divide-y lg:divide-y-0 lg:divide-x divide-white/5 overflow-hidden">
            <div className="lg:col-span-5 p-6 space-y-4">
              <span className="text-[10px] font-mono text-[#DAA520] uppercase font-bold">1. Refine Parameters</span>
              
              <form onSubmit={handleSolveLegacyProblem} className="space-y-4 text-xs font-mono">
                <div className="space-y-1">
                  <label className="text-[9px] text-slate-400 uppercase">{selectedPain.inputLabel}</label>
                  <textarea
                    rows={3}
                    value={legacyInputVal}
                    onChange={(e) => setLegacyInputVal(e.target.value)}
                    className="w-full bg-[#111] border border-white/10 rounded p-2 text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] text-slate-400 uppercase">{selectedPain.contextLabel}</label>
                  <input
                    type="text"
                    value={legacyContextVal}
                    onChange={(e) => setLegacyContextVal(e.target.value)}
                    className="w-full bg-[#111] border border-white/10 rounded p-2 text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-10 bg-gradient-to-r from-[#B8860B] to-[#DAA520] text-black font-bold text-xs uppercase tracking-wider rounded cursor-pointer transition flex items-center justify-center gap-1"
                >
                  {isLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  Deploy J.A.R.V.I.S. Solution
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 p-6 bg-black flex flex-col justify-between">
              <div className="space-y-3">
                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">2. Solution Preview</span>
                
                {legacySolution ? (
                  <div className="bg-[#050505] border border-white/5 rounded p-4 text-[11px] text-slate-300 leading-relaxed font-mono whitespace-pre-wrap max-h-[250px] overflow-y-auto">
                    {legacySolution}
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-600 text-[11px] font-mono">
                    <HelpCircle className="w-8 h-8 text-slate-700 mx-auto mb-2" />
                    Waiting to process strategic parameters...
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
