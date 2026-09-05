import React, { useState } from 'react';
import { 
  TrendingUp, ShieldAlert, CheckCircle, HelpCircle, Terminal as TerminalIcon, 
  Send, ArrowRight, UserCheck, History, Settings, FileText, ClipboardList, 
  Sparkles, RefreshCw, Calculator, Hammer, Megaphone, Trash, Plus, Check,
  ExternalLink, Copy, CheckSquare, Square, Info, Shield, Layers, MessageSquare, AlertTriangle
} from 'lucide-react';
import { 
  MarketingAnalysis, MarketingPainPoint, MarketingSolution, 
  MarketingCampaign, MarketingTask, MarketingStrategyFormula, MarketingAgentHandoff 
} from './MarketingSolverTypes';
import MarketingTerminal from './MarketingTerminal';

interface MarketingSolverDashboardProps {
  analysis: MarketingAnalysis;
  painPoints: MarketingPainPoint[];
  formulas: MarketingStrategyFormula[];
  solutions: MarketingSolution[];
  campaigns: MarketingCampaign[];
  tasks: MarketingTask[];
  handoffs: MarketingAgentHandoff[];
  terminalCommands: any[];
  onRefresh: () => void;
  onAddTask: (title: string, description: string, assignedAgent: string, painPointId?: string) => Promise<void>;
  onTriggerHandoff: (painPointId: string, agentId: string, agentName: string, title: string, payload: any) => Promise<void>;
  onBackToHistory: () => void;
}

