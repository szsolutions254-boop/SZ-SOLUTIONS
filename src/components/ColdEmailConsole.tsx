import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mail,
  Send,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Plus,
  Trash2,
  Sliders,
  Play,
  Pause,
  BarChart2,
  Users,
  Layers,
  ExternalLink,
  ShieldCheck,
  HelpCircle,
  Activity,
  ChevronRight,
  X,
  Sparkles,
  Clock,
  Settings,
  MailCheck,
  FileText
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  AreaChart,
  Area
} from 'recharts';
import { Lead } from '../types';
import GmailHealthMonitor from './GmailHealthMonitor';

interface ColdEmailConsoleProps {
  leads: Lead[];
  onSelectLead?: (lead: Lead) => void;
}

const PREBUILT_TEMPLATES = [
  {
    id: 'sz_website_development',
    name: '🌐 SZ-SOLUTIONS Professional Website Concept (Recommended)',
    subjectA: '✨ Personalized Website Concept for {{company_name}} | SZ-SOLUTIONS',
    subjectB: 'Exclusive Website Development Concept for {{company_name}}',
    templateHtml: `<p>Hi {{first_name}},</p>
<p>While researching top-rated local service providers in <strong>{{city}}</strong>, I came across <strong>{{company_name}}</strong>. Your stellar reputation in the {{business_type}} space really caught my attention. However, I noticed that you don't currently have a dedicated professional website where prospective clients can discover your services online.</p>
<p>Today, over 85% of local customers search online before making a buying decision. A dedicated website works as your 24/7 digital salesperson—building instant trust, presenting your full range of services, and capturing enquiries day and night.</p>
<p>To show you what’s possible, our development team at <strong>SZ-SOLUTIONS</strong> built a personalized, fully interactive website concept specifically for {{company_name}}.</p>
<p><strong>Interactive Website Concept Link:</strong><br/><a href="{{website}}" target="_blank" rel="noopener noreferrer">{{website}}</a></p>
<p>Would you be available for a quick 10-minute call this week to review your personalized website concept? If you like what you see, I'd be happy to discuss how SZ-SOLUTIONS can build and launch the complete website for {{company_name}}.</p>
<p>Best regards,<br/><strong>SZ-SOLUTIONS</strong><br/>Senior Web Development & Growth Team</p>`,
    templateText: `Hi {{first_name}},\n\nWhile researching top-rated local service providers in {{city}}, I came across {{company_name}}. Your stellar reputation in the {{business_type}} space really caught my attention. However, I noticed that you don't currently have a dedicated professional website where prospective clients can discover your services online.\n\nToday, over 85% of local customers search online before making a buying decision. A dedicated website works as your 24/7 digital salesperson—building instant trust, presenting your full range of services, and capturing enquiries day and night.\n\nTo show you what’s possible, our development team at SZ-SOLUTIONS built a personalized, fully interactive website concept specifically for {{company_name}}.\n\nInteractive Website Concept Link:\n{{website}}\n\nWould you be available for a quick 10-minute call this week to review your personalized website concept? If you like what you see, I'd be happy to discuss how SZ-SOLUTIONS can build and launch the complete website for {{company_name}}.\n\nBest regards,\nSZ-SOLUTIONS\nSenior Web Development & Growth Team`
  },
  {
    id: 'ai_lead_bot',
    name: '🤖 AI Chatbot & Customer Booking Hub',
    subjectA: '24/7 Digital Sales Representative for {{company_name}}',
    subjectB: 'Capture 2x more client enquiries for {{company_name}}',
    templateHtml: `<p>Hi {{first_name}},</p>
<p>For a high-quality {{business_type}} business like <strong>{{company_name}}</strong> in <strong>{{city}}</strong>, having an instant 24/7 booking channel makes all the difference when local clients are choosing between providers.</p>
<p>We build high-converting, custom digital receptionists and booking hubs that answer client questions and capture leads around the clock.</p>
<p>I\'ve put together a quick 30-second interactive website concept for {{company_name}} showing how this works live: <a href="{{website}}" target="_blank" rel="noopener noreferrer">{{website}}</a>.</p>
<p>Would you be open to a 10-minute call this week to review the concept with SZ-SOLUTIONS?</p>
<p>Best regards,<br/><strong>SZ-SOLUTIONS</strong><br/>Web Development Team</p>`,
    templateText: `Hi {{first_name}},\n\nFor a high-quality {{business_type}} business like {{company_name}} in {{city}}, having an instant 24/7 booking channel makes all the difference when local clients are choosing between providers.\n\nWe build high-converting, custom digital receptionists and booking hubs that answer client questions and capture leads around the clock.\n\nI've put together a quick 30-second interactive website concept for {{company_name}} showing how this works live: {{website}}.\n\nWould you be open to a 10-minute call this week to review the concept with SZ-SOLUTIONS?\n\nBest regards,\nSZ-SOLUTIONS\nWeb Development Team`
  },
  {
    id: 'competitor_advantage',
    name: '⚔️ Competitor Website Advantage & Market Share',
    subjectA: 'Why local {{city}} clients choose competitors with websites',
    subjectB: 'Capturing market share for {{company_name}} online',
    templateHtml: `<p>Hi {{first_name}},</p>
<p>While reviewing top local service providers in <strong>{{city}}</strong>, I noticed that <strong>{{company_name}}</strong> has great customer ratings, but lacks an active website. Meanwhile, two of your direct local competitors are capturing over 65% of local search enquiries simply because they have a professional web presence.</p>
<p>When customers search for {{business_type}} services on their phones, they pick the business with a clear, trustworthy website and an instant booking button.</p>
<p>To help you win back those clients, our development team at <strong>SZ-SOLUTIONS</strong> built a live interactive website concept for {{company_name}}: <a href="{{website}}" target="_blank" rel="noopener noreferrer">{{website}}</a>.</p>
<p>Would you be open to a brief 10-minute call this week to walk through your live concept?</p>
<p>Best regards,<br/><strong>SZ-SOLUTIONS</strong><br/>Growth Strategy Team</p>`,
    templateText: `Hi {{first_name}},\n\nWhile reviewing top local service providers in {{city}}, I noticed that {{company_name}} has great customer ratings, but lacks an active website. Meanwhile, two of your direct local competitors are capturing over 65% of local search enquiries simply because they have a professional web presence.\n\nWhen customers search for {{business_type}} services on their phones, they pick the business with a clear, trustworthy website and an instant booking button.\n\nTo help you win back those clients, our development team at SZ-SOLUTIONS built a live interactive website concept for {{company_name}}: {{website}}.\n\nWould you be open to a brief 10-minute call this week to walk through your live concept?\n\nBest regards,\nSZ-SOLUTIONS\nGrowth Strategy Team`
  }
];

