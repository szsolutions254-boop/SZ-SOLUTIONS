/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  sanitizeDeploymentPayload,
  validateDeploymentInput,
  slugify
} from '../utils/deploymentHelper';
import {
  Server,
  Globe,
  UploadCloud,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  Terminal,
  ExternalLink,
  ShieldCheck,
  RotateCcw,
  Layers,
  Copy,
  Check,
  FileCode,
  Lock,
  ArrowRight,
  Database,
  Cpu,
  AlertTriangle,
  Play
} from 'lucide-react';

interface FtpConfig {
  host: string;
  port: number;
  user: string;
  secure: boolean;
  basePath: string;
  hasPassword: boolean;
}

interface DeploymentLog {
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'success';
  message: string;
}

interface DeploymentRecord {
  id: string;
  leadId?: string;
  clientName: string;
  domain: string;
  remoteDir: string;
  liveUrl: string;
  previewUrl: string;
  status: 'PENDING' | 'BUILDING' | 'CONNECTING' | 'UPLOADING' | 'VERIFYING' | 'SUCCESS' | 'FAILED' | 'ROLLED_BACK';
  progressPercent: number;
  filesUploaded: number;
  totalFiles: number;
  uploadedFileNames: string[];
  createdAt: string;
  completedAt?: string;
  logs: DeploymentLog[];
  errorMessage?: string;
  serverHost: string;
}