export default function MarketingSolverDashboard({
  analysis,
  painPoints,
  formulas,
  solutions,
  campaigns,
  tasks,
  handoffs,
  terminalCommands,
  onRefresh,
  onAddTask,
  onTriggerHandoff,
  onBackToHistory
}: MarketingSolverDashboardProps) {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [localTasks, setLocalTasks] = useState<MarketingTask[]>(tasks);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskAgent, setNewTaskAgent] = useState('CEO Agent');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  
  // Hand-off local states
  const [handoffLoading, setHandoffLoading] = useState<Record<string, boolean>>({});
  const [handoffSuccess, setHandoffSuccess] = useState<Record<string, boolean>>({});

  // Editable formula simulation states (to satisfy "editable assumptions")
  const [customTargetSales, setCustomTargetSales] = useState<number>(parseFloat(analysis.goals.targetSales) || 10);
  const [customCloseRate, setCustomCloseRate] = useState<number>(
    parseFloat(analysis.marketing_status.conversionRate.replace('%', '')) || 20
  );
  const [customPrice, setCustomPrice] = useState<number>(
    parseFloat(analysis.business_info.priceRange.replace(/[^0-9.]/g, '')) || 3000
  );

  const [copiedText, setCopiedText] = useState<Record<string, boolean>>({});

  // Trigger clipboard copy helper
  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(prev => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setCopiedText(prev => ({ ...prev, [key]: false }));
    }, 2000);
  };

  const handleToggleTaskStatus = (taskId: string) => {
    setLocalTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return { ...t, status: t.status === 'completed' ? 'pending' : 'completed' };
      }
      return t;
    }));
  };

  const handleCreateCustomTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    await onAddTask(newTaskTitle, newTaskDesc, newTaskAgent);
    setNewTaskTitle('');
    setNewTaskDesc('');
    setNewTaskAgent('CEO Agent');
    onRefresh(); // fetch newest list from backend
  };

  const handleHandoff = async (pp: MarketingPainPoint, agentId: string, agentName: string) => {
    const key = `${pp.id}-${agentId}`;
    setHandoffLoading(prev => ({ ...prev, [key]: true }));
    try {
      const matchCampaign = campaigns.find(c => c.pain_point_id === pp.id) || campaigns[0];
      const matchSolution = solutions.find(s => s.pain_point_id === pp.id) || solutions[0];

      const payload = {
        business_name: analysis.business_info.name,
        industry: analysis.business_info.industry,
        pain_point_title: pp.title,
        pain_point_category: pp.category,
        severity_score: pp.severity,
        priority_score: pp.priority_score,
        target_audience: analysis.target_audience.idealCustomerType,
        recommended_strategy: pp.recommended_solution,
        suggested_campaign: matchCampaign ? matchCampaign.name : "Custom Campaign",
        suggested_campaign_cta: matchCampaign ? matchCampaign.cta : "Join discovery call",
        suggested_kpi: pp.kpi,
        assigned_solution: matchSolution ? matchSolution.best_solution : pp.recommended_solution,
        required_approval_status: "Approved by Owner"
      };

      await onTriggerHandoff(
        pp.id,
        agentId,
        agentName,
        `CEO Directive: Optimize ${pp.title} via ${agentName}`,
        payload
      );

      setHandoffSuccess(prev => ({ ...prev, [key]: true }));
      setTimeout(() => {
        setHandoffSuccess(prev => ({ ...prev, [key]: false }));
      }, 5000);
    } catch (err) {
      console.error(err);
    } finally {
      setHandoffLoading(prev => ({ ...prev, [key]: false }));
    }
  };

  // Re-calculate growth formula projections dynamically based on interactive slider inputs
  const calculatedLeads = Math.ceil(customTargetSales / (customCloseRate / 100));
  const calculatedMeetings = Math.ceil(customTargetSales / 0.50);
  const calculatedOutreach = Math.ceil(calculatedMeetings / 0.10);
  const calculatedTraffic = Math.ceil(calculatedLeads / 0.02);
  const calculatedRevenue = customTargetSales * customPrice;

  // Tabs layout
  const tabs = [
    { id: 'overview', label: '1. Overview Situation' },
    { id: 'matrix', label: '2. Pain-Point Matrix' },
    { id: 'scoring', label: '3. Strategic Scoring' },
    { id: 'formulas', label: '4. Growth Formulas' },
    { id: 'solutions', label: '5. Tailored Solutions' },
    { id: 'campaigns', label: '6. Live Campaigns' },
    { id: 'action-plan', label: '7. Action Checklist' },
    { id: 'terminal', label: '8. Marketing Terminal' },
    { id: 'handoff', label: '9. Agent Handoffs' },
    { id: 'history', label: '10. Version Audit' },
    { id: 'settings', label: '11. Solver Settings' }
  ];

  return (
    <div className="space-y-6">
      
      {/* Overview Metric Banner Bar */}
      <div className="bg-[#0C0C0C] border border-white/5 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">ACTIVE CLIENT PROFILE</span>
          </div>
          <h2 className="text-2xl font-light text-white tracking-wider mt-1 uppercase">
            {analysis.business_info.name} <span className="font-bold text-[#DAA520]">Growth Matrix</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Industry Niche: <span className="text-slate-200 font-mono">{analysis.business_info.industry || 'General Business'}</span> &bull; 
            Timeline Target: <span className="text-slate-200 font-mono">{analysis.goals.timeline}</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-4 items-center">
          <div className="px-4 py-2 rounded-xl bg-[#0F0F0F] border border-white/5 flex flex-col items-center justify-center">
            <span className="text-[9px] font-mono text-slate-500 uppercase">J.A.R.V.I.S. CONFIDENCE</span>
            <span className="text-lg font-bold font-mono text-[#DAA520]">{analysis.confidence_score}%</span>
          </div>

          <div className="px-4 py-2 rounded-xl bg-[#0F0F0F] border border-white/5 flex flex-col items-center justify-center">
            <span className="text-[9px] font-mono text-slate-500 uppercase">IDENTIFIED PAIN POINTS</span>
            <span className="text-lg font-bold font-mono text-red-500">{painPoints.length}</span>
          </div>

          <button
            onClick={onBackToHistory}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl text-xs font-mono transition cursor-pointer flex items-center gap-1.5"
            id="btn-back-history-solver"
          >
            &larr; Strategy History
          </button>
        </div>
      </div>

      {/* Tabs Menu Navigation Grid */}
      <div className="overflow-x-auto border-b border-white/5 pb-2">
        <div className="flex gap-2 min-w-max">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2.5 rounded-xl text-[10px] font-mono uppercase tracking-wider transition cursor-pointer border ${
                activeTab === t.id 
                  ? 'bg-[#DAA520] text-black border-[#DAA520] font-bold shadow-[0_2px_10px_rgba(218,165,32,0.15)]' 
                  : 'bg-[#0A0A0A] text-slate-400 border-white/5 hover:text-white hover:bg-white/5'
              }`}
              id={`tab-solver-${t.id}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ACTIVE TAB CONTAINER PANEL */}
      <div className="bg-[#050505] border border-white/5 rounded-2xl p-6 sm:p-8 min-h-[500px]">

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-fade-in" id="panel-solver-overview">
            <div className="border-l-4 border-[#DAA520] pl-4">
              <h3 className="text-base font-mono uppercase tracking-wider text-[#DAA520] font-semibold">Executive Situation Audit</h3>
              <p className="text-sm text-slate-300 font-light mt-2 leading-relaxed">
                {analysis.goals.biggestProblem ? `Targeting Bottleneck: ${analysis.goals.biggestProblem}. ` : ''}
                An analysis was compiled using J.A.R.V.I.S. Solver pipelines. Below is the holistic strategic summary generated specifically for your unique industry footprints.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
              
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-[#0D0D0D] border border-white/5 rounded-xl p-6">
                  <h4 className="text-xs font-mono uppercase tracking-widest text-[#DAA520] mb-3">AI Deep Analysis Summary</h4>
                  <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line font-light">
                    {analysis.audit_logs[2] || "Analyzing conversions..."}
                    {"\n\n"}
                    Our models detect a misalignment between market trust indicators and direct user friction during scheduling. Given the price range target of {analysis.business_info.priceRange}, client validation cycles should transition towards zero-friction proofing and automated multi-touch follow-ups.
                  </p>
                </div>

                <div className="bg-[#0D0D0D] border border-white/5 rounded-xl p-6 space-y-3">
                  <h4 className="text-xs font-mono uppercase tracking-widest text-[#DAA520]">Strategic Goals Met</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-3 rounded-lg bg-white/5 border border-white/5">
                      <span className="text-[9px] font-mono text-slate-500 uppercase">MAIN GOAL</span>
                      <p className="text-xs text-white font-medium mt-1">{analysis.goals.mainGoal}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-white/5 border border-white/5">
                      <span className="text-[9px] font-mono text-slate-500 uppercase">TARGET MONTHLY REVENUE</span>
                      <p className="text-xs text-white font-medium mt-1 font-mono text-emerald-400">{analysis.goals.targetRevenueGoal}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Info Sidebar */}
              <div className="bg-[#0D0D0D] border border-white/5 rounded-xl p-6 space-y-4">
                <h4 className="text-xs font-mono uppercase tracking-widest text-[#DAA520]">Core Profile Snapshot</h4>
                
                <div className="space-y-3 text-[11px] font-mono">
                  <div className="flex justify-between py-1.5 border-b border-white/5">
                    <span className="text-slate-500">Business Model</span>
                    <span className="text-slate-300">{analysis.business_info.type}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-white/5">
                    <span className="text-slate-500">Service Area</span>
                    <span className="text-slate-300">{analysis.business_info.targetServiceArea || 'Global'}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-white/5">
                    <span className="text-slate-500">Stage</span>
                    <span className="text-slate-300 uppercase text-[#DAA520]">{analysis.business_info.businessStage}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-white/5">
                    <span className="text-slate-500">Team Size</span>
                    <span className="text-slate-300">{analysis.business_info.teamSize}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-white/5">
                    <span className="text-slate-500">Ad Spend Allocation</span>
                    <span className="text-slate-300">{analysis.marketing_status.adSpend}</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-500">Existing CRM System</span>
                    <span className="text-slate-300">{analysis.business_info.crmSystem || 'None'}</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: PAIN-POINT MATRIX */}
        {activeTab === 'matrix' && (
          <div className="space-y-6 animate-fade-in" id="panel-solver-matrix">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
              <div>
                <h3 className="text-base font-mono uppercase tracking-wider text-[#DAA520] font-semibold">The 24-Category Pain Point Matrix</h3>
                <p className="text-xs text-slate-400 mt-1">Identified and prioritized vulnerabilities specific to this enterprise profile.</p>
              </div>
            </div>

            <div className="space-y-4">
              {painPoints.map((pp, idx) => (
                <div 
                  key={pp.id} 
                  className="bg-[#0C0C0C] border border-white/5 hover:border-white/10 rounded-xl p-6 transition-all"
                >
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-white/5">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded bg-[#DAA520]/10 border border-[#DAA520]/30 text-[9px] font-mono text-[#DAA520]">
                          Category: {pp.category}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase tracking-wider ${
                          pp.priority_level === 'Critical' ? 'bg-red-950/40 border border-red-900/40 text-red-400' :
                          pp.priority_level === 'High' ? 'bg-orange-950/40 border border-orange-900/40 text-orange-400' :
                          pp.priority_level === 'Medium' ? 'bg-blue-950/40 border border-blue-900/40 text-blue-400' :
                          'bg-slate-900 border border-slate-700 text-slate-400'
                        }`}>
                          {pp.priority_level} Priority
                        </span>
                      </div>
                      <h4 className="text-sm font-semibold text-white tracking-wide mt-1.5">{pp.title}</h4>
                    </div>

                    <div className="flex items-center gap-3 bg-[#111] px-4 py-2 rounded-xl border border-white/5">
                      <div className="text-center">
                        <span className="text-[8px] font-mono text-slate-500 uppercase block">PRIORITY SCORE</span>
                        <span className={`text-sm font-bold font-mono ${
                          pp.priority_score >= 80 ? 'text-red-500' :
                          pp.priority_score >= 60 ? 'text-orange-400' :
                          'text-emerald-400'
                        }`}>{pp.priority_score}/100</span>
                      </div>
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 text-xs font-light">
                    <div className="space-y-2">
                      <p className="text-slate-400"><strong className="text-slate-200 font-mono font-normal">Evidence:</strong> {pp.evidence}</p>
                      <p className="text-slate-400"><strong className="text-slate-200 font-mono font-normal">Root Cause:</strong> {pp.root_cause}</p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-slate-400"><strong className="text-slate-200 font-mono font-normal">Financial Impact:</strong> <span className="text-red-400 font-mono">{pp.financial_cost}</span></p>
                      <p className="text-slate-400"><strong className="text-slate-200 font-mono font-normal">KPI:</strong> <span className="text-[#DAA520] font-mono">{pp.kpi}</span></p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <p className="text-[11px] text-slate-400 font-mono"><strong className="text-white font-normal">Next Action:</strong> {pp.recommended_action}</p>
                    <button
                      onClick={() => setActiveTab('handoff')}
                      className="px-3 py-1.5 bg-[#DAA520]/10 border border-[#DAA520]/20 hover:bg-[#DAA520]/20 text-[#DAA520] rounded-lg text-[10px] font-mono transition flex items-center gap-1 cursor-pointer"
                    >
                      Deploy via AI Agent <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: STRATEGIC SCORING */}
        {activeTab === 'scoring' && (
          <div className="space-y-6 animate-fade-in" id="panel-solver-scoring">
            <div className="border-l-4 border-[#DAA520] pl-4">
              <h3 className="text-base font-mono uppercase tracking-wider text-[#DAA520] font-semibold">Priority Scoring Methodology</h3>
              <p className="text-xs text-slate-400 mt-1">Mathematical prioritization protocol protecting local cash flow and marketing ROI.</p>
            </div>

            <div className="bg-[#0C0C0C] border border-white/5 rounded-xl p-6 space-y-4">
              <h4 className="text-xs font-mono uppercase tracking-widest text-[#DAA520]">The Scoring Formula</h4>
              
              <div className="bg-[#111] p-4 rounded-xl border border-white/5 font-mono text-xs text-slate-300 leading-relaxed text-center">
                <p className="font-bold text-white text-sm sm:text-base mb-2">
                  Priority Score = (Severity &times; 0.30) + (Revenue Impact &times; 0.30) + (Urgency &times; 0.20) + (Ease &times; 0.10) + (Confidence Normalized &times; 0.10)
                </p>
                <p className="text-[10px] text-slate-500">
                  Confidence score is scaled 0-100 (divided by 10 for normalization). Result is scaled to a final score out of 100.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                <div className="p-3 bg-white/5 border border-white/5 rounded-lg">
                  <span className="text-[9px] font-mono text-[#DAA520]">SEVERITY (30%)</span>
                  <p className="text-[11px] text-slate-400 mt-1">Measures the threat level of the problem on existing client retention or lead channels.</p>
                </div>
                <div className="p-3 bg-white/5 border border-white/5 rounded-lg">
                  <span className="text-[9px] font-mono text-[#DAA520]">REV IMPACT (30%)</span>
                  <p className="text-[11px] text-slate-400 mt-1">Direct correlation with active cash leakages, client drop-offs, or missed pipeline value.</p>
                </div>
                <div className="p-3 bg-white/5 border border-white/5 rounded-lg">
                  <span className="text-[9px] font-mono text-[#DAA520]">URGENCY (20%)</span>
                  <p className="text-[11px] text-slate-400 mt-1">Time sensitivity. How fast will this result in active attrition or ad account spend depletion.</p>
                </div>
                <div className="p-3 bg-white/5 border border-white/5 rounded-lg">
                  <span className="text-[9px] font-mono text-[#DAA520]">EASE &amp; CONFIDENCE (20%)</span>
                  <p className="text-[11px] text-slate-400 mt-1">Measures implementation speeds and certainty level of the growth tactics.</p>
                </div>
              </div>
            </div>

            {/* Score Threshold Table */}
            <div className="bg-[#0C0C0C] border border-white/5 rounded-xl p-6">
              <h4 className="text-xs font-mono uppercase tracking-widest text-[#DAA520] mb-3">Priority Action Levels</h4>
              
              <div className="space-y-2 font-mono text-xs">
                <div className="flex items-center justify-between p-2.5 rounded bg-red-950/10 border border-red-900/20 text-red-400">
                  <span>80 &ndash; 100 Score</span>
                  <span className="font-bold">CRITICAL &mdash; Solve Immediately (CEO Directive)</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded bg-orange-950/10 border border-orange-900/20 text-orange-400">
                  <span>60 &ndash; 79 Score</span>
                  <span className="font-bold">HIGH &mdash; Focus in immediate sprint cycle</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded bg-blue-950/10 border border-blue-900/20 text-blue-400">
                  <span>40 &ndash; 59 Score</span>
                  <span className="font-bold">MEDIUM &mdash; Plan for subsequent campaign deployment</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                  <span>0 &ndash; 39 Score</span>
                  <span className="font-bold">LOW &mdash; Backlog / minor configuration adjustment</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: GROWTH STRATEGY FORMULAS */}
        {activeTab === 'formulas' && (
          <div className="space-y-6 animate-fade-in" id="panel-solver-formulas">
            <div className="border-l-4 border-[#DAA520] pl-4 flex justify-between items-center w-full">
              <div>
                <h3 className="text-base font-mono uppercase tracking-wider text-[#DAA520] font-semibold">Interactive Growth Projections</h3>
                <p className="text-xs text-slate-400 mt-1">Modify strategic assumptions below to calculate required marketing volumes dynamically.</p>
              </div>
            </div>

            {/* Interactive sliders for assumptions */}
            <div className="p-6 bg-[#0C0C0C] border border-white/5 rounded-xl space-y-6">
              <h4 className="text-xs font-mono uppercase tracking-widest text-[#DAA520]">Interactive Sandbox (Adjust Assumptions)</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-mono text-slate-300">
                    <span>Target Sales / Month</span>
                    <span className="text-[#DAA520] font-bold">{customTargetSales}</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={customTargetSales}
                    onChange={(e) => setCustomTargetSales(parseInt(e.target.value))}
                    className="w-full accent-[#DAA520]"
                    id="slider-target-sales"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-mono text-slate-300">
                    <span>Close Rate Assumption</span>
                    <span className="text-[#DAA520] font-bold">{customCloseRate}%</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="90"
                    value={customCloseRate}
                    onChange={(e) => setCustomCloseRate(parseInt(e.target.value))}
                    className="w-full accent-[#DAA520]"
                    id="slider-close-rate"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-mono text-slate-300">
                    <span>Average Client Value</span>
                    <span className="text-[#DAA520] font-bold">${customPrice.toLocaleString()}</span>
                  </div>
                  <input
                    type="range"
                    min="500"
                    max="20000"
                    step="500"
                    value={customPrice}
                    onChange={(e) => setCustomPrice(parseInt(e.target.value))}
                    className="w-full accent-[#DAA520]"
                    id="slider-client-value"
                  />
                </div>
              </div>
            </div>

            {/* Formula output grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              
              <div className="bg-[#0C0C0C] border border-white/5 rounded-xl p-5 space-y-3">
                <div className="flex justify-between items-start">
                  <span className="px-2 py-0.5 rounded bg-[#DAA520]/10 border border-[#DAA520]/20 text-[8px] font-mono text-[#DAA520]">LEADS FORMULA</span>
                  <span className="text-[10px] font-mono text-slate-500">Target Benchmark: 15% - 25% CVR</span>
                </div>
                <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Required Leads</h4>
                <p className="text-[10px] text-slate-400 font-mono">Required Leads = Target Sales &divide; Close Rate</p>
                <div className="pt-2 flex items-baseline gap-2">
                  <span className="text-2xl font-bold font-mono text-[#DAA520]">{calculatedLeads}</span>
                  <span className="text-[10px] text-slate-500">Leads captured/mo</span>
                </div>
                <div className="text-[10px] bg-[#111] p-2.5 rounded border border-white/5 text-slate-400 leading-relaxed font-mono">
                  <span className="text-white block font-semibold mb-1">Gap &amp; Strategy Alignment:</span>
                  Needs a net increase of {calculatedLeads > 15 ? calculatedLeads - 15 : 0} qualified captures. Standard dental systems should deploy local map schema auditing.
                </div>
              </div>

              <div className="bg-[#0C0C0C] border border-white/5 rounded-xl p-5 space-y-3">
                <div className="flex justify-between items-start">
                  <span className="px-2 py-0.5 rounded bg-[#DAA520]/10 border border-[#DAA520]/20 text-[8px] font-mono text-[#DAA520]">MEETINGS FORMULA</span>
                  <span className="text-[10px] font-mono text-slate-500">Target Benchmark: 35% - 50% closing</span>
                </div>
                <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Required Meetings</h4>
                <p className="text-[10px] text-slate-400 font-mono">Required Meetings = Target Sales &divide; Meeting-to-Sale Rate</p>
                <div className="pt-2 flex items-baseline gap-2">
                  <span className="text-2xl font-bold font-mono text-white">{calculatedMeetings}</span>
                  <span className="text-[10px] text-slate-500">Consultations booked/mo</span>
                </div>
                <div className="text-[10px] bg-[#111] p-2.5 rounded border border-white/5 text-slate-400 leading-relaxed font-mono">
                  <span className="text-white block font-semibold mb-1">Gap &amp; Strategy Alignment:</span>
                  Requires securing {calculatedMeetings} medical slots. Ensure appointment booking widgets are backed by automated sms follow-ups.
                </div>
              </div>

              <div className="bg-[#0C0C0C] border border-white/5 rounded-xl p-5 space-y-3">
                <div className="flex justify-between items-start">
                  <span className="px-2 py-0.5 rounded bg-[#DAA520]/10 border border-[#DAA520]/20 text-[8px] font-mono text-[#DAA520]">OUTREACH FORMULA</span>
                  <span className="text-[10px] font-mono text-slate-500">Target Benchmark: 10% - 15% booking</span>
                </div>
                <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Required Outreach Volume</h4>
                <p className="text-[10px] text-slate-400 font-mono">Required Outreach Volume = Required Meetings &divide; Reply-to-Meeting Rate</p>
                <div className="pt-2 flex items-baseline gap-2">
                  <span className="text-2xl font-bold font-mono text-white">{calculatedOutreach}</span>
                  <span className="text-[10px] text-slate-500">Outbound touchpoints/mo</span>
                </div>
                <div className="text-[10px] bg-[#111] p-2.5 rounded border border-white/5 text-slate-400 leading-relaxed font-mono">
                  <span className="text-white block font-semibold mb-1">Gap &amp; Strategy Alignment:</span>
                  Requires compiling {calculatedOutreach} curated outbound targets. Send the finalized targets to Lead Personalization Outbox.
                </div>
              </div>

              <div className="bg-[#0C0C0C] border border-white/5 rounded-xl p-5 space-y-3">
                <div className="flex justify-between items-start">
                  <span className="px-2 py-0.5 rounded bg-[#DAA520]/10 border border-[#DAA520]/20 text-[8px] font-mono text-[#DAA520]">TRAFFIC FORMULA</span>
                  <span className="text-[10px] font-mono text-slate-500">Target Benchmark: 1.5% - 3% conversion</span>
                </div>
                <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Required Website Visitors</h4>
                <p className="text-[10px] text-slate-400 font-mono">Required Website Visitors = Required Leads &divide; Conversion Rate</p>
                <div className="pt-2 flex items-baseline gap-2">
                  <span className="text-2xl font-bold font-mono text-[#DAA520]">{calculatedTraffic}</span>
                  <span className="text-[10px] text-slate-500">Unique visitors/mo</span>
                </div>
                <div className="text-[10px] bg-[#111] p-2.5 rounded border border-white/5 text-slate-400 leading-relaxed font-mono">
                  <span className="text-white block font-semibold mb-1">Gap &amp; Strategy Alignment:</span>
                  Needs a net visitor target of {calculatedTraffic}. Implement Local Maps SEO program and optimized landing page header copy.
                </div>
              </div>

              <div className="bg-[#0C0C0C] border border-white/5 rounded-xl p-5 space-y-3 md:col-span-2">
                <div className="flex justify-between items-start">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-[8px] font-mono text-emerald-400">REVENUE PROJECTION FORMULA</span>
                  <span className="text-[10px] font-mono text-[#DAA520]">Est. ROMI Growth Target: &gt; 350%</span>
                </div>
                <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Projected Revenue Matrix</h4>
                <p className="text-[10px] text-slate-400 font-mono">Projected Revenue = Target Sales &times; Average Client Value</p>
                <div className="pt-2 flex items-baseline gap-2">
                  <span className="text-3xl font-bold font-mono text-emerald-400">${calculatedRevenue.toLocaleString()}</span>
                  <span className="text-xs text-slate-500">Projected billing / month</span>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 5: SOLUTIONS */}
        {activeTab === 'solutions' && (
          <div className="space-y-6 animate-fade-in" id="panel-solver-solutions">
            <div className="border-l-4 border-[#DAA520] pl-4">
              <h3 className="text-base font-mono uppercase tracking-wider text-[#DAA520] font-semibold">Tailored Growth Solutions Map</h3>
              <p className="text-xs text-slate-400 mt-1">High-fidelity execution blueprints assigned to dedicated specialist AI agents.</p>
            </div>

            <div className="space-y-6">
              {solutions.map((sol, idx) => {
                const associatedPP = painPoints.find(p => p.id === sol.pain_point_id);
                return (
                  <div key={sol.id} className="bg-[#0C0C0C] border border-white/5 rounded-xl p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-white/5">
                      <div>
                        <span className="text-[9px] font-mono text-slate-500 uppercase block">SOLUTION blueprint FOR</span>
                        <h4 className="text-sm font-semibold text-white tracking-wide mt-0.5">
                          {associatedPP ? associatedPP.title : sol.problem}
                        </h4>
                      </div>
                      <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg flex items-center gap-1.5 text-xs font-mono text-slate-300">
                        <UserCheck className="w-3.5 h-3.5 text-[#DAA520]" />
                        <span>Assigned: {sol.assigned_agent}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                      
                      <div className="space-y-3 md:col-span-2">
                        <div>
                          <span className="text-[10px] font-mono text-[#DAA520] uppercase font-semibold">Best Solution Blueprint</span>
                          <p className="text-xs text-slate-300 font-light mt-1 leading-relaxed">{sol.best_solution}</p>
                        </div>
                        <div>
                          <span className="text-[10px] font-mono text-[#DAA520] uppercase font-semibold">Action Steps Sequence</span>
                          <ol className="list-decimal pl-4 space-y-1.5 text-xs text-slate-400 mt-1.5 font-light">
                            {sol.action_steps.map((step, sIdx) => (
                              <li key={sIdx}>{step}</li>
                            ))}
                          </ol>
                        </div>
                      </div>

                      <div className="bg-[#111] p-4 rounded-xl border border-white/5 space-y-3 font-mono">
                        <div className="space-y-1">
                          <span className="text-[9px] text-slate-500 block">REQUIRED STACK TOOLS</span>
                          <div className="flex flex-wrap gap-1.5">
                            {sol.required_tools.map((t, tIdx) => (
                              <span key={tIdx} className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[9px] text-slate-300">
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex justify-between py-1.5 border-b border-white/5 text-[10px]">
                          <span className="text-slate-500">Est. Time</span>
                          <span className="text-white">{sol.estimated_time}</span>
                        </div>
                        <div className="flex justify-between py-1.5 border-b border-white/5 text-[10px]">
                          <span className="text-slate-500">Cost Target</span>
                          <span className="text-white">{sol.cost_range}</span>
                        </div>
                        <div className="flex justify-between py-1.5 text-[10px]">
                          <span className="text-slate-500">Core KPI</span>
                          <span className="text-emerald-400 font-bold">{sol.kpi}</span>
                        </div>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 6: CAMPAIGNS */}
        {activeTab === 'campaigns' && (
          <div className="space-y-6 animate-fade-in" id="panel-solver-campaigns">
            <div className="border-l-4 border-[#DAA520] pl-4">
              <h3 className="text-base font-mono uppercase tracking-wider text-[#DAA520] font-semibold">High-Converting Campaigns Builder</h3>
              <p className="text-xs text-slate-400 mt-1">Direct-response campaign frameworks generated to solve corresponding pain points.</p>
            </div>

            <div className="space-y-6">
              {campaigns.map((camp, idx) => (
                <div key={camp.id} className="bg-[#0C0C0C] border border-white/5 rounded-xl p-6 space-y-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-white/5">
                    <div className="space-y-1">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-[8px] font-mono text-emerald-400 uppercase tracking-widest">
                        Objective: {camp.objective}
                      </span>
                      <h4 className="text-sm font-bold text-white tracking-wide mt-1">{camp.name}</h4>
                    </div>

                    <div className="bg-[#111] px-4 py-2 rounded-xl border border-white/5 font-mono text-[10px]">
                      <span className="text-slate-500 block">BUDGET ALLOCATION</span>
                      <span className="text-white font-bold">{camp.budget_recommendation}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs">
                    
                    <div className="lg:col-span-2 space-y-4">
                      <div className="p-4 bg-white/5 border border-white/5 rounded-xl space-y-3">
                        <h5 className="text-[10px] font-mono text-[#DAA520] uppercase font-semibold">The High-Converting Copy Hook</h5>
                        <div className="bg-[#070707] p-3 rounded-lg border border-white/5 relative font-serif text-xs italic text-slate-200">
                          &ldquo;{camp.hook}&rdquo;
                          <button
                            onClick={() => handleCopy(camp.hook, `hook-${camp.id}`)}
                            className="absolute right-2.5 top-2.5 p-1 bg-white/5 border border-white/10 text-slate-400 hover:text-white rounded cursor-pointer transition"
                            title="Copy Hook"
                          >
                            {copiedText[`hook-${camp.id}`] ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      <div className="p-4 bg-white/5 border border-white/5 rounded-xl space-y-3">
                        <h5 className="text-[10px] font-mono text-[#DAA520] uppercase font-semibold">Core Marketing Message &amp; CTA</h5>
                        <p className="text-xs text-slate-300 font-light leading-relaxed">{camp.core_message}</p>
                        <div className="bg-[#070707] p-3 rounded-lg border border-white/5 flex justify-between items-center text-xs font-mono text-slate-300">
                          <span>CTA: <strong className="text-white">{camp.cta}</strong></span>
                          <button
                            onClick={() => handleCopy(camp.cta, `cta-${camp.id}`)}
                            className="p-1 bg-white/5 border border-white/10 text-slate-400 hover:text-white rounded cursor-pointer transition"
                            title="Copy CTA"
                          >
                            {copiedText[`cta-${camp.id}`] ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      {/* Sequencer / Suggestion columns */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 bg-white/5 border border-white/5 rounded-xl space-y-2">
                          <h6 className="text-[9px] font-mono text-slate-400 uppercase font-semibold">Ad Creative Concepts</h6>
                          <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-400 font-light">
                            {camp.ad_creative_ideas.map((idea, iIdx) => (
                              <li key={iIdx}>{idea}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="p-4 bg-white/5 border border-white/5 rounded-xl space-y-2">
                          <h6 className="text-[9px] font-mono text-slate-400 uppercase font-semibold">Email Persuasion Sequence</h6>
                          <ol className="list-decimal pl-4 space-y-1 text-[11px] text-slate-400 font-light">
                            {camp.email_sequence.map((seq, sIdx) => (
                              <li key={sIdx}>{seq}</li>
                            ))}
                          </ol>
                        </div>
                      </div>
                    </div>

                    {/* Funnel Metrics Column */}
                    <div className="bg-[#111] p-5 rounded-xl border border-white/5 space-y-4 font-mono text-xs">
                      <div className="pb-2 border-b border-white/5">
                        <span className="text-[10px] text-[#DAA520] block font-bold">ESTIMATED TARGET FUNNEL</span>
                        <span className="text-[9px] text-slate-500">Based on baseline dental benchmarks</span>
                      </div>

                      <div className="space-y-2.5">
                        <div className="flex justify-between py-1.5 border-b border-white/5">
                          <span className="text-slate-500">Ad Impressions</span>
                          <span className="text-white font-bold">{camp.funnel_numbers.impressions}</span>
                        </div>
                        <div className="flex justify-between py-1.5 border-b border-white/5">
                          <span className="text-slate-500">Ad Clicks</span>
                          <span className="text-white font-bold">{camp.funnel_numbers.clicks}</span>
                        </div>
                        <div className="flex justify-between py-1.5 border-b border-white/5">
                          <span className="text-slate-500">Leads Generated</span>
                          <span className="text-white font-bold text-[#DAA520]">{camp.funnel_numbers.leads}</span>
                        </div>
                        <div className="flex justify-between py-1.5 border-b border-white/5">
                          <span className="text-slate-500">Meetings Booked</span>
                          <span className="text-white font-bold">{camp.funnel_numbers.meetings}</span>
                        </div>
                        <div className="flex justify-between py-1.5 border-b border-white/5">
                          <span className="text-slate-500">Sales Closed</span>
                          <span className="text-white font-bold text-emerald-400">{camp.funnel_numbers.sales}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Est. Revenue</span>
                          <span className="text-emerald-400 font-bold">{camp.funnel_numbers.revenue}</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-white/5 text-[9px] text-red-400 space-y-1">
                        <span className="text-slate-500 block uppercase">COMPLIANCE SECURITY NOTE</span>
                        <p className="leading-relaxed text-slate-400">{camp.compliance_notes || "Ensure proper double opt-in verification structures during messaging campaigns."}</p>
                      </div>
                    </div>

                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: ACTION CHECKLIST */}
        {activeTab === 'action-plan' && (
          <div className="space-y-6 animate-fade-in" id="panel-solver-checklist">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-white/5">
              <div>
                <h3 className="text-base font-mono uppercase tracking-wider text-[#DAA520] font-semibold">Persistent Implement Plan Checklist</h3>
                <p className="text-xs text-slate-400 mt-1">Cross off completed strategies or add custom action items below.</p>
              </div>
            </div>

            {/* Quick custom task builder form */}
            <form onSubmit={handleCreateCustomTask} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-[#0C0C0C] border border-white/5 rounded-xl">
              <input
                type="text"
                required
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Task summary... e.g., Audit Chicago dental local map citations"
                className="md:col-span-2 bg-[#111] border border-white/10 rounded-lg p-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520]"
                id="solver-new-task-title"
              />
              <select
                value={newTaskAgent}
                onChange={(e) => setNewTaskAgent(e.target.value)}
                className="bg-[#111] border border-white/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-[#DAA520]"
              >
                <option value="CEO Agent">CEO Agent</option>
                <option value="Lead Discovery Agent">Lead Discovery Agent</option>
                <option value="Website Builder Agent">Website Builder Agent</option>
                <option value="Campaign Agent">Campaign Agent</option>
              </select>
              <button
                type="submit"
                className="bg-gradient-to-r from-[#B8860B] to-[#DAA520] hover:from-[#DAA520] hover:to-[#FFD700] text-black font-mono font-bold py-2 px-4 rounded-lg text-xs cursor-pointer transition flex items-center justify-center gap-1"
                id="btn-solver-add-task"
              >
                <Plus className="w-4 h-4" /> Add Task
              </button>
            </form>

            <div className="space-y-2.5 mt-4">
              {localTasks.map((t) => (
                <div 
                  key={t.id} 
                  className={`flex items-start gap-4 p-4 rounded-xl border transition ${
                    t.status === 'completed' 
                      ? 'bg-emerald-950/5 border-emerald-900/20 opacity-60' 
                      : 'bg-[#0C0C0C] border-white/5 hover:border-white/10'
                  }`}
                >
                  <button
                    onClick={() => handleToggleTaskStatus(t.id)}
                    className="mt-0.5 text-[#DAA520] hover:text-white transition shrink-0 cursor-pointer"
                  >
                    {t.status === 'completed' ? (
                      <CheckSquare className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-600" />
                    )}
                  </button>

                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[8px] font-mono text-slate-400">
                        Agent: {t.assigned_agent}
                      </span>
                    </div>
                    <p className={`text-xs font-semibold text-white ${t.status === 'completed' ? 'line-through text-slate-500' : ''}`}>
                      {t.title}
                    </p>
                    <p className="text-[11px] text-slate-400 leading-relaxed font-light">{t.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 8: TERMINAL */}
        {activeTab === 'terminal' && (
          <div className="space-y-6 animate-fade-in text-slate-200" id="panel-solver-terminal">
            <div className="border-l-4 border-[#DAA520] pl-4 mb-4">
              <h3 className="text-base font-mono uppercase tracking-wider text-[#DAA520] font-semibold">The J.A.R.V.I.S. Command Terminal</h3>
              <p className="text-xs text-slate-400 mt-1">Execute direct console prompts to generate custom workflows, calculate parameters, or assign campaigns.</p>
            </div>

            {/* Embedded Terminal Component */}
            <MarketingTerminal 
              analysisId={analysis.id} 
              userId={analysis.user_id} 
              onTaskCreated={onRefresh}
            />
          </div>
        )}

        {/* TAB 9: AGENT HANDOFFS */}
        {activeTab === 'handoff' && (
          <div className="space-y-6 animate-fade-in" id="panel-solver-handoff">
            <div className="border-l-4 border-[#DAA520] pl-4">
              <h3 className="text-base font-mono uppercase tracking-wider text-[#DAA520] font-semibold">Agent Hand-off Portal</h3>
              <p className="text-xs text-slate-400 mt-1">Route approved strategy parameters to the AI Agent Company specialists to start campaign automation.</p>
            </div>

            <div className="space-y-4">
              {painPoints.map((pp) => {
                const isSent = handoffs.some(h => h.pain_point_id === pp.id);
                
                // Determine appropriate specialist AI agent based on category
                let targetAgentId = "ceo";
                let targetAgentName = "CEO Agent";

                if (pp.category.toLowerCase().includes('website') || pp.category.toLowerCase().includes('conversion')) {
                  targetAgentId = "website_builder";
                  targetAgentName = "Website Builder Agent";
                } else if (pp.category.toLowerCase().includes('outreach') || pp.category.toLowerCase().includes('lead')) {
                  targetAgentId = "outreach_personalized";
                  targetAgentName = "Outreach Personalization Agent";
                } else if (pp.category.toLowerCase().includes('ads') || pp.category.toLowerCase().includes('campaign')) {
                  targetAgentId = "campaign";
                  targetAgentName = "Campaign Agent";
                }

                const loadingKey = `${pp.id}-${targetAgentId}`;
                const isLoading = handoffLoading[loadingKey];
                const isSuccess = handoffSuccess[loadingKey];

                return (
                  <div key={pp.id} className="bg-[#0C0C0C] border border-white/5 rounded-xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-[#DAA520]/10 text-[8px] font-mono text-[#DAA520]">
                          Priority Score: {pp.priority_score}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">Category: {pp.category}</span>
                      </div>
                      <h4 className="text-xs font-semibold text-white mt-1">{pp.title}</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed max-w-2xl font-light">{pp.recommended_solution}</p>
                    </div>

                    <div className="shrink-0">
                      {isSent || isSuccess ? (
                        <div className="px-4 py-2 bg-emerald-950/30 border border-emerald-900/40 rounded-xl text-emerald-400 font-mono text-[10px] flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>Delivered to {targetAgentName}</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleHandoff(pp, targetAgentId, targetAgentName)}
                          disabled={isLoading}
                          className="px-4 py-2.5 bg-gradient-to-r from-[#B8860B] to-[#DAA520] hover:from-[#DAA520] hover:to-[#FFD700] text-black font-mono font-bold rounded-xl text-[10px] tracking-wider transition disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                        >
                          {isLoading ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              Routing...
                            </>
                          ) : (
                            <>
                              <Send className="w-3.5 h-3.5" />
                              Send to {targetAgentName}
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 10: HISTORY & VERSION AUDIT */}
        {activeTab === 'history' && (
          <div className="space-y-6 animate-fade-in" id="panel-solver-history">
            <div className="border-l-4 border-[#DAA520] pl-4">
              <h3 className="text-base font-mono uppercase tracking-wider text-[#DAA520] font-semibold">Strategic Logs &amp; Audit Trail</h3>
              <p className="text-xs text-slate-400 mt-1">Audit historic J.A.R.V.I.S. operations and version metrics.</p>
            </div>

            <div className="bg-[#0C0C0C] border border-white/5 rounded-xl p-6 space-y-4">
              <h4 className="text-xs font-mono uppercase tracking-widest text-[#DAA520]">System Operations Audit Ledger</h4>
              
              <div className="space-y-2 font-mono text-[10px]">
                {analysis.audit_logs.map((log, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 py-2 border-b border-white/5 last:border-0 text-slate-400 leading-relaxed">
                    <span className="text-[#DAA520] font-semibold select-none">[AUDIT]</span>
                    <span>{log}</span>
                  </div>
                ))}
                
                {handoffs.map((h, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 py-2 border-b border-white/5 last:border-0 text-emerald-400 leading-relaxed">
                    <span className="text-[#DAA520] font-semibold select-none">[HANDOFF]</span>
                    <span>Dispatched strategic context directive &quot;{h.task_title}&quot; to {h.agent_name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 11: SETTINGS */}
        {activeTab === 'settings' && (
          <div className="space-y-6 animate-fade-in" id="panel-solver-settings">
            <div className="border-l-4 border-[#DAA520] pl-4">
              <h3 className="text-base font-mono uppercase tracking-wider text-[#DAA520] font-semibold">Marketing Solver Configurations</h3>
              <p className="text-xs text-slate-400 mt-1">Configure diagnostic target benchmarks, compliance restrictions, and toggle AI features.</p>
            </div>

            <div className="bg-[#0C0C0C] border border-white/5 rounded-xl p-6 space-y-6 text-xs">
              <div className="space-y-4">
                <h4 className="text-xs font-mono uppercase tracking-widest text-[#DAA520]">Industry Target Conversion Benchmarks</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-mono text-slate-500 uppercase">Dental Invisalign Close Rate Target (%)</label>
                    <input
                      type="text"
                      disabled
                      value="22%"
                      className="w-full bg-[#111] border border-white/5 rounded-lg p-2 text-slate-400 font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-mono text-slate-500 uppercase">Standard Local Maps SEO Lead conversion (%)</label>
                    <input
                      type="text"
                      disabled
                      value="2.5%"
                      className="w-full bg-[#111] border border-white/5 rounded-lg p-2 text-slate-400 font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-white/5 pt-4 space-y-3">
                <h4 className="text-xs font-mono uppercase tracking-widest text-[#DAA520]">Compliance &amp; Policy Rules</h4>
                
                <div className="space-y-2.5 font-mono text-[10px] text-slate-400">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>Double opt-in verification required for WhatsApp automations</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>First-party cookie server proxy enabled on active landing pages (iOS 14 compliance)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>Dynamic CTA compliance filters active on high-ticket medical packages</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
