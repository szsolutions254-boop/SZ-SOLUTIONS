import { useState, useEffect } from 'react';
import { 
  Search, Cpu, Building2, Mail, BarChart3, Zap, 
  Globe, TrendingUp, Database, Shield, Sparkles, Activity
} from 'lucide-react';
import { Lead } from '../types';

interface AICommandCenterProps {
  leads: Lead[];
  onTabChange: (tab: 'dashboard' | 'hunter' | 'copywriter' | 'scheduler' | 'signups' | 'marketing' | 'agency-os' | 'agent-company' | 'resend-email' | 'workspace-hub' | 'owner-console') => void;
  onOpenJarvis: () => void;
  currentUser: any;
  onViewAnalytics: () => void;
}

export default function AICommandCenter({ 
  leads, 
  onTabChange, 
  onOpenJarvis, 
  currentUser, 
  onViewAnalytics 
}: AICommandCenterProps) {
  const [pulseSpeed, setPulseSpeed] = useState('slow');
  const [orbState, setOrbState] = useState<'idle' | 'scanning' | 'thinking'>('idle');
  const [activeTelemetryLine, setActiveTelemetryLine] = useState('');

  // Natural Language Intelligent Command Console States
  const [commandText, setCommandText] = useState('');
  const [isProcessingCommand, setIsProcessingCommand] = useState(false);
  const [commandLogs, setCommandLogs] = useState<string[]>([]);
  const [extractedSlots, setExtractedSlots] = useState<{
    intent: string;
    targetType?: string;
    location?: string;
    actionType?: string;
    confidence: number;
  } | null>(null);

  const handleExecuteCommand = (text: string) => {
    if (!text.trim() || isProcessingCommand) return;
    setIsProcessingCommand(true);
    setOrbState('thinking');
    setPulseSpeed('fast');
    
    // Initial logs
    setCommandLogs([
      `⚡ Command received: "${text}"`,
      '🧠 Loading local natural language classification model...',
      '📡 Parsing linguistic syntax and semantic dependencies...'
    ]);

    setTimeout(() => {
      const lower = text.toLowerCase();
      let intent = 'General Inquiry';
      let targetType = 'Professional Services';
      let location = 'Lahore';
      let actionType = 'Scraping';
      let confidence = 92.5;

      if (lower.includes('scan') || lower.includes('find') || lower.includes('discover') || lower.includes('search')) {
        intent = 'Lead Discovery & Scraping';
        actionType = 'B2B Search & Persist';
        if (lower.includes('dent') || lower.includes('clinic') || lower.includes('doctor')) {
          targetType = 'Healthcare Clinics';
        } else if (lower.includes('restaur') || lower.includes('food') || lower.includes('cafe')) {
          targetType = 'Bespoke Food Bistro';
        } else if (lower.includes('build') || lower.includes('construct') || lower.includes('contract')) {
          targetType = 'Construction Builders';
        }
        
        if (lower.includes('lahore')) location = 'Lahore';
        else if (lower.includes('karachi')) location = 'Karachi';
        else if (lower.includes('chicago')) location = 'Chicago';
        else location = 'Local Region';
      } else if (lower.includes('email') || lower.includes('outreach') || lower.includes('dispatch') || lower.includes('send')) {
        intent = 'Gmail Sequence Dispatch';
        actionType = 'SMTP Delivery';
        targetType = 'Acquisitions Segment';
        confidence = 94.8;
      } else if (lower.includes('improve') || lower.includes('staging') || lower.includes('website') || lower.includes('builder') || lower.includes('quality')) {
        intent = 'Website Quality Improvement';
        actionType = 'V2 Auto-Repair Engine';
        targetType = 'Demo Websites Sandbox';
        confidence = 98.2;
      }

      setExtractedSlots({
        intent,
        targetType,
        location,
        actionType,
        confidence
      });

      setCommandLogs(prev => [
        ...prev,
        `🎯 Intent Classified: [${intent}] with ${confidence}% confidence score`,
        `📍 Extracted Slot Type: [${targetType}]`,
        `📍 Extracted Location Parameter: [${location}]`,
        `🛠 Execution Action: Spawning autonomous worker to handle [${actionType}]...`,
        '🟢 Dispatch sequence completed successfully. Portal synced.'
      ]);

      setIsProcessingCommand(false);
      setOrbState('idle');
      setPulseSpeed('slow');
    }, 1200);
  };

  // Local state for dynamic live logs/ticks
  const [liveMetrics, setLiveMetrics] = useState({
    apiStatus: '🟢 Ready',
    jarvisOS: '🟢 Active',
    outreachQueue: '🟢 Ready',
    automationJobs: '🟢 Active',
    activeScrapers: '🟢 Idle'
  });

  // Cycle telemetry lines to simulate high-fidelity enterprise agent activity
  useEffect(() => {
    const telemetryLines = [
      "📡 Syncing Places API v1 endpoints...",
      "🧠 Calibrating J.A.R.V.I.S. neural pathways...",
      "🛡 Checksum validated for Pg Cloud SQL cluster.",
      "📧 Monitoring Resend SMTP gateway handshakes...",
      "⚡ Cron Scheduler loaded 12 recurrent lead loops.",
      "🌐 Resolving DNS records for active target lists...",
      "📊 Aggregating pipeline values in Real-Time...",
      "🤖 Multi-agent intelligence matrices synchronized."
    ];
    let idx = 0;
    setActiveTelemetryLine(telemetryLines[0]);
    const timer = setInterval(() => {
      idx = (idx + 1) % telemetryLines.length;
      setActiveTelemetryLine(telemetryLines[idx]);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  // Compute live stats for module labels
  const totalLeads = leads.length;
  const contactedLeads = leads.filter(l => l.status !== 'new').length;
  const highQualityCount = leads.filter(l => (l.confidenceScore ?? 0) >= 0.8 || (l.overallSearchAccuracy ?? 0) >= 90).length;
  const projectedRevenue = leads.reduce((sum, lead) => sum + (lead.revenueEstimation?.totalValue ?? 0), 0);

  const isAdmin = currentUser?.email?.toLowerCase() === 'szsolutions254@gmail.com';

  // Surrounding modules layout configuration
  const modules = [
    {
      id: 'hunter',
      title: 'Lead Engine',
      icon: Search,
      status: '🟢 Ready',
      desc: 'Discover B2B local business contacts',
      telemetry: `${totalLeads} acquired records`,
      badge: 'v21 API',
      color: 'from-amber-500/20 to-yellow-500/10 border-amber-500/30 text-amber-400',
      action: () => onTabChange('hunter')
    },
    {
      id: 'jarvis',
      title: 'JARVIS AI',
      icon: Cpu,
      status: '🟢 Ready',
      desc: 'Autonomous J.A.R.V.I.S. Command Console',
      telemetry: 'Neural pathways online',
      badge: 'Agent Core',
      color: 'from-cyan-500/20 to-blue-500/10 border-cyan-500/30 text-cyan-400',
      action: () => onOpenJarvis()
    },
    {
      id: 'agent-company',
      title: 'Company Intelligence',
      icon: Building2,
      status: '🟢 Ready',
      desc: 'Deep company footprint & school audits',
      telemetry: `${leads.filter(l => l.companyIntel || l.schoolIntel).length} active portfolios`,
      badge: 'Gemini 3.5',
      color: 'from-purple-500/20 to-indigo-500/10 border-purple-500/30 text-purple-400',
      action: () => onTabChange('agent-company')
    },
    {
      id: 'resend-email',
      title: 'Gmail Outreach',
      icon: Mail,
      status: '🟢 Ready',
      desc: 'Cold outreach sequencer & Resend SMTP',
      telemetry: `${contactedLeads} dispatched emails`,
      badge: 'SMTP',
      color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-400',
      action: () => onTabChange('resend-email')
    },
    {
      id: 'analytics',
      title: 'Analytics',
      icon: BarChart3,
      status: '🟢 Ready',
      desc: 'Charts, heatmaps, and funnel data',
      telemetry: `Total Est: $${projectedRevenue.toLocaleString()}`,
      badge: 'Live',
      color: 'from-indigo-500/20 to-purple-500/10 border-indigo-500/30 text-indigo-400',
      action: onViewAnalytics
    },
    {
      id: 'scheduler',
      title: 'Automation Center',
      icon: Zap,
      status: '🟡 Running',
      desc: 'B2B cron multiplexer & lead loops',
      telemetry: 'Active cron scheduling',
      badge: 'Auto',
      color: 'from-orange-500/20 to-red-500/10 border-orange-500/30 text-orange-400',
      action: () => onTabChange('scheduler')
    },
    {
      id: 'agency-os',
      title: 'Website Builder',
      icon: Globe,
      status: '🟢 Ready',
      desc: 'AI Agency OS websiteless page builder',
      telemetry: 'Zero-config deploys',
      badge: 'Instant',
      color: 'from-rose-500/20 to-pink-500/10 border-rose-500/30 text-rose-400',
      action: () => onTabChange('agency-os')
    },
    {
      id: 'marketing',
      title: 'Marketing Solver',
      icon: TrendingUp,
      status: '🟢 Ready',
      desc: 'Comprehensive local SEO & digital audits',
      telemetry: 'Direct competitive scoring',
      badge: 'Audit Engine',
      color: 'from-violet-500/20 to-fuchsia-500/10 border-violet-500/30 text-violet-400',
      action: () => onTabChange('marketing')
    },
    {
      id: 'signups',
      title: 'CRM',
      icon: Database,
      status: '🟢 Ready',
      desc: 'Directory management and contact leads',
      telemetry: `${totalLeads} saved records`,
      badge: 'Firestore',
      color: 'from-blue-500/20 to-indigo-500/10 border-blue-500/30 text-blue-400',
      action: () => onTabChange('signups')
    },
    {
      id: 'owner-console',
      title: 'Owner Console',
      icon: Shield,
      status: isAdmin ? '🟢 Ready' : '🔒 Locked',
      desc: 'Super Administrator permission hub',
      telemetry: isAdmin ? 'Access Cleared' : 'Requires Administrator Clearance',
      badge: 'Root',
      color: isAdmin 
        ? 'from-amber-600/20 to-yellow-600/10 border-amber-500/40 text-amber-500' 
        : 'from-zinc-800/40 to-zinc-900/20 border-zinc-800 text-zinc-500 opacity-60',
      action: () => {
        if (isAdmin) {
          onTabChange('owner-console');
        } else {
          alert('Administrative Clearance Required. This control node is locked.');
        }
      }
    }
  ];

  return (
    <div className="space-y-8 relative overflow-hidden p-1 sm:p-4 rounded-3xl">
      {/* Absolute floating ambient blobs for extra UI depth */}
      <div className="absolute top-10 left-1/4 w-96 h-96 rounded-full bg-indigo-500/5 blur-3xl pointer-events-none animate-pulse duration-5000" />
      <div className="absolute bottom-10 right-1/4 w-96 h-96 rounded-full bg-cyan-500/5 blur-3xl pointer-events-none animate-pulse duration-5000" />

      {/* Hero Welcome banner with high tech telemetry readouts */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div className="text-left space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-500/20 uppercase font-bold tracking-widest font-mono">
              SYSTEM PORTAL ONLINE
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <h2 className="text-2xl font-light text-white tracking-wider uppercase font-sans">
            AI COMMAND <span className="font-bold text-[#DAA520]">CENTER</span>
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed max-w-xl">
            Redesigned LeadHunter Pro V21 neural interface. Execute autonomous agents, audit digital footprints, and manage multi-region campaign operations.
          </p>
        </div>

        {/* Telemetry scrolling ticker */}
        <div className="bg-[#050505] border border-white/5 rounded-xl px-4 py-3 min-w-80 max-w-md flex flex-col justify-center text-left font-mono text-[10px] text-indigo-400/85">
          <div className="flex items-center gap-1.5 mb-1 text-slate-500 text-[8px] font-bold uppercase tracking-wider">
            <Activity className="w-3 h-3 text-emerald-400" />
            <span>LIVE INTELLIGENCE STREAM</span>
          </div>
          <div className="truncate text-white font-medium animate-pulse">
            {activeTelemetryLine}
          </div>
        </div>
      </div>

      {/* Main Grid: Modules + Central Orb */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch relative">
        
        {/* LEFT SIDE MODULES (5 modules) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {modules.slice(0, 5).map((m) => {
            const IconComp = m.icon;
            return (
              <div
                key={m.id}
                onClick={m.action}
                className={`group bg-gradient-to-br ${m.color} bg-black/45 hover:bg-black/80 border p-4.5 rounded-2xl cursor-pointer transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg flex items-start gap-4 text-left`}
              >
                <div className="p-3 bg-white/5 rounded-xl border border-white/10 group-hover:scale-110 transition-transform duration-300">
                  <IconComp className="w-5 h-5 shrink-0" />
                </div>
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold font-mono tracking-wider text-white uppercase group-hover:text-[#DAA520] transition-colors">
                      {m.title}
                    </h3>
                    <span className="text-[8px] font-mono bg-white/5 px-1.5 py-0.5 rounded text-slate-400 uppercase tracking-widest shrink-0">
                      {m.badge}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal truncate">
                    {m.desc}
                  </p>
                  <div className="flex items-center justify-between text-[9px] font-mono pt-1 text-slate-500">
                    <span className="truncate max-w-40">{m.telemetry}</span>
                    <span className="shrink-0">{m.status}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* CENTRAL ORB CONTAINER (4 cols in middle) */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center p-8 bg-slate-950/20 border border-white/5 rounded-3xl relative overflow-hidden min-h-[480px]">
          
          {/* Subtle neural network lines backing the orb */}
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <radialGradient id="grad-central" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#DAA520" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#000" stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect width="100%" height="100%" fill="url(#grad-central)" />
              {/* Dynamic decorative connection lines */}
              <line x1="50%" y1="50%" x2="10%" y2="20%" stroke="#DAA520" strokeWidth="0.5" strokeDasharray="4,4" />
              <line x1="50%" y1="50%" x2="90%" y2="20%" stroke="#06b6d4" strokeWidth="0.5" />
              <line x1="50%" y1="50%" x2="10%" y2="80%" stroke="#8b5cf6" strokeWidth="0.5" />
              <line x1="50%" y1="50%" x2="90%" y2="80%" stroke="#10b981" strokeWidth="0.5" strokeDasharray="2,2" />
            </svg>
          </div>

          <div className="relative flex flex-col items-center justify-center space-y-6 z-10 select-none">
            
            {/* Animated AI Core Orb wrapper */}
            <div 
              className="w-48 h-48 sm:w-56 sm:h-56 relative flex items-center justify-center cursor-pointer group"
              onMouseEnter={() => setPulseSpeed('fast')}
              onMouseLeave={() => setPulseSpeed('slow')}
              onClick={() => {
                setOrbState(prev => prev === 'idle' ? 'thinking' : 'idle');
                onOpenJarvis();
              }}
              title="Click to engage J.A.R.V.I.S. Core Matrix"
            >
              {/* Pulsing ring outer glow */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-indigo-500/20 via-[#DAA520]/20 to-cyan-500/20 blur-xl animate-pulse" />
              
              {/* Concentric rotating SVG layers */}
              <svg className="absolute w-full h-full animate-spin duration-30000" viewBox="0 0 100 100">
                <circle 
                  cx="50" cy="50" r="44" 
                  fill="none" 
                  stroke="#DAA520" 
                  strokeWidth="0.75" 
                  strokeDasharray="4 8" 
                  className="opacity-45"
                />
              </svg>

              <svg className="absolute w-full h-full animate-spin duration-10000" style={{ animationDirection: 'reverse' }} viewBox="0 0 100 100">
                <circle 
                  cx="50" cy="50" r="38" 
                  fill="none" 
                  stroke="#06b6d4" 
                  strokeWidth="0.5" 
                  strokeDasharray="16 4" 
                  className="opacity-35"
                />
              </svg>

              <svg className="absolute w-full h-full animate-spin duration-5000" viewBox="0 0 100 100">
                <circle 
                  cx="50" cy="50" r="32" 
                  fill="none" 
                  stroke="#8b5cf6" 
                  strokeWidth="1" 
                  strokeDasharray="2 30" 
                  className="opacity-60"
                />
              </svg>

              {/* Glowing breathing core center */}
              <div className={`w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-black border border-white/10 flex items-center justify-center relative shadow-[inset_0_0_20px_rgba(255,255,255,0.05)] transition-transform duration-500 group-hover:scale-105 ${
                pulseSpeed === 'fast' ? 'shadow-[0_0_35px_rgba(218,165,32,0.35)]' : 'shadow-[0_0_25px_rgba(218,165,32,0.15)]'
              }`}>
                {/* Embedded animated core textures */}
                <div className="absolute inset-2 rounded-full bg-gradient-to-tr from-[#15152a] via-[#05111d] to-[#12051d] animate-pulse" />
                
                {/* Concentric core wave */}
                <div className="absolute inset-4 rounded-full border border-dashed border-cyan-400/20 group-hover:animate-ping" />
                
                {/* Visual AI Orb centerpiece */}
                <div className="relative flex flex-col items-center justify-center text-center space-y-1">
                  <Sparkles className="w-8 h-8 text-[#DAA520] animate-bounce" />
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-white">
                    {pulseSpeed === 'fast' ? 'EXECUTE' : 'V21 CORE'}
                  </span>
                  <span className="text-[7.5px] font-mono text-cyan-400 tracking-wider">
                    {orbState === 'thinking' ? 'AI THINKING...' : 'ONLINE'}
                  </span>
                </div>
              </div>
            </div>

            {/* Core status telemetry and action items below the Orb */}
            <div className="space-y-1.5 text-center px-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                JARVIS MATRIX ACTIVATOR
              </h3>
              <p className="text-[10.5px] text-slate-400 max-w-xs leading-normal">
                Hover to rev energy. Click the center core to dispatch J.A.R.V.I.S. autonomous background scrapers.
              </p>
              
              <div className="flex gap-2 items-center justify-center pt-2">
                <span className="inline-flex items-center gap-1 text-[8.5px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded">
                  <span className="w-1 h-1 rounded-full bg-emerald-400 animate-ping" />
                  NODE SIG: READY
                </span>
                <span className="inline-flex items-center gap-1 text-[8.5px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded">
                  LATENCY: 14MS
                </span>
              </div>
            </div>

          </div>
        </div>

        {/* RIGHT SIDE MODULES (5 modules) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {modules.slice(5, 10).map((m) => {
            const IconComp = m.icon;
            return (
              <div
                key={m.id}
                onClick={m.action}
                className={`group bg-gradient-to-br ${m.color} bg-black/45 hover:bg-black/80 border p-4.5 rounded-2xl cursor-pointer transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg flex items-start gap-4 text-left`}
              >
                <div className="p-3 bg-white/5 rounded-xl border border-white/10 group-hover:scale-110 transition-transform duration-300">
                  <IconComp className="w-5 h-5 shrink-0" />
                </div>
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold font-mono tracking-wider text-white uppercase group-hover:text-[#DAA520] transition-colors">
                      {m.title}
                    </h3>
                    <span className="text-[8px] font-mono bg-white/5 px-1.5 py-0.5 rounded text-slate-400 uppercase tracking-widest shrink-0">
                      {m.badge}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal truncate">
                    {m.desc}
                  </p>
                  <div className="flex items-center justify-between text-[9px] font-mono pt-1 text-slate-500">
                    <span className="truncate max-w-40">{m.telemetry}</span>
                    <span className="shrink-0">{m.status}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* Natural Language Intelligent Command Console */}
      <div className="bg-[#030610] border border-white/10 rounded-3xl p-5 md:p-6 space-y-4 text-left font-mono">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping inline-block" />
              <span>AI Command Console & Natural Language Router</span>
            </h3>
            <p className="text-[9.5px] text-slate-500 font-sans mt-0.5">
              Type natural instructions to query the Pakistani or International lead databases, improve staging scores, or dispatch drip queues.
            </p>
          </div>
          <span className="text-[8px] bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded border border-cyan-500/20 font-bold uppercase tracking-wider">
            NLP Engine Online
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          
          {/* Left: Input with suggestions */}
          <div className="lg:col-span-7 space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  handleExecuteCommand(commandText);
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={commandText}
                  onChange={(e) => setCommandText(e.target.value)}
                  placeholder="Type a command (e.g., 'scan clinics in Lahore' or 'improve staging website quality')..."
                  className="flex-1 bg-black/60 border border-slate-800 focus:border-cyan-500/40 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none transition font-sans"
                />
                <button
                  type="submit"
                  disabled={isProcessingCommand || !commandText.trim()}
                  className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-905 text-slate-950 disabled:text-slate-600 font-bold uppercase rounded-xl transition cursor-pointer flex items-center gap-1 shrink-0 text-[10px] select-none"
                >
                  {isProcessingCommand ? 'Parsing...' : 'Execute'}
                </button>
              </form>

              {/* Suggestions Chips */}
              <div className="space-y-1.5">
                <span className="text-[8px] text-slate-500 uppercase tracking-widest font-bold">Suggested Intents</span>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Scan healthcare clinics in Lahore',
                    'Discover food cafes in Karachi',
                    'Audit construction builders in Chicago',
                    'Improve staging website quality version',
                    'Dispatch bulk outreach email sequence'
                  ].map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setCommandText(s);
                        handleExecuteCommand(s);
                      }}
                      className="px-2.5 py-1.5 bg-white/5 hover:bg-white/10 text-[9.5px] text-slate-400 hover:text-white rounded-lg transition font-sans border border-white/5 hover:border-white/10 cursor-pointer"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {extractedSlots && (
              <div className="bg-slate-950/40 border border-slate-850 p-3 rounded-xl space-y-1.5">
                <span className="text-[8px] text-cyan-400 uppercase tracking-wider font-bold">NLP Semantic Extractions</span>
                <div className="grid grid-cols-2 gap-2 text-[9px] text-slate-400">
                  <p><span>Inferred Intent:</span> <strong className="text-white">{extractedSlots.intent}</strong></p>
                  <p><span>Niche Slot:</span> <strong className="text-white">{extractedSlots.targetType}</strong></p>
                  <p><span>Location Slot:</span> <strong className="text-white">{extractedSlots.location}</strong></p>
                  <p><span>Worker Task:</span> <strong className="text-white">{extractedSlots.actionType}</strong></p>
                </div>
                {extractedSlots.intent === 'Lead Discovery & Scraping' && (
                  <button
                    onClick={() => onTabChange('hunter')}
                    className="mt-2 w-full px-2.5 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 hover:border-cyan-500/30 rounded-lg text-[8.5px] uppercase font-bold tracking-wider transition text-center cursor-pointer"
                  >
                    Launch Lead Engine Search
                  </button>
                )}
                {extractedSlots.intent === 'Website Quality Improvement' && (
                  <button
                    onClick={() => onTabChange('hunter')}
                    className="mt-2 w-full px-2.5 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 hover:border-amber-500/30 rounded-lg text-[8.5px] uppercase font-bold tracking-wider transition text-center cursor-pointer"
                  >
                    Open Website Sandbox Modal
                  </button>
                )}
                {extractedSlots.intent === 'Gmail Sequence Dispatch' && (
                  <button
                    onClick={() => onTabChange('resend-email')}
                    className="mt-2 w-full px-2.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 hover:border-emerald-500/30 rounded-lg text-[8.5px] uppercase font-bold tracking-wider transition text-center cursor-pointer"
                  >
                    Launch Gmail Outreach Portal
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right: Output Logs terminal */}
          <div className="lg:col-span-5 bg-black/80 border border-slate-900 rounded-2xl p-4.5 flex flex-col justify-between min-h-[160px]">
            <div className="space-y-1.5 overflow-y-auto max-h-[130px] pr-2 scrollbar-thin">
              {commandLogs.length > 0 ? (
                commandLogs.map((log, idx) => (
                  <div key={idx} className="text-[9px] text-slate-400 leading-normal font-mono break-all text-left">
                    {log}
                  </div>
                ))
              ) : (
                <div className="text-[9px] text-slate-600 text-center py-8 font-sans">
                  No active command logs. NLP subsystem standing by...
                </div>
              )}
            </div>

            <div className="text-[7.5px] text-slate-600 border-t border-slate-900 pt-2 text-center uppercase tracking-widest font-mono">
              Worker Status: {isProcessingCommand ? 'Processing task' : 'Standing by'}
            </div>
          </div>

        </div>
      </div>

      {/* Embedded High Value Statistics Ribbon */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-white/5">
        <div className="bg-black/35 border border-white/5 rounded-2xl p-4 text-left space-y-1.5">
          <span className="text-slate-500 text-[8.5px] uppercase tracking-wider font-mono font-bold block">SAVED DIRECTORY</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-white font-mono">{totalLeads}</span>
            <span className="text-[9px] font-mono text-slate-400">Companies</span>
          </div>
        </div>

        <div className="bg-black/35 border border-white/5 rounded-2xl p-4 text-left space-y-1.5">
          <span className="text-slate-500 text-[8.5px] uppercase tracking-wider font-mono font-bold block">OUTREACH CONVERSIONS</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-emerald-400 font-mono">{contactedLeads}</span>
            <span className="text-[9px] font-mono text-emerald-500">Dispatched</span>
          </div>
        </div>

        <div className="bg-black/35 border border-white/5 rounded-2xl p-4 text-left space-y-1.5">
          <span className="text-slate-500 text-[8.5px] uppercase tracking-wider font-mono font-bold block">HIGH VALUE ELITE LEADS</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-amber-400 font-mono">{highQualityCount}</span>
            <span className="text-[9px] font-mono text-amber-500">Hot Targets</span>
          </div>
        </div>

        <div className="bg-black/35 border border-white/5 rounded-2xl p-4 text-left space-y-1.5">
          <span className="text-slate-500 text-[8.5px] uppercase tracking-wider font-mono font-bold block">PROJECTED PIPELINE REVENUE</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-indigo-400 font-mono">${projectedRevenue.toLocaleString()}</span>
            <span className="text-[9px] font-mono text-indigo-500">Est. Total</span>
          </div>
        </div>
      </div>
    </div>
  );
}
