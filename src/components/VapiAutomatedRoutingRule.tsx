import { useState, useEffect } from 'react';
import { 
  PhoneCall, 
  Zap, 
  CheckCircle2, 
  ArrowRight, 
  Settings, 
  Sparkles, 
  Play, 
  Pause, 
  Activity, 
  ShieldAlert, 
  Bot, 
  Flame, 
  ListFilter,
  Check,
  ChevronDown,
  ChevronUp,
  RotateCw,
  Clock,
  PhoneForwarded,
  Layers,
  FileText
} from 'lucide-react';
import { Lead, VapiRoutingRule, VapiRoutingExecutionLog } from '../types';

interface VapiAutomatedRoutingRuleProps {
  leads: Lead[];
  onUpdateLead?: (updatedLead: Lead) => void;
  onNavigateToVapi?: () => void;
  onRuleExecuted?: (routedCount: number) => void;
}

export default function VapiAutomatedRoutingRule({
  leads,
  onUpdateLead,
  onNavigateToVapi,
  onRuleExecuted
}: VapiAutomatedRoutingRuleProps) {
  const [rule, setRule] = useState<VapiRoutingRule>({
    id: 'rule_extreme_vapi',
    name: "Auto-Route 'Extreme' Priority Leads → Vapi Voice Sales Center",
    description: "Autonomous routing rule: Identifies leads with 'Extreme' priority (Opportunity score ≥ 90 / critical digital deficiencies) and pushes them directly into Vapi AI Voice Sales Center for immediate AI SDR phone follow-up.",
    triggerPriority: 'Extreme',
    minScore: 90,
    destination: 'vapi-voice-sales-center',
    action: 'immediate_call',
    salesGoal: 'Immediate follow-up for Extreme Priority prospect: Qualify urgency, highlight digital gaps, and book demo consultation',
    autoRouteOnDiscovery: true,
    enabled: true,
    requiresPhone: true,
    totalRouted: 0,
    createdAt: new Date().toISOString(),
    logs: []
  });

  const [isLoadingRule, setIsLoadingRule] = useState<boolean>(true);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  const [executionMessage, setExecutionMessage] = useState<string | null>(null);
  const [isSuccessMessage, setIsSuccessMessage] = useState<boolean>(true);
  const [showLogDrawer, setShowLogDrawer] = useState<boolean>(false);

  // Editable settings in modal
  const [tempSalesGoal, setTempSalesGoal] = useState<string>(rule.salesGoal);
  const [tempAutoRouteOnDiscovery, setTempAutoRouteOnDiscovery] = useState<boolean>(rule.autoRouteOnDiscovery);
  const [tempMinScore, setTempMinScore] = useState<number>(rule.minScore);

  // Fetch initial rule from server or fallback to local
  useEffect(() => {
    let isMounted = true;
    const loadRule = async () => {
      try {
        const res = await fetch('/api/voice/routing-rules');
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.activeRule && isMounted) {
            setRule(data.activeRule);
            setTempSalesGoal(data.activeRule.salesGoal);
            setTempAutoRouteOnDiscovery(data.activeRule.autoRouteOnDiscovery);
            setTempMinScore(data.activeRule.minScore || 90);
          }
        }
      } catch (err) {
        console.warn('[VapiAutomatedRoutingRule] Fallback to local rule state:', err);
      } finally {
        if (isMounted) setIsLoadingRule(false);
      }
    };
    loadRule();
    return () => { isMounted = false; };
  }, []);

  // Sync rule enabled status
  const toggleRuleActive = async () => {
    const updatedRule = { ...rule, enabled: !rule.enabled };
    setRule(updatedRule);
    try {
      await fetch('/api/voice/routing-rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rule: updatedRule })
      });
      localStorage.setItem('vapi_routing_rule_enabled', String(updatedRule.enabled));
    } catch (err) {
      console.error('[Toggle Rule Error]:', err);
    }
  };

  // Helper to check if a lead matches 'Extreme' priority
  const isExtremePriorityLead = (lead: Lead) => {
    const priority = (lead.aiOpportunities?.priority || (lead as any).priority || '').toString().toLowerCase();
    const score = lead.leadScoreValue || lead.opportunityScore || lead.aiOpportunities?.score || 0;
    return priority === 'extreme' || score >= (rule.minScore || 90);
  };

  // Filter extreme leads
  const extremeLeads = leads.filter(isExtremePriorityLead);
  const unroutedExtremeLeads = extremeLeads.filter(l => !l.vapiRouted && (l.phone || l.ownerPhone));
  const routedExtremeLeads = extremeLeads.filter(l => l.vapiRouted);

  // Execute routing rule now
  const handleExecuteRoutingRule = async () => {
    if (unroutedExtremeLeads.length === 0) {
      setExecutionMessage("All Extreme priority leads have already been routed to Vapi Voice Sales Center.");
      setIsSuccessMessage(true);
      setTimeout(() => setExecutionMessage(null), 5000);
      return;
    }

    setIsExecuting(true);
    setExecutionMessage(`Autonomous Router: Pushing ${unroutedExtremeLeads.length} Extreme priority leads to Vapi Voice Sales Center...`);
    setIsSuccessMessage(true);

    try {
      const res = await fetch('/api/voice/route-extreme-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leads: unroutedExtremeLeads,
          customGoal: rule.salesGoal,
          forceAll: false
        })
      });

      const data = await res.json();

      if (data.success) {
        setExecutionMessage(`Success! Routed ${data.routedCount} 'Extreme' priority leads directly to Vapi Voice Sales Center for immediate follow-up.`);
        setIsSuccessMessage(true);

        // Update local lead states
        if (onUpdateLead && Array.isArray(data.results)) {
          data.results.forEach((r: any) => {
            const originalLead = leads.find(l => l.id === r.leadId || l.name === r.businessName);
            if (originalLead) {
              const updated: Lead = {
                ...originalLead,
                vapiRouted: true,
                vapiCallId: r.callId,
                vapiStatus: 'in-progress',
                vapiRoutedAt: new Date().toISOString(),
                labels: [
                  ...(originalLead.labels || []).filter(lbl => lbl.id !== 'vapi-voice-routed'),
                  {
                    id: 'vapi-voice-routed',
                    name: 'Vapi Dispatched',
                    color: '#10b981',
                    bgClass: 'bg-emerald-500/15',
                    textClass: 'text-emerald-400',
                    borderClass: 'border-emerald-500/30',
                    description: 'Automated routing to Vapi AI Voice SDR completed'
                  }
                ]
              };
              onUpdateLead(updated);
            }
          });
        }

        if (data.rule) {
          setRule(data.rule);
        } else {
          setRule(prev => ({
            ...prev,
            totalRouted: (prev.totalRouted || 0) + (data.routedCount || 0),
            lastExecutedAt: new Date().toISOString()
          }));
        }

        if (onRuleExecuted) {
          onRuleExecuted(data.routedCount || 0);
        }
      } else {
        setExecutionMessage(data.error || 'Failed to complete automated routing.');
        setIsSuccessMessage(false);
      }
    } catch (err: any) {
      console.error('[Execute Rule Error]:', err);
      setExecutionMessage(`Routing error: ${err.message}`);
      setIsSuccessMessage(false);
    } finally {
      setIsExecuting(false);
      setTimeout(() => setExecutionMessage(null), 8000);
    }
  };

  // Save modified settings
  const handleSaveSettings = async () => {
    const updatedRule: VapiRoutingRule = {
      ...rule,
      salesGoal: tempSalesGoal,
      autoRouteOnDiscovery: tempAutoRouteOnDiscovery,
      minScore: tempMinScore
    };
    setRule(updatedRule);
    setShowSettingsModal(false);

    try {
      await fetch('/api/voice/routing-rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rule: updatedRule })
      });
      setExecutionMessage('Automated routing rule settings updated successfully.');
      setIsSuccessMessage(true);
      setTimeout(() => setExecutionMessage(null), 4000);
    } catch (err) {
      console.error('[Save Settings Error]:', err);
    }
  };

  return (
    <div className="bg-slate-950 border border-emerald-500/40 rounded-2xl p-5 shadow-2xl relative overflow-hidden transition-all duration-300">
      {/* Background ambient glow */}
      <div className="absolute top-0 right-0 w-96 h-40 bg-gradient-to-l from-emerald-500/10 via-indigo-500/5 to-transparent pointer-events-none rounded-tr-2xl" />

      {/* Top Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-4 relative z-10">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              Automated Routing Rule
            </span>

            {/* Rule Trigger Priority Pill */}
            <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-black uppercase bg-rose-500/20 text-rose-300 border border-rose-500/40 tracking-wider flex items-center gap-1.5 shadow-sm">
              <Flame className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
              Trigger: Extreme Priority (Score ≥ {rule.minScore})
            </span>

            {/* Destination Pill */}
            <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-bold uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 tracking-wider flex items-center gap-1.5">
              <PhoneForwarded className="w-3.5 h-3.5 text-indigo-400" />
              Destination: Vapi Voice Sales Center
            </span>

            {/* Live Status Switch */}
            <button
              onClick={toggleRuleActive}
              className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold transition flex items-center gap-1.5 cursor-pointer border ${
                rule.enabled 
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-sm shadow-emerald-500/20' 
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}
              title="Toggle Automated Routing Rule"
            >
              <span className={`w-2 h-2 rounded-full ${rule.enabled ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
              {rule.enabled ? 'ACTIVE & LISTENING' : 'RULE PAUSED'}
            </button>
          </div>

          <h2 className="text-base sm:text-lg font-black text-white tracking-tight flex items-center gap-2 font-mono">
            PUSH 'EXTREME' LEADS TO VAPI VOICE SALES CENTER
          </h2>
          <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">
            Autonomous routing engine evaluates discovered prospects in real-time. Any lead identified with 
            <span className="text-rose-300 font-semibold"> 'Extreme' priority </span> (conversion vulnerability score ≥ {rule.minScore}) is pushed directly to the Vapi Voice Sales Center where AI SDR Alex initiates immediate outbound phone follow-up.
          </p>
        </div>

        {/* Action Controls & Destination Link */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Run Rule Now Button */}
          <button
            onClick={handleExecuteRoutingRule}
            disabled={isExecuting || unroutedExtremeLeads.length === 0}
            className={`px-4 py-2.5 rounded-xl font-mono font-bold text-xs uppercase tracking-wide cursor-pointer transition shadow-lg flex items-center gap-2 ${
              unroutedExtremeLeads.length > 0 && !isExecuting
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-600/30'
                : 'bg-slate-850 text-slate-500 border border-slate-750 cursor-not-allowed opacity-75'
            }`}
            title="Execute rule on all pending Extreme priority leads"
          >
            {isExecuting ? (
              <>
                <RotateCw className="w-4 h-4 animate-spin text-emerald-300" />
                <span>Routing to Vapi...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 text-amber-300" />
                <span>Run Rule Now ({unroutedExtremeLeads.length})</span>
              </>
            )}
          </button>

          {/* Open Vapi Voice Sales Center Navigation */}
          {onNavigateToVapi && (
            <button
              onClick={onNavigateToVapi}
              className="px-3.5 py-2.5 rounded-xl bg-indigo-600/25 hover:bg-indigo-600/40 text-indigo-300 border border-indigo-500/40 font-mono font-bold text-xs uppercase tracking-wide cursor-pointer transition flex items-center gap-2 shadow-sm"
              title="Switch to Vapi Voice Sales Center to view active calls and transcripts"
            >
              <PhoneCall className="w-4 h-4 text-indigo-400" />
              <span>Open Vapi Voice Center</span>
              <ArrowRight className="w-3.5 h-3.5 text-indigo-400" />
            </button>
          )}

          {/* Settings Config Button */}
          <button
            onClick={() => setShowSettingsModal(true)}
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 font-mono cursor-pointer transition"
            title="Configure Rule Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Execution Feedback Notification Banner */}
      {executionMessage && (
        <div className={`mt-4 p-3.5 rounded-xl border text-xs font-mono flex items-center justify-between gap-3 animate-fadeIn ${
          isSuccessMessage 
            ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/40' 
            : 'bg-rose-950/40 text-rose-300 border-rose-500/40'
        }`}>
          <div className="flex items-center gap-2.5">
            {isSuccessMessage ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{executionMessage}</span>
          </div>
          {onNavigateToVapi && isSuccessMessage && (
            <button
              onClick={onNavigateToVapi}
              className="px-2.5 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-500/40 text-[11px] font-bold cursor-pointer transition shrink-0"
            >
              View in Vapi Voice Center &rarr;
            </button>
          )}
        </div>
      )}

      {/* Quick Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 font-mono text-[11px]">
        {/* Metric 1: Total Extreme Leads */}
        <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[9.5px] text-slate-400 block uppercase font-medium">Extreme Leads Detected</span>
            <strong className="text-base text-rose-300 font-black flex items-center gap-1.5 mt-0.5">
              <Flame className="w-4 h-4 text-rose-500" />
              {extremeLeads.length}
            </strong>
          </div>
          <span className="text-[9px] px-1.5 py-0.5 bg-rose-500/10 text-rose-400 rounded border border-rose-500/20">
            Score ≥ {rule.minScore}
          </span>
        </div>

        {/* Metric 2: Dispatched to Vapi */}
        <div className="bg-emerald-950/25 border border-emerald-500/30 p-3 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[9.5px] text-emerald-300/80 block uppercase font-medium">Routed to Vapi Center</span>
            <strong className="text-base text-emerald-400 font-black flex items-center gap-1.5 mt-0.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              {routedExtremeLeads.length}
            </strong>
          </div>
          <span className="text-[9px] px-1.5 py-0.5 bg-emerald-500/10 text-emerald-300 rounded border border-emerald-500/20">
            {extremeLeads.length > 0 ? `${Math.round((routedExtremeLeads.length / extremeLeads.length) * 100)}%` : '0%'}
          </span>
        </div>

        {/* Metric 3: Pending Outreach */}
        <div className="bg-indigo-950/25 border border-indigo-500/30 p-3 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[9.5px] text-indigo-300/80 block uppercase font-medium">Pending Voice Outreach</span>
            <strong className="text-base text-indigo-300 font-black flex items-center gap-1.5 mt-0.5">
              <Clock className="w-4 h-4 text-indigo-400" />
              {unroutedExtremeLeads.length}
            </strong>
          </div>
          {unroutedExtremeLeads.length > 0 ? (
            <span className="text-[9px] px-1.5 py-0.5 bg-indigo-500/20 text-indigo-200 rounded border border-indigo-500/30 animate-pulse">
              Ready
            </span>
          ) : (
            <span className="text-[9px] px-1.5 py-0.5 bg-slate-800 text-slate-400 rounded border border-slate-700">
              Clear
            </span>
          )}
        </div>

        {/* Metric 4: Auto-Dispatch Engine Mode */}
        <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[9.5px] text-slate-400 block uppercase font-medium">Discovery Auto-Dispatch</span>
            <strong className="text-xs text-slate-200 font-bold flex items-center gap-1.5 mt-1 font-mono">
              <Bot className="w-3.5 h-3.5 text-cyan-400" />
              {rule.autoRouteOnDiscovery ? 'Enabled (Automatic)' : 'Manual Batch Only'}
            </strong>
          </div>
          <button 
            onClick={() => setShowLogDrawer(!showLogDrawer)}
            className="text-[9px] px-2 py-1 bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white rounded border border-slate-700 cursor-pointer transition flex items-center gap-1 font-mono"
          >
            <FileText className="w-3 h-3 text-slate-400" />
            Logs ({rule.logs?.length || 0})
          </button>
        </div>
      </div>

      {/* Expandable Execution Logs Section */}
      {showLogDrawer && (
        <div className="mt-4 pt-4 border-t border-slate-800 space-y-2 font-mono text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              Autonomous Vapi Voice Routing Dispatch History
            </span>
            <button 
              onClick={() => setShowLogDrawer(false)}
              className="text-[10px] text-slate-500 hover:text-slate-300 transition"
            >
              Close
            </button>
          </div>

          {rule.logs && rule.logs.length > 0 ? (
            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 text-[11px]">
              {rule.logs.map((log: VapiRoutingExecutionLog) => (
                <div 
                  key={log.id} 
                  className="bg-slate-900/90 border border-slate-800 p-2 rounded-lg flex items-center justify-between gap-2 text-slate-300"
                >
                  <div className="flex items-center gap-2 truncate">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="font-bold text-white truncate max-w-[180px]">{log.businessName}</span>
                    <span className="text-slate-400 text-[10px]">({log.phone})</span>
                    <span className="text-rose-400 font-bold text-[9px] bg-rose-500/10 px-1 py-0.5 rounded border border-rose-500/20">
                      Score: {log.score}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-[10px] text-slate-500">
                    <span className="truncate max-w-[140px] text-indigo-400">{log.callId}</span>
                    <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-850 text-center text-slate-500 text-xs">
              No recent automated Vapi routing dispatches recorded.
            </div>
          )}
        </div>
      )}

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-750 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl font-sans text-left">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white font-mono flex items-center gap-2">
                <Settings className="w-4 h-4 text-emerald-400" />
                Configure Vapi Automated Routing Rule
              </h3>
              <button 
                onClick={() => setShowSettingsModal(false)}
                className="text-slate-400 hover:text-white transition font-mono text-sm"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs font-mono">
              {/* Trigger Threshold */}
              <div className="space-y-1.5">
                <label className="text-slate-300 font-bold block uppercase text-[10px]">
                  Opportunity Score Threshold for 'Extreme' Priority:
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="80"
                    max="98"
                    step="1"
                    value={tempMinScore}
                    onChange={(e) => setTempMinScore(Number(e.target.value))}
                    className="flex-1 accent-emerald-500 cursor-pointer"
                  />
                  <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20 text-sm">
                    ≥ {tempMinScore}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 font-sans">
                  Leads with deficiency score ≥ {tempMinScore} will automatically qualify as 'Extreme' priority.
                </p>
              </div>

              {/* Auto Route On Discovery Switch */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-white font-bold block">Autonomous Discovery Dispatch</span>
                  <span className="text-[10px] text-slate-400 font-sans">
                    Automatically trigger Vapi Voice call whenever a new Extreme lead is found
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setTempAutoRouteOnDiscovery(!tempAutoRouteOnDiscovery)}
                  className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition ${
                    tempAutoRouteOnDiscovery ? 'bg-emerald-600 justify-end' : 'bg-slate-800 justify-start'
                  }`}
                >
                  <div className="bg-white w-4 h-4 rounded-full shadow-md" />
                </button>
              </div>

              {/* Vapi Sales Goal */}
              <div className="space-y-1.5">
                <label className="text-slate-300 font-bold block uppercase text-[10px]">
                  Vapi AI SDR Calling Goal & Strategy:
                </label>
                <textarea
                  rows={3}
                  value={tempSalesGoal}
                  onChange={(e) => setTempSalesGoal(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-200 text-xs focus:border-emerald-500 focus:outline-none"
                  placeholder="Define the primary objective of the AI Voice call..."
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-800 font-mono">
              <button
                onClick={() => setShowSettingsModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveSettings}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition cursor-pointer shadow-lg shadow-emerald-600/30"
              >
                Save Rule Configuration
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
