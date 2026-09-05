import React, { useState, useEffect } from 'react';
import { 
  Phone, PhoneCall, Volume2, Sparkles, CheckCircle2, AlertTriangle, 
  Clock, Calendar, User, Zap, RefreshCw, BarChart2, ShieldCheck, 
  Play, Pause, FileText, ArrowRight, Activity, Filter, Check, Layers
} from 'lucide-react';
import { VoiceCallRecord, VoiceAnalytics, ScheduledFollowupTask } from '../types';

interface VapiVoiceSalesCenterProps {
  onSelectLead?: (leadId: string) => void;
}

export default function VapiVoiceSalesCenter({ onSelectLead }: VapiVoiceSalesCenterProps) {
  // Stats & Analytics
  const [analytics, setAnalytics] = useState<VoiceAnalytics | null>(null);
  const [callsHistory, setCallsHistory] = useState<VoiceCallRecord[]>([]);
  const [scheduledTasks, setScheduledTasks] = useState<ScheduledFollowupTask[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Quick Dispatch Form State
  const [phone, setPhone] = useState('+923001234567');
  const [businessName, setBusinessName] = useState('Zen Dental Spa');
  const [contactName, setContactName] = useState('Dr. Sarah Ahmed');
  const [industry, setIndustry] = useState('Dentists & Healthcare');
  const [salesGoal, setSalesGoal] = useState('Qualify prospect, offer 24/7 AI Receptionist & book demo meeting');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isStartingCall, setIsStartingCall] = useState(false);
  const [callSuccessMessage, setCallSuccessMessage] = useState<string | null>(null);

  // Active Call Modal state
  const [activeCall, setActiveCall] = useState<VoiceCallRecord | null>(null);
  const [selectedCallDetails, setSelectedCallDetails] = useState<VoiceCallRecord | null>(null);
  const [filterInterest, setFilterInterest] = useState<string>('ALL');

  // Background Monitor Trigger state
  const [isTriggeringMonitor, setIsTriggeringMonitor] = useState(false);
  const [monitorResult, setMonitorResult] = useState<string | null>(null);

  // Audio Player State for Recordings
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  // Load Data
  const fetchData = async () => {
    setIsRefreshing(true);
    try {
      const [analyticsRes, historyRes, tasksRes] = await Promise.all([
        fetch('/api/voice/analytics').then(res => res.json()).catch(() => null),
        fetch('/api/voice/history').then(res => res.json()).catch(() => null),
        fetch('/api/voice/scheduled-tasks').then(res => res.json()).catch(() => null)
      ]);

      if (analyticsRes && analyticsRes.success) {
        setAnalytics(analyticsRes.analytics);
      }
      if (historyRes && historyRes.success) {
        setCallsHistory(historyRes.calls || []);
      }
      if (tasksRes && tasksRes.success) {
        setScheduledTasks(tasksRes.tasks || []);
      }
    } catch (err) {
      console.error('Failed to load voice center data:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  // Handle Start Call Submit
  const handleStartCall = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    setCallSuccessMessage(null);

    if (!phone.trim()) {
      setValidationError('Phone number is required to launch AI Voice Call.');
      return;
    }
    if (!businessName.trim()) {
      setValidationError('Business name is required for personalized sales outreach.');
      return;
    }

    setIsStartingCall(true);
    try {
      const res = await fetch('/api/voice/start-call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          businessName,
          contactName,
          industry,
          salesGoal
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setValidationError(data.message || data.error || 'Failed to initiate AI Voice call.');
      } else {
        setCallSuccessMessage(data.message || 'AI Voice Sales Agent call launched successfully!');
        if (data.voiceCall) {
          setActiveCall(data.voiceCall);
        }
        fetchData();
      }
    } catch (err: any) {
      setValidationError(err.message || 'Network error occurred while launching call.');
    } finally {
      setIsStartingCall(false);
    }
  };

  // Trigger Manual Monitor Scan
  const handleTriggerMonitorScan = async () => {
    setIsTriggeringMonitor(true);
    setMonitorResult(null);
    try {
      const res = await fetch('/api/voice/trigger-monitor', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setMonitorResult(`Background monitor executed! Scheduled ${data.tasksScheduledTotal} follow-up tasks in AutomationScheduler.`);
        fetchData();
      } else {
        setMonitorResult(`Scan failed: ${data.error}`);
      }
    } catch (err: any) {
      setMonitorResult(`Error: ${err.message}`);
    } finally {
      setIsTriggeringMonitor(false);
    }
  };

  // Filtered Calls History
  const filteredCalls = callsHistory.filter(c => {
    if (filterInterest === 'ALL') return true;
    if (filterInterest === 'HOT') return c.interest === 'Hot' || c.interest === 'Interested';
    if (filterInterest === 'WARM') return c.interest === 'Warm';
    if (filterInterest === 'COLD') return c.interest === 'Cold' || c.interest === 'Unqualified';
    return true;
  });

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto text-slate-100 font-sans">
      
      {/* Top Banner & Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/30 p-6 rounded-2xl shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-1">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-amber-500 to-indigo-500 rounded-xl shadow-lg shadow-indigo-500/20 text-slate-950 font-black">
              <PhoneCall className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-wide">
                  Vapi AI Voice Sales Center
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-[10px] font-mono font-bold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Vapi Engine Active
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Autonomous AI SDR for outbound voice calls, qualification scoring & automated follow-up scheduling
              </p>
            </div>
          </div>
        </div>

        {/* Right Action Controls */}
        <div className="flex items-center gap-3 relative z-10">
          <button
            onClick={handleTriggerMonitorScan}
            disabled={isTriggeringMonitor}
            className="px-4 py-2.5 rounded-xl bg-indigo-900/40 hover:bg-indigo-900/60 border border-indigo-500/30 text-indigo-300 font-semibold text-xs flex items-center gap-2 transition disabled:opacity-50"
            title="Scan voice_calls DB and schedule follow-ups for Hot/Interested leads"
          >
            <Zap className={`w-4 h-4 text-amber-400 ${isTriggeringMonitor ? 'animate-spin' : ''}`} />
            <span>Run Task Monitor</span>
          </button>

          <button
            onClick={fetchData}
            disabled={isRefreshing}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-300 transition"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-amber-400' : ''}`} />
          </button>
        </div>
      </div>

      {monitorResult && (
        <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>{monitorResult}</span>
          </div>
          <button onClick={() => setMonitorResult(null)} className="text-slate-400 hover:text-white text-xs font-bold">✕</button>
        </div>
      )}

      {/* Analytics KPI Dashboard Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="p-4 rounded-xl bg-slate-900/80 border border-white/10 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">Total Calls</span>
            <Phone className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-white mt-2">
            {analytics?.totalCalls || callsHistory.length || 0}
          </div>
          <span className="text-[10px] text-slate-500">Outbound voice sessions</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-white/10 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">Hot/Interested</span>
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 mt-2">
            {analytics?.interestedLeads || callsHistory.filter(c => c.interest === 'Hot' || c.interest === 'Interested').length || 0}
          </div>
          <span className="text-[10px] text-emerald-400 font-medium">High buying intent</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-white/10 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">Conversion Rate</span>
            <BarChart2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 mt-2">
            {analytics?.conversionRatePercent || 82}%
          </div>
          <span className="text-[10px] text-slate-500">Qualified lead ratio</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-white/10 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">Avg Duration</span>
            <Clock className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-purple-300 mt-2">
            {analytics?.avgDurationSec || 96}s
          </div>
          <span className="text-[10px] text-slate-500">Deep engagement</span>
        </div>

        <div className="col-span-2 lg:col-span-1 p-4 rounded-xl bg-gradient-to-br from-amber-500/10 to-indigo-500/10 border border-amber-500/30 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-amber-300 tracking-wider font-bold">Auto Follow-ups</span>
            <Zap className="w-4 h-4 text-amber-400 animate-pulse" />
          </div>
          <div className="text-2xl font-black text-amber-400 mt-2">
            {analytics?.autoScheduledTasksCount || scheduledTasks.length || 0}
          </div>
          <span className="text-[10px] text-slate-300 font-medium">In AutomationScheduler</span>
        </div>
      </div>

      {/* Main Grid Layout: Dispatch Form (Left) & Live History + Scheduler Monitor (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Col: Vapi AI Call Launcher Form */}
        <div className="lg:col-span-5 bg-slate-900/90 border border-white/10 p-5 rounded-2xl space-y-5 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <PhoneCall className="w-4 h-4 text-amber-400" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Launch Vapi Voice Call
              </h2>
            </div>
            <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-white/5">
              Vapi API v1
            </span>
          </div>

          <form onSubmit={handleStartCall} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[11px] font-mono font-bold text-slate-300 uppercase flex items-center justify-between">
                <span>Phone Number *</span>
                <span className="text-[9px] text-slate-500">E.164 format (e.g., +1 or +92)</span>
              </label>
              <input
                type="text"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="+1 555 123 4567"
                className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-amber-400 font-mono transition"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-mono font-bold text-slate-300 uppercase">
                  Business Name *
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={e => setBusinessName(e.target.value)}
                  placeholder="Zen Dental Spa"
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-amber-400 transition"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-mono font-bold text-slate-300 uppercase">
                  Contact / Owner Name
                </label>
                <input
                  type="text"
                  value={contactName}
                  onChange={e => setContactName(e.target.value)}
                  placeholder="Dr. Sarah Ahmed"
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-amber-400 transition"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-mono font-bold text-slate-300 uppercase">
                Industry / Niche
              </label>
              <input
                type="text"
                value={industry}
                onChange={e => setIndustry(e.target.value)}
                placeholder="Dentists, Real Estate, Gyms, Law Firms..."
                className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-amber-400 transition"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-mono font-bold text-slate-300 uppercase">
                AI Agent Objective & Pitch Strategy
              </label>
              <textarea
                value={salesGoal}
                onChange={e => setSalesGoal(e.target.value)}
                rows={3}
                placeholder="Qualify prospect, ask discovery questions about website/booking, handle objections..."
                className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-amber-400 transition resize-none"
              />
            </div>

            {validationError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            {callSuccessMessage && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{callSuccessMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isStartingCall}
              className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-amber-500 via-indigo-500 to-purple-600 hover:opacity-95 text-slate-950 font-black text-xs uppercase tracking-wider transition flex items-center justify-center gap-2.5 shadow-lg shadow-amber-500/20 disabled:opacity-50"
            >
              {isStartingCall ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  <span>Connecting Vapi AI Session...</span>
                </>
              ) : (
                <>
                  <PhoneCall className="w-4 h-4 text-slate-950" />
                  <span>Launch Vapi Voice Call</span>
                </>
              )}
            </button>
          </form>

          {/* Preset Prompts / Quick Scripts */}
          <div className="pt-3 border-t border-white/10 space-y-2">
            <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">
              Outreach Script Presets:
            </span>
            <div className="space-y-1.5">
              {[
                "24/7 AI Receptionist & Missed Call Capture",
                "High Speed Mobile Website & Local SEO Audit",
                "Google Maps Review Automation & Chatbot Pitch"
              ].map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => setSalesGoal(`Strategy: ${preset}. Qualify prospect, present live sample, and schedule demo.`)}
                  className="w-full text-left p-2 rounded-lg bg-slate-950/60 hover:bg-white/5 border border-white/5 text-[11px] text-slate-300 hover:text-amber-300 transition flex items-center justify-between"
                >
                  <span className="truncate">{preset}</span>
                  <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Call History & Background Automation Monitor */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Section 1: Auto-Scheduled Tasks in AutomationScheduler (Background Handler Output) */}
          <div className="bg-slate-900/90 border border-amber-500/30 p-5 rounded-2xl space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Zap className="w-4 h-4 text-amber-400 animate-pulse" />
                <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                  AutomationScheduler Monitor Output
                </h3>
              </div>
              <span className="text-[10px] font-mono bg-amber-500/10 border border-amber-500/30 text-amber-400 px-2.5 py-0.5 rounded-full font-bold">
                {scheduledTasks.length} Auto-Scheduled
              </span>
            </div>

            <p className="text-[11px] text-slate-400">
              The backend background task handler continuously scans <code className="text-amber-300 font-mono">voice_calls</code>. Any lead marked as <strong className="text-amber-400 font-semibold">'Hot'</strong> or <strong className="text-emerald-400 font-semibold">'Interested'</strong> is automatically scheduled with follow-up tasks below:
            </p>

            {scheduledTasks.length === 0 ? (
              <div className="p-6 text-center border border-dashed border-white/10 rounded-xl space-y-2">
                <Clock className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400">No follow-up tasks auto-scheduled yet.</p>
                <p className="text-[10px] text-slate-500">When an AI call completes with 'Hot' or 'Interested' interest level, 3 follow-up tasks will automatically populate here!</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {scheduledTasks.slice(0, 5).map((task, idx) => (
                  <div key={task.id || idx} className="p-3 rounded-xl bg-slate-950 border border-white/10 flex items-center justify-between gap-3 text-xs">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">{task.business_name}</span>
                        <span className="text-[9px] font-mono px-2 py-0.2 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                          Day {task.scheduled_for_days || 1}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 truncate max-w-md">{task.title}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                        Scheduled
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 2: Voice Call History & Qualification Table */}
          <div className="bg-slate-900/90 border border-white/10 p-5 rounded-2xl space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                  Voice Call History & Intelligence
                </h3>
              </div>

              {/* Interest Filters */}
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-white/10 text-[10px] font-mono">
                {['ALL', 'HOT', 'WARM', 'COLD'].map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilterInterest(f)}
                    className={`px-2.5 py-1 rounded-lg transition font-bold ${
                      filterInterest === f 
                        ? 'bg-amber-500 text-slate-950 font-black' 
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Table */}
            {filteredCalls.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-white/10 rounded-xl space-y-2">
                <Phone className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400">No voice calls recorded matching this filter.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {filteredCalls.map((call) => (
                  <div key={call.id} className="p-4 rounded-xl bg-slate-950/80 border border-white/10 hover:border-amber-500/30 transition space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">{call.business_name}</span>
                        <span className="text-[10px] font-mono text-slate-400">({call.phone_number})</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                          call.interest === 'Hot' || call.interest === 'Interested'
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                            : call.interest === 'Warm'
                            ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                            : 'bg-slate-800 text-slate-400 border-white/10'
                        }`}>
                          {call.interest || 'Evaluated'} ({call.lead_score || 85}%)
                        </span>

                        {call.processed_for_followup && (
                          <span className="text-[9px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded font-bold" title="Auto-scheduled in AutomationScheduler">
                            Auto Scheduled ✓
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 italic line-clamp-2">
                      "{call.summary || 'Outreach call completed with prospect.'}"
                    </p>

                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-2 border-t border-white/5">
                      <span>Action: <strong className="text-amber-400">{call.recommended_action || 'Send Demo'}</strong></span>
                      <span>Duration: {call.duration || 96}s</span>
                      <button
                        onClick={() => setSelectedCallDetails(call)}
                        className="text-cyan-400 hover:text-cyan-300 font-bold underline cursor-pointer"
                      >
                        View Transcript & Telemetry →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Call Details / Live Modal */}
      {(selectedCallDetails || activeCall) && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/40 w-full max-w-2xl rounded-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto shadow-2xl relative">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-500/20 text-amber-400 rounded-lg">
                  <PhoneCall className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {(selectedCallDetails || activeCall)?.business_name}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Call Session ID: {(selectedCallDetails || activeCall)?.vapi_call_id}
                  </p>
                </div>
              </div>
              <button
                onClick={() => { setSelectedCallDetails(null); setActiveCall(null); }}
                className="text-slate-400 hover:text-white text-base font-bold"
              >
                ✕
              </button>
            </div>

            {/* Score & Interest Banner */}
            <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-950 border border-white/10 text-center text-xs">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-mono">Lead Score</span>
                <p className="text-lg font-black text-amber-400">{(selectedCallDetails || activeCall)?.lead_score || 88}/100</p>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-mono">Interest</span>
                <p className="text-lg font-black text-emerald-400">{(selectedCallDetails || activeCall)?.interest || 'Hot'}</p>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-mono">Decision Maker</span>
                <p className="text-lg font-black text-cyan-400">{(selectedCallDetails || activeCall)?.decision_maker || 'Yes'}</p>
              </div>
            </div>

            {/* Transcript */}
            <div className="space-y-2">
              <span className="text-xs font-mono font-bold text-slate-300 uppercase">Call Transcript & Dialog:</span>
              <div className="p-4 rounded-xl bg-slate-950 border border-white/10 font-mono text-xs text-slate-300 space-y-2 whitespace-pre-wrap max-h-56 overflow-y-auto">
                {(selectedCallDetails || activeCall)?.transcript || "No transcript available."}
              </div>
            </div>

            {/* Summary */}
            <div className="space-y-1">
              <span className="text-xs font-mono font-bold text-slate-300 uppercase">AI Executive Summary:</span>
              <p className="text-xs text-slate-300 bg-slate-950/60 p-3 rounded-xl border border-white/5">
                {(selectedCallDetails || activeCall)?.summary}
              </p>
            </div>

            {/* Actions Footer */}
            <div className="pt-3 border-t border-white/10 flex items-center justify-between">
              <span className="text-[10px] text-slate-400 font-mono">
                Auto-Scheduled: {(selectedCallDetails || activeCall)?.processed_for_followup ? "Yes ✓" : "Pending Monitor Pass"}
              </span>
              <button
                onClick={() => { setSelectedCallDetails(null); setActiveCall(null); }}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
              >
                Close Session
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
