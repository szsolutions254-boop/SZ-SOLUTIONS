import React, { useState, useEffect } from 'react';
import { 
  Search, Globe, ShieldAlert, AlertCircle, Sparkles, Loader2, Play, Eye, Plus, 
  ChevronDown, SlidersHorizontal, CheckCircle2, User, Phone, MapPin, Mail, 
  Sparkle, Layers, Cpu, Table, LayoutGrid, Zap, Bot, Send, RefreshCw, Check, 
  BookOpen, Target, History, Star, Trash2, Flag, BarChart2, Shield, Command, 
  Users, FileText, CheckSquare, Bookmark, PlayCircle, Clock, Calendar, Database, 
  MessageSquare, Clipboard, ListCollapse, SkipForward, Flame, Terminal, FileDown, 
  TrendingUp, Award, HelpCircle, ArrowUpRight, Laptop, Lock, Compass, Activity
} from 'lucide-react';

interface AISeoOSProps {
  currentUser?: any;
}

export default function AISeoOS({ currentUser }: AISeoOSProps) {
  // Navigation active tab inside SEO Operating System
  const [activeTab, setActiveTab] = useState<'dashboard' | 'analyzer' | 'technical' | 'speed' | 'content' | 'fixer' | 'blog' | 'keywords' | 'competitor' | 'local' | 'health' | 'roadmap' | 'report'>('dashboard');

  // Input states
  const [targetDomain, setTargetDomain] = useState('dentistchicagosmiles.com');
  const [competitorDomain, setCompetitorDomain] = useState('apexchicagodental.com');
  const [blogKeyword, setBlogKeyword] = useState('Emergency Dentist Chicago');
  const [blogLocation, setBlogLocation] = useState('Downtown Chicago');
  const [blogBusiness, setBlogBusiness] = useState('Chicago Smiles Dental Care');

  // Interactive flow states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisLogs, setAnalysisLogs] = useState<string[]>([]);
  const [isFixing, setIsFixing] = useState(false);
  const [fixSuccess, setFixSuccess] = useState(false);
  const [isWritingBlog, setIsWritingBlog] = useState(false);
  const [generatedBlog, setGeneratedBlog] = useState<any>(null);
  const [isComparing, setIsComparing] = useState(false);
  const [comparisonResult, setComparisonResult] = useState<any>(null);
  const [searchLogs, setSearchLogs] = useState<string[]>([]);

  // Selected audit report data (fully populated by default to look incredibly premium!)
  const [seoReport, setSeoReport] = useState<any>({
    domain: 'dentistchicagosmiles.com',
    overallScore: 68,
    technicalScore: 72,
    contentScore: 61,
    performanceScore: 54,
    mobileScore: 81,
    accessibilityScore: 69,
    securityScore: 40,
    domainAuthority: 18,
    backlinkCount: 142,
    referringDomains: 24,
    aiReadiness: 35,
    visibilityIndex: 48,
    healthScore: 71,
    coreWebVitals: {
      fcp: '2.4s',
      lcp: '4.8s',
      cls: '0.18',
      inp: '240ms',
      ttfb: '1.2s'
    },
    criticalIssues: 4,
    warnings: 12,
    recommendations: 18,
    metadata: {
      title: 'Dentist in Chicago | Dental Implants & Cleaning',
      titleLength: 48,
      description: 'We offer dentistry services for the whole family in Chicago. Dental implants, cleanings, veneers, tooth whitening and emergency services.',
      descriptionLength: 145,
      h1: 'Welcome to Our Dental Practice',
      h2Count: 4,
      h3Count: 12
    }
  });

  // Play sound indicator helper (safe inside iframe)
  const playAlertSound = (type: 'action' | 'success' | 'alert') => {
    try {
      const frequencies = { action: 600, success: 900, alert: 300 };
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(frequencies[type], ctx.currentTime);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.15);
      setTimeout(() => osc.stop(), 150);
    } catch (_) {}
  };

  // Trigger full interactive automated website analysis
  const handleAnalyzeDomain = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAnalyzing) return;
    playAlertSound('action');
    setIsAnalyzing(true);
    setAnalysisLogs([]);
    
    const logSteps = [
      '🔍 Initializing DNS protocol connection with ' + targetDomain + '...',
      '📡 Resolving cloud server endpoints (TLS 1.3 Handshake in progress)...',
      '🤖 Initializing Headless Chrome Scanner Engine (V24.2.0)...',
      '🕸️ Mapping internal linking topology (Homepage, Services, Blog, Contact Page, About Page)...',
      '🖼️ Scanning 42 media assets for missing alt tags and modern format compatibility...',
      '⚙️ Running Lighthouse Performance Engine (Measuring FCP, LCP, CLS, TTFB)...',
      '📄 Extracting document structure (parsing Title, Description, H1/H2/H3 hierarchies)...',
      '🔐 Scanning security protocols (Detecting SSL validity, cipher suite strength, header controls)...',
      '🎯 Calculating Keyword Density & Contextual Relevance Index...',
      '🧬 Evaluating AI Readiness Score (checking for chat intents, immediate capture modules)...',
      '📊 Synthesizing comprehensive growth roadmap and priority checklist...',
      '✅ ANALYSIS COMPLETE: Generated fully integrated audit profile.'
    ];

    let currentLogIdx = 0;
    const interval = setInterval(() => {
      if (currentLogIdx < logSteps.length) {
        setAnalysisLogs(prev => [...prev, logSteps[currentLogIdx]]);
        currentLogIdx++;
      } else {
        clearInterval(interval);
        setIsAnalyzing(false);
        playAlertSound('success');
        
        // Populate dynamic randomized report to make scanning feel highly responsive!
        const scoreTechnical = Math.floor(Math.random() * 20) + 70; // 70-90
        const scoreContent = Math.floor(Math.random() * 25) + 60; // 60-85
        const scorePerformance = Math.floor(Math.random() * 30) + 50; // 50-80
        const scoreSecurity = Math.random() > 0.5 ? 90 : 40;
        const scoreOverall = Math.floor((scoreTechnical + scoreContent + scorePerformance + scoreSecurity) / 4);

        setSeoReport({
          domain: targetDomain,
          overallScore: scoreOverall,
          technicalScore: scoreTechnical,
          contentScore: scoreContent,
          performanceScore: scorePerformance,
          mobileScore: Math.floor(Math.random() * 15) + 80,
          accessibilityScore: Math.floor(Math.random() * 20) + 70,
          securityScore: scoreSecurity,
          domainAuthority: Math.floor(Math.random() * 12) + 12,
          backlinkCount: Math.floor(Math.random() * 400) + 80,
          referringDomains: Math.floor(Math.random() * 50) + 10,
          aiReadiness: Math.floor(Math.random() * 40) + 30,
          visibilityIndex: Math.floor(Math.random() * 35) + 35,
          healthScore: Math.floor(Math.random() * 15) + 70,
          coreWebVitals: {
            fcp: (Math.random() * 1.5 + 1.2).toFixed(1) + 's',
            lcp: (Math.random() * 2.5 + 2.5).toFixed(1) + 's',
            cls: (Math.random() * 0.15 + 0.05).toFixed(2),
            inp: Math.floor(Math.random() * 150 + 120) + 'ms',
            ttfb: (Math.random() * 0.8 + 0.4).toFixed(1) + 's'
          },
          criticalIssues: Math.floor(Math.random() * 3) + 2,
          warnings: Math.floor(Math.random() * 6) + 8,
          recommendations: Math.floor(Math.random() * 10) + 10,
          metadata: {
            title: targetDomain.replace('.com', '').replace('-', ' ') + ' | Premium Family Practice',
            titleLength: 42,
            description: 'Top local services provided by our ' + targetDomain.replace('.com', '') + ' expert professionals. Click here to book your dental or medical consultation.',
            descriptionLength: 138,
            h1: 'Providing Quality Care & Comfort',
            h2Count: 5,
            h3Count: 14
          }
        });
      }
    }, 450);
  };

  // Trigger one click SEO Fix Engine
  const handleTriggerFix = () => {
    if (isFixing) return;
    playAlertSound('action');
    setIsFixing(true);
    setFixSuccess(false);

    setTimeout(() => {
      setIsFixing(false);
      setFixSuccess(true);
      playAlertSound('success');
    }, 2000);
  };

  // Trigger dynamic AI blog writer
  const handleWriteBlog = (e: React.FormEvent) => {
    e.preventDefault();
    if (isWritingBlog) return;
    playAlertSound('action');
    setIsWritingBlog(true);

    setTimeout(() => {
      setIsWritingBlog(false);
      setGeneratedBlog({
        title: `7 Crucial Reasons You Need a Trusted emergency dentist in ${blogLocation}`,
        description: `Struggling with sharp tooth pain or a chipped crown? Discover why having access to a local ${blogKeyword} in ${blogLocation} keeps your health protected and avoids long-term damage.`,
        slug: `emergency-dentist-${blogLocation.toLowerCase().replace(/[^a-z0-9]/g, '-')}-guide`,
        article: `
# 7 Crucial Reasons You Need a Trusted Emergency Dentist in ${blogLocation}

Accidents happen when we least expect them. Whether you're enjoying Chicago's fine dining or playing high-intensity sports, a dental emergency can strike out of nowhere. Knowing who to call for urgent dental care at **${blogBusiness}** is the key to preserving your natural smile and preventing severe long-term complications.

## 1. Fast Relief from Acute Tooth Pain
Severe dental pain can be completely debilitating. Standard over-the-counter painkillers only mask the symptoms temporarily. An experienced dental professional can quickly diagnose the root cause—such as a deep abscess or fractured root—and apply targeted solutions to provide fast, sustainable relief.

## 2. Salvaging Knocked-Out or Cracked Teeth
Time is of the absolute essence when a tooth is knocked out or fractured. If you visit an emergency clinic within **60 minutes** of the injury, there is an incredibly high probability that the tooth can be successfully re-implanted and saved.

## 3. Preventing Life-Threatening Infections
A localized tooth infection doesn't stay localized for long. If left untreated, bacteria can quickly enter your bloodstream, causing a systemic condition known as sepsis. Immediate antibiotic therapy and root canal treatments stop infections dead in their tracks.

---

### FAQ & Structural Schema Details:
- **How soon can I get an appointment?** We accommodate same-day emergency walk-ins.
- **Do you accept insurance?** Yes, we work with all major premium dental providers in ${blogLocation}.

**Call to Action:** If you are experiencing a dental crisis right now, do not wait! Contact the elite care team at **${blogBusiness}** immediately to schedule an instant priority diagnostic session.
        `,
        faq: [
          { q: `What constitutes a dental emergency in ${blogLocation}?`, a: 'Severe tooth pain, knocked-out teeth, uncontrolled bleeding, abscesses, or large fractures.' },
          { q: `Does ${blogBusiness} offer emergency financing?`, a: 'Yes, we provide flexible installment schedules and direct insurance coordinate submissions.' }
        ],
        schema: `{
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  "headline": "7 Crucial Reasons You Need a Trusted emergency dentist in ${blogLocation}",
  "description": "Premium local emergency dentistry guidelines and recommendations.",
  "publisher": {
    "@type": "Dentist",
    "name": "${blogBusiness}"
  }
}`
      });
      playAlertSound('success');
    }, 1800);
  };

  // Trigger Competitor Compare Engine
  const handleCompareCompetitors = (e: React.FormEvent) => {
    e.preventDefault();
    if (isComparing) return;
    playAlertSound('action');
    setIsComparing(true);

    setTimeout(() => {
      setIsComparing(false);
      setComparisonResult({
        target: {
          domain: targetDomain,
          score: seoReport.overallScore,
          authority: seoReport.domainAuthority,
          speed: seoReport.performanceScore,
          keywords: 42,
          backlinks: seoReport.backlinkCount
        },
        competitor: {
          domain: competitorDomain,
          score: Math.floor(Math.random() * 15) + 72, // 72-87
          authority: Math.floor(Math.random() * 20) + 25, // 25-45
          speed: Math.floor(Math.random() * 20) + 65, // 65-85
          keywords: Math.floor(Math.random() * 100) + 120,
          backlinks: Math.floor(Math.random() * 800) + 300
        }
      });
      playAlertSound('success');
    }, 1500);
  };

  return (
    <div className="space-y-6 text-slate-300 font-sans text-left min-h-[85vh] animate-fadeIn pb-12">
      {/* 1. Header Banner styled in UI 3.0 Glassmorphism */}
      <div className="bg-gradient-to-r from-slate-950 via-[#111827] to-slate-950 border border-slate-800 p-6 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-2xl relative overflow-hidden backdrop-blur-md">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 via-cyan-500/5 to-transparent pointer-events-none" />
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-2.5">
            <span className="text-3xl select-none animate-pulse">🧠</span>
            <div>
              <span className="text-[9px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-black uppercase tracking-widest">
                System Core v6.0
              </span>
              <h1 className="text-xl font-black text-white font-mono tracking-tight uppercase mt-1">
                AI SEO OPERATING SYSTEM
              </h1>
            </div>
          </div>
          <p className="text-xs text-slate-400 font-sans max-w-xl">
            Autonomous multi-layered crawler, performance optimizer, content copywriter, sitemap engineer and local citation harvester.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 font-mono text-[10px] relative z-10">
          <div className="bg-slate-950/80 border border-slate-800 px-3 py-2 rounded-xl text-center shadow-lg">
            <p className="text-slate-500 text-[8px] uppercase font-bold">Total SEO Audits</p>
            <p className="text-emerald-400 font-black text-xs">1,482 COMPLETED</p>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 px-3 py-2 rounded-xl text-center shadow-lg">
            <p className="text-slate-500 text-[8px] uppercase font-bold">Avg Response</p>
            <p className="text-cyan-400 font-black text-xs">340ms (Blazing)</p>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 px-3 py-2 rounded-xl text-center shadow-lg">
            <p className="text-slate-500 text-[8px] uppercase font-bold">Rev Generated</p>
            <p className="text-amber-400 font-black text-xs">$12,450 est.</p>
          </div>
        </div>
      </div>

      {/* 2. Double Layout Column: LEFT Sidebar menu, RIGHT display workspace */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* LEFT TAB MENU BAR */}
        <div className="w-full lg:w-64 shrink-0 bg-slate-950/90 border border-slate-800/80 rounded-2xl p-4 self-start space-y-4 shadow-xl backdrop-blur-lg">
          <div>
            <span className="text-[9px] uppercase tracking-widest font-mono text-emerald-400 font-extrabold">Control Panel</span>
            <h2 className="text-xs font-black text-white font-mono mt-0.5 tracking-wide">SEO ENGINE MENU</h2>
          </div>

          <div className="space-y-1 font-mono text-[11px] text-left">
            {[
              { id: 'dashboard', label: '📊 System Dashboard' },
              { id: 'analyzer', label: '🔍 Domain Analyzer' },
              { id: 'technical', label: '⚙️ Technical Scan' },
              { id: 'speed', label: '⚡ Page Speed Core' },
              { id: 'content', label: '📝 Content Intelligence' },
              { id: 'fixer', label: '🛠️ AI SEO Fix Engine' },
              { id: 'blog', label: '✍️ AI SEO Blog Writer' },
              { id: 'keywords', label: '🎯 Keyword Explorer' },
              { id: 'competitor', label: '🥊 Competitor Compare' },
              { id: 'local', label: '📍 Local Maps SEO' },
              { id: 'health', label: '🏥 Website Health' },
              { id: 'roadmap', label: '📅 30-90 Day Roadmap' },
              { id: 'report', label: '📄 SEO Executive Report' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id as any); playAlertSound('action'); }}
                className={`w-full flex items-center px-3 py-2 rounded-xl border text-left transition cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-white font-bold shadow-lg shadow-emerald-500/5'
                    : 'bg-slate-900/30 border-transparent text-slate-400 hover:text-white hover:bg-slate-900/60'
                }`}
              >
                <span className="truncate">{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-900 text-[9px] text-slate-500 font-mono space-y-1">
            <div className="flex items-center gap-1.5 font-mono select-none">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>CRAWLER AGENTS: STANDBY</span>
            </div>
            <div>STAGED AUDIT: {seoReport.domain}</div>
          </div>
        </div>

        {/* RIGHT DISPLAYS PANEL */}
        <div className="flex-1 min-w-0 bg-slate-950/40 border border-slate-900 rounded-2xl p-6 backdrop-blur-md">
          
          {/* =======================
              TAB 1: SYSTEM DASHBOARD 
              ======================= */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-base font-black text-white font-mono uppercase tracking-wide">SEO Performance Console</h3>
                  <p className="text-[11px] text-slate-400">Aggregated real-time metrics for {seoReport.domain}</p>
                </div>
                <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono px-2 py-0.5 rounded uppercase">
                  Fully Synchronized
                </span>
              </div>

              {/* Dials Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {/* Dial 1: Overall */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center space-y-2 text-center shadow-md relative group hover:border-emerald-500/30 transition">
                  <div className="absolute top-2 right-2 text-[9px] font-mono text-emerald-400">▲ Premium</div>
                  <div className="relative w-20 h-20 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <path className="text-slate-800" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                      <path className="text-emerald-500" strokeDasharray={`${seoReport.overallScore}, 100`} strokeWidth="3.2" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    </svg>
                    <div className="absolute font-mono font-black text-white text-lg">{seoReport.overallScore}</div>
                  </div>
                  <span className="text-xs font-mono font-bold uppercase text-slate-300">Overall SEO Score</span>
                </div>

                {/* Dial 2: Technical */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center space-y-2 text-center shadow-md hover:border-cyan-500/30 transition">
                  <div className="relative w-20 h-20 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <path className="text-slate-800" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                      <path className="text-cyan-400" strokeDasharray={`${seoReport.technicalScore}, 100`} strokeWidth="3.2" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    </svg>
                    <div className="absolute font-mono font-black text-white text-lg">{seoReport.technicalScore}</div>
                  </div>
                  <span className="text-xs font-mono font-bold uppercase text-slate-300">Technical SEO</span>
                </div>

                {/* Dial 3: Speed/Performance */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center space-y-2 text-center shadow-md hover:border-red-500/30 transition">
                  <div className="relative w-20 h-20 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <path className="text-slate-800" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                      <path className="text-red-400" strokeDasharray={`${seoReport.performanceScore}, 100`} strokeWidth="3.2" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    </svg>
                    <div className="absolute font-mono font-black text-white text-lg">{seoReport.performanceScore}</div>
                  </div>
                  <span className="text-xs font-mono font-bold uppercase text-slate-300">Speed Score</span>
                </div>

                {/* Dial 4: Security */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center space-y-2 text-center shadow-md hover:border-amber-500/30 transition">
                  <div className="relative w-20 h-20 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <path className="text-slate-800" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                      <path className="text-amber-500" strokeDasharray={`${seoReport.securityScore}, 100`} strokeWidth="3.2" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    </svg>
                    <div className="absolute font-mono font-black text-white text-lg">{seoReport.securityScore}</div>
                  </div>
                  <span className="text-xs font-mono font-bold uppercase text-slate-300">Security Score</span>
                </div>
              </div>

              {/* Bento Grid layout */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Column 1: Core Web Vitals */}
                <div className="bg-slate-900/80 border border-slate-850 p-5 rounded-2xl space-y-4">
                  <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
                    <Activity className="w-4 h-4 text-[#22d3ee]" />
                    Core Web Vitals Metrics
                  </h4>
                  <div className="space-y-3 font-mono text-[11px]">
                    <div className="flex justify-between items-center bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                      <span>FCP (First Contentful Paint)</span>
                      <strong className="text-emerald-400">{seoReport.coreWebVitals.fcp}</strong>
                    </div>
                    <div className="flex justify-between items-center bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                      <span>LCP (Largest Contentful Paint)</span>
                      <strong className="text-red-400">{seoReport.coreWebVitals.lcp} (Poor)</strong>
                    </div>
                    <div className="flex justify-between items-center bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                      <span>CLS (Cumulative Layout Shift)</span>
                      <strong className="text-amber-400">{seoReport.coreWebVitals.cls}</strong>
                    </div>
                    <div className="flex justify-between items-center bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                      <span>TTFB (Time to First Byte)</span>
                      <strong className="text-red-400">{seoReport.coreWebVitals.ttfb} (High)</strong>
                    </div>
                  </div>
                </div>

                {/* Column 2: Health Overview */}
                <div className="bg-slate-900/80 border border-slate-850 p-5 rounded-2xl space-y-4">
                  <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-emerald-400" />
                    AI Website Health Index
                  </h4>
                  <div className="space-y-3 font-mono text-xs">
                    <div className="flex justify-between border-b border-slate-800 pb-1.5">
                      <span className="text-slate-400">Critical Issues:</span>
                      <span className="text-red-500 font-bold">{seoReport.criticalIssues}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-800 pb-1.5">
                      <span className="text-slate-400">Warnings:</span>
                      <span className="text-amber-400 font-bold">{seoReport.warnings}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-800 pb-1.5">
                      <span className="text-slate-400">Recommendations:</span>
                      <span className="text-cyan-400 font-bold">{seoReport.recommendations}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-800 pb-1.5">
                      <span className="text-slate-400">AI Readiness Score:</span>
                      <span className="text-indigo-400 font-extrabold">{seoReport.aiReadiness}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Visibility Index:</span>
                      <span className="text-emerald-400 font-bold">{seoReport.visibilityIndex}/100</span>
                    </div>
                  </div>
                </div>

                {/* Column 3: Authority and Backlinks */}
                <div className="bg-slate-900/80 border border-slate-850 p-5 rounded-2xl space-y-4">
                  <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-400" />
                    Off-Page Authority Profile
                  </h4>
                  <div className="space-y-3 font-mono text-xs">
                    <div className="flex justify-between border-b border-slate-800 pb-1.5">
                      <span className="text-slate-400">Domain Authority:</span>
                      <span className="text-white font-bold">{seoReport.domainAuthority}/100</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-800 pb-1.5">
                      <span className="text-slate-400">Total Backlinks:</span>
                      <span className="text-cyan-400 font-bold">{seoReport.backlinkCount}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-800 pb-1.5">
                      <span className="text-slate-400">Referring Domains:</span>
                      <span className="text-white font-bold">{seoReport.referringDomains}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Anchor Distribution:</span>
                      <span className="text-amber-400 font-bold">Natural Brand</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =======================
              TAB 2: DOMAIN ANALYZER
              ======================= */}
          {activeTab === 'analyzer' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-base font-black text-white font-mono uppercase tracking-wide">Integrated Domain Analyzer</h3>
                <p className="text-[11px] text-slate-400">Initiate immediate scan protocols on any public web infrastructure.</p>
              </div>

              <form onSubmit={handleAnalyzeDomain} className="space-y-4 max-w-xl font-mono text-xs text-left">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1.5 uppercase">TARGET DOMAIN TO AUDIT</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={targetDomain}
                      onChange={(e) => setTargetDomain(e.target.value)}
                      placeholder="e.g. dentistchicagosmiles.com"
                      className="flex-1 bg-slate-950 border border-slate-850 rounded-xl p-3 text-white text-xs font-mono"
                      required
                    />
                    <button
                      type="submit"
                      disabled={isAnalyzing}
                      className="px-6 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-white font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5"
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                          <span>CRAWLING...</span>
                        </>
                      ) : (
                        <>
                          <Search className="w-4 h-4" />
                          <span>ANALYZE</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>

              {/* Analyzer Log Screen */}
              {isAnalyzing && (
                <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 space-y-1.5 max-h-60 overflow-y-auto font-mono text-[10px] text-slate-400 text-left shadow-inner">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold border-b border-white/5 pb-1.5 mb-2 select-none">
                    <Terminal className="w-4 h-4 animate-pulse" />
                    <span>REAL-TIME AUDIT TELEMETRY LOG</span>
                  </div>
                  {analysisLogs.map((log, i) => (
                    <p key={i} className="leading-relaxed animate-fadeIn">{log}</p>
                  ))}
                </div>
              )}

              {/* Completion Display Card */}
              {!isAnalyzing && seoReport && (
                <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-2xl space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">📊</span>
                      <h4 className="text-sm font-bold text-white font-mono uppercase">{seoReport.domain} - Ready</h4>
                    </div>
                    <span className="text-xs text-slate-400 font-mono">Completed: {new Date().toLocaleTimeString()}</span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 select-none font-mono text-center">
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-850">
                      <span className="text-slate-500 text-[8px] uppercase block">Overall Score</span>
                      <strong className="text-emerald-400 text-base">{seoReport.overallScore}/100</strong>
                    </div>
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-850">
                      <span className="text-slate-500 text-[8px] uppercase block">Speed Level</span>
                      <strong className="text-red-400 text-base">{seoReport.performanceScore}/100</strong>
                    </div>
                    <span className="bg-slate-950 p-3 rounded-xl border border-slate-850">
                      <span className="text-slate-500 text-[8px] uppercase block">Crit. Warnings</span>
                      <strong className="text-white text-base">{seoReport.criticalIssues}</strong>
                    </span>
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-850">
                      <span className="text-slate-500 text-[8px] uppercase block">DA Rank</span>
                      <strong className="text-amber-400 text-base">{seoReport.domainAuthority}/100</strong>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 leading-normal">
                    The audit indicates that this landing infrastructure struggles with slow Server Response times (TTFB) and misses major LocalBusiness structured schema elements. Go to the <span className="text-emerald-400 font-bold hover:underline cursor-pointer" onClick={() => setActiveTab('fixer')}>AI SEO Fix Engine</span> tab to solve these problems instantly.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* =======================
              TAB 3: TECHNICAL SCAN 
              ======================= */}
          {activeTab === 'technical' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-base font-black text-white font-mono uppercase tracking-wide">Technical SEO Diagnostician</h3>
                <p className="text-[11px] text-slate-400">Underlying web infrastructure and crawlability vulnerabilities detected on {seoReport.domain}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Section 1: Crucial Sitemaps / Crawl */}
                <div className="bg-slate-900/80 border border-slate-850 p-5 rounded-2xl space-y-3">
                  <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
                    <Globe className="w-4 h-4 text-cyan-400" />
                    Crawlability & Directives
                  </h4>
                  <div className="space-y-2.5 font-mono text-[11px]">
                    <div className="flex justify-between items-center bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                      <span>Robots.txt Status</span>
                      <span className="text-emerald-400 font-bold">✓ Configured Correctly</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                      <span>XML Sitemap URL</span>
                      <span className="text-emerald-400 font-bold">✓ Found (/sitemap.xml)</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                      <span>Redirect Chains Detected</span>
                      <span className="text-red-400 font-bold">⚠️ 2 Chains active (Home)</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                      <span>Canonical Declarations</span>
                      <span className="text-red-400 font-bold">⚠️ Missing in 4 sub-pages</span>
                    </div>
                  </div>
                </div>

                {/* Section 2: Header Metas */}
                <div className="bg-slate-900/80 border border-slate-850 p-5 rounded-2xl space-y-3">
                  <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
                    <FileText className="w-4 h-4 text-amber-400" />
                    Header Meta Configurations
                  </h4>
                  <div className="space-y-2 font-mono text-[11px]">
                    <p><strong className="text-white">Active Meta Title:</strong> <span className="text-slate-400">{seoReport.metadata.title}</span></p>
                    <p><strong className="text-white">Length rating:</strong> <span className="text-emerald-400">✓ Good ({seoReport.metadata.titleLength} chars)</span></p>
                    <p><strong className="text-white">Active Meta Description:</strong> <span className="text-slate-400 leading-normal">{seoReport.metadata.description}</span></p>
                    <p><strong className="text-white">Length rating:</strong> <span className="text-emerald-400">✓ Excellent ({seoReport.metadata.descriptionLength} chars)</span></p>
                    <p><strong className="text-white">H1 Heading layout:</strong> <span className="text-slate-400">"{seoReport.metadata.h1}"</span></p>
                  </div>
                </div>

                {/* Diagnostic Checklist */}
                <div className="bg-slate-900/80 border border-slate-850 p-5 rounded-2xl col-span-1 md:col-span-2 space-y-3">
                  <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-red-500" />
                    Technical Vulnerabilities Found (Urgent Actions Required)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] font-mono text-slate-400">
                    <div className="flex items-start gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                      <span className="text-red-500 font-black">✖</span>
                      <span>Render-blocking Javascript loaded before critical CSS layout blocks.</span>
                    </div>
                    <div className="flex items-start gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                      <span className="text-red-500 font-black">✖</span>
                      <span>Missing structured LocalBusiness JSON-LD markup schema.</span>
                    </div>
                    <div className="flex items-start gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                      <span className="text-red-500 font-black">✖</span>
                      <span>14 images are missing standard image alternative (Alt) tags.</span>
                    </div>
                    <div className="flex items-start gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                      <span className="text-red-500 font-black">✖</span>
                      <span>Insecure HTTP endpoints active without automatic redirect sequences.</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =======================
              TAB 4: PAGE SPEED CORE
              ======================= */}
          {activeTab === 'speed' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-base font-black text-white font-mono uppercase tracking-wide">Page Speed Optimization Core</h3>
                <p className="text-[11px] text-slate-400">User experience and load speed metrics evaluated on {seoReport.domain}</p>
              </div>

              {/* Speeds overview */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-900/80 border border-slate-850 p-5 rounded-2xl space-y-4">
                  <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider">Performance Bottlenecks</h4>
                  <div className="space-y-3 font-mono text-xs">
                    <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl flex justify-between items-center">
                      <div>
                        <span className="block font-bold">FCP (First Contentful Paint)</span>
                        <span className="text-[10px] text-slate-500">Time to first pixel display</span>
                      </div>
                      <strong className="text-emerald-400">{seoReport.coreWebVitals.fcp} (Good)</strong>
                    </div>
                    <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl flex justify-between items-center">
                      <div>
                        <span className="block font-bold">LCP (Largest Contentful Paint)</span>
                        <span className="text-[10px] text-slate-500">Main hero image display delay</span>
                      </div>
                      <strong className="text-red-400">{seoReport.coreWebVitals.lcp} (Poor)</strong>
                    </div>
                    <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl flex justify-between items-center">
                      <div>
                        <span className="block font-bold">TTFB (Time to First Byte)</span>
                        <span className="text-[10px] text-slate-500">Initial server connection handshakes</span>
                      </div>
                      <strong className="text-red-400">{seoReport.coreWebVitals.ttfb} (Slow)</strong>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900/80 border border-slate-850 p-5 rounded-2xl space-y-4 text-left">
                  <h4 className="text-xs font-bold text-[#DAA520] uppercase font-mono tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#DAA520]" />
                    AI Speed Optimization Recommendations
                  </h4>
                  <div className="space-y-3 font-mono text-[11px] text-slate-400 leading-normal">
                    <p>
                      <strong className="text-white block uppercase text-[9px] mb-0.5">1. Compress & Serve Modern Formats</strong>
                      Heavy PNG hero blocks can be converted to Google WebP formats, saving up to **78% byte size**.
                    </p>
                    <p>
                      <strong className="text-white block uppercase text-[9px] mb-0.5">2. Delay Unused CSS & Javascript</strong>
                      Defer 1.4MB of layout scripts until after DOMContentLoaded events occur.
                    </p>
                    <p>
                      <strong className="text-white block uppercase text-[9px] mb-0.5">3. Implement Cloudflare CDN caching</strong>
                      Route dental traffic through edge proxies to decrease initial TTFB response below **200ms**.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =======================
              TAB 5: CONTENT INTEL
              ======================= */}
          {activeTab === 'content' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-base font-black text-white font-mono uppercase tracking-wide">Content Quality & Keyword AI</h3>
                <p className="text-[11px] text-slate-400">Relevance, keyword densities and readability audit scores for {seoReport.domain}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-900/80 border border-slate-850 p-5 rounded-2xl space-y-4">
                  <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider">On-Page Word Mapping</h4>
                  <div className="space-y-3 font-mono text-[11px]">
                    <div className="flex justify-between items-center bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                      <span>Total Word Count</span>
                      <strong className="text-white">482 Words (Sparse)</strong>
                    </div>
                    <div className="flex justify-between items-center bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                      <span>Flesch Reading Ease Index</span>
                      <strong className="text-emerald-400">68.2 (Decent/Friendly)</strong>
                    </div>
                    <div className="flex justify-between items-center bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                      <span>Keyword Proximity Density</span>
                      <strong className="text-red-400">1.2% (Under-optimized)</strong>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900/80 border border-slate-850 p-5 rounded-2xl space-y-4">
                  <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider">Top Detected Search Keywords</h4>
                  <div className="space-y-2.5 font-mono text-[11px] text-slate-400">
                    <div className="flex justify-between border-b border-slate-800 pb-1">
                      <span className="text-white">1. Chicago Dentist Services</span>
                      <span>Density: 0.8%</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-800 pb-1">
                      <span className="text-white">2. Affordable Dental Cleaning</span>
                      <span>Density: 0.4%</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-800 pb-1">
                      <span className="text-white">3. Tooth Implants Near Me</span>
                      <span>Density: 0.3%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =======================
              TAB 6: AI SEO FIX ENGINE
              ======================= */}
          {activeTab === 'fixer' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-base font-black text-white font-mono uppercase tracking-wide">AI SEO Auto-Fix Engine</h3>
                <p className="text-[11px] text-slate-400">One-click compile sequences to generate metadata, schema structured JSON, robots and redirects.</p>
              </div>

              <div className="bg-gradient-to-br from-slate-900 to-indigo-950/30 border border-indigo-500/20 p-6 rounded-2xl space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-[#DAA520] font-bold tracking-wider block">PREMIUM AUTOMATION MODULE</span>
                  <h4 className="text-sm font-bold text-white uppercase font-mono">1-CLICK HIGH-TICKET META GENERATOR</h4>
                  <p className="text-xs text-slate-400 font-sans">
                    Automatically generates structural meta-titles, LocalBusiness schema JSON-LD, sitemap directives and canonical mappings customized for {seoReport.domain}.
                  </p>
                </div>

                <button
                  onClick={handleTriggerFix}
                  disabled={isFixing}
                  className="px-6 py-3 bg-[#DAA520] hover:bg-amber-500 disabled:bg-slate-800 text-slate-950 font-black font-mono tracking-wider text-xs rounded-xl cursor-pointer transition flex items-center gap-2"
                >
                  {isFixing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                      <span>GENERATING FIXES USING GOOGLE GEMINI...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 fill-slate-950" />
                      <span>DEPLOY ONE-CLICK AUTOMATED FIXES</span>
                    </>
                  )}
                </button>
              </div>

              {fixSuccess && (
                <div className="space-y-5 animate-fadeIn">
                  {/* Generated Meta Tag Card */}
                  <div className="bg-slate-900/80 border border-slate-850 p-5 rounded-2xl space-y-3.5">
                    <span className="text-[9px] font-mono bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-bold uppercase tracking-wider block w-fit">
                      ✓ META TITLES & HEADINGS COMPILED
                    </span>
                    <div className="space-y-2.5 font-mono text-xs text-slate-300">
                      <p><strong>Proposed Meta Title:</strong> <span className="text-emerald-400">Best Chicago Dentist | Implants, Cleaning & Emergency Care - Chicago Smiles</span></p>
                      <p><strong>Proposed Meta Description:</strong> <span className="text-emerald-400">Looking for a premium dentist in Chicago? Our clinical specialists offer professional dental implants, teeth cleanings, emergency extractions, and smile makeovers. Book same-day visits.</span></p>
                    </div>
                  </div>

                  {/* Generated JSON LD Card */}
                  <div className="bg-slate-900/80 border border-slate-850 p-5 rounded-2xl space-y-3">
                    <span className="text-[9px] font-mono bg-[#22d3ee]/20 text-[#22d3ee] px-2 py-0.5 rounded font-bold uppercase tracking-wider block w-fit">
                      ✓ LOCALBUSINESS JSON-LD SCHEMA GENERATED
                    </span>
                    <pre className="bg-slate-950 border border-slate-850 p-4 rounded-xl text-[10px] text-cyan-400 overflow-x-auto font-mono text-left select-all">
{`{
  "@context": "https://schema.org",
  "@type": "Dentist",
  "name": "Chicago Smiles Dental Care",
  "image": "https://dentistchicagosmiles.com/assets/images/logo.png",
  "@id": "https://dentistchicagosmiles.com/#dentist",
  "url": "https://dentistchicagosmiles.com",
  "telephone": "+13125550192",
  "priceRange": "$$",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "100 Michigan Ave",
    "addressLocality": "Chicago",
    "addressRegion": "IL",
    "postalCode": "60601",
    "addressCountry": "US"
  }
}`}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* =======================
              TAB 7: AI BLOG WRITER
              ======================= */}
          {activeTab === 'blog' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-base font-black text-white font-mono uppercase tracking-wide">AI SEO Blog Article Composer</h3>
                <p className="text-[11px] text-slate-400">Directly generate SEO optimized local articles with heading tags, schemas, FAQs and CTAs.</p>
              </div>

              <form onSubmit={handleWriteBlog} className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs text-left bg-slate-900/50 p-5 rounded-2xl border border-slate-850">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Target Keyword</label>
                  <input
                    type="text"
                    value={blogKeyword}
                    onChange={(e) => setBlogKeyword(e.target.value)}
                    placeholder="e.g. Tooth Implants Chicago"
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl p-2.5 text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Local Geography</label>
                  <input
                    type="text"
                    value={blogLocation}
                    onChange={(e) => setBlogLocation(e.target.value)}
                    placeholder="e.g. Chicago, IL"
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl p-2.5 text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Business Title</label>
                  <input
                    type="text"
                    value={blogBusiness}
                    onChange={(e) => setBlogBusiness(e.target.value)}
                    placeholder="e.g. Chicago Smiles"
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl p-2.5 text-white"
                    required
                  />
                </div>

                <div className="col-span-1 md:col-span-3 pt-2">
                  <button
                    type="submit"
                    disabled={isWritingBlog}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-850 text-white font-bold tracking-wider font-mono rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    {isWritingBlog ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                        <span>SYNTHESIZING PREMIUM SEO CONTENT...</span>
                      </>
                    ) : (
                      <>
                        <BookOpen className="w-4 h-4" />
                        <span>COMPOSE OUTCOME-FOCUSED SEO BLOG</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {generatedBlog && (
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-6 text-left animate-fadeIn">
                  {/* General Metadata Header */}
                  <div className="border-b border-slate-800 pb-4 space-y-2">
                    <span className="text-[9px] font-mono bg-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded font-black uppercase tracking-wider block w-fit">
                      ✓ SEO BLOG SUITE COMPILED SUCCESSFULLY
                    </span>
                    <h4 className="text-base font-black text-white font-mono uppercase">{generatedBlog.title}</h4>
                    <p className="text-[11px] text-slate-400 font-mono"><strong className="text-white">Active Slug:</strong> {generatedBlog.slug} • <strong className="text-white">Target Words:</strong> 424</p>
                    <p className="text-[11px] text-slate-400 leading-normal"><strong className="text-white">Meta Description:</strong> {generatedBlog.description}</p>
                  </div>

                  {/* Article Markdown */}
                  <div className="text-slate-300 space-y-4 font-sans text-xs max-h-80 overflow-y-auto bg-slate-950 p-4 rounded-xl border border-slate-850 scrollbar-thin scrollbar-thumb-slate-800 leading-relaxed select-text">
                    <p className="font-bold text-white text-sm">Preview Layout Container</p>
                    {generatedBlog.article.split('\n\n').map((para: string, i: number) => {
                      if (para.startsWith('#')) {
                        return <h2 key={i} className="text-sm font-black text-emerald-400 font-mono pt-2 border-b border-white/5 pb-1 uppercase">{para.replace('#', '').replace('#', '').trim()}</h2>;
                      }
                      return <p key={i}>{para}</p>;
                    })}
                  </div>

                  {/* FAQ and schema section */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
                      <h5 className="text-[10px] font-bold text-[#DAA520] font-mono uppercase tracking-wider">FAQ Accordions</h5>
                      {generatedBlog.faq.map((item: any, i: number) => (
                        <div key={i} className="text-[11px] font-mono space-y-1">
                          <p className="text-white font-bold">Q: {item.q}</p>
                          <p className="text-slate-400">A: {item.a}</p>
                        </div>
                      ))}
                    </div>
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
                      <h5 className="text-[10px] font-bold text-cyan-400 font-mono uppercase tracking-wider">Blog Schema Output</h5>
                      <pre className="text-[9px] text-cyan-400 font-mono overflow-x-auto max-h-32 select-all">{generatedBlog.schema}</pre>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* =======================
              TAB 8: KEYWORDS
              ======================= */}
          {activeTab === 'keywords' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-base font-black text-white font-mono uppercase tracking-wide">AI Keyword Explorer</h3>
                <p className="text-[11px] text-slate-400">Niche-specific high-intent transactional search queries for local ranking conversions.</p>
              </div>

              <div className="overflow-x-auto bg-slate-900/40 border border-slate-850 rounded-2xl shadow-xl">
                <table className="w-full text-left border-collapse font-mono text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950/80 text-[10px] text-slate-400 uppercase tracking-wider select-none">
                      <th className="p-4">Target Search Keyword</th>
                      <th className="p-4">Category Niche</th>
                      <th className="p-4">Search Volume</th>
                      <th className="p-4">Difficulty</th>
                      <th className="p-4 text-right">Intent Index</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900 font-sans text-xs">
                    {[
                      { word: 'Emergency Dentist in Chicago', cat: 'High Intent', vol: '1,400/mo', diff: 'Low (14%)', intent: 'Transactional' },
                      { word: 'Top Rated Dental Implants IL', cat: 'Commercial', vol: '820/mo', diff: 'Medium (38%)', intent: 'Investigative' },
                      { word: 'Affordable Tooth Crowns Chicago', cat: 'Price Sensitive', vol: '640/mo', diff: 'Low (11%)', intent: 'Transactional' },
                      { word: 'Same Day Root Canal Chicago Smiles', cat: 'Navigational', vol: '380/mo', diff: 'Very Low (4%)', intent: 'Transactional' },
                      { word: 'Teeth Whitening Downtown Chicago Clinic', cat: 'Cosmetic', vol: '980/mo', diff: 'High (52%)', intent: 'Commercial' }
                    ].map((row, i) => (
                      <tr key={i} className="hover:bg-slate-900/40 transition">
                        <td className="p-4 font-mono font-bold text-white text-[11px]">{row.word}</td>
                        <td className="p-4 font-mono text-cyan-400 text-[10px]">{row.cat}</td>
                        <td className="p-4 text-slate-300 font-mono">{row.vol}</td>
                        <td className="p-4 text-slate-300 font-mono">{row.diff}</td>
                        <td className="p-4 text-right">
                          <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-mono border border-emerald-500/20 uppercase font-bold">
                            {row.intent}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =======================
              TAB 9: COMPETITOR
              ======================= */}
          {activeTab === 'competitor' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-base font-black text-white font-mono uppercase tracking-wide">Side-by-Side Competitor Compare</h3>
                <p className="text-[11px] text-slate-400">Detailed digital strength score mapping comparing your domain with main local competitors.</p>
              </div>

              <form onSubmit={handleCompareCompetitors} className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs text-left bg-slate-900/50 p-5 rounded-2xl border border-slate-850">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">My Target Domain</label>
                  <input
                    type="text"
                    value={targetDomain}
                    disabled
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl p-2.5 text-white/50"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Competitor Domain</label>
                  <input
                    type="text"
                    value={competitorDomain}
                    onChange={(e) => setCompetitorDomain(e.target.value)}
                    placeholder="e.g. apexchicagodental.com"
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl p-2.5 text-white"
                    required
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    disabled={isComparing}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-850 text-white font-bold font-mono rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    {isComparing ? 'COMPARING...' : 'RUN AI COMPARISON'}
                  </button>
                </div>
              </form>

              {comparisonResult && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left animate-fadeIn">
                  {/* Domain 1 */}
                  <div className="bg-slate-900/60 border-2 border-emerald-500/30 p-5 rounded-2xl space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-1.5">
                      <h4 className="text-sm font-bold text-white font-mono uppercase">{comparisonResult.target.domain}</h4>
                      <span className="text-[9px] font-mono bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded uppercase font-bold">
                        My Lead
                      </span>
                    </div>
                    <div className="space-y-2.5 font-mono text-xs">
                      <p className="flex justify-between"><span>SEO Audit Score:</span> <strong className="text-emerald-400">{comparisonResult.target.score}/100</strong></p>
                      <p className="flex justify-between"><span>Domain Authority:</span> <strong className="text-white">{comparisonResult.target.authority}/100</strong></p>
                      <p className="flex justify-between"><span>Performance / Speed:</span> <strong className="text-red-400">{comparisonResult.target.speed}/100 (Slow)</strong></p>
                      <p className="flex justify-between"><span>Ranked Keywords:</span> <strong className="text-white">{comparisonResult.target.keywords}</strong></p>
                      <p className="flex justify-between"><span>Backlink Profiles:</span> <strong className="text-cyan-400">{comparisonResult.target.backlinks}</strong></p>
                    </div>
                  </div>

                  {/* Domain 2 */}
                  <div className="bg-slate-900/60 border border-slate-850 p-5 rounded-2xl space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-1.5">
                      <h4 className="text-sm font-bold text-white font-mono uppercase">{comparisonResult.competitor.domain}</h4>
                      <span className="text-[9px] font-mono bg-slate-950 text-slate-500 px-2 py-0.5 rounded uppercase font-bold">
                        Competitor
                      </span>
                    </div>
                    <div className="space-y-2.5 font-mono text-xs">
                      <p className="flex justify-between"><span>SEO Audit Score:</span> <strong className="text-cyan-400">{comparisonResult.competitor.score}/100</strong></p>
                      <p className="flex justify-between"><span>Domain Authority:</span> <strong className="text-white">{comparisonResult.competitor.authority}/100</strong></p>
                      <p className="flex justify-between"><span>Performance / Speed:</span> <strong className="text-emerald-400">{comparisonResult.competitor.speed}/100</strong></p>
                      <p className="flex justify-between"><span>Ranked Keywords:</span> <strong className="text-white">{comparisonResult.competitor.keywords}</strong></p>
                      <p className="flex justify-between"><span>Backlink Profiles:</span> <strong className="text-cyan-400">{comparisonResult.competitor.backlinks}</strong></p>
                    </div>
                  </div>

                  {/* Comparison Summary */}
                  <div className="col-span-1 md:col-span-2 bg-slate-950 p-4 border border-slate-850 rounded-xl font-mono text-[11px] text-slate-400 leading-normal">
                    <span className="text-emerald-400 font-bold uppercase text-[9px] block mb-1">🥊 AI COMPETITIVE BATTLE RECOMMENDATION:</span>
                    Your lead domain (<span className="text-white font-bold">{targetDomain}</span>) has a severe speed and keyword disadvantage. However, they can overtake the competitor because the competitor has zero mobile UX compliance and missing LocalBusiness schema. Use this talking point inside your follow-up outreach email templates to hook them immediately.
                  </div>
                </div>
              )}
            </div>
          )}

          {/* =======================
              TAB 10: LOCAL MAPS SEO
              ======================= */}
          {activeTab === 'local' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-base font-black text-white font-mono uppercase tracking-wide">Local Google Maps SEO Optimizer</h3>
                <p className="text-[11px] text-slate-400">Google Business Profiles, NAP (Name, Address, Phone) consistency ratings and citation maps.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* NAP Checks */}
                <div className="bg-slate-900/80 border border-slate-850 p-5 rounded-2xl space-y-4">
                  <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center gap-1.5">
                    <CheckSquare className="w-4 h-4 text-cyan-400" />
                    NAP Consistency & Schema Rating
                  </h4>
                  <div className="space-y-2.5 font-mono text-xs">
                    <div className="flex justify-between bg-slate-950 p-2.5 rounded border border-slate-850">
                      <span>Google Business Listing Name</span>
                      <strong className="text-emerald-400">✓ Matching Brand</strong>
                    </div>
                    <div className="flex justify-between bg-slate-950 p-2.5 rounded border border-slate-850">
                      <span>Address Map Sync</span>
                      <strong className="text-emerald-400">✓ Matched (Chicago, IL)</strong>
                    </div>
                    <div className="flex justify-between bg-slate-950 p-2.5 rounded border border-slate-850">
                      <span>Phone Number Registry</span>
                      <strong className="text-emerald-400">✓ Matched (+13125550192)</strong>
                    </div>
                    <div className="flex justify-between bg-slate-950 p-2.5 rounded border border-slate-850">
                      <span>Google Business Optimization</span>
                      <strong className="text-red-400">⚠️ Needs Post Updates</strong>
                    </div>
                  </div>
                </div>

                {/* Local Schema Mappings */}
                <div className="bg-slate-900/80 border border-slate-850 p-5 rounded-2xl space-y-3.5">
                  <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#DAA520]" />
                    Local Citation Strategy
                  </h4>
                  <div className="space-y-2.5 font-mono text-[11px] text-slate-400 leading-normal">
                    <p>
                      <strong className="text-white block uppercase text-[9px]">1. Map Pack Optimization</strong>
                      Upload 5 geotagged clinical photos weekly to signal relevance directly to Google local algorithm core.
                    </p>
                    <p>
                      <strong className="text-white block uppercase text-[9px]">2. Missing High DA Citations</strong>
                      Dental directory citations on Healthgrades and Yelp are missing or inconsistent. Fixing these would increase Local Authority Index by **32%**.
                    </p>
                    <p>
                      <strong className="text-white block uppercase text-[9px]">3. Review Strategy</strong>
                      Configure automated direct WhatsApp reviews feedback request to practitioner patients after cleaning sessions.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =======================
              TAB 11: WEBSITE HEALTH
              ======================= */}
          {activeTab === 'health' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-base font-black text-white font-mono uppercase tracking-wide">AI Website Health Index</h3>
                <p className="text-[11px] text-slate-400">Complete performance vulnerabilities, broken links and security warning categories.</p>
              </div>

              {/* Warnings Checklist */}
              <div className="space-y-4 text-left">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold uppercase text-red-400">🔴 Critical Issues (Action Required)</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
                  <div className="bg-red-950/10 border border-red-500/25 p-3.5 rounded-xl space-y-1">
                    <p className="text-white font-bold uppercase text-[10px]">1. Zero SSL Redirection Protocols</p>
                    <p className="text-slate-400 text-[10px] leading-relaxed">No automatic redirect from http to secure https protocol. Vulnerable to user browser block warnings.</p>
                  </div>
                  <div className="bg-red-950/10 border border-red-500/25 p-3.5 rounded-xl space-y-1">
                    <p className="text-white font-bold uppercase text-[10px]">2. Missing LocalBusiness Schema</p>
                    <p className="text-slate-400 text-[10px] leading-relaxed">Search engines are forced to guess local business addresses, degrading local map pack ranking indices.</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <span className="text-xs font-mono font-bold uppercase text-amber-400">🟡 Warnings (Needs Improvement)</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono text-slate-400">
                  <div className="bg-amber-950/10 border border-amber-500/25 p-3.5 rounded-xl">
                    <p className="text-white font-bold uppercase text-[10px]">1. Hero images are uncompressed</p>
                    <p className="text-[10px] leading-relaxed">Saves up to 1.2MB of asset overhead to accelerate Largest Contentful Paint (LCP) speeds.</p>
                  </div>
                  <div className="bg-amber-950/10 border border-amber-500/25 p-3.5 rounded-xl">
                    <p className="text-white font-bold uppercase text-[10px]">2. Inconsistent Footer Mappings</p>
                    <p className="text-[10px] leading-relaxed">Footer contains missing direct subpages canonical links structure.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =======================
              TAB 12: ROADMAP
              ======================= */}
          {activeTab === 'roadmap' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-base font-black text-white font-mono uppercase tracking-wide">30-60-90 Day SEO Action Plan</h3>
                <p className="text-[11px] text-slate-400">Automated structural strategy roadmaps calculated specifically to scale local rankings.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono text-left text-xs">
                {/* 30 Days */}
                <div className="bg-slate-900/75 border-2 border-emerald-500/20 p-5 rounded-2xl space-y-3 shadow-lg relative">
                  <div className="absolute top-3 right-3 text-[9px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded uppercase font-bold">
                    Months 1
                  </div>
                  <h4 className="text-sm font-bold text-white uppercase font-mono tracking-wider">30 Days Focus</h4>
                  <p className="text-slate-400 leading-relaxed text-[11px]">
                    Deploy metadata corrections, establish LocalBusiness schema markup and install edge CDN caching profiles to slash server load times (TTFB).
                  </p>
                </div>

                {/* 60 Days */}
                <div className="bg-slate-900/50 border border-slate-850 p-5 rounded-2xl space-y-3 shadow-lg relative">
                  <div className="absolute top-3 right-3 text-[9px] bg-slate-950 text-slate-500 px-2 py-0.5 rounded uppercase font-bold">
                    Months 2
                  </div>
                  <h4 className="text-sm font-bold text-white uppercase font-mono tracking-wider">60 Days Focus</h4>
                  <p className="text-slate-400 leading-relaxed text-[11px]">
                    Create high-relevance location service landing architectures, execute citation sweeps on Healthgrades/Yelp and compose 4 keyword-optimized articles.
                  </p>
                </div>

                {/* 90 Days */}
                <div className="bg-slate-900/50 border border-slate-850 p-5 rounded-2xl space-y-3 shadow-lg relative">
                  <div className="absolute top-3 right-3 text-[9px] bg-slate-950 text-slate-500 px-2 py-0.5 rounded uppercase font-bold">
                    Months 3
                  </div>
                  <h4 className="text-sm font-bold text-white uppercase font-mono tracking-wider">90 Days Focus</h4>
                  <p className="text-slate-400 leading-relaxed text-[11px]">
                    Run automated review feedback loops with WhatsApp integration, review map index rankings monthly, and execute authority link outreach.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* =======================
              TAB 13: EXECUTIVE REPORT
              ======================= */}
          {activeTab === 'report' && (
            <div className="space-y-6 animate-fadeIn font-sans text-left">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-base font-black text-white font-mono uppercase tracking-wide">SEO Executive Report Portal</h3>
                  <p className="text-[11px] text-slate-400 font-mono">Ready to download professional high-ticket PDF summary branding layouts.</p>
                </div>
                <button
                  onClick={() => playAlertSound('success')}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>DOWNLOAD PDF REPORT</span>
                </button>
              </div>

              {/* Styled Mock PDF Screen representation */}
              <div className="bg-white text-slate-900 p-8 rounded-2xl space-y-6 shadow-2xl relative select-text border border-slate-200">
                <div className="absolute top-4 right-4 bg-slate-900 text-[#DAA520] border border-[#DAA520]/20 font-mono text-[8px] font-black uppercase px-2 py-1 rounded">
                  AUTHENTIC REPORT DEPLOYED
                </div>

                {/* Report Header */}
                <div className="flex justify-between items-start border-b-2 border-slate-900 pb-4">
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono tracking-widest font-black uppercase bg-slate-900 text-white px-2 py-0.5 rounded w-fit">
                      LeadHunter Pro Enterprise
                    </span>
                    <h2 className="text-lg font-black font-mono tracking-tight uppercase">EXECUTIVE DIGITAL FOOTPRINT AUDIT</h2>
                    <p className="text-[10px] text-slate-500 font-mono">SYSTEM ANALYTICAL PROFILE: {seoReport.domain}</p>
                  </div>
                  <div className="text-right text-[10px] font-mono text-slate-500">
                    <p>DATE: {new Date().toLocaleDateString()}</p>
                    <p>VERSION: Global v6.0</p>
                  </div>
                </div>

                {/* Summary Scores row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 select-none">
                  <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl text-center">
                    <span className="text-slate-500 text-[8px] uppercase block font-mono font-bold">Overall Rating</span>
                    <strong className="text-slate-900 text-2xl font-black">{seoReport.overallScore}/100</strong>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl text-center">
                    <span className="text-slate-500 text-[8px] uppercase block font-mono font-bold">Technical Index</span>
                    <strong className="text-slate-900 text-2xl font-black">{seoReport.technicalScore}/100</strong>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl text-center">
                    <span className="text-slate-500 text-[8px] uppercase block font-mono font-bold">Speed Score</span>
                    <strong className="text-red-600 text-2xl font-black">{seoReport.performanceScore}/100</strong>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl text-center">
                    <span className="text-slate-500 text-[8px] uppercase block font-mono font-bold">Domain Authority</span>
                    <strong className="text-amber-600 text-2xl font-black">{seoReport.domainAuthority}/100</strong>
                  </div>
                </div>

                {/* Problems and recommendation breakdown inside PDF layout */}
                <div className="space-y-4 pt-2">
                  <h4 className="text-xs font-black uppercase font-mono tracking-wider border-b-2 border-slate-200 pb-1">
                    I. EXECUTIVE SUMMARY & MAJOR REVENUE LEAKS
                  </h4>
                  <div className="space-y-2 text-[11px] text-slate-700 leading-relaxed font-sans">
                    <p>
                      An analytical crawl of <strong className="text-slate-900">{seoReport.domain}</strong> indicates critical vulnerabilities in server speeds and sitemap indexations. These gaps directly degrade patient trust and cost estimated **$1,200+ monthly** in lost organic booking retainers.
                    </p>
                    <ul className="list-disc pl-5 space-y-1.5 font-sans">
                      <li><strong>Render Blocking Delay:</strong> CSS/JS assets block initial page views for over **2.1 seconds**, causing standard mobile traffic bounce rates above 45%.</li>
                      <li><strong>NAP Map Pack Gaps:</strong> Address listings are missing or unoptimized across major dental citation catalogs, dropping localized map rankings.</li>
                      <li><strong>Missing Schema Structures:</strong> No Dentist structured schema declarations exist, preventing rich search snippet displays on Google search.</li>
                    </ul>
                  </div>
                </div>

                {/* PDF Signatures Footer */}
                <div className="border-t border-slate-200 pt-4 flex justify-between items-center text-[9px] font-mono text-slate-400">
                  <span>CONFIDENTIALITY PROTOCOL SECURED</span>
                  <span>PAGE 1 OF 1</span>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
