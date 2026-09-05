/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, CheckCircle2, Database, Phone, Mail, Globe, Clock, ArrowRight, Shield, 
  Cpu, Zap, TrendingUp, AlertCircle, RefreshCw, BarChart2, Star, Users,
  Brain, Network, Workflow, Code, LineChart, Send, Terminal, Settings, 
  Search, Bot, SlidersHorizontal, Building2, Play, Volume2, Lock, ArrowUpRight, Check, ChevronRight,
  User, Layers, Eye, Smartphone, DollarSign, Laptop, CheckSquare, Plus, FileText, Activity,
  Calendar, CheckCircle, Video, PlayCircle, FolderTree, X, HelpCircle, ChevronDown, Flame,
  Share2, ShieldCheck, Sparkle, ExternalLink, Command, ZapOff, Flag
} from 'lucide-react';

// App Logo
// @ts-ignore
import appLogo from '../assets/images/lead_hunter_logo_1783597368806.jpg';
import LeadHunterHeroV2 from './LeadHunterHeroV2';

interface LandingPageProps {
  onLogin: () => void;
}

export default function LandingPage({ onLogin }: LandingPageProps) {
  // ==========================================
  // 1. CINEMATIC INTRO EXPERIENCE STATE
  // ==========================================
  const [showIntro, setShowIntro] = useState(true);
  const [introProgress, setIntroProgress] = useState(0);

  useEffect(() => {
    if (!showIntro) return;
    const interval = setInterval(() => {
      setIntroProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setShowIntro(false), 300);
          return 100;
        }
        return prev + 5;
      });
    }, 90);

    return () => clearInterval(interval);
  }, [showIntro]);

  const handleSkipIntro = () => {
    setShowIntro(false);
  };

  // ==========================================
  // 2. MOUSE PARALLAX POSITION STATE
  // ==========================================
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    const { innerWidth, innerHeight } = window;
    const x = (clientX / innerWidth - 0.5) * 20;
    const y = (clientY / innerHeight - 0.5) * 20;
    setMousePos({ x, y });
  };

  // ==========================================
  // 3. COMMAND PALETTE & TOAST SYSTEM
  // ==========================================
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [commandSearch, setCommandSearch] = useState('');
  const [toasts, setToasts] = useState<Array<{ id: number; message: string; type: 'success' | 'info' | 'warning' }>>([]);

  const showToast = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Keyboard shortcut for command palette (⌘K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
      if (e.key === 'Escape') {
        setIsCommandPaletteOpen(false);
        if (showIntro) setShowIntro(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showIntro]);

  // Live background notifications stream
  useEffect(() => {
    const interval = setInterval(() => {
      const events = [
        "🔥 Enterprise Agent identified Dental Clinic in Chicago (No Website, $3,200 Opp Score)",
        "✨ JARVIS AI deployed live demo preview for 'Apex Plumbing Lahore'",
        "📧 Personalized Cold Email delivered to CEO of 'Skyline Medical' — Opened 12s ago",
        "📅 Google Meet scheduled: 'SmileCrafters Website Redesign' ($2,500 Deal Value)",
        "🚀 WhatsApp verified 18 local business mobile contacts in Dubai regional node"
      ];
      if (Math.random() > 0.6) {
        showToast(events[Math.floor(Math.random() * events.length)], 'info');
      }
    }, 7000);
    return () => clearInterval(interval);
  }, []);

  // ==========================================
  // 4. AUTONOMOUS REAL PRODUCT WORKFLOW ANIMATION
  // ==========================================
  const workflowSteps = [
    { title: "Hunter Console Boot", desc: "Initializing AI Geo-Nodes & Neural Scanning Matrix", status: "SYSTEM ONLINE", badge: "01 / BOOT" },
    { title: "Searching Local Businesses...", desc: "Scanning Google Places & Local Directories in Target Geo", status: "SEARCHING", badge: "02 / SCAN" },
    { title: "14 Businesses Discovered", desc: "Extracted contact info, phone, ratings & address data", status: "LEADS FOUND", badge: "03 / DISCOVERY" },
    { title: "AI Website Detection", desc: "Testing HTTP/HTTPS SSL handshake & DNS response", status: "AUDITING", badge: "04 / AUDIT" },
    { title: "No Website Detected!", desc: "High Opportunity Target identified: 'Smile Care Clinic'", status: "DEFECT FOUND", badge: "05 / TARGET" },
    { title: "Opportunity Score: 96%", desc: "Mobile Defect & Insecure HTTP - High Close Likelihood", status: "SCORE: 96%", badge: "06 / EVAL" },
    { title: "Generating AI Demo Website", desc: "Synthesizing custom responsive layout & booking form", status: "BUILDING", badge: "07 / DEMO BUILD" },
    { title: "Deploying Live Demo Preview", desc: "Hosting sandbox preview URL on global CDN", status: "DEPLOYING", badge: "08 / HOSTING" },
    { title: "Demo Website Online!", desc: "https://leadhunter.app/demo/smilecare-chicago", status: "LIVE URL", badge: "09 / ONLINE" },
    { title: "Drafting Personalized Outreach", desc: "JARVIS AI composing email pitch + WhatsApp hook", status: "DRAFTING", badge: "10 / OUTREACH" },
    { title: "Sending Cold Pitch", desc: "Gmail SMTP handshake verified. Message dispatched", status: "SENT", badge: "11 / DELIVERED" },
    { title: "Client Booked Meeting!", desc: "Automated response converted lead to Google Meet", status: "BOOKED", badge: "12 / MEETING" },
    { title: "CRM & Pipeline Updated", desc: "Deal added to Active Pipeline ($2,500 MRR)", status: "CRM UPDATED", badge: "13 / CRM" },
    { title: "Revenue Dashboard Updated", desc: "Monthly Recurring Revenue increased to $18,400", status: "+$2,500 MRR", badge: "14 / REVENUE" }
  ];

  const [activeWorkflowIndex, setActiveWorkflowIndex] = useState(0);
  const [isWorkflowPaused, setIsWorkflowPaused] = useState(false);

  useEffect(() => {
    if (isWorkflowPaused) return;
    const timer = setInterval(() => {
      setActiveWorkflowIndex(prev => (prev + 1) % workflowSteps.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [isWorkflowPaused, workflowSteps.length]);

  // ==========================================
  // 5. LIVE ANIMATED STATS COUNTERS
  // ==========================================
  const [leadsCount, setLeadsCount] = useState(2849120);
  const [demosCount, setDemosCount] = useState(842910);
  const [emailsCount, setEmailsCount] = useState(1420800);
  const [revenueCount, setRevenueCount] = useState(18420500);

  useEffect(() => {
    const timer = setInterval(() => {
      setLeadsCount(prev => prev + Math.floor(Math.random() * 3) + 1);
      setDemosCount(prev => prev + Math.floor(Math.random() * 2) + 1);
      setEmailsCount(prev => prev + Math.floor(Math.random() * 4) + 1);
      setRevenueCount(prev => prev + Math.floor(Math.random() * 25) + 10);
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  // ==========================================
  // 6. INTERACTIVE SEARCH SANDBOX DEMO
  // ==========================================
  const [sandboxNiche, setSandboxNiche] = useState('Dental Clinic');
  const [sandboxCity, setSandboxCity] = useState('Chicago');
  const [sandboxState, setSandboxState] = useState<'idle' | 'running' | 'done'>('idle');
  const [sandboxLogs, setSandboxLogs] = useState<string[]>([]);
  const [sandboxResults, setSandboxResults] = useState<any[]>([]);

  const handleRunSandboxScan = () => {
    setSandboxState('running');
    setSandboxLogs([]);
    setSandboxResults([]);

    const steps = [
      `[node] Connecting to Google Places API geo-node in ${sandboxCity}...`,
      `[filter] Querying active business directory for: "${sandboxNiche}"`,
      `[dns] Auditing web domain presence & HTTP/HTTPS headers...`,
      `[ai] Opportunity Score calculation: 3 businesses without websites found!`,
      `[jarvis] Synthesizing custom AI Demo Websites and personalized pitches...`
    ];

    steps.forEach((log, idx) => {
      setTimeout(() => {
        setSandboxLogs(prev => [...prev, log]);
        if (idx === 3) {
          setSandboxResults([
            {
              id: 1,
              name: `${sandboxNiche.toUpperCase()} ASSOCIATES`,
              city: sandboxCity,
              phone: "+1 (312) 555-8912",
              rating: 3.8,
              website: "No Website Found",
              opportunityScore: 96,
              pitch: `Hi Dr. Smith, patients searching for ${sandboxNiche} in ${sandboxCity} on smartphones can't book appointments online. We built a live custom demo preview for your clinic.`
            },
            {
              id: 2,
              name: `PREMIER ${sandboxNiche.toUpperCase()} CARE`,
              city: sandboxCity,
              phone: "+1 (312) 555-4012",
              rating: 4.1,
              website: "Insecure HTTP / Non-Mobile",
              opportunityScore: 88,
              pitch: `Hi Practice Manager, your current site fails mobile speed tests. Access your personalized AI demo design to double online patient conversions.`
            }
          ]);
        }
        if (idx === steps.length - 1) {
          setSandboxState('done');
          showToast(`Sandbox simulation completed for ${sandboxNiche} in ${sandboxCity}!`, 'success');
        }
      }, (idx + 1) * 600);
    });
  };

  // ==========================================
  // 7. ROI CALCULATOR STATE
  // ==========================================
  const [pitchCount, setPitchCount] = useState(50);
  const [closeRate, setCloseRate] = useState(6); // 6%
  const [dealPrice, setDealPrice] = useState(2500); // $2500

  const projectedDealsPerMonth = useMemo(() => Math.round((pitchCount * 4 * (closeRate / 100)) * 10) / 10, [pitchCount, closeRate]);
  const projectedMonthlyRevenue = useMemo(() => Math.round(projectedDealsPerMonth * dealPrice), [projectedDealsPerMonth, dealPrice]);
  const projectedAnnualRevenue = useMemo(() => Math.round(projectedMonthlyRevenue * 12), [projectedMonthlyRevenue]);

  // ==========================================
  // 8. INTERACTIVE LIVE DEMO MODAL STATE & FAQ
  // ==========================================
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <div 
      onMouseMove={handleMouseMove}
      className="min-h-screen bg-[#050505] text-slate-100 font-sans overflow-x-hidden relative flex flex-col justify-between selection:bg-[#DAA520]/30 selection:text-white"
    >
      
      {/* ========================================================= */}
      {/* CINEMATIC INTRO EXPERIENCE OVERLAY (2-3s BOOT ANIMATION)   */}
      {/* ========================================================= */}
      <AnimatePresence>
        {showIntro && (
          <motion.div
            key="intro-overlay"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.5, ease: 'easeInOut' }}
            className="fixed inset-0 z-[9999] bg-[#050505] flex flex-col items-center justify-center p-6 text-center overflow-hidden"
          >
            {/* Ambient Background Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#DAA520]/10 rounded-full filter blur-[140px] pointer-events-none animate-pulse" />

            {/* Scanning Laser Line */}
            <motion.div 
              animate={{ y: ['-100%', '100%'] }}
              transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
              className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-[#DAA520] to-transparent shadow-[0_0_15px_#DAA520]"
            />

            {/* Logo & Boot Branding */}
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="relative z-10 flex flex-col items-center space-y-5"
            >
              <div className="relative">
                <div className="w-20 h-20 rounded-2xl overflow-hidden border border-[#DAA520]/40 p-1 shadow-[0_0_30px_rgba(218,165,32,0.3)] bg-slate-900/80 backdrop-blur-md">
                  <img src={appLogo} alt="LeadHunter Pro" className="w-full h-full object-cover rounded-xl" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-[#DAA520] rounded-full flex items-center justify-center border-2 border-slate-950 text-black shadow-lg">
                  <Sparkles className="w-3 h-3 fill-black" />
                </div>
              </div>

              <div className="space-y-1">
                <h2 className="text-2xl font-bold tracking-tight text-white flex items-center justify-center gap-2 serif-header">
                  LEADHUNTER <span className="text-[#DAA520] font-mono">PRO V12</span>
                </h2>
                <p className="text-xs font-mono text-slate-400 tracking-wider uppercase flex items-center justify-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-[#DAA520] animate-spin" />
                  Initializing AI Client Acquisition Engine...
                </p>
              </div>

              {/* Boot Progress Bar */}
              <div className="w-64 bg-slate-900 border border-slate-800 rounded-full h-2 p-0.5 overflow-hidden shadow-inner">
                <motion.div 
                  className="bg-gradient-to-r from-[#B8860B] via-[#DAA520] to-[#F3D36C] h-full rounded-full"
                  style={{ width: `${introProgress}%` }}
                />
              </div>

              <div className="flex items-center justify-between w-64 text-[10px] font-mono text-slate-500">
                <span>SYSTEM BOOT</span>
                <span className="text-[#DAA520] font-bold">{introProgress}%</span>
              </div>

              {/* Skip Intro Button */}
              <button
                onClick={handleSkipIntro}
                className="mt-4 px-4 py-1.5 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-xs font-mono text-slate-300 hover:text-white transition duration-200 cursor-pointer flex items-center gap-1.5 shadow-md"
              >
                <span>Skip Intro</span>
                <span className="text-[10px] text-slate-500">[ESC]</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* DYNAMIC BACKGROUND AMBIENT GRAPHICS                         */}
      {/* ========================================================= */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0 select-none">
        {/* Animated Radial Orbs */}
        <div 
          className="absolute top-[-10%] left-[-5%] w-[55vw] h-[55vw] bg-[#DAA520]/[0.05] rounded-full filter blur-[150px] transition-transform duration-700 ease-out"
          style={{ transform: `translate(${mousePos.x * 1.5}px, ${mousePos.y * 1.5}px)` }}
        />
        <div 
          className="absolute top-[30%] right-[-10%] w-[50vw] h-[50vw] bg-[#1c1c22]/40 rounded-full filter blur-[140px] transition-transform duration-700 ease-out"
          style={{ transform: `translate(${-mousePos.x * 1.2}px, ${-mousePos.y * 1.2}px)` }}
        />

        {/* Global Mesh Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.012)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.012)_1px,transparent_1px)] bg-[size:48px_48px]" />
      </div>

      {/* ========================================================= */}
      {/* TOP ENTERPRISE NAVIGATION HEADER                           */}
      {/* ========================================================= */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#050505]/90 border-b border-white/10 transition-all duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Brand Logo & Version Tag */}
          <div className="flex items-center gap-3">
            <div className="relative group cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <div className="w-10 h-10 rounded-xl overflow-hidden border border-[#DAA520]/40 p-0.5 shadow-[0_0_15px_rgba(218,165,32,0.2)] bg-slate-900 group-hover:scale-105 transition duration-200">
                <img src={appLogo} alt="LeadHunter Pro" className="w-full h-full object-cover rounded-lg" />
              </div>
            </div>

            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg text-white tracking-tight serif-header">LEADHUNTER</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#DAA520]/10 text-[#DAA520] border border-[#DAA520]/30 font-bold uppercase tracking-widest">
                  PRO V12
                </span>
              </div>
              <span className="text-[10px] font-mono text-slate-400">Autonomous Client Acquisition SaaS</span>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="hidden lg:flex items-center gap-7 text-xs font-mono tracking-wide text-slate-300">
            <a href="#workflow" className="hover:text-white transition duration-150 flex items-center gap-1">
              <Workflow className="w-3.5 h-3.5 text-[#DAA520]" />
              Workflow
            </a>
            <a href="#features" className="hover:text-white transition duration-150 flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5 text-[#DAA520]" />
              AI Engines
            </a>
            <a href="#sandbox" className="hover:text-white transition duration-150 flex items-center gap-1">
              <Search className="w-3.5 h-3.5 text-emerald-400" />
              Live Scanner
            </a>
            <a href="#calculator" className="hover:text-white transition duration-150 flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5 text-[#DAA520]" />
              ROI Estimator
            </a>
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-3">
            {/* Command Palette Trigger */}
            <button
              onClick={() => setIsCommandPaletteOpen(true)}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 text-xs font-mono text-slate-400 hover:text-white transition duration-200 cursor-pointer shadow-sm"
              title="Open Command Palette (⌘K)"
            >
              <Command className="w-3.5 h-3.5 text-[#DAA520]" />
              <span>Cmd</span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-[9px] text-slate-300 border border-slate-700">⌘K</kbd>
            </button>

            {/* Launch App Button */}
            <button
              onClick={onLogin}
              className="btn-gold px-5 py-2.5 rounded-xl font-mono text-xs font-bold transition duration-300 cursor-pointer flex items-center gap-2"
            >
              <span>Launch App</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* ========================================================= */}
      {/* MAIN LANDING CONTENT SECTIONS                              */}
      {/* ========================================================= */}
      <main className="relative z-10 space-y-28 pb-20">

        {/* --------------------------------------------------------- */}
        {/* HERO SECTION V2: CINEMATIC 3D AI CLIENT HUNTING FACTORY   */}
        {/* --------------------------------------------------------- */}
        <section className="relative">
          <LeadHunterHeroV2 onLogin={onLogin} onOpenSimulator={() => setIsDemoModalOpen(true)} />
        </section>

        {/* --------------------------------------------------------- */}
        {/* LIVE COUNTERS & MISSION CONTROL TELEMETRY                 */}
        {/* --------------------------------------------------------- */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-950/80 border border-cyan-500/30 rounded-3xl p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.8)] backdrop-blur-2xl relative overflow-hidden">
            {/* Subtle glow border line */}
            <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-70" />
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center divide-y lg:divide-y-0 lg:divide-x divide-slate-800/80">
              
              <div className="space-y-2 pt-4 lg:pt-0">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Businesses Discovered</span>
                <span className="text-3xl sm:text-4xl font-black text-white font-mono tracking-tight text-cyan-400">
                  {leadsCount.toLocaleString()}
                </span>
                <span className="text-[10px] font-mono text-emerald-400 block font-bold flex items-center justify-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  +142 discovered this hour
                </span>
              </div>

              <div className="space-y-2 pt-4 lg:pt-0">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">AI Demos Generated</span>
                <span className="text-3xl sm:text-4xl font-black text-white font-mono tracking-tight text-teal-300">
                  {demosCount.toLocaleString()}
                </span>
                <span className="text-[10px] font-mono text-cyan-300 block font-bold">Hosted on Global CDN</span>
              </div>

              <div className="space-y-2 pt-4 lg:pt-0">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Cold Outreach Sent</span>
                <span className="text-3xl sm:text-4xl font-black text-white font-mono tracking-tight text-indigo-400">
                  {emailsCount.toLocaleString()}
                </span>
                <span className="text-[10px] font-mono text-indigo-300 block font-bold">Email & WhatsApp Relay</span>
              </div>

              <div className="space-y-2 pt-4 lg:pt-0">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Total Client Revenue</span>
                <span className="text-3xl sm:text-4xl font-black text-white font-mono tracking-tight text-amber-400">
                  ${(revenueCount / 1000000).toFixed(2)}M
                </span>
                <span className="text-[10px] font-mono text-amber-300 block font-bold">Closed by Partner Agencies</span>
              </div>

            </div>
          </div>
        </section>

        {/* --------------------------------------------------------- */}
        {/* SCROLL STORYTELLING WORKFLOW SECTION                      */}
        {/* --------------------------------------------------------- */}
        <section id="workflow" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-mono uppercase tracking-widest text-cyan-400 font-bold px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30">
              AUTONOMOUS 8-STEP PIPELINE
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight font-display">
              From Opportunity Discovery to <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-amber-400">
                $2,000+ Closed Client Deals
              </span>
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
              LeadHunter Pro operates like an autonomous software agency co-pilot—discovering unserved local businesses, auditing defects, assembling custom websites, and dispatching client outreach on autopilot.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { step: "01", title: "Geo-Node Discovery", icon: Search, color: "text-cyan-400", desc: "Find local businesses in Pakistan, US, UK, UAE & Dubai operating without responsive websites using Google Places indexers." },
              { step: "02", title: "Audit Vulnerabilities", icon: Shield, color: "text-amber-400", desc: "Analyze mobile touch targets, SSL security, load speed, and calculate Opportunity Scores up to 99%." },
              { step: "03", title: "CEO AI Planning", icon: Cpu, color: "text-indigo-400", desc: "CEO AI assigns tasks across 11 specialized AI employees to build custom design tokens, copy, and code." },
              { step: "04", title: "AI Website Factory", icon: Code, color: "text-teal-400", desc: "Multi-agent factory synthesizes hero banners, services, booking forms, and responsive layouts in seconds." },
              { step: "05", title: "Automated QA Gates", icon: CheckCircle2, color: "text-emerald-400", desc: "14 testing gates verify cross-browser compatibility, sub-0.8s LCP load time, and DOM sanitization." },
              { step: "06", title: "Outreach Package", icon: Mail, color: "text-purple-400", desc: "JARVIS AI drafts personalized cold emails, WhatsApp hooks, and custom PDF proposals automatically." },
              { step: "07", title: "Production Hosting", icon: Globe, color: "text-cyan-400", desc: "Deploy live interactive sandbox demos on PioHost global CDN with 1-click preview links." },
              { step: "08", title: "CRM & Revenue Sync", icon: BarChart2, color: "text-amber-400", desc: "Organize client pipelines, track meeting bookings, and monitor monthly agency revenue growth." }
            ].map((item, idx) => (
              <div 
                key={idx}
                className="bg-slate-950/80 border border-slate-800/80 hover:border-cyan-500/50 rounded-2xl p-6 space-y-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(6,182,212,0.15)] group backdrop-blur-md relative overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-2xl font-black text-slate-700 group-hover:text-cyan-400 transition duration-200">
                    {item.step}
                  </span>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 shadow-inner">
                    <item.icon className={`w-5 h-5 ${item.color}`} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition duration-200">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </section>

        {/* --------------------------------------------------------- */}
        {/* INTERACTIVE LIVE SCANNER SANDBOX                          */}
        {/* --------------------------------------------------------- */}
        <section id="sandbox" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-950 border border-indigo-500/30 rounded-3xl p-6 sm:p-10 shadow-[0_0_50px_rgba(99,102,241,0.15)] backdrop-blur-xl space-y-8">
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
              <div className="space-y-1">
                <span className="text-xs font-mono text-indigo-400 uppercase tracking-widest font-bold flex items-center gap-1">
                  <Terminal className="w-4 h-4 text-indigo-400" />
                  INTERACTIVE SCANNER SANDBOX
                </span>
                <h3 className="text-2xl font-black text-white">Test the Client Hunting Engine Live</h3>
                <p className="text-xs text-slate-400">Type any Niche and City to simulate real-time lead discovery and AI demo generation.</p>
              </div>

              <span className="text-[10px] font-mono px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold self-start md:self-auto">
                SANDBOX MODE ACTIVE
              </span>
            </div>

            {/* Controls Row */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-5 space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase block font-bold">Target Niche</label>
                <input
                  type="text"
                  value={sandboxNiche}
                  onChange={e => setSandboxNiche(e.target.value)}
                  placeholder="e.g. Dental Clinic, School, Restaurant"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div className="sm:col-span-4 space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase block font-bold">Target City / Region</label>
                <input
                  type="text"
                  value={sandboxCity}
                  onChange={e => setSandboxCity(e.target.value)}
                  placeholder="e.g. Chicago, Lahore, Dubai"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div className="sm:col-span-3 flex items-end">
                <button
                  onClick={handleRunSandboxScan}
                  disabled={sandboxState === 'running'}
                  className="w-full bg-gradient-to-r from-indigo-600 to-teal-500 hover:from-indigo-500 hover:to-teal-400 text-white font-mono text-xs font-bold py-3.5 px-4 rounded-xl transition duration-200 cursor-pointer shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {sandboxState === 'running' ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Scanning...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4" />
                      <span>Run AI Scan</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Sandbox Results Display */}
            {sandboxLogs.length > 0 && (
              <div className="space-y-4 pt-2">
                <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 font-mono text-xs text-indigo-300 space-y-1.5 shadow-inner">
                  {sandboxLogs.map((log, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="text-slate-600">&gt;</span>
                      <span>{log}</span>
                    </div>
                  ))}
                </div>

                {sandboxResults.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    {sandboxResults.map(lead => (
                      <div key={lead.id} className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <h5 className="font-bold text-white text-base">{lead.name}</h5>
                            <p className="text-xs text-slate-400 font-mono">{lead.city} • Rating {lead.rating}★</p>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[10px] font-mono font-bold">
                            {lead.website}
                          </span>
                        </div>

                        <div className="p-3 rounded bg-slate-950 border border-slate-800 text-xs text-slate-300 font-mono">
                          <span className="text-[10px] text-teal-400 font-bold block mb-1">Generated Pitch Hook:</span>
                          <p>{lead.pitch}</p>
                        </div>

                        <div className="flex items-center justify-between pt-1 text-xs">
                          <span className="font-mono text-amber-400 font-bold">Opportunity Score: {lead.opportunityScore}%</span>
                          <button
                            onClick={onLogin}
                            className="text-xs text-indigo-400 hover:text-indigo-300 font-mono font-bold underline cursor-pointer"
                          >
                            Open Lead Dossier &rarr;
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
        </section>

        {/* --------------------------------------------------------- */}
        {/* ALL 12 CORE FEATURE GLASS CARDS                           */}
        {/* --------------------------------------------------------- */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-mono uppercase tracking-widest text-teal-400 font-bold px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30">
              COMPLETE FEATURE SUITE
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              12 Enterprise AI Engines Included
            </h2>
            <p className="text-sm text-slate-400">
              Built specifically to empower agencies, freelancers, and sales reps to dominate client acquisition.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { name: "Client Hunting Engine", icon: Search, color: "text-indigo-400", desc: "Discovers unserved local businesses without websites across any global city or zip code." },
              { name: "Pakistan Lead Engine", icon: Flag, color: "text-emerald-400", desc: "Specialized scraper for Pakistani medical practices, schools, restaurants & contractors." },
              { name: "International Lead Engine", icon: Globe, color: "text-teal-400", desc: "Scans US, UK, UAE & European business directories with verified phone formats." },
              { name: "AI Business Intelligence", icon: Shield, color: "text-amber-400", desc: "Audits SSL security, mobile load speed, HTTP headers & calculates Opportunity Scores." },
              { name: "AI Website Builder", icon: Code, color: "text-rose-400", desc: "Synthesizes tailored wireframes, landing pages & contact forms in seconds." },
              { name: "AI Demo Hosting", icon: ExternalLink, color: "text-cyan-400", desc: "Instant one-click CDN hosting with custom live preview links to share with clients." },
              { name: "Autonomous CRM", icon: Database, color: "text-purple-400", desc: "Drag-and-drop deal pipelines, client dossier cards, notes & lead status logs." },
              { name: "Google WorkHub", icon: Mail, color: "text-indigo-400", desc: "Syncs with Gmail, Google Workspace, Calendar & Meet for seamless client comms." },
              { name: "Cold Email Outreach", icon: Send, color: "text-teal-400", desc: "JARVIS AI writes personalized email pitches tailored to each business's specific gaps." },
              { name: "Meeting Scheduler", icon: Calendar, color: "text-emerald-400", desc: "Automates calendar booking links and instant Google Meet link creation." },
              { name: "Real-Time Analytics", icon: BarChart2, color: "text-amber-400", desc: "Live ROI tracking, response rates, closed deals index & agency revenue forecasting." },
              { name: "Jarvis AI Executive Assistant", icon: Bot, color: "text-rose-400", desc: "Cognitive AI co-pilot guiding sales strategy, campaign planning & objection handling." }
            ].map((feat, idx) => (
              <div 
                key={idx}
                className="bg-slate-950/80 border border-slate-800/80 hover:border-teal-500/40 rounded-2xl p-6 space-y-3 transition duration-300 hover:-translate-y-1 backdrop-blur-md"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <feat.icon className={`w-5 h-5 ${feat.color}`} />
                  </div>
                  <h3 className="font-bold text-white text-base">{feat.name}</h3>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed font-normal">
                  {feat.desc}
                </p>
              </div>
            ))}
          </div>

        </section>

        {/* --------------------------------------------------------- */}
        {/* INTERACTIVE ROI / REVENUE CALCULATOR                      */}
        {/* --------------------------------------------------------- */}
        <section id="calculator" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl backdrop-blur-xl space-y-8">
            
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-bold px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30">
                AGENCY GROWTH CALCULATOR
              </span>
              <h2 className="text-3xl font-black text-white">Project Your Agency Earnings</h2>
              <p className="text-xs text-slate-400">See how sending automated AI demo website pitches turns into recurring agency revenue.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              {/* Sliders Column */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* Pitch Count Slider */}
                <div className="space-y-2 bg-slate-900/80 p-4 rounded-xl border border-slate-800">
                  <div className="flex justify-between items-center text-xs font-mono">
                    <span className="text-slate-300 font-bold">Weekly AI Demo Pitches Sent:</span>
                    <span className="text-indigo-400 font-black text-sm">{pitchCount} Pitches / wk</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="200"
                    step="5"
                    value={pitchCount}
                    onChange={e => setPitchCount(Number(e.target.value))}
                    className="w-full accent-indigo-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Close Rate Slider */}
                <div className="space-y-2 bg-slate-900/80 p-4 rounded-xl border border-slate-800">
                  <div className="flex justify-between items-center text-xs font-mono">
                    <span className="text-slate-300 font-bold">Estimated Close Rate:</span>
                    <span className="text-teal-400 font-black text-sm">{closeRate}%</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="20"
                    step="1"
                    value={closeRate}
                    onChange={e => setCloseRate(Number(e.target.value))}
                    className="w-full accent-teal-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Service Price Slider */}
                <div className="space-y-2 bg-slate-900/80 p-4 rounded-xl border border-slate-800">
                  <div className="flex justify-between items-center text-xs font-mono">
                    <span className="text-slate-300 font-bold">Average Website Deal Price:</span>
                    <span className="text-emerald-400 font-black text-sm">${dealPrice.toLocaleString()}</span>
                  </div>
                  <input
                    type="range"
                    min="500"
                    max="10000"
                    step="250"
                    value={dealPrice}
                    onChange={e => setDealPrice(Number(e.target.value))}
                    className="w-full accent-emerald-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
                  />
                </div>

              </div>

              {/* Projected Earnings Output */}
              <div className="lg:col-span-5 bg-gradient-to-b from-slate-900 to-[#080e1a] border border-indigo-500/30 rounded-2xl p-6 text-center space-y-6 shadow-xl">
                <span className="text-xs font-mono text-indigo-400 uppercase tracking-widest block font-bold">
                  PROJECTED MONTHLY REVENUE
                </span>

                <div className="space-y-1">
                  <span className="text-4xl sm:text-5xl font-black text-white font-mono text-emerald-400">
                    ${projectedMonthlyRevenue.toLocaleString()}
                  </span>
                  <span className="text-xs font-mono text-slate-400 block">/ Month Recurring</span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-800 text-xs font-mono">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-500 block">Deals / Month</span>
                    <span className="text-white font-bold">{projectedDealsPerMonth} Clients</span>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-500 block">Annual Revenue</span>
                    <span className="text-amber-400 font-bold">${projectedAnnualRevenue.toLocaleString()}</span>
                  </div>
                </div>

                <button
                  onClick={onLogin}
                  className="w-full py-3.5 rounded-xl font-mono text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition cursor-pointer shadow-lg flex items-center justify-center gap-2"
                >
                  <span>Start Hunting Clients Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </div>

          </div>
        </section>

        {/* --------------------------------------------------------- */}
        {/* AGENCY CASE STUDIES & SUCCESS STORIES WALL                */}
        {/* --------------------------------------------------------- */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-400 font-bold px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30">
              AGENCY SUCCESS STORIES
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight font-display">
              Real Agencies. Real $2,000+ Deals.
            </h2>
            <p className="text-sm text-slate-300 font-normal">
              Hear from agency owners and freelancers scaling monthly recurring revenue with LeadHunter Pro.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                quote: "In our first week using LeadHunter Pro in Chicago, we discovered 14 dental clinics operating without mobile sites. The AI website generator created live preview links in 20 seconds. We closed 4 clients for $12,000 total!",
                name: "Hamza Malik",
                role: "Founder, Apex Growth Media",
                location: "Chicago, IL",
                metric: "$12,000 Closed in 7 Days",
                avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
              },
              {
                quote: "Scraping Pakistani medical practices and private schools without websites was a goldmine. The specialized Pakistan Lead Engine extracts verified WhatsApp numbers so we send instant preview links. It added $14,000 MRR to our agency.",
                name: "Zayn Sheikh",
                role: "Managing Director, DigitalEdge Lahore",
                location: "Lahore, Pakistan",
                metric: "+$14,000 MRR Added",
                avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
              },
              {
                quote: "The 11 AI Employees build better landing pages than my previous $80/hr designer. Clients are blown away when we send them a fully customized live website before even booking a sales call. Closing deals is effortless.",
                name: "Sophia Martinez",
                role: "Lead Strategist, Nexus Design Studio",
                location: "Miami, FL",
                metric: "78% Cold Pitch Close Rate",
                avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80"
              }
            ].map((story, i) => (
              <div 
                key={i}
                className="bg-slate-950/80 border border-slate-800/80 hover:border-emerald-500/40 rounded-2xl p-6 space-y-4 shadow-xl backdrop-blur-md flex flex-col justify-between transition duration-300"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(5)].map((_, s) => (
                      <Star key={s} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed italic">
                    "{story.quote}"
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src={story.avatar} alt={story.name} className="w-10 h-10 rounded-full object-cover border border-slate-700" />
                    <div>
                      <h4 className="text-xs font-bold text-white">{story.name}</h4>
                      <p className="text-[10px] text-slate-400 font-mono">{story.role} • {story.location}</p>
                    </div>
                  </div>
                  <span className="px-2 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[9px] font-mono font-bold rounded-lg shrink-0">
                    {story.metric}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* --------------------------------------------------------- */}
        {/* FAQ ACCORDION MATRIX                                      */}
        {/* --------------------------------------------------------- */}
        <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-3">
            <span className="text-xs font-mono uppercase tracking-widest text-cyan-400 font-bold px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30">
              FREQUENTLY ASKED QUESTIONS
            </span>
            <h2 className="text-3xl font-black text-white font-display">
              Everything You Need to Know
            </h2>
            <p className="text-xs text-slate-400">
              Clear answers regarding lead sourcing accuracy, AI website quality, and agency outreach.
            </p>
          </div>

          <div className="space-y-3 font-mono">
            {[
              {
                q: "How does LeadHunter Pro find businesses without websites?",
                a: "LeadHunter Pro connects directly to Google Places API geo-nodes, local business directories, and public registrar indexes. It tests domain DNS handshakes and HTTP status codes in real time to identify businesses operating without active websites or with broken mobile layouts."
              },
              {
                q: "How long does it take the AI Factory to generate a custom website?",
                a: "Between 10 to 15 seconds! The 11 specialized AI employees work in parallel—building layout tokens, generating SEO metadata, writing high-conversion copy, creating booking forms, and running 14 automated testing gates."
              },
              {
                q: "Are the cold email and WhatsApp outreach pitches automated?",
                a: "Yes. JARVIS AI analyzes the business's specific vulnerabilities (e.g. missing mobile touch targets, slow HTTP speed) and composes personalized cold email pitches and WhatsApp hook messages with embedded live preview URLs."
              },
              {
                q: "Can I export generated websites to WordPress, HTML, or React?",
                a: "Absolutely. LeadHunter Pro allows 1-click HTML/CSS export, React TSX component downloads, or direct high-speed hosting on PioHost CDN preview links."
              },
              {
                q: "Does LeadHunter Pro support regional markets like Pakistan, UAE, US & UK?",
                a: "Yes! LeadHunter Pro contains dedicated scraping engines for Pakistani medical practices, private schools, restaurants, and contractors, alongside multi-currency support for US, UK, European, and UAE business directories."
              },
              {
                q: "How does the free trial work?",
                a: "You can start testing LeadHunter Pro immediately with 50 free lead searches and 10 full AI website generations—no credit card required. Upgrade anytime to Agency Pro for unlimited scans."
              }
            ].map((faq, idx) => (
              <div 
                key={idx}
                className="bg-slate-950/90 border border-slate-800 rounded-2xl overflow-hidden transition"
              >
                <button
                  onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                  className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 text-sm font-bold text-white hover:text-cyan-300 transition cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <HelpCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>{faq.q}</span>
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${openFaqIndex === idx ? 'rotate-180 text-cyan-400' : ''}`} />
                </button>

                <AnimatePresence>
                  {openFaqIndex === idx && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="px-5 pb-5 pt-0 text-xs text-slate-300 leading-relaxed font-sans border-t border-slate-900"
                    >
                      <p className="pt-3">{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </section>

        {/* --------------------------------------------------------- */}
        {/* FINAL CALL TO ACTION                                      */}
        {/* --------------------------------------------------------- */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <div className="bg-gradient-to-r from-cyan-950/60 via-slate-950 to-indigo-950/60 border border-cyan-500/40 rounded-3xl p-10 sm:p-14 space-y-6 shadow-[0_0_80px_rgba(6,182,212,0.2)] backdrop-blur-2xl relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight font-display">
              Ready to Close Your Next $2,000 Client?
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed font-normal">
              Join thousands of freelancers, agencies, and sales teams using LeadHunter Pro V4 AI Mission Control to discover unserved businesses and deploy custom websites on autopilot.
            </p>
            
            <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
              <button
                onClick={onLogin}
                className="px-10 py-4 rounded-xl font-mono text-sm font-bold text-slate-950 shadow-[0_0_40px_rgba(6,182,212,0.6)] bg-gradient-to-r from-cyan-400 via-teal-400 to-amber-400 hover:scale-[1.03] transition duration-200 cursor-pointer inline-flex items-center gap-3"
              >
                <Zap className="w-5 h-5 fill-slate-950" />
                <span>Launch LeadHunter Pro V4</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

      </main>

      {/* ========================================================= */}
      {/* FOOTER                                                    */}
      {/* ========================================================= */}
      <footer className="border-t border-slate-800/80 bg-[#020305] py-8 text-xs font-mono text-slate-500 z-10 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded overflow-hidden">
              <img src={appLogo} alt="Logo" className="w-full h-full object-cover" />
            </div>
            <span>© 2026 LeadHunter Pro V12. All Rights Reserved.</span>
          </div>

          <div className="flex items-center gap-6 text-slate-400">
            <button onClick={() => showToast('Terms of Service loaded', 'info')} className="hover:text-white cursor-pointer">Terms</button>
            <button onClick={() => showToast('Privacy Policy loaded', 'info')} className="hover:text-white cursor-pointer">Privacy</button>
            <button onClick={() => showToast('Security Specs loaded', 'info')} className="hover:text-white cursor-pointer">Security</button>
            <button onClick={onLogin} className="text-indigo-400 hover:text-indigo-300 font-bold cursor-pointer">App Login &rarr;</button>
          </div>
        </div>
      </footer>

      {/* ========================================================= */}
      {/* COMMAND PALETTE MODAL                                     */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isCommandPaletteOpen && (
          <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-md flex items-start justify-center pt-24 px-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-950 border border-indigo-500/40 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl space-y-2 p-2"
            >
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  autoFocus
                  value={commandSearch}
                  onChange={e => setCommandSearch(e.target.value)}
                  placeholder="Type a command or search feature..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div className="p-2 space-y-1 max-h-64 overflow-y-auto font-mono text-xs">
                {[
                  { title: "Launch Client Scraper", action: () => { showToast('Scraper initialized', 'success'); onLogin(); } },
                  { title: "Open JARVIS AI Assistant", action: () => { showToast('JARVIS AI loaded', 'info'); onLogin(); } },
                  { title: "Run Pakistan Leads Scan", action: () => { showToast('Pakistan node active', 'success'); onLogin(); } },
                  { title: "View ROI Calculator", action: () => { setIsCommandPaletteOpen(false); window.location.hash = '#calculator'; } },
                  { title: "Test Interactive Scanner Sandbox", action: () => { setIsCommandPaletteOpen(false); window.location.hash = '#sandbox'; } }
                ].filter(c => c.title.toLowerCase().includes(commandSearch.toLowerCase())).map((cmd, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      cmd.action();
                      setIsCommandPaletteOpen(false);
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-slate-900 text-slate-300 hover:text-white transition flex items-center justify-between cursor-pointer"
                  >
                    <span>{cmd.title}</span>
                    <kbd className="text-[10px] text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded">↵ Enter</kbd>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* FULL INTERACTIVE SIMULATOR MODAL                          */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isDemoModalOpen && (
          <div className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-slate-950 border border-indigo-500/40 rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl p-6 sm:p-8 space-y-6 relative"
            >
              <button
                onClick={() => setIsDemoModalOpen(false)}
                className="absolute top-6 right-6 p-2 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-1">
                <span className="text-xs font-mono text-indigo-400 font-bold uppercase tracking-widest">
                  FULL INTERACTIVE SOFTWARE SIMULATION
                </span>
                <h3 className="text-2xl font-black text-white">LeadHunter Pro V12 Live Demo</h3>
                <p className="text-xs text-slate-400">Experience how LeadHunter Pro manages the end-to-end client acquisition pipeline.</p>
              </div>

              <div className="bg-[#050812] border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 text-xs font-mono">
                  <span className="text-slate-300 font-bold flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
                    AUTONOMOUS PIPELINE DEMO
                  </span>
                  <span className="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-bold">
                    STEP {activeWorkflowIndex + 1} OF 14
                  </span>
                </div>

                <div className="p-4 bg-slate-900/90 rounded-xl space-y-2 border border-slate-800">
                  <h4 className="text-base font-bold text-white">{workflowSteps[activeWorkflowIndex].title}</h4>
                  <p className="text-xs text-slate-400 font-mono">{workflowSteps[activeWorkflowIndex].desc}</p>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <button
                    onClick={() => setActiveWorkflowIndex(prev => (prev - 1 + workflowSteps.length) % workflowSteps.length)}
                    className="px-4 py-2 rounded-lg bg-slate-900 text-xs font-mono text-slate-300 hover:text-white cursor-pointer"
                  >
                    &larr; Previous Step
                  </button>

                  <button
                    onClick={() => setIsWorkflowPaused(!isWorkflowPaused)}
                    className="px-4 py-2 rounded-lg bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 text-xs font-mono font-bold cursor-pointer"
                  >
                    {isWorkflowPaused ? 'Play Automatic Loop' : 'Pause Loop'}
                  </button>

                  <button
                    onClick={() => setActiveWorkflowIndex(prev => (prev + 1) % workflowSteps.length)}
                    className="px-4 py-2 rounded-lg bg-indigo-600 text-xs font-mono text-white font-bold cursor-pointer"
                  >
                    Next Step &rarr;
                  </button>
                </div>
              </div>

              <div className="text-center pt-2">
                <button
                  onClick={() => {
                    setIsDemoModalOpen(false);
                    onLogin();
                  }}
                  className="px-8 py-3.5 rounded-xl font-mono text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-teal-500 hover:from-indigo-500 hover:to-teal-400 transition cursor-pointer shadow-lg inline-flex items-center gap-2"
                >
                  <span>Launch LeadHunter Pro Full Application</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* FLOATING TOAST NOTIFICATIONS STREAM                        */}
      {/* ========================================================= */}
      <div className="fixed bottom-6 right-6 z-[9990] space-y-2 pointer-events-none max-w-sm">
        <AnimatePresence>
          {toasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-slate-950/95 border border-indigo-500/40 rounded-xl p-3.5 shadow-2xl backdrop-blur-md text-xs font-mono text-slate-200 flex items-start gap-2.5 pointer-events-auto"
            >
              <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <span>{toast.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

    </div>
  );
}
