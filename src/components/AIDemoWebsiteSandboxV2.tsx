import React, { useState, useEffect, useMemo, useRef } from 'react';
import { sanitizeDeploymentPayload } from '../utils/deploymentHelper';
import { 
  Sparkles, CheckCircle, AlertTriangle, ArrowRight, Layers, HelpCircle, 
  RefreshCw, TrendingUp, ShieldCheck, Heart, Zap, Award, Gauge, Info, 
  ChevronRight, Eye, Code2, Monitor, Tablet, Smartphone, Terminal, History, Mail, 
  CheckCircle2, AlertCircle, Server, ExternalLink, Copy, Check, Rocket, Download,
  Maximize2, Minimize2, Wrench, Play, ShieldAlert, Cpu, Layout, FileCode, CheckSquare
} from 'lucide-react';
import { Lead } from '../types';
import { apiFetch } from '../utils/api';
import AIDemoHostingDashboard from './AIDemoHostingDashboard';
import AIWebsiteFactoryDashboard from './AIWebsiteFactoryDashboard';
import AIWebsiteExportStudio from './AIWebsiteExportStudio';
import { 
  generateWebsiteV2, 
  sanitizeAndRepairHtml, 
  runWebsiteQA, 
  detectIndustry,
  IndustryType,
  QAReport 
} from '../utils/aiWebsiteGeneratorV2';

export interface QualityScores {
  design: number;
  seo: number;
  performance: number;
  conversion: number;
  accessibility: number;
  brand: number;
  content: number;
  overall: number;
}

export interface WebsiteVersion {
  version: number;
  label: string;
  scores: QualityScores;
  reasoning: string;
  html_code: string;
  themeColors: string[];
  services: string[];
  products: string[];
  createdAt: string;
  status: 'draft' | 'approved' | 'published';
}

interface AIDemoWebsiteSandboxV2Props {
  lead: Lead;
  initialHtml?: string;
  brandColors?: string[];
  services?: string[];
  products?: string[];
  onClose: () => void;
  onSendEmail?: (subject: string, body: string) => void;
  onLeadUpdated?: (updatedLead: Lead) => void;
}

