import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Zap, ShieldCheck, Cpu, Globe, ArrowRight, Play, Pause, 
  RotateCcw, ChevronRight, ChevronLeft, CheckCircle2, AlertTriangle, 
  Building2, Phone, Mail, FileText, Send, Calendar, CheckCircle, 
  Eye, Monitor, Tablet, Smartphone, Terminal, Users, Code, Paintbrush, 
  Server, Search, Shield, BarChart3, Rocket, Lock, Activity, Sparkle,
  MessageSquare, Star, ArrowUpRight, Check, Layers, PlayCircle, RefreshCw
} from 'lucide-react';

interface LeadHunterHeroV2Props {
  onLogin?: () => void;
  onOpenSimulator?: () => void;
}

export default function LeadHunterHeroV2({ onLogin, onOpenSimulator }: LeadHunterHeroV2Props) {
  // Current Active Scene (1 to 8)
  const [activeScene, setActiveScene] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [playSpeed, setPlaySpeed] = useState<number>(1); // 1x, 1.5x, 2x
  const [sceneProgress, setSceneProgress] = useState<number>(0);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  // Mouse 3D Parallax state
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Interactive Selected Business for Scene 3 & 4
  const [selectedLeadIndex, setSelectedLeadIndex] = useState<number>(0);

  const sampleBusinesses = [
    {
      name: "Apex Dental & Implant Center",
      category: "Healthcare & Cosmetic Dentistry",
      city: "Chicago, IL",
      phone: "+1 (312) 555-0192",
      rating: 4.9,
      reviews: 48,
      status: "No Website Found",
      mobileStatus: "Non-Responsive Defect",
      speedScore: 24,
      oppScore: 98,
      estDeal: "$3,500 MRR",
      defects: ["Missing Mobile Touch Target", "No Online Booking Engine", "Insecure HTTP Protocol", "Missing LocalBusiness Schema"],
      heroHeadline: "Chicago's Premier Dental & Implant Specialists",
      heroSub: "Transforming smiles with painless 3D digital implant precision and same-day consultations."
    },
    {
      name: "Skyline Auto Body & Custom Tuning",
      category: "Automotive Services",
      city: "Dallas, TX",
      phone: "+1 (214) 555-0841",
      rating: 4.7,
      reviews: 92,
      status: "Outdated 2012 Flash Site",
      mobileStatus: "Text Overlap Error",
      speedScore: 31,
      oppScore: 94,
      estDeal: "$2,800 MRR",
      defects: ["Uncompressed High-Res Hero Images", "Missing Call-to-Action", "No Instant Quote Form", "Expired SSL Security Certificate"],
      heroHeadline: "Precision Collision Repair & Elite Tuning",
      heroSub: "Dallas' highest-rated luxury auto restoration hub with instant digital quote estimations."
    },
    {
      name: "Serenity Wellness & Hydro Therapy",
      category: "Spa & Medical Aesthetics",
      city: "Miami, FL",
      phone: "+1 (305) 555-9430",
      rating: 4.8,
      reviews: 114,
      status: "No Website Found",
      mobileStatus: "Unindexed Google Maps Profile",
      speedScore: 18,
      oppScore: 96,
      estDeal: "$3,200 MRR",
      defects: ["Missing Mobile Booking Dock", "No VIP Membership Portal", "No WhatsApp Lead Relay", "Low Contrast Text Colors"],
      heroHeadline: "Rejuvenate Body & Mind in Tropical Paradise",
      heroSub: "Holistic wellness therapies, hydro-facials, and modern aesthetic care in downtown Miami."
    }
  ];

  const currentBusiness = sampleBusinesses[selectedLeadIndex];

  // Automated Timeline Loop
  useEffect(() => {
    if (!isPlaying) return;

    const baseDuration = 5000 / playSpeed; // 5 seconds per scene default
    const intervalTime = 50;
    const increment = (intervalTime / baseDuration) * 100;

    const timer = setInterval(() => {
      setSceneProgress(prev => {
        if (prev >= 100) {
          setActiveScene(curr => (curr % 8) + 1);
          return 0;
        }
        return prev + increment;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [isPlaying, playSpeed, activeScene]);

  // Handle Mouse Move for 3D Perspective Tilt
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 16;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 16;
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
  };

  const scenesList = [
    { num: 1, title: "1. AI Core Activation", desc: "Quantum Neural Core Boot" },
    { num: 2, title: "2. Global Client Discovery", desc: "Geo-Node Radar Scan" },
    { num: 3, title: "3. Business Analysis", desc: "Opportunity Matrix Audit" },
    { num: 4, title: "4. AI Website Factory", desc: "11 Multi-Agent Assembly" },
    { num: 5, title: "5. Website Assembly", desc: "Real-time Component Build" },
    { num: 6, title: "6. Live Website Preview", desc: "Multi-Viewport Showcase" },
    { num: 7, title: "7. Client Outreach", desc: "Unified Pitch Package" },
    { num: 8, title: "8. Mission Complete", desc: "CEO Approval & Launch" }
  ];

  const aiEmployees = [
    { role: "UI Designer AI", name: "Elena Rostova", icon: Paintbrush, tasks: "Layout, Colors, Typography, Motion Tokens", color: "from-pink-500 to-rose-600" },
    { role: "Frontend Engineer AI", name: "Marcus Vance", icon: Code, tasks: "React TSX, Tailwind Grid, Framer Motion", color: "from-cyan-500 to-blue-600" },
    { role: "Backend Engineer AI", name: "Dr. Kai Chen", icon: Server, tasks: "Express APIs, Booking Routes, CRM Relay", color: "from-blue-600 to-indigo-700" },
    { role: "Copywriter AI", name: "Julian Vance", icon: FileText, tasks: "Hero Headline, Value Props, Conversion CTAs", color: "from-orange-500 to-amber-600" },
    { role: "SEO Specialist AI", name: "Nora Blake", icon: Search, tasks: "LocalBusiness Schema, Meta OpenGraph, Headings", color: "from-teal-400 to-emerald-600" },
    { role: "Performance Engineer AI", name: "Alex Rivera", icon: Zap, tasks: "Lazy WebP, 99/100 Speed Index, Sub-0.8s LCP", color: "from-violet-500 to-purple-600" },
    { role: "Security Chief AI", name: "Viktor Krum", icon: Shield, tasks: "CSP Headers, DOMPurify Sanitization, Anti-XSS", color: "from-red-500 to-rose-700" },
    { role: "Automated QA Lead AI", name: "David Miller", icon: CheckCircle2, tasks: "14 Testing Gates, Auto-Repair Matrix", color: "from-emerald-400 to-green-600" }
  ];

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full overflow-hidden bg-[#050505] text-white pt-8 pb-12 font-sans select-none"
    >
      {/* BACKGROUND GRAPHICS & VOLUMETRIC LIGHTING */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Cyber Grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

        {/* Ambient Volumetric Lights */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-gradient-to-tr from-[#DAA520]/15 via-[#222222]/20 to-transparent rounded-full blur-[140px] animate-pulse" />
      </div>

      {/* TOP HERO HEADER BRIEFING BANNER */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4 mb-6">
        
        {/* High Tech Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/90 border border-[#DAA520]/40 text-xs font-mono text-[#DAA520] shadow-[0_0_25px_rgba(218,165,32,0.2)] backdrop-blur-md">
          <span className="w-2.5 h-2.5 rounded-full bg-[#DAA520] animate-ping" />
          <Sparkles className="w-4 h-4 text-[#DAA520]" />
          <span className="font-bold tracking-wider uppercase">LEADHUNTER PRO • WORKSPACE OS</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight text-white leading-[1.08] max-w-5xl mx-auto serif-header">
          Autonomous AI Client Acquisition <br />
          <span className="text-gradient-gold">
            & Production Website Engine
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-base sm:text-xl text-slate-300 max-w-3xl mx-auto font-normal leading-relaxed">
          Discovers unserved local businesses, audits performance vulnerabilities, generates production-ready custom websites with 11 specialized AI employees, and prepares client outreach packages automatically.
        </p>

        {/* Primary CTA Action Row */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            onClick={onLogin}
            className="btn-gold px-8 py-4 rounded-xl font-mono text-sm font-bold transition-all duration-300 cursor-pointer flex items-center gap-3"
          >
            <Zap className="w-5 h-5 fill-black" />
            <span>Launch LeadHunter Pro</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenSimulator}
            className="btn-secondary-dark px-6 py-4 rounded-xl font-mono text-sm font-semibold transition duration-200 cursor-pointer flex items-center gap-2.5 shadow-xl backdrop-blur-md"
          >
            <PlayCircle className="w-5 h-5 text-[#DAA520]" />
            <span>Watch Live Interactive Demo</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* CINEMATIC 3D WORKFLOW STAGE CONTAINER                     */}
      {/* ========================================================= */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-8">
        <motion.div
          style={{
            transform: reducedMotion ? 'none' : `perspective(1200px) rotateY(${mousePos.x * 0.25}deg) rotateX(${-mousePos.y * 0.25}deg)`
          }}
          className="relative bg-slate-950/95 border border-cyan-500/30 rounded-3xl p-4 sm:p-6 md:p-8 shadow-[0_30px_90px_rgba(0,0,0,0.9)] backdrop-blur-2xl transition-transform duration-300 ease-out min-h-[580px] flex flex-col justify-between overflow-hidden"
        >
          {/* TOP CONSOLE TELEMETRY BAR */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-800/80">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-500/80 shadow-[0_0_8px_#f43f5e]" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80 shadow-[0_0_8px_#f59e0b]" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80 shadow-[0_0_8px_#10b981]" />
              </div>
              <span className="font-mono text-xs text-slate-300 font-bold flex items-center gap-2">
                <Terminal className="w-4 h-4 text-cyan-400" />
                <span>LEADHUNTER_3D_WORKFLOW_SIMULATOR.EXE</span>
              </span>
            </div>

            {/* Scene Status Indicator & Controls */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="px-3 py-1 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-cyan-400 font-bold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                <span>SCENE {activeScene} OF 8: {scenesList[activeScene - 1].title}</span>
              </div>

              {/* Play / Pause / Speed controls */}
              <div className="flex items-center gap-1.5 bg-slate-900/90 border border-slate-800 p-1 rounded-xl">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white transition"
                  title={isPlaying ? "Pause Scene Animation" : "Play Scene Animation"}
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />}
                </button>
                <button
                  onClick={() => setActiveScene(prev => prev > 1 ? prev - 1 : 8)}
                  className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white transition"
                  title="Previous Scene"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setActiveScene(prev => prev < 8 ? prev + 1 : 1)}
                  className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white transition"
                  title="Next Scene"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setPlaySpeed(prev => prev === 1 ? 1.5 : prev === 1.5 ? 2 : 1)}
                  className="px-2 py-0.5 text-[10px] font-mono font-bold bg-slate-800 rounded text-cyan-300 hover:text-cyan-200"
                  title="Cycle Playback Speed"
                >
                  {playSpeed}x
                </button>
              </div>
            </div>
          </div>

          {/* ======================================================= */}
          {/* DYNAMIC SCENE CONTENT DISPLAY AREA                     */}
          {/* ======================================================= */}
          <div className="my-6 relative min-h-[420px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              
              {/* SCENE 1: AI CORE ACTIVATION */}
              {activeScene === 1 && (
                <motion.div
                  key="scene-1"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  transition={{ duration: 0.5 }}
                  className="w-full flex flex-col items-center justify-center text-center space-y-8 py-6"
                >
                  {/* Glowing 3D Quantum Core Visual */}
                  <div className="relative w-48 h-48 md:w-64 md:h-64 flex items-center justify-center">
                    {/* Outer Orbiting Energy Ring */}
                    <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
                      className="absolute inset-0 border-2 border-dashed border-cyan-500/40 rounded-full"
                    />

                    {/* Counter Orbit Ring */}
                    <motion.div 
                      animate={{ rotate: -360 }}
                      transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
                      className="absolute inset-4 border border-indigo-500/30 rounded-full"
                    />

                    {/* Central Pulsing Sphere */}
                    <div className="relative w-28 h-28 md:w-36 md:h-36 rounded-full bg-gradient-to-tr from-cyan-500 via-indigo-600 to-amber-400 p-1 shadow-[0_0_70px_rgba(6,182,212,0.6)] animate-pulse flex items-center justify-center">
                      <div className="w-full h-full bg-slate-950 rounded-full flex flex-col items-center justify-center p-3">
                        <Cpu className="w-10 h-10 md:w-14 md:h-14 text-cyan-400 animate-spin" style={{ animationDuration: '12s' }} />
                        <span className="text-[9px] font-mono text-cyan-300 font-bold mt-1 uppercase tracking-widest">QUANTUM CORE</span>
                      </div>
                    </div>

                    {/* Orbiting Quantum Nodes */}
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                      className="absolute inset-0"
                    >
                      <span className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-4 bg-amber-400 rounded-full shadow-[0_0_15px_#f59e0b]" />
                      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-4 bg-cyan-400 rounded-full shadow-[0_0_15px_#06b6d4]" />
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-emerald-400 rounded-full shadow-[0_0_15px_#10b981]" />
                    </motion.div>
                  </div>

                  {/* Scene 1 Telemetry Copy */}
                  <div className="space-y-3 max-w-xl">
                    <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-bold px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full">
                      PHASE 1: AI CORE INITIALIZATION
                    </span>
                    <h3 className="text-2xl md:text-3xl font-bold font-display text-white">
                      LeadHunter Pro Neural Engine Booted
                    </h3>
                    <p className="text-sm text-slate-300 font-mono leading-relaxed">
                      Initializing multi-threaded scraping nodes, Google Places geo-matrix indexers, and autonomous website synthesis engines.
                    </p>
                  </div>
                </motion.div>
              )}

              {/* SCENE 2: GLOBAL CLIENT DISCOVERY */}
              {activeScene === 2 && (
                <motion.div
                  key="scene-2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5 }}
                  className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
                >
                  {/* Holographic World Globe & Scanning Waves */}
                  <div className="lg:col-span-7 bg-slate-900/60 border border-slate-800 rounded-2xl p-6 relative min-h-[340px] flex flex-col justify-between overflow-hidden">
                    
                    {/* Holographic Grid Map Mockup */}
                    <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#06b6d4_1px,transparent_1px)] [background-size:16px_16px]" />

                    {/* Animated Radar Scanning Wave */}
                    <motion.div 
                      animate={{ scale: [1, 2.5], opacity: [0.8, 0] }}
                      transition={{ duration: 3, repeat: Infinity, ease: "easeOut" }}
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-2 border-cyan-400 rounded-full pointer-events-none"
                    />

                    {/* Globe Nodes Map */}
                    <div className="relative z-10 grid grid-cols-4 sm:grid-cols-6 gap-4 my-auto">
                      {[
                        { city: "Chicago", type: "opp", score: "98%", color: "bg-cyan-400 shadow-cyan-500/50" },
                        { city: "Dallas", type: "opp", score: "94%", color: "bg-amber-400 shadow-amber-500/50" },
                        { city: "Miami", type: "opp", score: "96%", color: "bg-purple-400 shadow-purple-500/50" },
                        { city: "London", type: "grey", score: "Checked", color: "bg-slate-600" },
                        { city: "Dubai", type: "opp", score: "99%", color: "bg-cyan-400 shadow-cyan-500/50" },
                        { city: "Lahore", type: "opp", score: "95%", color: "bg-emerald-400 shadow-emerald-500/50" },
                        { city: "Toronto", type: "grey", score: "Verified", color: "bg-slate-600" },
                        { city: "Sydney", type: "opp", score: "97%", color: "bg-cyan-400 shadow-cyan-500/50" },
                        { city: "New York", type: "grey", score: "Active Site", color: "bg-slate-600" },
                        { city: "Berlin", type: "opp", score: "93%", color: "bg-amber-400 shadow-amber-500/50" },
                        { city: "Tokyo", type: "grey", score: "Verified", color: "bg-slate-600" },
                        { city: "Paris", type: "opp", score: "97%", color: "bg-cyan-400 shadow-cyan-500/50" }
                      ].map((dot, idx) => (
                        <div key={idx} className="bg-slate-950/80 p-2 rounded-xl border border-slate-800 flex flex-col items-center justify-center space-y-1 text-center font-mono">
                          <span className={`w-3 h-3 rounded-full ${dot.color} animate-pulse shadow-lg`} />
                          <span className="text-[10px] text-white font-bold">{dot.city}</span>
                          <span className="text-[8px] text-slate-400">{dot.score}</span>
                        </div>
                      ))}
                    </div>

                    {/* Bottom Status Bar */}
                    <div className="relative z-10 flex justify-between items-center text-xs font-mono pt-4 border-t border-slate-800/80">
                      <span className="text-slate-400">Status: <strong className="text-cyan-400">Scanning 1,420 Geo-Nodes</strong></span>
                      <span className="text-emerald-400 font-bold">18 High-Priority Opportunities Discovered</span>
                    </div>
                  </div>

                  {/* Right Side Text & Legend */}
                  <div className="lg:col-span-5 space-y-4 text-left font-mono">
                    <span className="text-xs uppercase tracking-widest text-cyan-400 font-bold px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-full">
                      PHASE 2: GLOBAL DISCOVERY
                    </span>
                    <h3 className="text-2xl font-bold font-display text-white">
                      Scanning Public Business Directories
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      LeadHunter Pro probes Google Maps & local directories to identify businesses operating without secure mobile websites or with critical digital deficiencies.
                    </p>

                    <div className="space-y-2 pt-2 text-xs">
                      <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-900/60 border border-slate-800">
                        <span className="w-3 h-3 rounded-full bg-slate-600" />
                        <span className="text-slate-300">Grey Nodes: Active website verified / low priority</span>
                      </div>
                      <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-900/60 border border-slate-800">
                        <span className="w-3 h-3 rounded-full bg-amber-400 shadow-[0_0_8px_#f59e0b]" />
                        <span className="text-slate-300">Orange Nodes: Moderate Defect / Missing Mobile Site</span>
                      </div>
                      <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-900/60 border border-slate-800">
                        <span className="w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_8px_#06b6d4]" />
                        <span className="text-cyan-300 font-bold">Cyan Nodes: High Priority Opportunity ($3,000+ Deal)</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* SCENE 3: BUSINESS ANALYSIS */}
              {activeScene === 3 && (
                <motion.div
                  key="scene-3"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  transition={{ duration: 0.5 }}
                  className="w-full space-y-5 text-left font-mono"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                      <span className="text-xs uppercase tracking-widest text-amber-400 font-bold px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full">
                        PHASE 3: BUSINESS VULNERABILITY ANALYSIS
                      </span>
                      <h3 className="text-2xl font-bold font-display text-white mt-2">
                        Holographic Target Audit Brief
                      </h3>
                    </div>

                    {/* Interactive Lead Selector Switcher */}
                    <div className="flex items-center gap-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 px-2 font-bold">Select Lead:</span>
                      {sampleBusinesses.map((b, idx) => (
                        <button
                          key={idx}
                          onClick={() => setSelectedLeadIndex(idx)}
                          className={`px-2.5 py-1 text-[10px] rounded-lg font-bold transition ${selectedLeadIndex === idx ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}
                        >
                          Lead #{idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Floating Holographic Business Card */}
                  <div className="bg-gradient-to-tr from-slate-950 via-slate-900 to-slate-950 border border-amber-500/40 rounded-2xl p-6 shadow-2xl space-y-4 relative overflow-hidden">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-800">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xl font-bold text-white font-display">{currentBusiness.name}</h4>
                          <span className="px-2.5 py-0.5 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded-full text-[10px] font-bold">
                            {currentBusiness.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                          <Building2 className="w-3.5 h-3.5 text-amber-400" />
                          <span>{currentBusiness.category} • {currentBusiness.city}</span>
                          <Phone className="w-3.5 h-3.5 text-emerald-400 ml-2" />
                          <span>{currentBusiness.phone}</span>
                        </p>
                      </div>

                      {/* Opportunity Score Highlight */}
                      <div className="bg-slate-900/90 border border-amber-500/40 px-4 py-2 rounded-xl text-center">
                        <span className="text-[10px] text-slate-400 block font-bold">OPPORTUNITY SCORE</span>
                        <span className="text-2xl font-black text-amber-400">{currentBusiness.oppScore}%</span>
                        <span className="text-[9px] text-emerald-400 block font-bold">Est: {currentBusiness.estDeal}</span>
                      </div>
                    </div>

                    {/* Defect Audit Matrix */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                      <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                        <span className="text-slate-400 text-[10px] block font-bold">Mobile Touch Defect</span>
                        <span className="text-rose-400 font-bold">{currentBusiness.mobileStatus}</span>
                      </div>
                      <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                        <span className="text-slate-400 text-[10px] block font-bold">Page Speed Index</span>
                        <span className="text-amber-400 font-bold">{currentBusiness.speedScore} / 100 (Slow)</span>
                      </div>
                      <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                        <span className="text-slate-400 text-[10px] block font-bold">Google Reviews</span>
                        <span className="text-emerald-400 font-bold">⭐ {currentBusiness.rating} ({currentBusiness.reviews} reviews)</span>
                      </div>
                      <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                        <span className="text-slate-400 text-[10px] block font-bold">Close Probability</span>
                        <span className="text-cyan-400 font-bold">High (Immediate Need)</span>
                      </div>
                    </div>

                    {/* Identified Gaps Checklist */}
                    <div className="pt-2">
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold mb-2">Identified Vulnerabilities:</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {currentBusiness.defects.map((d, i) => (
                          <div key={i} className="flex items-center gap-2 p-2 bg-slate-900/50 rounded-lg border border-slate-800 text-slate-300">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            <span>{d}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* SCENE 4: AI WEBSITE FACTORY */}
              {activeScene === 4 && (
                <motion.div
                  key="scene-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5 }}
                  className="w-full space-y-4 text-left font-mono"
                >
                  <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                    <div>
                      <span className="text-xs uppercase tracking-widest text-cyan-400 font-bold px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-full">
                        PHASE 4: MULTI-AGENT AI SOFTWARE HOUSE
                      </span>
                      <h3 className="text-2xl font-bold font-display text-white mt-1">
                        11 Specialized AI Employees Activated
                      </h3>
                    </div>
                    <span className="text-xs text-slate-400">Target: <strong className="text-white">{currentBusiness.name}</strong></span>
                  </div>

                  {/* 8 AI Employees Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {aiEmployees.map((agent, idx) => {
                      const Icon = agent.icon;
                      return (
                        <div key={idx} className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 space-y-2 relative overflow-hidden shadow-md">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className={`p-2 rounded-lg bg-gradient-to-r ${agent.color} text-slate-950`}>
                                <Icon className="w-4 h-4" />
                              </div>
                              <div>
                                <h5 className="text-white font-bold text-xs">{agent.role}</h5>
                                <span className="text-[9px] text-slate-400">{agent.name}</span>
                              </div>
                            </div>
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                          </div>
                          <p className="text-[10px] text-slate-300 bg-slate-950/80 p-2 rounded-lg border border-slate-800 line-clamp-2">
                            {agent.tasks}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* SCENE 5: WEBSITE ASSEMBLY */}
              {activeScene === 5 && (
                <motion.div
                  key="scene-5"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  transition={{ duration: 0.5 }}
                  className="w-full space-y-4 text-left font-mono"
                >
                  <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                    <div>
                      <span className="text-xs uppercase tracking-widest text-emerald-400 font-bold px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-full">
                        PHASE 5: REAL-TIME COMPONENT ASSEMBLY
                      </span>
                      <h3 className="text-2xl font-bold font-display text-white mt-1">
                        Website Assembling In Real Time
                      </h3>
                    </div>
                    <span className="text-xs text-emerald-400 font-bold">Building React Components...</span>
                  </div>

                  {/* Simulated Assembling Layout Preview */}
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3 shadow-2xl relative overflow-hidden max-w-3xl mx-auto">
                    
                    {/* Component 1: Navbar */}
                    <motion.div
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className="bg-slate-900/90 border border-cyan-500/30 p-3 rounded-xl flex justify-between items-center"
                    >
                      <span className="text-xs font-bold text-white flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-cyan-400" />
                        {currentBusiness.name}
                      </span>
                      <span className="px-3 py-1 bg-cyan-500 text-slate-950 font-bold rounded-lg text-[10px]">
                        Book Appointment
                      </span>
                    </motion.div>

                    {/* Component 2: Hero Section */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.3 }}
                      className="bg-gradient-to-r from-slate-900 to-slate-950 border border-amber-500/30 p-6 rounded-xl space-y-3 text-center"
                    >
                      <span className="px-2.5 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-full text-[9px] font-bold">
                        ★ TOP RATED IN {currentBusiness.city.toUpperCase()}
                      </span>
                      <h4 className="text-lg md:text-xl font-bold text-white font-display">
                        {currentBusiness.heroHeadline}
                      </h4>
                      <p className="text-xs text-slate-300 max-w-lg mx-auto">
                        {currentBusiness.heroSub}
                      </p>
                    </motion.div>

                    {/* Component 3: Service Cards */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                      className="grid grid-cols-3 gap-2"
                    >
                      <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-center">
                        <span className="text-cyan-400 font-bold text-[10px] block">3D Digital Diagnostics</span>
                        <span className="text-[8px] text-slate-400">Painless Laser Scan</span>
                      </div>
                      <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-center">
                        <span className="text-amber-400 font-bold text-[10px] block">Instant VIP Booking</span>
                        <span className="text-[8px] text-slate-400">Same-Day Slots</span>
                      </div>
                      <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-center">
                        <span className="text-emerald-400 font-bold text-[10px] block">Emergency Care</span>
                        <span className="text-[8px] text-slate-400">24/7 Mobile Relay</span>
                      </div>
                    </motion.div>
                  </div>
                </motion.div>
              )}

              {/* SCENE 6: LIVE WEBSITE PREVIEW */}
              {activeScene === 6 && (
                <motion.div
                  key="scene-6"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  transition={{ duration: 0.5 }}
                  className="w-full space-y-4 text-left font-mono"
                >
                  <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                    <div>
                      <span className="text-xs uppercase tracking-widest text-cyan-400 font-bold px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-full">
                        PHASE 6: MULTI-VIEWPORT LIVE PREVIEW
                      </span>
                      <h3 className="text-2xl font-bold font-display text-white mt-1">
                        Fully Responsive Production Build
                      </h3>
                    </div>
                    <span className="text-xs text-emerald-400 font-bold">Hosted on Global CDN</span>
                  </div>

                  {/* Simulated Responsive Device Frame */}
                  <div className="bg-slate-950 border border-cyan-500/40 rounded-2xl p-4 shadow-2xl space-y-3 relative max-w-2xl mx-auto">
                    
                    {/* Browser Address Bar */}
                    <div className="flex items-center justify-between bg-slate-900 p-2 rounded-xl border border-slate-800 text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      </div>
                      <div className="bg-slate-950 px-4 py-1 rounded-lg border border-slate-800 text-slate-300 font-mono text-[11px] flex items-center gap-1.5">
                        <Lock className="w-3 h-3 text-emerald-400" />
                        <span>https://{currentBusiness.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}.piohost.net</span>
                      </div>
                      <span className="text-[10px] text-emerald-400 font-bold">200 OK</span>
                    </div>

                    {/* Preview Screen Body */}
                    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-6 text-center space-y-3">
                      <h4 className="text-lg font-bold text-white font-display">{currentBusiness.heroHeadline}</h4>
                      <p className="text-xs text-slate-300 max-w-md mx-auto">{currentBusiness.heroSub}</p>
                      <div className="flex justify-center gap-3 pt-2">
                        <button className="px-5 py-2 bg-gradient-to-r from-cyan-400 to-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg">
                          Book Appointment Now
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* SCENE 7: CLIENT OUTREACH */}
              {activeScene === 7 && (
                <motion.div
                  key="scene-7"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5 }}
                  className="w-full space-y-4 text-left font-mono"
                >
                  <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                    <div>
                      <span className="text-xs uppercase tracking-widest text-purple-400 font-bold px-3 py-1 bg-purple-500/10 border border-purple-500/30 rounded-full">
                        PHASE 7: AUTOMATED OUTREACH PREPARATION
                      </span>
                      <h3 className="text-2xl font-bold font-display text-white mt-1">
                        Unified Client Pitch Package Assembled
                      </h3>
                    </div>
                    <span className="text-xs text-cyan-400 font-bold">Outreach Queue Ready</span>
                  </div>

                  {/* Outreach Materials Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    
                    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 space-y-2">
                      <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs">
                        <FileText className="w-4 h-4" />
                        <span>Proposal PDF</span>
                      </div>
                      <p className="text-[10px] text-slate-300">
                        Custom Website Redesign & ROI Growth Plan generated for {currentBusiness.name}.
                      </p>
                    </div>

                    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 space-y-2">
                      <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs">
                        <Mail className="w-4 h-4" />
                        <span>Cold Email Pitch</span>
                      </div>
                      <p className="text-[10px] text-slate-300">
                        Personalized email highlighting mobile touch flaws with instant live demo URL link.
                      </p>
                    </div>

                    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 space-y-2">
                      <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                        <MessageSquare className="w-4 h-4" />
                        <span>WhatsApp Hook</span>
                      </div>
                      <p className="text-[10px] text-slate-300">
                        Direct phone hook message ready for WhatsApp business contact relay.
                      </p>
                    </div>

                    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 space-y-2">
                      <div className="flex items-center gap-2 text-amber-400 font-bold text-xs">
                        <Calendar className="w-4 h-4" />
                        <span>Google Meet Brief</span>
                      </div>
                      <p className="text-[10px] text-slate-300">
                        Instant calendar booking slot link set up for 1-on-1 demo closing call.
                      </p>
                    </div>

                  </div>
                </motion.div>
              )}

              {/* SCENE 8: MISSION COMPLETE */}
              {activeScene === 8 && (
                <motion.div
                  key="scene-8"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  transition={{ duration: 0.5 }}
                  className="w-full space-y-6 text-center font-mono py-4"
                >
                  <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-emerald-400 via-teal-500 to-cyan-500 p-1 mx-auto shadow-[0_0_50px_rgba(16,185,129,0.5)] animate-bounce">
                    <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center text-emerald-400">
                      <CheckCircle2 className="w-10 h-10" />
                    </div>
                  </div>

                  <div className="space-y-2 max-w-xl mx-auto">
                    <span className="text-xs uppercase tracking-widest text-emerald-400 font-bold px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-full">
                      PHASE 8: CEO SIGN-OFF & PRODUCTION READY
                    </span>
                    <h3 className="text-3xl font-bold font-display text-white">
                      Mission Complete: Ready For Outreach!
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      All 14 QA test gates passed, security review completed, local SEO schema injected, and live website preview deployed.
                    </p>
                  </div>

                  {/* Audit Certificate Badge Matrix */}
                  <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
                    <span className="px-3 py-1.5 bg-slate-900 border border-emerald-500/40 text-emerald-300 rounded-xl font-bold flex items-center gap-1.5">
                      <Check className="w-4 h-4 text-emerald-400" /> Website Hosted on CDN
                    </span>
                    <span className="px-3 py-1.5 bg-slate-900 border border-emerald-500/40 text-emerald-300 rounded-xl font-bold flex items-center gap-1.5">
                      <Check className="w-4 h-4 text-emerald-400" /> QA Passed (14/14 Gates)
                    </span>
                    <span className="px-3 py-1.5 bg-slate-900 border border-emerald-500/40 text-emerald-300 rounded-xl font-bold flex items-center gap-1.5">
                      <Check className="w-4 h-4 text-emerald-400" /> Anti-XSS Security Review
                    </span>
                    <span className="px-3 py-1.5 bg-slate-900 border border-emerald-500/40 text-emerald-300 rounded-xl font-bold flex items-center gap-1.5">
                      <Check className="w-4 h-4 text-emerald-400" /> 99/100 LCP Speed Index
                    </span>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </div>

          {/* ======================================================= */}
          {/* BOTTOM INTERACTIVE TIMELINE / SCENE SELECTOR BAR         */}
          {/* ======================================================= */}
          <div className="pt-4 border-t border-slate-800/80 space-y-3">
            
            {/* Active Scene Progress Bar */}
            <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800">
              <div 
                className="bg-gradient-to-r from-cyan-400 via-amber-400 to-emerald-400 h-full transition-all duration-100 ease-linear"
                style={{ width: `${sceneProgress}%` }}
              />
            </div>

            {/* 8 Clickable Scene Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5">
              {scenesList.map(scene => (
                <button
                  key={scene.num}
                  onClick={() => {
                    setActiveScene(scene.num);
                    setSceneProgress(0);
                  }}
                  className={`p-2 rounded-xl border text-left font-mono text-[10px] transition-all duration-200 cursor-pointer ${
                    activeScene === scene.num
                      ? 'bg-gradient-to-tr from-slate-900 to-slate-950 border-cyan-400 text-white shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                      : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  <span className={`block font-bold ${activeScene === scene.num ? 'text-cyan-400' : 'text-slate-500'}`}>
                    Scene {scene.num}
                  </span>
                  <span className="truncate block font-semibold">{scene.desc}</span>
                </button>
              ))}
            </div>
          </div>

        </motion.div>
      </div>

    </div>
  );
}