export const FtpDeploymentEngine: React.FC = () => {
  const [config, setConfig] = useState<FtpConfig | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'failed'>('idle');
  const [connectionMessage, setConnectionMessage] = useState<string>('');
  const [remoteFiles, setRemoteFiles] = useState<string[]>([]);

  // Form State
  const [clientName, setClientName] = useState('PakTech Global Solutions');
  const [domain, setDomain] = useState('paktech-global.com');
  const [industry, setIndustry] = useState('Technology & Software');
  const [siteTitle, setSiteTitle] = useState('PakTech Enterprise Systems');

  // Deploying State
  const [isDeploying, setIsDeploying] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [currentDeployment, setCurrentDeployment] = useState<DeploymentRecord | null>(null);
  const [history, setHistory] = useState<DeploymentRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'deploy' | 'history' | 'logs' | 'preview'>('deploy');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Fetch FTP Config & History on mount
  useEffect(() => {
    fetchConfig();
    fetchHistory();
  }, []);

  const fetchConfig = async () => {
    try {
      const res = await fetch('/api/deployment/config');
      const data = await res.json();
      if (data.success) {
        setConfig(data.config);
      }
    } catch (err) {
      console.error('Failed to load FTP config', err);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/deployment/history');
      const data = await res.json();
      if (data.success) {
        setHistory(data.history || []);
      }
    } catch (err) {
      console.error('Failed to fetch deployment history', err);
    }
  };

  const testConnection = async () => {
    setConnectionStatus('testing');
    setConnectionMessage('Connecting to win8207.site4now.net (SmarterASP.NET)...');
    try {
      const res = await fetch('/api/deployment/test-connection', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setConnectionStatus('success');
        setConnectionMessage(data.message);
        setRemoteFiles(data.remoteFiles || []);
      } else {
        setConnectionStatus('failed');
        setConnectionMessage(data.message || 'FTP Connection failed.');
      }
    } catch (err: any) {
      setConnectionStatus('failed');
      setConnectionMessage(`Network Error: ${err.message || err}`);
    }
  };

  const handleDeploy = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const validation = validateDeploymentInput({
      client_name: clientName,
      domain,
      project_title: siteTitle
    });

    if (!validation.valid) {
      setValidationError(validation.error || 'Please fill in required fields.');
      return;
    }

    const payload = sanitizeDeploymentPayload({
      client_name: clientName,
      domain,
      industry,
      project_title: siteTitle,
      site_name: slugify(clientName),
      deployment_target: 'smarterasp'
    });

    setIsDeploying(true);
    setCurrentDeployment(null);
    setActiveTab('logs');

    try {
      const res = await fetch('/api/deployment/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.deployment) {
        setCurrentDeployment(data.deployment);
        setPreviewUrl(data.deployment.liveUrl);
        if (data.success) {
          setActiveTab('preview');
        }
      } else if (!res.ok || data.error || data.message) {
        setValidationError(data.message || data.error || 'Deployment request failed.');
      }
      fetchHistory();
    } catch (err: any) {
      console.error('Deployment error:', err);
      setValidationError(err.message || 'Network error occurred during deployment.');
    } finally {
      setIsDeploying(false);
    }
  };

  const handleRollback = async (deploymentId: string) => {
    if (!confirm('Are you sure you want to rollback and delete this remote website from SmarterASP.NET?')) return;

    try {
      const res = await fetch('/api/deployment/rollback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deploymentId })
      });
      const data = await res.json();
      alert(data.message);
      fetchHistory();
    } catch (err: any) {
      alert(`Rollback error: ${err.message || err}`);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <div id="ftp-deployment-engine-container" className="space-y-8 p-6 bg-slate-950 min-h-screen text-slate-100 font-sans">
      {/* HEADER BAR */}
      <div id="ftp-header-section" className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-cyan-950/40 border border-slate-800 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
                SmarterASP.NET Production Deployment Engine
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  FTP v2.5 Ready
                </span>
              </h1>
              <p className="text-xs text-slate-400 font-mono">
                Automated FTP Website Builder, Uploader & Live Demo Host (win8207.site4now.net)
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="ftp-test-connection-btn"
            onClick={testConnection}
            disabled={connectionStatus === 'testing'}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${connectionStatus === 'testing' ? 'animate-spin text-cyan-400' : ''}`} />
            {connectionStatus === 'testing' ? 'Verifying FTP...' : 'Test Connection'}
          </button>

          <a
            href="http://win8207.site4now.net"
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs transition flex items-center gap-2 shadow-lg shadow-cyan-500/20"
          >
            <ExternalLink className="w-4 h-4" />
            SmarterASP Host
          </a>
        </div>
      </div>

      {/* SERVER CREDENTIALS & HARDWARE AUDIT CARD */}
      <div id="ftp-credentials-card" className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Server className="w-3.5 h-3.5 text-cyan-400" /> FTP Address / Host
          </span>
          <p className="text-sm font-mono font-bold text-white truncate">win8207.site4now.net</p>
          <span className="text-[11px] text-slate-400">Port: 21 (Standard FTP)</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-amber-400" /> FTP Login User
          </span>
          <p className="text-sm font-mono font-bold text-white truncate">szsolutions254g-001</p>
          <span className="text-[11px] text-slate-400 flex items-center gap-1">
            Password: <span className="text-slate-500 font-mono">••••••••••••</span> (Safe env)
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-indigo-400" /> Server IP & DNS
          </span>
          <p className="text-sm font-mono font-bold text-cyan-400">208.98.35.207</p>
          <span className="text-[10px] text-slate-500 font-mono">NS1.SITE4NOW.NET</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Connection Status
          </span>
          <div className="flex items-center gap-2 pt-0.5">
            {connectionStatus === 'success' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                <CheckCircle2 className="w-3.5 h-3.5" /> Authenticated
              </span>
            )}
            {connectionStatus === 'failed' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono bg-rose-500/10 text-rose-400 border border-rose-500/30">
                <XCircle className="w-3.5 h-3.5" /> Offline
              </span>
            )}
            {connectionStatus === 'idle' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono bg-slate-800 text-slate-400 border border-slate-700">
                Ready to Deploy
              </span>
            )}
            {connectionStatus === 'testing' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 animate-pulse">
                Pinging...
              </span>
            )}
          </div>
          {connectionMessage && (
            <p className="text-[10px] text-slate-400 line-clamp-1">{connectionMessage}</p>
          )}
        </div>
      </div>

      {/* NAVIGATION TABS */}
      <div id="ftp-tabs-nav" className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <button
          id="ftp-tab-deploy"
          onClick={() => setActiveTab('deploy')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'deploy'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <Play className="w-3.5 h-3.5" /> Deploy New Website
        </button>

        <button
          id="ftp-tab-logs"
          onClick={() => setActiveTab('logs')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'logs'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" /> Live Terminal Logs
          {currentDeployment && (
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          )}
        </button>

        <button
          id="ftp-tab-preview"
          onClick={() => setActiveTab('preview')}
          disabled={!previewUrl}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'preview'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800 disabled:opacity-40'
          }`}
        >
          <Globe className="w-3.5 h-3.5" /> Open Demo Website
        </button>

        <button
          id="ftp-tab-history"
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'history'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <Layers className="w-3.5 h-3.5" /> Deployment History ({history.length})
        </button>
      </div>

      {/* TAB CONTENT: DEPLOY FORM */}
      {activeTab === 'deploy' && (
        <div id="ftp-deploy-form-container" className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <form onSubmit={handleDeploy} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-6 shadow-xl">
              <div className="border-b border-slate-800 pb-4">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <FileCode className="w-5 h-5 text-cyan-400" />
                  Target Client & Website Parameters
                </h2>
                <p className="text-xs text-slate-400">
                  Configure the website details for automatic FTP generation and SmarterASP.NET hosting.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-slate-400 mb-1">
                    Client / Business Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={e => setClientName(e.target.value)}
                    placeholder="e.g. Acme Corp"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-cyan-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-slate-400 mb-1">
                    Target Domain *
                  </label>
                  <input
                    type="text"
                    required
                    value={domain}
                    onChange={e => setDomain(e.target.value)}
                    placeholder="e.g. acme-corp.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-cyan-500 focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-slate-400 mb-1">
                    Industry Sector
                  </label>
                  <select
                    value={industry}
                    onChange={e => setIndustry(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-cyan-500 focus:outline-none"
                  >
                    <option value="Technology & Software">Technology & Software</option>
                    <option value="E-Commerce & Retail">E-Commerce & Retail</option>
                    <option value="Real Estate & Construction">Real Estate & Construction</option>
                    <option value="Healthcare & Medical">Healthcare & Medical</option>
                    <option value="Financial & Legal Services">Financial & Legal Services</option>
                    <option value="Logistics & Manufacturing">Logistics & Manufacturing</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-slate-400 mb-1">
                    Website Title
                  </label>
                  <input
                    type="text"
                    value={siteTitle}
                    onChange={e => setSiteTitle(e.target.value)}
                    placeholder="e.g. Acme Enterprise Solutions"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-cyan-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs text-slate-400">
                <div className="flex items-center gap-2 text-cyan-400 font-semibold">
                  <ShieldCheck className="w-4 h-4" /> SmarterASP.NET Target Directory:
                </div>
                <p className="font-mono text-slate-300">
                  /site4now/demos/<span className="text-cyan-400">{domain ? domain.toLowerCase().replace(/[^a-z0-9]/g, '-') : 'client-slug'}</span>/
                </p>
                <p className="text-[11px] text-slate-500">
                  Will automatically bundle HTML5, Tailwind CSS, JavaScript, manifest, and assets, upload via FTP, and update CRM.
                </p>
              </div>

              {validationError && (
                <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
                  <span className="font-medium">{validationError}</span>
                </div>
              )}

              <button
                id="ftp-submit-deploy-btn"
                type="submit"
                disabled={isDeploying || !clientName.trim() || !domain.trim()}
                title={!clientName.trim() || !domain.trim() ? "Please enter Client Name and Domain to deploy" : "Deploy website via FTP"}
                className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-600 hover:opacity-95 text-slate-950 font-black text-sm tracking-wide transition flex items-center justify-center gap-3 shadow-xl shadow-cyan-500/20 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isDeploying ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin text-slate-950" />
                    Deploying to SmarterASP.NET...
                  </>
                ) : (
                  <>
                    <UploadCloud className="w-5 h-5" />
                    Build & Deploy Website via FTP Now
                  </>
                )}
              </button>
            </form>
          </div>

          {/* DEPLOYMENT PIPELINE SUMMARY SIDEBAR */}
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Automated Deployment Workflow
              </h3>

              <div className="space-y-3 text-xs text-slate-400 font-mono">
                <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-950 border border-slate-800/80">
                  <span className="w-5 h-5 rounded-full bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold text-[10px]">1</span>
                  <div>
                    <span className="text-white font-bold block">Generate Demo Website</span>
                    Build tailored HTML/CSS/JS package
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-950 border border-slate-800/80">
                  <span className="w-5 h-5 rounded-full bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold text-[10px]">2</span>
                  <div>
                    <span className="text-white font-bold block">Connect & Authenticate</span>
                    FTP handshake with win8207.site4now.net
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-950 border border-slate-800/80">
                  <span className="w-5 h-5 rounded-full bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold text-[10px]">3</span>
                  <div>
                    <span className="text-white font-bold block">Create Remote Directory</span>
                    Ensure path `/site4now/demos/[slug]` exists
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-950 border border-slate-800/80">
                  <span className="w-5 h-5 rounded-full bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold text-[10px]">4</span>
                  <div>
                    <span className="text-white font-bold block">Upload & Verify</span>
                    Recursive upload with size verification
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-950 border border-slate-800/80">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-[10px]">5</span>
                  <div>
                    <span className="text-white font-bold block">Generate Live URL & CRM Update</span>
                    Return URL and log history record
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: TERMINAL LOGS */}
      {activeTab === 'logs' && (
        <div id="ftp-terminal-logs" className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <Terminal className="w-5 h-5 text-cyan-400" />
              <div>
                <h3 className="text-base font-bold text-white">Live FTP Execution Log</h3>
                <p className="text-xs text-slate-400 font-mono">
                  {currentDeployment ? `Deployment ID: ${currentDeployment.id}` : 'Awaiting deployment...'}
                </p>
              </div>
            </div>

            {currentDeployment && (
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-cyan-400 font-bold">
                  {currentDeployment.progressPercent}%
                </span>
                <div className="w-32 bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-cyan-500 h-full transition-all duration-300"
                    style={{ width: `${currentDeployment.progressPercent}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>

          <div className="bg-slate-950 rounded-xl p-4 font-mono text-xs text-slate-300 min-h-[350px] max-h-[500px] overflow-y-auto space-y-2 border border-slate-800">
            {currentDeployment?.logs && currentDeployment.logs.length > 0 ? (
              currentDeployment.logs.map((log, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <span className="text-slate-600 text-[11px] shrink-0">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                  <span
                    className={`font-semibold shrink-0 uppercase text-[10px] px-1.5 py-0.5 rounded ${
                      log.level === 'error'
                        ? 'bg-rose-500/20 text-rose-400'
                        : log.level === 'warn'
                        ? 'bg-amber-500/20 text-amber-400'
                        : log.level === 'success'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-cyan-500/10 text-cyan-400'
                    }`}
                  >
                    {log.level}
                  </span>
                  <span className="text-slate-200">{log.message}</span>
                </div>
              ))
            ) : (
              <div className="text-slate-600 italic text-center py-20">
                No active deployment running. Click "Build & Deploy Website via FTP Now" to view real-time logs.
              </div>
            )}
          </div>

          {currentDeployment?.liveUrl && currentDeployment.status === 'SUCCESS' && (
            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between flex-wrap gap-4">
              <div>
                <span className="text-xs font-mono text-emerald-400 uppercase tracking-widest block font-bold">
                  🎉 Deployment Complete!
                </span>
                <a
                  href={currentDeployment.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-mono font-bold text-white hover:underline flex items-center gap-1.5"
                >
                  {currentDeployment.liveUrl} <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
                </a>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => copyToClipboard(currentDeployment.liveUrl)}
                  className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-bold border border-slate-700 flex items-center gap-2"
                >
                  {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedUrl ? 'Copied!' : 'Copy URL'}
                </button>

                <button
                  onClick={() => setActiveTab('preview')}
                  className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold flex items-center gap-2 shadow-lg shadow-cyan-500/20"
                >
                  <Globe className="w-3.5 h-3.5" /> Open Demo Website
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: PREVIEW WEBSITE */}
      {activeTab === 'preview' && previewUrl && (
        <div id="ftp-preview-container" className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4 flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <Globe className="w-5 h-5 text-cyan-400" />
              <div>
                <h3 className="text-base font-bold text-white">Live SmarterASP.NET Demo Preview</h3>
                <span className="text-xs font-mono text-cyan-400">{previewUrl}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => copyToClipboard(previewUrl)}
                className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700 text-xs font-bold flex items-center gap-1.5 border border-slate-700"
              >
                {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedUrl ? 'Copied!' : 'Copy Link'}
              </button>

              <a
                href={previewUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold flex items-center gap-2 shadow-md shadow-cyan-500/20"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Open in New Tab
              </a>
            </div>
          </div>

          <div className="w-full h-[600px] rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
            <iframe
              src={previewUrl}
              title="Live Demo Preview"
              className="w-full h-full border-none"
            ></iframe>
          </div>
        </div>
      )}

      {/* TAB CONTENT: HISTORY TABLE */}
      {activeTab === 'history' && (
        <div id="ftp-history-table-container" className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <Layers className="w-5 h-5 text-cyan-400" />
              <h3 className="text-base font-bold text-white">Deployment History & Remote Asset Audit</h3>
            </div>
            <button
              onClick={fetchHistory}
              className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-mono hover:bg-slate-700 flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-slate-950 text-slate-400 font-mono uppercase text-[10px]">
                <tr>
                  <th className="p-3">Client / Domain</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Remote Path</th>
                  <th className="p-3">Files</th>
                  <th className="p-3">Created</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {history.length > 0 ? (
                  history.map(item => (
                    <tr key={item.id} className="hover:bg-slate-850 transition">
                      <td className="p-3">
                        <span className="font-bold text-white block">{item.clientName}</span>
                        <span className="font-mono text-[11px] text-cyan-400">{item.domain}</span>
                      </td>
                      <td className="p-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold ${
                            item.status === 'SUCCESS'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                              : item.status === 'FAILED'
                              ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                              : item.status === 'ROLLED_BACK'
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                              : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-[11px] text-slate-400">{item.remoteDir}</td>
                      <td className="p-3 font-mono">{item.totalFiles} files</td>
                      <td className="p-3 text-slate-400 font-mono">{new Date(item.createdAt).toLocaleString()}</td>
                      <td className="p-3 text-right space-x-2">
                        {item.status === 'SUCCESS' && (
                          <button
                            onClick={() => {
                              setPreviewUrl(item.liveUrl);
                              setActiveTab('preview');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 font-bold border border-cyan-500/30"
                          >
                            Preview
                          </button>
                        )}
                        <button
                          onClick={() => handleRollback(item.id)}
                          className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 font-bold border border-rose-500/30"
                        >
                          Rollback
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500 italic">
                      No deployments found. Create your first website deployment above.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
