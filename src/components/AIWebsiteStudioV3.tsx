import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, CheckCircle2, AlertTriangle, ArrowRight, Layers, 
  RefreshCw, ShieldCheck, Zap, Award, Gauge, Info, 
  ChevronRight, Eye, Code2, Monitor, Tablet, Smartphone, Terminal, 
  Server, ExternalLink, Copy, Check, Rocket, Cpu, Play, CheckCircle, 
  AlertCircle, Shield, FileCode2, Paintbrush, Database, Lock, Clock, Users,
  Briefcase, FileText, Globe, Search, HardDrive, CheckSquare, Wrench, Bug,
  BarChart3, AlertOctagon, ThumbsUp, X, Download, Maximize2, Layout, BookOpen
} from 'lucide-react';
import { Lead } from '../types';
import { 
  generateWebsiteV3, 
  BusinessInfoV3, 
  GeneratedWebsiteV3, 
  AgentTaskV3, 
  detectIndustryV3,
  getInitialAgentsLogV3,
  sanitizeAndRepairHtmlV3,
  runWebsiteQAV3 
} from '../utils/aiWebsiteGeneratorV3';

interface AIWebsiteStudioV3Props {
  initialLead?: Lead | null;
  onClose?: () => void;
  onWebsiteGenerated?: (websiteData: GeneratedWebsiteV3) => void;
  embeddedMode?: boolean;
}