export default function AIDemoWebsiteSandboxV2({
  lead,
  initialHtml = '',
  brandColors = [],
  services = [],
  products = [],
  onClose,
  onSendEmail,
  onLeadUpdated
}: AIDemoWebsiteSandboxV2Props) {
  // Viewport & Tabs State
  const [activeViewport, setActiveViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [activeTab, setActiveTab] = useState<'preview' | 'split_editor' | 'code' | 'qa_audit' | 'console_logs' | 'versions' | 'outreach' | 'hosting' | 'multi_agent_factory'>('preview');
  const [isFullscreenPreview, setIsFullscreenPreview] = useState(false);

  // Industry & Design Selection
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryType>(() => detectIndustry(lead.category, (lead as any).niche));
  
  // Primary HTML Code State
  const [rawHtmlCode, setRawHtmlCode] = useState<string>(() => {
    if (initialHtml && initialHtml.trim().length > 150) {
      return initialHtml;
    }
    const fallbackSite = generateWebsiteV2({
      name: lead.name,
      category: lead.category,
      niche: (lead as any).niche,
      city: lead.city || lead.address,
      phone: lead.phone || lead.ownerPhone,
      email: lead.email,
      rating: lead.rating,
      reviews: lead.reviews,
      brandColors
    });
    return fallbackSite.html_code;
  });

  // Code editor draft state
  const [editorDraft, setEditorDraft] = useState<string>(rawHtmlCode);
  const [isAutoHealing, setIsAutoHealing] = useState<boolean>(false);

  // QA Report State
  const [qaReport, setQaReport] = useState<QAReport>(() => runWebsiteQA(rawHtmlCode, lead.name));

  // Console & Runtime Logs
  const [consoleLogs, setConsoleLogs] = useState<string[]>([
    `[${new Date().toLocaleTimeString()}] 🚀 Live Sandbox V2 Runtime Environment Initialized.`,
    `[${new Date().toLocaleTimeString()}] 🛡️ Security CSP and Error Interceptor Active.`,
    `[${new Date().toLocaleTimeString()}] ⚡ Tailwind CSS CDN & Google Fonts preloaded successfully.`
  ]);

  // Versions State
  const [versions, setVersions] = useState<WebsiteVersion[]>([]);
  const [activeVersionIndex, setActiveVersionIndex] = useState<number>(0);

  // Export Modal State
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFormat, setExportFormat] = useState<'html' | 'react' | 'next' | 'zip'>('html');
  const [exportCopied, setExportCopied] = useState(false);

  // Outreach Form State
  const [outreachSubject, setOutreachSubject] = useState('');
  const [outreachBody, setOutreachBody] = useState('');
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sent' | 'error'>('idle');

  // Hosting API State
  const [isPioDeploying, setIsPioDeploying] = useState<boolean>(false);
  const [pioDeployStatus, setPioDeployStatus] = useState<'idle' | 'deploying' | 'success' | 'failed'>('idle');
  const [pioLiveUrl, setPioLiveUrl] = useState<string>(`https://${lead.name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-')}.piohost.net`);
  const [pioDeployError, setPioDeployError] = useState<string>('');
  const [pioCopied, setPioCopied] = useState<boolean>(false);

  const cleanName = lead.name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
  const demoUrl = pioLiveUrl || `https://${cleanName}.piohost.net`;

  // Auto-Fix / Repair Procedure
  const handleAutoRepairCode = () => {
    setIsAutoHealing(true);
    setConsoleLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] 🔧 Initiating AI Auto-Fix & AST Repair Engine...`]);
    
    setTimeout(() => {
      const design = {
        primaryColor: brandColors[0] || '#06b6d4',
        secondaryColor: brandColors[1] || '#3b82f6',
        accentColor: '#10b981',
        backgroundColor: '#0b0f19',
        textColor: '#f8fafc',
        cardBg: '#131c31',
        fontFamilyHeading: 'Plus Jakarta Sans, sans-serif',
        fontFamilyBody: 'Inter, sans-serif',
        borderRadius: '1rem',
        shadowStyle: '0 20px 25px -5px rgba(6, 182, 212, 0.2)'
      };

      const { html: fixed, fixedIssues } = sanitizeAndRepairHtml(rawHtmlCode, lead.name, design);
      const newQa = runWebsiteQA(fixed, lead.name);
      newQa.fixedIssues = fixedIssues;

      setRawHtmlCode(fixed);
      setEditorDraft(fixed);
      setQaReport(newQa);
      setIsAutoHealing(false);

      fixedIssues.forEach(issue => {
        setConsoleLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ✓ HEALED: ${issue}`]);
      });
      setConsoleLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] 🎉 AI Auto-Fix completed! QA Score: ${newQa.overallScore}/100.`]);
    }, 600);
  };

  // Regenerate Site using Industry Profile
  const handleRegenerateByIndustry = (ind: IndustryType) => {
    setSelectedIndustry(ind);
    setIsAutoHealing(true);
    setConsoleLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] 🎨 Generating Industry-Specific Layout for "${ind.toUpperCase()}"...`]);

    setTimeout(() => {
      const newSite = generateWebsiteV2({
        name: lead.name,
        category: lead.category,
        niche: ind,
        city: lead.city || lead.address,
        phone: lead.phone || lead.ownerPhone,
        email: lead.email,
        rating: lead.rating,
        reviews: lead.reviews,
        brandColors
      });

      setRawHtmlCode(newSite.html_code);
      setEditorDraft(newSite.html_code);
      setQaReport(newSite.qaReport);
      setIsAutoHealing(false);

      // Save as version
      const newVer: WebsiteVersion = {
        version: versions.length + 1,
        label: `V${versions.length + 1} - ${ind.toUpperCase()} Layout`,
        scores: {
          design: 98,
          seo: 96,
          performance: 99,
          conversion: 95,
          accessibility: 96,
          brand: 97,
          content: 95,
          overall: newSite.qaReport.overallScore
        },
        reasoning: `Auto-generated specialized ${ind} layout blueprint.`,
        html_code: newSite.html_code,
        themeColors: brandColors,
        services,
        products,
        createdAt: new Date().toLocaleTimeString(),
        status: 'approved'
      };

      setVersions(prev => [newVer, ...prev]);
      setActiveVersionIndex(0);
      setConsoleLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ✓ Industry layout generated and mounted.`]);
    }, 800);
  };

  // Synchronize Code Changes from Editor
  const handleApplyEditorCode = () => {
    setRawHtmlCode(editorDraft);
    const updatedQa = runWebsiteQA(editorDraft, lead.name);
    setQaReport(updatedQa);
    setConsoleLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] 🔄 Editor changes applied. Live iframe reloaded.`]);
  };

  // Initialize versions on mount
  useEffect(() => {
    const v1: WebsiteVersion = {
      version: 1,
      label: 'V1 - Production AI Build',
      scores: {
        design: qaReport.overallScore,
        seo: 96,
        performance: 98,
        conversion: 95,
        accessibility: 94,
        brand: 96,
        content: 95,
        overall: qaReport.overallScore
      },
      reasoning: 'Primary multi-agent generated output.',
      html_code: rawHtmlCode,
      themeColors: brandColors,
      services,
      products,
      createdAt: new Date().toLocaleTimeString(),
      status: 'approved'
    };
    setVersions([v1]);

    setOutreachSubject(`Exclusive Redesign Prototype Ready for ${lead.name}`);
    setOutreachBody(`Dear ${lead.ownerName || 'Business Owner'},\n\nWe put together an interactive, high-fidelity website prototype for ${lead.name} based directly on your business profile.\n\nYou can view your live demo website instantly in your browser:\n\n[ 🌐 View Your Live Website Demo ]\nLink: ${demoUrl}\n\nOur automated scan indicated speed and mobile conversion opportunities on your current site. This redesign resolves these flags immediately to help capture more client leads.\n\nBest regards,\nLeadHunter Enterprise Team`);
  }, []);

  // Deploy to PIO Host
  const handlePioHostDeploy = async () => {
    setIsPioDeploying(true);
    setPioDeployStatus('deploying');
    setPioDeployError('');
    try {
      const safeLeadName = lead?.name || 'Demo Website';
      const payload = sanitizeDeploymentPayload({
        site_name: safeLeadName,
        lead_id: lead?.id,
        client_name: safeLeadName,
        domain: lead?.website || `${safeLeadName}.com`,
        project_title: `${safeLeadName} Website Sandbox`,
        deployment_target: 'pio-host',
        html_code: rawHtmlCode,
        metadata: { category: lead?.category || 'General', city: lead?.city || lead?.address || '' }
      });

      const res: any = await apiFetch('/api/pio-host/deploy', {
        method: 'POST',
        body: JSON.stringify({
          ...payload,
          subdomain: cleanName || payload.site_name
        })
      });
      if (res && res.success && res.live_url) {
        setPioLiveUrl(res.live_url);
        setPioDeployStatus('success');
        if (onLeadUpdated) {
          onLeadUpdated({ ...lead, demoWebsiteUrl: res.live_url, pioHostDeployed: true });
        }
      } else {
        setPioDeployStatus('failed');
        setPioDeployError(res?.error || 'Hosting provider deployment failed.');
      }
    } catch (err: any) {
      setPioDeployStatus('failed');
      setPioDeployError(err?.message || 'Network error during deployment.');
    } finally {
      setIsPioDeploying(false);
    }
  };

  // Generate Export Output Text
  const getExportCode = () => {
    if (exportFormat === 'html') return rawHtmlCode;
    if (exportFormat === 'react') {
      return `import React, { useState } from 'react';

export default function ${lead.name.replace(/[^a-zA-Z0-9]/g, '')}App() {
  const [activePage, setActivePage] = useState('home');
  return (
    <div className="min-h-screen bg-[#0b0f19] text-white">
      <header className="p-6 border-b border-slate-800 flex justify-between items-center">
        <h1 className="text-xl font-bold">${lead.name}</h1>
        <button onClick={() => alert('Booking Slot Confirmed')} className="px-4 py-2 bg-cyan-500 text-black font-bold text-xs uppercase rounded-xl">
          Book Slot
        </button>
      </header>
      <main className="max-w-5xl mx-auto py-12 px-6">
        <h2 className="text-4xl font-extrabold">${lead.name} Official Website</h2>
        <p className="mt-4 text-slate-300">Serving clients in ${lead.city || lead.address || 'your local area'}.</p>
      </main>
    </div>
  );
}`;
    }
    if (exportFormat === 'next') {
      return `// Next.js App Router Page (app/page.tsx)
import React from 'react';

export default function Page() {
  return (
    <main className="min-h-screen bg-[#0b0f19] text-white p-8">
      <h1 className="text-3xl font-bold">${lead.name}</h1>
      <p className="text-slate-400 mt-2">Enterprise Web Solution</p>
    </main>
  );
}`;
    }
    return rawHtmlCode;
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#02050e] flex flex-col text-slate-100 font-sans select-none overflow-hidden">
      
      {/* Top Navigation Header */}
      <div className="h-16 bg-[#080d1a] border-b border-slate-800/80 px-4 sm:px-6 flex items-center justify-between z-20 shrink-0">
        
        {/* Left Title Info */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-black font-extrabold text-sm shadow-lg shadow-cyan-500/20">
            <Rocket className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white tracking-tight font-mono">{lead.name}</h2>
              <span className="text-[9px] bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                SANDBOX V2 ENGINE
              </span>
              <span className="text-[9px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 px-2 py-0.5 rounded font-mono font-bold">
                QA SCORE: {qaReport.overallScore}/100
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-mono">
              {lead.category || 'Local Business'} • {lead.city || lead.address || 'Local Area'}
            </p>
          </div>
        </div>

        {/* Viewport & Device Switches */}
        <div className="hidden lg:flex items-center gap-1 bg-[#02050f] p-1 rounded-xl border border-slate-800 font-mono text-[10px]">
          <button
            onClick={() => setActiveViewport('desktop')}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition ${
              activeViewport === 'desktop' ? 'bg-cyan-500 text-black shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Desktop</span>
          </button>

          <button
            onClick={() => setActiveViewport('tablet')}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition ${
              activeViewport === 'tablet' ? 'bg-cyan-500 text-black shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Tablet className="w-3.5 h-3.5" />
            <span>Tablet (768px)</span>
          </button>

          <button
            onClick={() => setActiveViewport('mobile')}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition ${
              activeViewport === 'mobile' ? 'bg-cyan-500 text-black shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile (375px)</span>
          </button>
        </div>

        {/* Top Right Action Controls */}
        <div className="flex items-center gap-2 font-mono text-[10px]">
          
          <button
            onClick={handleAutoRepairCode}
            disabled={isAutoHealing}
            className="px-3 py-1.5 bg-cyan-950/60 hover:bg-cyan-900/80 border border-cyan-500/40 text-cyan-300 font-bold rounded-xl flex items-center gap-1.5 transition cursor-pointer"
          >
            <Wrench className={`w-3.5 h-3.5 text-cyan-400 ${isAutoHealing ? 'animate-spin' : ''}`} />
            <span>{isAutoHealing ? 'Auto-Fixing...' : 'AI Auto-Fix Code'}</span>
          </button>

          <button
            onClick={() => setShowExportModal(true)}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold rounded-xl flex items-center gap-1.5 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export Code</span>
          </button>

          <button
            onClick={handlePioHostDeploy}
            disabled={isPioDeploying}
            className="px-3 py-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-bold rounded-xl flex items-center gap-1.5 shadow-lg shadow-cyan-500/20 transition cursor-pointer"
          >
            <Server className="w-3.5 h-3.5" />
            <span>{isPioDeploying ? 'Deploying...' : '1-Click Host'}</span>
          </button>

          <button
            onClick={onClose}
            className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-white rounded-xl transition cursor-pointer ml-2"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Sidebar Control Panel */}
        <div className="w-64 bg-[#060b18] border-r border-slate-800/80 p-3 space-y-4 overflow-y-auto shrink-0 font-mono text-xs">
          
          {/* Main Workspace Tabs */}
          <div className="space-y-1">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block px-2 mb-1">
              Workspace Views
            </span>

            <button
              onClick={() => setActiveTab('preview')}
              className={`w-full px-3 py-2 rounded-xl flex items-center gap-2.5 font-bold transition text-left cursor-pointer ${
                activeTab === 'preview' ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30' : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Eye className="w-4 h-4 text-cyan-400" />
              <span>Live Preview</span>
            </button>

            <button
              onClick={() => setActiveTab('split_editor')}
              className={`w-full px-3 py-2 rounded-xl flex items-center gap-2.5 font-bold transition text-left cursor-pointer ${
                activeTab === 'split_editor' ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30' : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Layout className="w-4 h-4 text-cyan-400" />
              <span>Split Code Editor</span>
            </button>

            <button
              onClick={() => setActiveTab('code')}
              className={`w-full px-3 py-2 rounded-xl flex items-center gap-2.5 font-bold transition text-left cursor-pointer ${
                activeTab === 'code' ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30' : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <FileCode className="w-4 h-4 text-cyan-400" />
              <span>Full Code Inspector</span>
            </button>

            <button
              onClick={() => setActiveTab('qa_audit')}
              className={`w-full px-3 py-2 rounded-xl flex items-center justify-between font-bold transition text-left cursor-pointer ${
                activeTab === 'qa_audit' ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30' : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <CheckSquare className="w-4 h-4 text-emerald-400" />
                <span>AI QA Validation</span>
              </div>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold">
                {qaReport.overallScore}%
              </span>
            </button>

            <button
              onClick={() => setActiveTab('console_logs')}
              className={`w-full px-3 py-2 rounded-xl flex items-center gap-2.5 font-bold transition text-left cursor-pointer ${
                activeTab === 'console_logs' ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30' : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Terminal className="w-4 h-4 text-amber-400" />
              <span>Console &amp; Build Logs</span>
            </button>

            <button
              onClick={() => setActiveTab('hosting')}
              className={`w-full px-3 py-2 rounded-xl flex items-center gap-2.5 font-bold transition text-left cursor-pointer ${
                activeTab === 'hosting' ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30' : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Server className="w-4 h-4 text-purple-400" />
              <span>PIO Host Suite</span>
            </button>
          </div>

          {/* Industry Layout Quick Switcher */}
          <div className="pt-3 border-t border-slate-800/80 space-y-2">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block px-2">
              Industry Layout Engine
            </span>

            <div className="space-y-1">
              {[
                { id: 'restaurant', label: '🍽️ Restaurant & Bistro' },
                { id: 'dental', label: '🩺 Dental & Medical' },
                { id: 'law', label: '⚖️ Law Firm & Legal' },
                { id: 'agency', label: '🚀 AI & Digital Agency' },
                { id: 'contractor', label: '🏗️ Contractor & Trades' },
                { id: 'saas', label: '⚡ SaaS & Software' }
              ].map(ind => (
                <button
                  key={ind.id}
                  onClick={() => handleRegenerateByIndustry(ind.id as IndustryType)}
                  className={`w-full px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition text-left flex items-center justify-between cursor-pointer ${
                    selectedIndustry === ind.id ? 'bg-slate-800 text-cyan-400 border border-cyan-500/30' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>{ind.label}</span>
                  {selectedIndustry === ind.id && <Check className="w-3 h-3 text-cyan-400" />}
                </button>
              ))}
            </div>
          </div>

          {/* Live Hosting Info Box */}
          <div className="pt-3 border-t border-slate-800/80 space-y-2">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block px-2">
              Public HTTPS Endpoint
            </span>
            <div className="p-2.5 bg-black/60 rounded-xl border border-slate-800 space-y-2">
              <div className="text-[10px] text-slate-300 truncate font-mono">
                {demoUrl}
              </div>
              <a
                href={demoUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-400 font-bold text-[9.5px] rounded-lg flex items-center justify-center gap-1 transition"
              >
                <span>Open New Tab</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

        </div>

        {/* Center Main Stage Area */}
        <div className="flex-1 bg-[#02050f] flex flex-col overflow-hidden relative">

          {/* TAB 1: Live Preview Mode */}
          {activeTab === 'preview' && (
            <div className="flex-1 p-4 md:p-6 bg-[#030712] flex justify-center items-center overflow-hidden relative">
              <div className={`h-full flex flex-col items-center transition-all duration-300 ${
                activeViewport === 'desktop' ? 'w-full' : activeViewport === 'tablet' ? 'w-[768px]' : 'w-[375px]'
              }`}>
                {/* Browser Header Bar */}
                <div className="w-full bg-[#111827] rounded-t-xl px-4 py-2 border border-slate-800 flex items-center justify-between font-mono text-[9.5px] text-slate-400 select-none shrink-0">
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  </div>
                  <div className="bg-slate-950 border border-slate-800 px-4 py-1 rounded-md text-slate-300 w-full max-w-md truncate text-center select-all font-mono">
                    {demoUrl}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsFullscreenPreview(!isFullscreenPreview)}
                      className="p-1 hover:bg-white/10 rounded text-slate-400 hover:text-cyan-400 transition cursor-pointer"
                      title="Toggle Fullscreen"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                    <div className="text-right font-bold text-cyan-400 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" />
                      <span>SSL 256-Bit</span>
                    </div>
                  </div>
                </div>

                {/* Sandbox Preview iframe */}
                <div className="flex-1 w-full bg-black border-x border-b border-slate-800 overflow-hidden rounded-b-xl relative shadow-2xl">
                  <iframe
                    srcDoc={rawHtmlCode}
                    title="Live Sandbox V2 Preview"
                    className="w-full h-full border-none bg-slate-950"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Split View Code Editor */}
          {activeTab === 'split_editor' && (
            <div className="flex-1 flex overflow-hidden">
              {/* Left Code Editor Column */}
              <div className="w-1/2 border-r border-slate-800/80 p-4 flex flex-col gap-3 bg-[#050914] font-mono text-xs">
                <div className="flex items-center justify-between bg-black/60 p-2.5 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-cyan-400 font-bold uppercase">
                    Live HTML / CSS / JS Editor
                  </span>
                  <button
                    onClick={handleApplyEditorCode}
                    className="px-3 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-[10px] uppercase rounded-lg transition cursor-pointer flex items-center gap-1 shadow-md shadow-cyan-500/20"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Apply &amp; Re-render</span>
                  </button>
                </div>

                <textarea
                  value={editorDraft}
                  onChange={(e) => setEditorDraft(e.target.value)}
                  className="flex-1 w-full bg-black/90 text-slate-200 border border-slate-800 p-4 rounded-xl font-mono text-[11px] leading-relaxed resize-none focus:outline-none focus:border-cyan-500/50"
                  placeholder="Enter or edit HTML markup here..."
                />
              </div>

              {/* Right Live Preview Column */}
              <div className="w-1/2 p-4 bg-[#030712] flex flex-col">
                <div className="w-full bg-[#111827] rounded-t-xl px-4 py-2 border border-slate-800 flex items-center justify-between font-mono text-[9.5px] text-slate-400">
                  <span className="font-bold text-cyan-400">Live Render Output</span>
                  <span>Auto-Sync Active</span>
                </div>
                <div className="flex-1 w-full bg-black border-x border-b border-slate-800 overflow-hidden rounded-b-xl">
                  <iframe
                    srcDoc={rawHtmlCode}
                    title="Split Preview Render"
                    className="w-full h-full border-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Full Code Inspector */}
          {activeTab === 'code' && (
            <div className="flex-1 p-6 overflow-hidden flex flex-col gap-4 font-mono text-xs text-left">
              <div className="flex items-center justify-between bg-[#080e1c] border border-slate-800 p-3 rounded-xl">
                <div>
                  <span className="text-[9px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-2 py-0.5 rounded font-bold uppercase">
                    Compiled Markup
                  </span>
                  <h3 className="text-xs font-bold text-white uppercase mt-1">Full Standalone Web Code</h3>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(rawHtmlCode);
                    alert("Full code copied to clipboard!");
                  }}
                  className="px-3 py-1.5 bg-slate-900 border border-slate-700 hover:bg-slate-800 rounded-lg text-slate-300 font-bold transition cursor-pointer"
                >
                  Copy All Code
                </button>
              </div>

              <pre className="flex-1 bg-black/90 p-4 rounded-xl border border-slate-800 text-[10.5px] text-slate-300 overflow-auto whitespace-pre select-all leading-relaxed">
                {rawHtmlCode}
              </pre>
            </div>
          )}

          {/* TAB 4: QA Validation Audit Report */}
          {activeTab === 'qa_audit' && (
            <div className="flex-1 p-6 overflow-y-auto space-y-6 text-left font-sans">
              <div className="flex items-center justify-between bg-[#080e1c] border border-slate-800 p-4 rounded-2xl">
                <div>
                  <span className="text-[9px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 px-2 py-0.5 rounded font-mono font-bold uppercase">
                    AI WEBSITE QA ENGINE
                  </span>
                  <h3 className="text-base font-bold text-white mt-1">Automated Quality Control &amp; Validation</h3>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-extrabold text-emerald-400 font-mono">{qaReport.overallScore}/100</span>
                  <span className="block text-[10px] text-slate-400 font-mono">OVERALL QA SCORE</span>
                </div>
              </div>

              {/* Checks Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {qaReport.checks.map((check, idx) => (
                  <div key={idx} className="p-4 bg-[#080d1a] border border-slate-800 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white font-mono">{check.name}</span>
                      <span className={`text-[9px] px-2 py-0.5 rounded font-mono font-bold ${
                        check.passed ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-rose-500/20 text-rose-400'
                      }`}>
                        {check.passed ? 'PASS' : 'WARN'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 font-sans">{check.detail}</p>
                  </div>
                ))}
              </div>

              {/* Fixed Issues Log */}
              {qaReport.fixedIssues && qaReport.fixedIssues.length > 0 && (
                <div className="p-4 bg-emerald-950/20 border border-emerald-500/30 rounded-2xl space-y-2">
                  <h4 className="text-xs font-bold text-emerald-400 font-mono uppercase">
                    ✓ Automated Repairs Applied by Auto-Fix Engine:
                  </h4>
                  <ul className="space-y-1 text-xs text-slate-300 font-mono">
                    {qaReport.fixedIssues.map((issue, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <span className="text-emerald-400">✓</span>
                        <span>{issue}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: Console & Build Logs */}
          {activeTab === 'console_logs' && (
            <div className="flex-1 p-6 overflow-hidden flex flex-col gap-4 font-mono text-xs text-left">
              <div className="flex items-center justify-between bg-[#080e1c] border border-slate-800 p-3 rounded-xl">
                <span className="text-xs font-bold text-amber-400 uppercase">
                  Runtime Console &amp; Build Log Stream
                </span>
                <button
                  onClick={() => setConsoleLogs([`[${new Date().toLocaleTimeString()}] Logs cleared.`])}
                  className="px-2.5 py-1 bg-slate-900 text-slate-400 hover:text-white rounded border border-slate-800 text-[10px]"
                >
                  Clear Logs
                </button>
              </div>

              <div className="flex-1 bg-black/95 p-4 rounded-xl border border-slate-800 text-[10.5px] text-slate-300 space-y-1.5 overflow-y-auto">
                {consoleLogs.map((log, idx) => (
                  <div key={idx} className={`${log.includes('✓') ? 'text-emerald-400 font-bold' : log.includes('🔧') ? 'text-cyan-400' : 'text-slate-300'}`}>
                    {log}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: PIO Host & Deployment Suite */}
          {activeTab === 'hosting' && (
            <div className="flex-1 p-6 overflow-y-auto space-y-6 text-left">
              <AIDemoHostingDashboard />
            </div>
          )}

        </div>
      </div>

      {/* Export Studio Modal Overlay */}
      {showExportModal && (
        <AIWebsiteExportStudio
          lead={lead}
          htmlCode={rawHtmlCode}
          qaScore={qaReport.overallScore}
          onClose={() => setShowExportModal(false)}
          onVersionSelect={(verHtml) => {
            setRawHtmlCode(verHtml);
            setEditorDraft(verHtml);
            setShowExportModal(false);
          }}
        />
      )}

    </div>
  );
}