export default function ColdEmailConsole({ leads, onSelectLead }: ColdEmailConsoleProps) {
  // Navigation Tabs
  const [activeSubTab, setActiveSubTab] = useState<'analytics' | 'campaigns' | 'queue' | 'logs' | 'settings'>('analytics');

  // API State data
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [queue, setQueue] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>({
    sent: 0,
    delivered: 0,
    failed: 0,
    bounced: 0,
    opened: 0,
    clicked: 0,
    bounceRate: 0,
    openRate: 0,
    clickRate: 0,
    sentToday: 0,
    dailyLimit: 500,
    remainingLimit: 500
  });
  const [settings, setSettings] = useState<any>({
    dailyLimit: 500,
    emailsPerMinute: 10,
    skipDuplicates: true,
    defaultFromAddress: 'onboarding@resend.dev'
  });

  // UI Loaders & Form States
  const [isLoading, setIsLoading] = useState(false);
  const [isTestingConn, setIsTestingConn] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string; offline?: boolean } | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isLaunchOpen, setIsLaunchOpen] = useState(false);
  const [selectedCampaignForLaunch, setSelectedCampaignForLaunch] = useState<any | null>(null);
  
  // Selection of leads for campaign launch
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);

  // Create Campaign Form State
  const [newCampForm, setNewCampForm] = useState({
    name: '',
    subjectA: '',
    subjectB: '',
    fromAddress: 'onboarding@resend.dev',
    templateHtml: '<p>Hi {{first_name}},</p>\n<p>I found some security vulnerabilities on your website for {{company_name}} in {{city}}.</p>\n<p>We built a smart diagnostic audit tool that maps out optimization strategies for local {{business_type}} providers. You can access it here: <a href="{{website}}">{{website}}</a>.</p>\n<p>Would you like to review the fixes together?</p>\n<p>Best regards,<br/>SEO Specialist</p>',
    templateText: 'Hi {{first_name}},\n\nI found some security vulnerabilities on your website for {{company_name}} in {{city}}.\n\nWe built a smart diagnostic audit tool that maps out optimization strategies for local {{business_type}} providers. You can access it: {{website}}.\n\nBest regards,\nSEO Specialist'
  });

  // Fetch all backend automation records
  const fetchAllData = async () => {
    setIsLoading(true);
    try {
      const [campRes, queueRes, logsRes, analyticsRes, settingsRes] = await Promise.all([
        fetch('/api/resend/campaigns').then(r => r.json()),
        fetch('/api/resend/queue').then(r => r.json()),
        fetch('/api/resend/logs').then(r => r.json()),
        fetch('/api/resend/analytics').then(r => r.json()),
        fetch('/api/resend/settings').then(r => r.json())
      ]);

      if (campRes.success) setCampaigns(campRes.campaigns);
      if (queueRes.success) setQueue(queueRes.queue);
      if (logsRes.success) setLogs(logsRes.logs);
      if (analyticsRes.success) setAnalytics(analyticsRes.stats);
      if (settingsRes.success) setSettings(settingsRes.settings);
    } catch (err) {
      console.error('[Failed to retrieve Resend data]:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
    // Poll queue and analytics updates periodically every 15 seconds
    const interval = setInterval(() => {
      fetch('/api/resend/queue').then(r => r.json()).then(q => q.success && setQueue(q.queue));
      fetch('/api/resend/analytics').then(r => r.json()).then(a => a.success && setAnalytics(a.stats));
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  // Connection validation
  const handleTestConnection = async () => {
    setIsTestingConn(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/resend/test-connection', { method: 'POST' });
      const data = await res.json();
      setTestResult({
        success: data.success,
        message: data.message || data.error,
        offline: data.offline
      });
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err.message || 'API endpoint not reachable.'
      });
    } finally {
      setIsTestingConn(false);
    }
  };

  // Create Campaign
  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/resend/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCampForm)
      });
      const data = await res.json();
      if (data.success) {
        setCampaigns([data.campaign, ...campaigns]);
        setIsCreateOpen(false);
        // Reset form
        setNewCampForm({
          name: '',
          subjectA: '',
          subjectB: '',
          fromAddress: 'onboarding@resend.dev',
          templateHtml: '<p>Hi {{first_name}},</p>\n<p>I found some security vulnerabilities on your website for {{company_name}}.</p>',
          templateText: 'Hi {{first_name}},\n\nI found some security vulnerabilities on your website.'
        });
        fetchAllData();
      } else {
        alert(data.error || 'Failed to create campaign');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Launch campaign for selected leads
  const handleLaunchCampaign = async () => {
    if (!selectedCampaignForLaunch || selectedLeadIds.length === 0) return;
    try {
      const res = await fetch(`/api/resend/campaigns/${selectedCampaignForLaunch.id}/launch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadIds: selectedLeadIds })
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message);
        setIsLaunchOpen(false);
        setSelectedLeadIds([]);
        fetchAllData();
      } else {
        alert(data.error || 'Failed to launch campaign');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle/Pause Campaign
  const handleToggleCampaignStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'running' ? 'paused' : 'running';
    try {
      const res = await fetch(`/api/resend/campaigns/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      const data = await res.json();
      if (data.success) {
        setCampaigns(campaigns.map(c => c.id === id ? { ...c, status: nextStatus } : c));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Campaign
  const handleDeleteCampaign = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this campaign and cancel its queue?')) return;
    try {
      const res = await fetch(`/api/resend/campaigns/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setCampaigns(campaigns.filter(c => c.id !== id));
        fetchAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Purge Queue
  const handlePurgeQueue = async () => {
    if (!confirm('Are you sure you want to purge all queued outbound emails?')) return;
    try {
      const res = await fetch('/api/resend/queue/clear', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setQueue([]);
        fetchAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Save Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/resend/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      const data = await res.json();
      if (data.success) {
        alert('Resend queue configurations saved successfully.');
        fetchAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Quick helper to insert variable at cursor/textarea end
  const injectVariable = (variable: string) => {
    setNewCampForm(prev => ({
      ...prev,
      templateHtml: prev.templateHtml + ` {{${variable}}}`,
      templateText: prev.templateText + ` {{${variable}}}`
    }));
  };

  // Chart Mapping Data
  const chartData = campaigns
    .filter(c => c.sentCount > 0)
    .map(c => ({
      name: c.name.length > 15 ? c.name.substring(0, 15) + '...' : c.name,
      'Open Rate (%)': c.sentCount > 0 ? Number(((c.openedCount / c.sentCount) * 100).toFixed(1)) : 0,
      'Click Rate (%)': c.openedCount > 0 ? Number(((c.clickedCount / c.openedCount) * 100).toFixed(1)) : 0,
      sent: c.sentCount
    }));

  return (
    <div id="resend-email-console-root" className="space-y-6">
      
      {/* Top Banner Dashboard header */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-[#DAA520]/10 border border-[#DAA520]/20 rounded-xl text-[#DAA520]">
            <Mail className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-xl font-medium text-white tracking-wide">Outbound Cold Email Hub</h1>
            <p className="text-xs text-slate-400 font-mono mt-0.5">Automated B2B sequences powered by Resend Enterprise</p>
          </div>
        </div>

        {/* API connection test widget */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
          {testResult && (
            <div className={`px-3.5 py-2 rounded-lg text-xs font-mono border flex items-center gap-2 transition ${
              testResult.success 
                ? 'bg-emerald-950/30 border-emerald-500/20 text-emerald-400' 
                : 'bg-red-950/30 border-red-500/20 text-red-400'
            }`}>
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <div className="truncate max-w-[200px]">
                <span className="font-semibold">{testResult.success ? 'Connected: ' : 'Error: '}</span>
                {testResult.message}
              </div>
            </div>
          )}
          <button
            onClick={handleTestConnection}
            disabled={isTestingConn}
            className="px-4 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300 rounded-lg flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isTestingConn ? 'animate-spin' : ''}`} />
            {isTestingConn ? 'Testing Client...' : 'Verify Resend API Key'}
          </button>
        </div>
      </div>

      {/* Real-Time Gmail OAuth Health Banner */}
      <GmailHealthMonitor compact />

      {/* Sub Navigation Bar */}
      <div className="border-b border-slate-800 flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
        <div className="flex space-x-2">
          {(['analytics', 'campaigns', 'queue', 'logs', 'settings'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveSubTab(tab)}
              className={`px-4 py-2.5 border-b-2 transition uppercase tracking-wider capitalize font-semibold cursor-pointer ${
                activeSubTab === tab 
                  ? 'border-[#DAA520] text-[#DAA520]' 
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab === 'analytics' && <BarChart2 className="w-3.5 h-3.5 inline mr-1.5" />}
              {tab === 'campaigns' && <Layers className="w-3.5 h-3.5 inline mr-1.5" />}
              {tab === 'queue' && <Clock className="w-3.5 h-3.5 inline mr-1.5" />}
              {tab === 'logs' && <Activity className="w-3.5 h-3.5 inline mr-1.5" />}
              {tab === 'settings' && <Settings className="w-3.5 h-3.5 inline mr-1.5" />}
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 py-1">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-[10px] text-emerald-400">Queue daemon online</span>
          <button 
            onClick={fetchAllData}
            className="p-1 hover:text-[#DAA520] text-slate-500 transition ml-2"
            title="Refresh All Records"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content Canvas */}
      <div className="min-h-[450px]">
        
        {/* TAB 1: ANALYTICS & STATS */}
        {activeSubTab === 'analytics' && (
          <div className="space-y-6 animate-fade-in">
            {/* Delivery KPI Matrix */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-900/30 border border-slate-800/80 rounded-xl p-5 space-y-1.5">
                <span className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Outbox Sent</span>
                <div className="text-2xl font-semibold text-white tracking-tight">{analytics.sent}</div>
                <div className="text-[9px] font-mono text-slate-400">Successfully broadcasted</div>
              </div>
              <div className="bg-slate-900/30 border border-slate-800/80 rounded-xl p-5 space-y-1.5">
                <span className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Delivered</span>
                <div className="text-2xl font-semibold text-sky-400 tracking-tight">{analytics.delivered}</div>
                <div className="text-[9px] font-mono text-emerald-400">{(analytics.sent > 0 ? (analytics.delivered / analytics.sent * 100).toFixed(0) : 100)}% delivery index</div>
              </div>
              <div className="bg-slate-900/30 border border-slate-800/80 rounded-xl p-5 space-y-1.5">
                <span className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Opened Outbox</span>
                <div className="text-2xl font-semibold text-emerald-400 tracking-tight">{analytics.opened}</div>
                <div className="text-[9px] font-mono text-emerald-400">{analytics.openRate}% tracking open rate</div>
              </div>
              <div className="bg-slate-900/30 border border-slate-800/80 rounded-xl p-5 space-y-1.5">
                <span className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Clicks Tracked</span>
                <div className="text-2xl font-semibold text-indigo-400 tracking-tight">{analytics.clicked}</div>
                <div className="text-[9px] font-mono text-[#DAA520]">{analytics.clickRate}% click-through index</div>
              </div>
            </div>

            {/* Daily limit gauge and conversion rate charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Daily Limit Progress Tracker */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-wide">Daily Limit Reset Meter</h3>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">Quota resets every 24 hours</p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-end justify-between text-xs font-mono">
                    <span className="text-slate-400">Emails Sent Today:</span>
                    <span className="text-white font-semibold">{analytics.sentToday} / {analytics.dailyLimit}</span>
                  </div>
                  {/* Progress bar container */}
                  <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
                    <div 
                      className="h-full bg-gradient-to-r from-amber-500 to-[#DAA520] rounded-full transition-all duration-1000" 
                      style={{ width: `${Math.min(100, (analytics.sentToday / analytics.dailyLimit) * 100)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                    <span>Remaining Quota:</span>
                    <span>{analytics.remainingLimit} emails</span>
                  </div>
                </div>

                <div className="p-3.5 bg-[#DAA520]/5 border border-[#DAA520]/15 rounded-lg text-[10.5px] font-mono text-[#DAA520]/90 leading-relaxed">
                  <span className="font-bold uppercase block text-xs mb-1">💡 Sandbox Limit Notes</span>
                  Default Resend Sandbox accounts have a standard sending quota of 100/day. Increase your credentials to expand to millions.
                </div>
              </div>

              {/* Campaign splits chart representation */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5 lg:col-span-2 space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-wide">Campaign Conversion Index</h3>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">A/B splits open vs click ratios</p>
                </div>

                <div className="h-48 w-full">
                  {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                        <XAxis dataKey="name" stroke="#64748B" fontSize={10} tickLine={false} />
                        <YAxis stroke="#64748B" fontSize={10} tickLine={false} domain={[0, 100]} />
                        <Tooltip contentStyle={{ backgroundColor: '#0B1329', borderColor: '#1E293B', borderRadius: '8px', fontSize: '11px', fontFamily: 'monospace' }} />
                        <Legend wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace', paddingTop: '10px' }} />
                        <Bar dataKey="Open Rate (%)" fill="#10B981" barSize={14} radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Click Rate (%)" fill="#6366F1" barSize={14} radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs font-mono">
                      <span>No active metrics found. Launch a campaign to see conversion visuals.</span>
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Campaign performance tabular metrics */}
            <div className="bg-slate-900/30 border border-slate-800 rounded-xl overflow-hidden p-5 space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-white tracking-wide">Campaign Performance Analytics</h3>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">High-fidelity funnel analytics on launched campaigns</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="border-b border-slate-800/80 text-slate-500 uppercase text-[9.5px] tracking-wider">
                      <th className="py-3 px-4">Campaign Name</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-center">Sent</th>
                      <th className="py-3 px-4 text-center">Open Rate</th>
                      <th className="py-3 px-4 text-center">Click Rate</th>
                      <th className="py-3 px-4 text-center">Bounces</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40 text-slate-300">
                    {campaigns.length > 0 ? (
                      campaigns.map(c => {
                        const openRate = c.sentCount > 0 ? ((c.openedCount / c.deliveredCount) * 100).toFixed(1) : '0';
                        const clickRate = c.openedCount > 0 ? ((c.clickedCount / c.openedCount) * 100).toFixed(1) : '0';
                        return (
                          <tr key={c.id} className="hover:bg-slate-900/10 transition">
                            <td className="py-3.5 px-4 font-semibold text-slate-200">{c.name}</td>
                            <td className="py-3.5 px-4">
                              <span className={`px-2 py-0.5 rounded text-[9.5px] uppercase font-bold tracking-wider ${
                                c.status === 'completed' ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' :
                                c.status === 'running' ? 'bg-sky-500/10 border border-sky-500/30 text-sky-400' :
                                c.status === 'paused' ? 'bg-amber-500/10 border border-amber-500/30 text-amber-400' :
                                'bg-slate-800/60 border border-slate-700/60 text-slate-400'
                              }`}>
                                {c.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-center text-white font-bold">{c.sentCount}</td>
                            <td className="py-3.5 px-4 text-center text-emerald-400 font-semibold">{openRate}%</td>
                            <td className="py-3.5 px-4 text-center text-indigo-400 font-semibold">{clickRate}%</td>
                            <td className="py-3.5 px-4 text-center text-red-400 font-semibold">{c.bounceCount || 0}</td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={6} className="text-center py-6 text-slate-500">No campaigns preloaded.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CAMPAIGN BUILDER & MANAGER */}
        {activeSubTab === 'campaigns' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white tracking-wide">Cold Outbound Campaigns</h3>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">Manage, compose, schedule, and split-run B2B templates</p>
              </div>
              <button
                onClick={() => setIsCreateOpen(true)}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-[#DAA520] hover:from-amber-400 hover:to-amber-500 text-black font-bold font-mono text-xs uppercase tracking-wider rounded-lg flex items-center gap-1.5 transition active:scale-[0.98] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                New Campaign
              </button>
            </div>

            {/* Campaign Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {campaigns.map(c => (
                <div key={c.id} className="bg-slate-900/20 border border-slate-800/80 hover:border-slate-800 rounded-xl p-6 space-y-4 flex flex-col justify-between relative group overflow-hidden">
                  
                  {/* Visual Background Glow */}
                  <div className="absolute top-0 right-0 w-24 h-24 bg-[#DAA520]/5 rounded-full blur-2xl group-hover:bg-[#DAA520]/8 transition duration-500" />

                  <div className="space-y-3 relative">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[9px] font-mono uppercase bg-slate-950 border border-slate-800 text-slate-400 px-2 py-0.5 rounded">
                          ID: {c.id}
                        </span>
                        <h4 className="text-base font-semibold text-white tracking-tight mt-1">{c.name}</h4>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-widest border ${
                        c.status === 'completed' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                        c.status === 'running' ? 'bg-sky-500/10 border-sky-500/20 text-sky-400 animate-pulse' :
                        c.status === 'paused' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                        'bg-slate-800/50 border-slate-700/50 text-slate-400'
                      }`}>
                        {c.status}
                      </span>
                    </div>

                    <div className="space-y-1.5 font-mono text-[11px] text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <MailCheck className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span className="truncate">From: <strong className="text-slate-300">{c.fromAddress}</strong></span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
                        <span className="line-clamp-1">Subj A: <em className="text-slate-200">"{c.subjectA}"</em></span>
                      </div>
                      {c.subjectB && (
                        <div className="flex items-start gap-1.5 pl-5">
                          <span className="text-[9.5px] uppercase font-bold text-[#DAA520]/70">Split B:</span>
                          <span className="line-clamp-1 truncate"><em className="text-slate-300">"{c.subjectB}"</em></span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Campaign Outbox Stats summary */}
                  <div className="grid grid-cols-3 gap-2 py-3 bg-black/20 rounded-lg p-3 font-mono text-center">
                    <div>
                      <div className="text-[9px] uppercase text-slate-500">Sent</div>
                      <div className="text-sm font-bold text-white mt-0.5">{c.sentCount}</div>
                    </div>
                    <div>
                      <div className="text-[9px] uppercase text-slate-500">Open Ratio</div>
                      <div className="text-sm font-bold text-emerald-400 mt-0.5">
                        {c.sentCount > 0 ? ((c.openedCount / c.deliveredCount) * 100).toFixed(0) : '0'}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] uppercase text-slate-500">Clicks</div>
                      <div className="text-sm font-bold text-indigo-400 mt-0.5">{c.clickedCount || 0}</div>
                    </div>
                  </div>

                  {/* Campaign action panel */}
                  <div className="flex items-center justify-between gap-2.5 pt-2 relative">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setSelectedCampaignForLaunch(c);
                          setIsLaunchOpen(true);
                        }}
                        disabled={c.status === 'completed'}
                        className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-mono font-bold text-[10px] uppercase tracking-wider rounded flex items-center gap-1 cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Send className="w-3 h-3" />
                        Launch Split Run
                      </button>

                      {c.status !== 'draft' && c.status !== 'completed' && (
                        <button
                          onClick={() => handleToggleCampaignStatus(c.id, c.status)}
                          className="p-1.5 border border-slate-800 hover:border-slate-700 bg-slate-900 rounded text-slate-400 hover:text-white transition cursor-pointer"
                          title={c.status === 'running' ? 'Pause Campaign' : 'Resume Campaign'}
                        >
                          {c.status === 'running' ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
                        </button>
                      )}
                    </div>

                    <button
                      onClick={() => handleDeleteCampaign(c.id)}
                      className="p-1.5 bg-red-950/20 hover:bg-red-950/40 border border-red-900/20 hover:border-red-900/40 rounded text-red-400 transition cursor-pointer"
                      title="Delete Campaign"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: OUTBOX QUEUE MONITOR */}
        {activeSubTab === 'queue' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white tracking-wide">Pending Outbox Queue</h3>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">Rate-controlled delivery queue. Processing 1 email every 12 seconds to safeguard sender reputation.</p>
              </div>
              
              {queue.length > 0 && (
                <button
                  onClick={handlePurgeQueue}
                  className="px-3.5 py-2 bg-red-950/40 hover:bg-red-950/60 border border-red-500/20 hover:border-red-500/30 text-red-400 font-bold font-mono text-xs uppercase tracking-wider rounded-lg flex items-center gap-1.5 transition active:scale-[0.98] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Purge Entire Queue ({queue.length})
                </button>
              )}
            </div>

            {/* Queue Item list container */}
            <div className="bg-slate-900/30 border border-slate-800 rounded-xl overflow-hidden p-5 space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="border-b border-slate-800/80 text-slate-500 uppercase text-[9.5px] tracking-wider">
                      <th className="py-3 px-4">Recipient</th>
                      <th className="py-3 px-4">Target Lead</th>
                      <th className="py-3 px-4">Subject</th>
                      <th className="py-3 px-4 text-center">Attempts</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4 text-right">Queued At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40 text-slate-300">
                    {queue.length > 0 ? (
                      queue.map(item => (
                        <tr key={item.id} className="hover:bg-slate-900/10 transition">
                          <td className="py-3.5 px-4 font-semibold text-slate-200">
                            <div>{item.recipientName}</div>
                            <div className="text-[10px] text-slate-400 font-normal">{item.recipientEmail}</div>
                          </td>
                          <td className="py-3.5 px-4 text-slate-400">
                            <span className="bg-slate-950 px-2 py-0.5 border border-slate-800 text-[10px] rounded">
                              {item.leadId}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 max-w-[200px] truncate text-slate-300">{item.subject}</td>
                          <td className="py-3.5 px-4 text-center font-bold text-white">{item.attempts} / {item.maxAttempts}</td>
                          <td className="py-3.5 px-4 text-center">
                            <span className={`px-2 py-0.5 rounded text-[9.5px] uppercase font-bold tracking-wider ${
                              item.status === 'sending' ? 'bg-sky-500/10 border border-sky-500/20 text-sky-400 animate-pulse' :
                              item.status === 'failed' ? 'bg-red-500/10 border border-red-500/20 text-red-400' :
                              'bg-amber-500/10 border border-amber-500/20 text-amber-400'
                            }`}>
                              {item.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right text-slate-500 text-[10px]">
                            {new Date(item.createdAt).toLocaleTimeString()}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="text-center py-12 text-slate-500 bg-slate-950/10">
                          <MailCheck className="w-8 h-8 text-slate-650 mx-auto mb-2 opacity-50" />
                          <div className="font-semibold text-slate-450">Outbox Queue is Completely Empty</div>
                          <p className="text-[10px] text-slate-500 max-w-sm mx-auto leading-relaxed mt-1">
                            Choose an existing Cold Email campaign or use the leads module to send automated tracked sequences.
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: TRACKING & ACTIVITY LOGS */}
        {activeSubTab === 'logs' && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h3 className="text-sm font-semibold text-white tracking-wide">Activity Logs & Event Stream</h3>
              <p className="text-[10px] text-slate-500 font-mono mt-0.5">Real-time status tracking logs including Delivery confirmation, Opens, and Click-through events</p>
            </div>

            <div className="bg-slate-900/30 border border-slate-800 rounded-xl overflow-hidden p-5">
              <div className="space-y-4">
                {logs.length > 0 ? (
                  <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-2">
                    {logs.map((log, index) => (
                      <div 
                        key={log.id || index} 
                        className="bg-black/30 border border-slate-800/60 hover:border-slate-800 rounded-lg p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono transition"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg shrink-0 ${
                            log.status === 'clicked' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                            log.status === 'opened' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            log.status === 'delivered' ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' :
                            log.status === 'bounced' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                            'bg-red-500/10 text-red-400 border border-red-500/20'
                          }`}>
                            <Mail className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-200">{log.recipientName}</span>
                              <span className="text-[10px] text-slate-400">({log.recipientEmail})</span>
                            </div>
                            <div className="text-slate-450 mt-1 line-clamp-1">Subject: "{log.subject}"</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 self-end sm:self-center">
                          <span className={`px-2 py-0.5 rounded text-[9.5px] uppercase font-bold tracking-wider shrink-0 ${
                            log.status === 'clicked' ? 'bg-indigo-500/10 border border-indigo-500/20 text-indigo-400' :
                            log.status === 'opened' ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' :
                            log.status === 'delivered' ? 'bg-sky-500/10 border border-sky-500/20 text-sky-400' :
                            log.status === 'bounced' ? 'bg-amber-500/10 border border-amber-500/20 text-amber-400' :
                            'bg-red-500/10 border border-red-500/20 text-red-400'
                          }`}>
                            ● {log.status}
                          </span>
                          <span className="text-[10.5px] text-slate-500 shrink-0">
                            {new Date(log.timestamp).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-500">
                    <span>No delivery logs loaded yet. Launch a campaign to monitor logs.</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: GLOBAL CONFIGURATION */}
        {activeSubTab === 'settings' && (
          <div className="space-y-6 animate-fade-in">
            <GmailHealthMonitor />

            <div className="max-w-2xl bg-slate-900/20 border border-slate-800 rounded-xl p-6 space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-white tracking-wide">Queue Delivery Settings</h3>
              <p className="text-[10px] text-slate-500 font-mono mt-0.5">Configure daily quotas, delivery rates, and sandbox safeguards</p>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4 font-mono text-xs">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-400 font-medium text-[11px] uppercase tracking-wider block">Daily Outbound Quota</label>
                  <input
                    type="number"
                    value={settings.dailyLimit}
                    onChange={e => setSettings({ ...settings, dailyLimit: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-md p-2.5 font-mono focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20"
                    min="1"
                    max="10000"
                  />
                  <span className="text-[9.5px] text-slate-500">Safeguard to control total daily API requests</span>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-400 font-medium text-[11px] uppercase tracking-wider block">Sending Rate Limit</label>
                  <input
                    type="number"
                    value={settings.emailsPerMinute}
                    onChange={e => setSettings({ ...settings, emailsPerMinute: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-md p-2.5 font-mono focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20"
                    min="1"
                    max="120"
                  />
                  <span className="text-[9.5px] text-slate-500">Target frequency throttling threshold</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-400 font-medium text-[11px] uppercase tracking-wider block">Sender From Address</label>
                <input
                  type="text"
                  value={settings.defaultFromAddress}
                  onChange={e => setSettings({ ...settings, defaultFromAddress: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-md p-2.5 font-mono focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20"
                  placeholder="name@verified-resend-domain.com"
                />
                <span className="text-[9.5px] text-slate-500">Default Sandbox: "onboarding@resend.dev". Switch to a custom verified domain inside your Resend dashboard for production.</span>
              </div>

              {/* Duplicate Protection checkbox */}
              <div className="pt-2">
                <label className="flex items-center gap-2.5 cursor-pointer select-none text-slate-300">
                  <input
                    type="checkbox"
                    checked={settings.skipDuplicates}
                    onChange={e => setSettings({ ...settings, skipDuplicates: e.target.checked })}
                    className="h-4 w-4 bg-slate-950 rounded border-slate-800 text-amber-500 focus:ring-amber-500/20 focus:ring-offset-slate-950"
                  />
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-white">Duplicate Contact Prevention</span>
                    <p className="text-[10px] text-slate-500 mt-0.5 leading-tight">Automatically skip recipients who already have queued or successfully delivered sequences in this campaign.</p>
                  </div>
                </label>
              </div>

              <div className="border-t border-slate-800 pt-5 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-[#DAA520] text-black font-bold uppercase tracking-wider rounded-lg text-center transition active:scale-95 cursor-pointer"
                >
                  Save Outbox Configs
                </button>
              </div>

            </form>
          </div>
        </div>
        )}

      </div>

      {/* CREATE CAMPAIGN MODAL DIALOG */}
      <AnimatePresence>
        {isCreateOpen && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 text-xs font-mono relative"
            >
              <button
                onClick={() => setIsCreateOpen(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>

              <div>
                <h3 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#DAA520]" />
                  Create Outbound Split-Run Campaign
                </h3>
                <p className="text-[10px] text-slate-400 leading-tight mt-1">Design split subject lines for A/B conversion analysis</p>
              </div>

              <form onSubmit={handleCreateCampaign} className="space-y-4">
                
                {/* PRE-BUILT TEMPLATE LIBRARY SELECTION DROPDOWN */}
                <div className="glass-panel border border-[#DAA520]/20 bg-[#DAA520]/5 rounded-xl p-4.5 space-y-3 relative overflow-hidden shadow-xl animate-in fade-in duration-300">
                  <div className="absolute inset-0 bg-gradient-to-r from-[#DAA520]/5 to-transparent pointer-events-none" />
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#DAA520] animate-pulse" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-white">Outreach Template Library</span>
                    <span className="text-[8px] bg-[#DAA520]/15 text-[#DAA520] px-1.5 py-0.5 rounded font-mono font-bold border border-[#DAA520]/30 uppercase">Enterprise Pre-builts</span>
                  </div>
                  <p className="text-[10px] text-slate-400">Select a high-performing cold campaign sequence. This will auto-configure your split subject lines and templates with live personalization parameters.</p>
                  
                  <select
                    onChange={(e) => {
                      const selectedId = e.target.value;
                      if (!selectedId) return;
                      const selectedTpl = PREBUILT_TEMPLATES.find(t => t.id === selectedId);
                      if (selectedTpl) {
                        setNewCampForm({
                          ...newCampForm,
                          subjectA: selectedTpl.subjectA,
                          subjectB: selectedTpl.subjectB,
                          templateHtml: selectedTpl.templateHtml,
                          templateText: selectedTpl.templateText,
                          name: selectedTpl.name.replace(/^[^\w]*/, '').trim() + ' Run'
                        });
                      }
                    }}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-md p-2.5 font-mono focus:border-amber-500 cursor-pointer focus:outline-none"
                    defaultValue=""
                  >
                    <option value="">-- Choose a battle-tested template from library --</option>
                    {PREBUILT_TEMPLATES.map(tpl => (
                      <option key={tpl.id} value={tpl.id}>
                        {tpl.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-400 uppercase tracking-wider text-[11px]">Campaign Name</label>
                  <input
                    type="text"
                    required
                    value={newCampForm.name}
                    onChange={e => setNewCampForm({ ...newCampForm, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-md p-2.5 font-mono focus:border-amber-500"
                    placeholder="e.g. Dentists Local SEO Blitz"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-slate-400 uppercase tracking-wider text-[11px] flex items-center gap-1">
                      Subject Line A <span className="text-indigo-400 font-bold">(Split A)</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={newCampForm.subjectA}
                      onChange={e => setNewCampForm({ ...newCampForm, subjectA: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-md p-2.5 font-mono focus:border-amber-500"
                      placeholder="Fixing Maps errors for {{company_name}}"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-400 uppercase tracking-wider text-[11px] flex items-center gap-1">
                      Subject Line B <span className="text-amber-400 font-bold">(Split B - Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={newCampForm.subjectB}
                      onChange={e => setNewCampForm({ ...newCampForm, subjectB: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-md p-2.5 font-mono focus:border-amber-500"
                      placeholder="Quick question about {{company_name}} website"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-400 uppercase tracking-wider text-[11px]">Sender "From" Address</label>
                  <input
                    type="text"
                    required
                    value={newCampForm.fromAddress}
                    onChange={e => setNewCampForm({ ...newCampForm, fromAddress: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-md p-2.5 font-mono focus:border-amber-500"
                  />
                </div>

                {/* Variable Injector toolbar */}
                <div className="space-y-1.5">
                  <label className="text-slate-400 uppercase tracking-wider text-[11px] block">Interactive Lead Variables (Click to Inject)</label>
                  <div className="flex flex-wrap gap-1.5">
                    {(['first_name', 'company_name', 'business_type', 'website', 'city'] as const).map(variable => (
                      <button
                        key={variable}
                        type="button"
                        onClick={() => injectVariable(variable)}
                        className="py-1 px-2.5 bg-slate-950 border border-slate-850 hover:border-amber-500 text-[10px] rounded font-bold text-slate-300 hover:text-amber-500 transition cursor-pointer"
                      >
                        &#123;&#123;{variable}&#125;&#125;
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-400 uppercase tracking-wider text-[11px]">Rich HTML Campaign Body Template</label>
                  <textarea
                    required
                    rows={6}
                    value={newCampForm.templateHtml}
                    onChange={e => setNewCampForm({ ...newCampForm, templateHtml: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-md p-2.5 font-mono focus:border-amber-500 leading-relaxed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-400 uppercase tracking-wider text-[11px]">Plain Text Version Alternative</label>
                  <textarea
                    required
                    rows={4}
                    value={newCampForm.templateText}
                    onChange={e => setNewCampForm({ ...newCampForm, templateText: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-md p-2.5 font-mono focus:border-amber-500 leading-relaxed"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsCreateOpen(false)}
                    className="px-4 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-md font-bold text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-[#DAA520] text-black font-bold uppercase tracking-wider rounded-md text-center transition active:scale-95"
                  >
                    Create Campaign
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* LAUNCH / LEAD SELECTOR MODAL DIALOG */}
      <AnimatePresence>
        {isLaunchOpen && selectedCampaignForLaunch && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 text-xs font-mono relative"
            >
              <button
                onClick={() => setIsLaunchOpen(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>

              <div>
                <h3 className="text-base font-bold text-white uppercase tracking-wider">
                  Target Recipient Selector
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Campaign: <strong className="text-slate-200">{selectedCampaignForLaunch.name}</strong></p>
              </div>

              {/* Lead checkboxes table selection list */}
              <div className="space-y-4">
                <div className="flex items-center justify-between font-mono text-xs">
                  <div className="text-slate-400">
                    Selected Recipients: <strong className="text-white">{selectedLeadIds.length}</strong>
                  </div>
                  <div className="space-x-2">
                    <button
                      onClick={() => setSelectedLeadIds(leads.filter(l => l.ownerEmail).map(l => l.id))}
                      className="px-2.5 py-1 bg-slate-950 border border-slate-800 text-[10px] text-slate-300 rounded cursor-pointer"
                    >
                      Select All Valid
                    </button>
                    <button
                      onClick={() => setSelectedLeadIds([])}
                      className="px-2.5 py-1 bg-slate-950 border border-slate-800 text-[10px] text-slate-300 rounded cursor-pointer"
                    >
                      Deselect All
                    </button>
                  </div>
                </div>

                <div className="border border-slate-800 rounded-xl overflow-hidden max-h-64 overflow-y-auto">
                  <table className="w-full text-left border-collapse text-xs font-mono">
                    <thead className="bg-slate-950 border-b border-slate-800">
                      <tr className="text-slate-500 uppercase text-[9.5px]">
                        <th className="py-2.5 px-4 text-center w-12">Select</th>
                        <th className="py-2.5 px-4">Business Name</th>
                        <th className="py-2.5 px-4">Business Type</th>
                        <th className="py-2.5 px-4">Email Contact</th>
                        <th className="py-2.5 px-4">City</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/40 text-slate-300">
                      {leads.length > 0 ? (
                        leads.map(lead => {
                          const email = lead.ownerEmail;
                          const isValidEmail = !!(email && email.includes('@'));
                          
                          return (
                            <tr 
                              key={lead.id} 
                              className={`hover:bg-slate-900/15 transition ${!isValidEmail ? 'opacity-40' : ''}`}
                            >
                              <td className="py-2 px-4 text-center">
                                <input
                                  type="checkbox"
                                  disabled={!isValidEmail}
                                  checked={selectedLeadIds.includes(lead.id)}
                                  onChange={e => {
                                    if (e.target.checked) {
                                      setSelectedLeadIds([...selectedLeadIds, lead.id]);
                                    } else {
                                      setSelectedLeadIds(selectedLeadIds.filter(id => id !== lead.id));
                                    }
                                  }}
                                  className="h-3.5 w-3.5 bg-slate-950 rounded border-slate-850 text-amber-500"
                                />
                              </td>
                              <td className="py-2 px-4 font-semibold text-slate-200">{lead.name}</td>
                              <td className="py-2 px-4 text-slate-400 capitalize">{lead.category || 'N/A'}</td>
                              <td className={`py-2 px-4 ${isValidEmail ? 'text-sky-400 font-medium' : 'text-slate-500 italic'}`}>
                                {email || 'Missing address'}
                              </td>
                              <td className="py-2 px-4 text-slate-400 max-w-[150px] truncate">{lead.address || 'N/A'}</td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={5} className="text-center py-6 text-slate-500">No leads loaded. Discover leads first inside the Hunter Tab.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="p-3 bg-indigo-950/20 border border-indigo-500/10 rounded-lg text-indigo-300 leading-tight">
                  <span className="font-bold block text-xs mb-1">🔀 A/B Split Distribution Mechanism</span>
                  Outbound queueing distributes alternative subjects. Odd-numbered items in the batch are assigned <strong>Subject Split B</strong> if configured.
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsLaunchOpen(false)}
                    className="px-4 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-md font-bold text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleLaunchCampaign}
                    disabled={selectedLeadIds.length === 0}
                    className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-[#DAA520] hover:from-amber-400 hover:to-amber-500 text-black font-bold uppercase tracking-wider rounded-md text-center transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Enqueue & Broadcast Campaign
                  </button>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