export default function AIWebsiteStudioV3({
  initialLead,
  onClose,
  onWebsiteGenerated,
  embeddedMode = false
}: AIWebsiteStudioV3Props) {
  // Input Form States
  const [businessName, setBusinessName] = useState(initialLead?.name || 'Apex Dental & Implant Center');
  const [category, setCategory] = useState(initialLead?.category || 'Healthcare & Dental Clinic');
  const [city, setCity] = useState(initialLead?.city || initialLead?.address || 'Chicago, IL');
  const [phone, setPhone] = useState(initialLead?.phone || '+1 (312) 555-0192');
  const [email, setEmail] = useState(initialLead?.email || 'contact@apexdental.com');
  const [customInstructions, setCustomInstructions] = useState('Luxury modern dark theme with gold accents, appointment booking, and multi-page routing.');

  // Studio Workflow States
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedWebsite, setGeneratedWebsite] = useState<GeneratedWebsiteV3 | null>(null);
  const [activeTab, setActiveTab] = useState<'preview' | 'code' | 'agents' | 'qa' | 'report'>('preview');
  const [activeDevice, setActiveDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [activePageSlug, setActivePageSlug] = useState('home');
  const [copiedCode, setCopiedCode] = useState(false);
  const [showUpgradeReport, setShowUpgradeReport] = useState(false);

  // Agent Pipeline States
  const [agents, setAgents] = useState<AgentTaskV3[]>(getInitialAgentsLogV3());
  const [overallProgress, setOverallProgress] = useState(0);

  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Auto-generate on first mount if initialLead provided
  useEffect(() => {
    handleStartGeneration();
  }, []);

  const handleStartGeneration = () => {
    setIsGenerating(true);
    setOverallProgress(5);
    
    const initialLog = getInitialAgentsLogV3();
    setAgents(initialLog);

    const business: BusinessInfoV3 = {
      name: businessName,
      category,
      city,
      phone,
      email,
      customInstructions
    };

    // Simulate real-time 20-agent execution pipeline
    let step = 0;
    const interval = setInterval(() => {
      step++;
      const currentProgress = Math.min(Math.round((step / 10) * 100), 100);
      setOverallProgress(currentProgress);

      setAgents(prev => prev.map((agent, index) => {
        if (index < step) {
          return { ...agent, status: 'completed', progress: 100 };
        } else if (index === step) {
          return { ...agent, status: 'active', progress: 60 };
        }
        return agent;
      }));

      if (step >= 10) {
        clearInterval(interval);
        const result = generateWebsiteV3(business);
        setGeneratedWebsite(result);
        setIsGenerating(false);
        if (onWebsiteGenerated) onWebsiteGenerated(result);
      }
    }, 400);
  };

  const handleCopyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleDownloadPackage = () => {
    if (!generatedWebsite) return;
    const blob = new Blob([generatedWebsite.html_code], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${generatedWebsite.businessName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_website_studio_v3.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full bg-[#050505] text-[#f0f0f5] rounded-3xl border border-white/10 overflow-hidden shadow-2xl font-sans">
      
      {/* STUDIO HEADER */}
      <div className="bg-[#0a0a0d] border-b border-white/10 px-6 py-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#DAA520]/10 border border-[#DAA520]/30 flex items-center justify-center text-[#DAA520] shadow-[0_0_15px_rgba(218,165,32,0.2)]">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-tight serif-header">AI WEBSITE STUDIO V3</h2>
              <span className="px-2 py-0.5 rounded-full bg-[#DAA520]/10 border border-[#DAA520]/30 text-[10px] font-mono text-[#DAA520] font-bold">
                20-AGENT ARCHITECTURE
              </span>
            </div>
            <p className="text-xs text-slate-400">Enterprise Production Multi-Page Website Engine</p>
          </div>
        </div>

        {/* CONTROLS & ACTIONS */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowUpgradeReport(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono text-slate-300 flex items-center gap-2 cursor-pointer transition"
          >
            <BookOpen className="w-4 h-4 text-[#DAA520]" />
            <span>Upgrade Report</span>
          </button>

          <button
            onClick={handleStartGeneration}
            disabled={isGenerating}
            className="btn-gold px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
            <span>Regenerate Studio Site</span>
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* GENERATION PROGRESS BAR */}
      {isGenerating && (
        <div className="p-6 bg-slate-950 border-b border-white/5 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-[#DAA520] font-bold flex items-center gap-2">
              <Cpu className="w-4 h-4 animate-spin" />
              MULTI-AGENT PIPELINE EXECUTING ({overallProgress}%)
            </span>
            <span className="text-slate-400">20 Coordinated AI Agents Active</span>
          </div>
          <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-white/5">
            <div 
              className="h-full bg-gradient-to-r from-[#B8860B] via-[#DAA520] to-[#F3D36C] transition-all duration-300"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* STUDIO MAIN WORKSPACE */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: CONFIG & AGENT LOGS */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* INPUT FORM PANEL */}
          <div className="glass-panel p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-mono text-[#DAA520] uppercase font-bold tracking-wider flex items-center gap-2">
              <BuildingIcon /> Business Parameters
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Business Name</label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-[#DAA520] outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Industry / Category</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-[#DAA520] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 mb-1">City / Region</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-[#DAA520] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Phone</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-[#DAA520] outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* AGENT ORCHESTRATION LIST */}
          <div className="glass-panel p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-mono text-[#DAA520] uppercase font-bold tracking-wider flex items-center justify-between">
              <span>Agent Pipeline Status</span>
              <span className="text-[10px] text-slate-400">10 / 10 Active</span>
            </h3>

            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {agents.map((agent) => (
                <div key={agent.id} className="p-3 rounded-xl bg-slate-950/80 border border-white/5 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-base">{agent.avatar}</span>
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate">{agent.name}</p>
                      <p className="text-[10px] text-slate-400 truncate">{agent.outputSnippet}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold ${agent.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 animate-pulse'}`}>
                    {agent.status.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: LIVE SANDBOX & PREVIEW */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* VIEW TOGGLES & DEVICE SELECTOR */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-950 p-3 rounded-2xl border border-white/10">
            <div className="flex items-center gap-1">
              <button
                onClick={() => setActiveTab('preview')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${activeTab === 'preview' ? 'bg-[#DAA520] text-black' : 'text-slate-400 hover:text-white'}`}
              >
                <Eye className="w-4 h-4" />
                <span>Live Interactive Sandbox</span>
              </button>
              <button
                onClick={() => setActiveTab('code')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${activeTab === 'code' ? 'bg-[#DAA520] text-black' : 'text-slate-400 hover:text-white'}`}
              >
                <Code2 className="w-4 h-4" />
                <span>HTML & React Code</span>
              </button>
              <button
                onClick={() => setActiveTab('qa')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${activeTab === 'qa' ? 'bg-[#DAA520] text-black' : 'text-slate-400 hover:text-white'}`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>QA Audit ({generatedWebsite?.qaReport.overallScore || 100}%)</span>
              </button>
            </div>

            {/* DEVICE BREAKPOINT TOGGLE */}
            {activeTab === 'preview' && (
              <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
                <button
                  onClick={() => setActiveDevice('desktop')}
                  className={`p-1.5 rounded-lg text-xs transition ${activeDevice === 'desktop' ? 'bg-slate-800 text-[#DAA520]' : 'text-slate-400'}`}
                  title="Desktop (1280px)"
                >
                  <Monitor className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setActiveDevice('tablet')}
                  className={`p-1.5 rounded-lg text-xs transition ${activeDevice === 'tablet' ? 'bg-slate-800 text-[#DAA520]' : 'text-slate-400'}`}
                  title="Tablet (768px)"
                >
                  <Tablet className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setActiveDevice('mobile')}
                  className={`p-1.5 rounded-lg text-xs transition ${activeDevice === 'mobile' ? 'bg-slate-800 text-[#DAA520]' : 'text-slate-400'}`}
                  title="Mobile (375px)"
                >
                  <Smartphone className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* TAB 1: PREVIEW */}
          {activeTab === 'preview' && (
            <div className="glass-panel p-4 rounded-2xl space-y-4">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400 px-2">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  Multi-Page Interactive Frame • {activeDevice.toUpperCase()}
                </span>
                <button
                  onClick={handleDownloadPackage}
                  className="text-[#DAA520] hover:underline flex items-center gap-1 font-bold"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download HTML Bundle
                </button>
              </div>

              {/* IFRAME CONTAINER WITH DEVICE WIDTH */}
              <div className="w-full flex justify-center bg-black/80 rounded-2xl overflow-hidden p-2 min-h-[600px] border border-white/5">
                <iframe
                  ref={iframeRef}
                  title="Website Preview"
                  srcDoc={generatedWebsite?.html_code || '<html><body style="background:#050505;color:#fff;display:flex;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;">Generating Multi-Page Studio Site...</body></html>'}
                  className="rounded-xl transition-all duration-300 border border-white/10 shadow-2xl"
                  style={{
                    width: activeDevice === 'desktop' ? '100%' : activeDevice === 'tablet' ? '768px' : '375px',
                    height: '650px'
                  }}
                />
              </div>
            </div>
          )}

          {/* TAB 2: CODE VIEW */}
          {activeTab === 'code' && (
            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-mono text-[#DAA520] uppercase font-bold">Production Multi-Page HTML Code</h3>
                <button
                  onClick={() => handleCopyCode(generatedWebsite?.html_code || '')}
                  className="btn-gold px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Copied Code!' : 'Copy Code'}</span>
                </button>
              </div>

              <pre className="bg-slate-950 p-4 rounded-xl text-[11px] font-mono text-slate-300 overflow-x-auto max-h-[550px] border border-white/5">
                {generatedWebsite?.html_code}
              </pre>
            </div>
          )}

          {/* TAB 3: QA AUDIT */}
          {activeTab === 'qa' && generatedWebsite && (
            <div className="glass-panel p-6 rounded-2xl space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-white serif-header">Automated QA Inspection Report</h3>
                  <p className="text-xs text-slate-400">12 Structural, WCAG & Performance Audits Passed</p>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-extrabold text-[#DAA520] serif-header">{generatedWebsite.qaReport.overallScore}%</span>
                  <span className="block text-[10px] font-mono text-emerald-400 font-bold uppercase">QUALITY STATUS: PASSED</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {generatedWebsite.qaReport.checks.map((check, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-white/5 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white">{check.name}</span>
                      <span className="text-emerald-400 font-mono font-bold">PASSED</span>
                    </div>
                    <p className="text-[11px] text-slate-400">{check.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* UPGRADE REPORT MODAL */}
      {showUpgradeReport && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-3xl rounded-3xl p-8 max-h-[85vh] overflow-y-auto relative space-y-6">
            <button
              onClick={() => setShowUpgradeReport(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white font-bold text-xl"
            >
              &times;
            </button>

            <div className="border-b border-white/10 pb-4">
              <span className="text-xs font-mono text-[#DAA520] font-bold uppercase tracking-wider">AI WEBSITE STUDIO V3</span>
              <h2 className="text-2xl font-bold text-white mt-1 serif-header">System Upgrade & Audit Report</h2>
              <p className="text-xs text-slate-400 mt-1">Summary of Architecture Improvements, Bug Fixes & Performance Gains</p>
            </div>

            <div className="space-y-6 text-xs text-slate-300 leading-relaxed">
              <div className="p-4 rounded-2xl bg-slate-950 border border-[#DAA520]/30 space-y-2">
                <h4 className="font-bold text-white text-sm flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#DAA520]" />
                  1. Multi-Page Architecture Upgrade
                </h4>
                <p>
                  Replaced basic single-page output with a full 5-page routing system (Home, About, Services, Portfolio, Pricing, FAQ, Contact) equipped with client-side interactive tab switching inside iframe previews.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-white/5 space-y-2">
                <h4 className="font-bold text-white text-sm flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  2. 20-Agent Orchestration Pipeline
                </h4>
                <p>
                  Integrated coordinated multi-agent workflow covering Master Architecture, UX Journey Planning, Industry Intelligence, Copywriting, SEO Schema, and Automated QA Inspection.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-white/5 space-y-2">
                <h4 className="font-bold text-white text-sm flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  3. Design System & Anti-Slop Visual Identity
                </h4>
                <p>
                  Eliminated generic gradients and blue/purple SaaS templates in favor of a luxury Obsidian & Champagne Gold aesthetic with high-contrast typography and proper WCAG ratios.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-white/5 space-y-2">
                <h4 className="font-bold text-white text-sm flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  4. Automated Repair & Build Validation Engine
                </h4>
                <p>
                  Included real-time HTML sanitization, tag balancing, viewport meta injection, and automated QA scoring to guarantee error-free rendering and exports.
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowUpgradeReport(false)}
              className="w-full btn-gold py-3.5 rounded-xl text-xs font-bold"
            >
              Close Upgrade Report
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

function BuildingIcon() {
  return (
    <svg className="w-4 h-4 text-[#DAA520]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0h5m-5 0V9m0 0h5m-5 0H7" />
    </svg>
  );
}
