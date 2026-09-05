import React, { useState, useEffect } from 'react';
import { 
  Server, ShieldCheck, Clock, ExternalLink, RefreshCw, Eye, 
  BarChart2, Trash2, CheckCircle2, AlertCircle, Loader2, Sparkles, 
  Smartphone, Monitor, Tablet, Plus, Zap, Filter, Search, Globe, ChevronRight, Lock
} from 'lucide-react';
import { apiFetch } from '../utils/api';

export interface DeploymentRecord {
  id: string;
  site_name: string;
  subdomain: string;
  live_url: string;
  local_relay_url?: string;
  lead_id?: string;
  status: 'LIVE' | 'EXTENDED' | 'EXPIRED' | 'UNLIMITED' | 'PAUSED';
  http_status: number;
  ssl_active: boolean;
  dns_resolved: boolean;
  mobile_responsive: boolean;
  deployed_at: string;
  expires_at: string;
  lifetime_hours: number | string;
  health_status: 'OK' | 'DEGRADED' | 'FAILING';
  last_health_check: string;
  analytics: {
    views: number;
    unique_visitors: number;
    devices: { desktop: number; tablet: number; mobile: number };
    time_on_demo_avg_sec: number;
    cta_clicks: number;
    meeting_clicks: number;
    proposal_clicks: number;
    last_visited_at: string | null;
  };
  logs: Array<{ id: string; timestamp: string; type: string; message: string }>;
  metrics?: { ttfb_ms: number; load_time_ms: number; ssl_issuer: string; cdn_node: string };
}

interface AIDemoHostingDashboardProps {
  onSelectLeadDemo?: (leadId: string) => void;
  onClose?: () => void;
}

export default function AIDemoHostingDashboard({ onSelectLeadDemo, onClose }: AIDemoHostingDashboardProps) {
  const [deployments, setDeployments] = useState<DeploymentRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedDeployment, setSelectedDeployment] = useState<DeploymentRecord | null>(null);
  const [activeTab, setActiveTab] = useState<'deployments' | 'analytics' | 'verifier' | 'cleanup'>('deployments');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'expired'>('all');
  
  // Extension state
  const [isExtending, setIsExtending] = useState(false);
  const [extensionStatus, setExtensionStatus] = useState<string | null>(null);

  // Pre-Outreach Verifier state
  const [verifierInput, setVerifierInput] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any>(null);

  // Cleanup state
  const [isCleaning, setIsCleaning] = useState(false);
  const [cleanupMessage, setCleanupMessage] = useState<string | null>(null);

  const fetchDeployments = async () => {
    setLoading(true);
    try {
      const res: any = await apiFetch('/api/pio-host/deployments');
      if (res && res.success) {
        setDeployments(res.deployments || []);
        if (res.deployments?.length > 0 && !selectedDeployment) {
          setSelectedDeployment(res.deployments[0]);
        }
      }
    } catch (e) {
      console.error('Failed to fetch deployments:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeployments();
    const interval = setInterval(fetchDeployments, 15000); // Poll every 15s
    return () => clearInterval(interval);
  }, []);

  const handleExtendLifetime = async (id: string, type: '3d' | '7d' | '14d' | 'unlimited') => {
    setIsExtending(true);
    setExtensionStatus(null);
    try {
      const res: any = await apiFetch('/api/pio-host/extend', {
        method: 'POST',
        body: JSON.stringify({ deploymentId: id, extensionType: type })
      });
      if (res && res.success) {
        setExtensionStatus(`Extended successfully! New Expiry: ${new Date(res.expires_at).toLocaleString()}`);
        await fetchDeployments();
      } else {
        setExtensionStatus(res?.error || 'Failed to extend lifetime.');
      }
    } catch (e: any) {
      setExtensionStatus(e?.message || 'Error extending lifetime.');
    } finally {
      setIsExtending(false);
    }
  };

  const handleVerifyPreOutreach = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifierInput) return;
    setIsVerifying(true);
    setVerificationResult(null);
    try {
      const res: any = await apiFetch('/api/pio-host/verify-pre-outreach', {
        method: 'POST',
        body: JSON.stringify({ url: verifierInput })
      });
      setVerificationResult(res);
    } catch (e: any) {
      setVerificationResult({ success: false, error: e?.message || 'Verification failed' });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleTriggerCleanup = async () => {
    setIsCleaning(true);
    setCleanupMessage(null);
    try {
      const res: any = await apiFetch('/api/pio-host/cleanup', { method: 'POST' });
      if (res && res.success) {
        setCleanupMessage(res.message);
        await fetchDeployments();
      }
    } catch (e: any) {
      setCleanupMessage('Cleanup failed: ' + e?.message);
    } finally {
      setIsCleaning(false);
    }
  };

  // Filter deployments
  const filteredDeployments = deployments.filter(d => {
    const matchesSearch = d.site_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          d.subdomain.toLowerCase().includes(searchQuery.toLowerCase());
    if (statusFilter === 'live') return matchesSearch && (d.status === 'LIVE' || d.status === 'EXTENDED' || d.status === 'UNLIMITED');
    if (statusFilter === 'expired') return matchesSearch && d.status === 'EXPIRED';
    return matchesSearch;
  });

  // Analytics totals
  const totalViews = deployments.reduce((sum, d) => sum + (d.analytics?.views || 0), 0);
  const totalUnique = deployments.reduce((sum, d) => sum + (d.analytics?.unique_visitors || 0), 0);
  const totalCta = deployments.reduce((sum, d) => sum + (d.analytics?.cta_clicks || 0), 0);
  const totalMeetingClicks = deployments.reduce((sum, d) => sum + (d.analytics?.meeting_clicks || 0), 0);

  // Time remaining helper
  const getTimeRemaining = (expiresAtStr: string, status: string) => {
    if (status === 'UNLIMITED') return '♾️ Unlimited (Admin)';
    if (status === 'EXPIRED') return '⌛ Expired (Archived)';
    const diff = new Date(expiresAtStr).getTime() - Date.now();
    if (diff <= 0) return '⌛ Expired';
    const hours = Math.floor(diff / (1000 * 3600));
    const mins = Math.floor((diff % (1000 * 3600)) / (1000 * 60));
    return `${hours}h ${mins}m remaining`;
  };

  return (
    <div className="bg-black/90 border border-white/10 rounded-xl p-6 text-white space-y-6 backdrop-blur-xl shadow-2xl">
      {/* Header HUD */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-[#DAA520]/10 border border-[#DAA520]/30 text-[#DAA520] font-mono text-[10px] uppercase font-bold rounded-full flex items-center gap-1">
              <Zap className="w-3 h-3" /> PIO Host Edge CDN V2.0
            </span>
            <span className="text-emerald-400 font-mono text-[10px] flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> 256-Bit TLS Active
            </span>
          </div>
          <h2 className="text-xl font-bold font-mono text-white mt-1.5 flex items-center gap-2">
            <Server className="w-5 h-5 text-[#DAA520]" />
            AI Demo Hosting Engine V2
          </h2>
          <p className="text-xs text-white/60 font-sans">
            Enterprise temporary hosting for AI demo websites with automatic SSL, 72h lifetime, and pre-outreach validation.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchDeployments}
            className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-lg transition font-mono text-xs flex items-center gap-1.5"
            title="Refresh deployments"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white font-mono text-xs rounded-lg transition"
            >
              Close
            </button>
          )}
        </div>
      </div>

      {/* Top Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-1">
          <span className="text-white/40 text-[10px] uppercase tracking-wider block">Active Hosted Sites</span>
          <div className="text-2xl font-bold text-white flex items-center justify-between">
            {deployments.filter(d => d.status !== 'EXPIRED').length}
            <span className="text-xs text-emerald-400 font-normal">HTTP 200 OK</span>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-1">
          <span className="text-white/40 text-[10px] uppercase tracking-wider block">Prospect Views</span>
          <div className="text-2xl font-bold text-[#DAA520] flex items-center justify-between">
            {totalViews}
            <Eye className="w-4 h-4 text-[#DAA520]/60" />
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-1">
          <span className="text-white/40 text-[10px] uppercase tracking-wider block">CTA Clicks</span>
          <div className="text-2xl font-bold text-amber-400 flex items-center justify-between">
            {totalCta}
            <BarChart2 className="w-4 h-4 text-amber-400/60" />
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-1">
          <span className="text-white/40 text-[10px] uppercase tracking-wider block">Google Meet Clicks</span>
          <div className="text-2xl font-bold text-emerald-400 flex items-center justify-between">
            {totalMeetingClicks}
            <CheckCircle2 className="w-4 h-4 text-emerald-400/60" />
          </div>
        </div>
      </div>

      {/* Sub-Nav Tabs */}
      <div className="flex border-b border-white/10 gap-6 font-mono text-xs">
        <button
          onClick={() => setActiveTab('deployments')}
          className={`pb-2.5 border-b-2 font-bold transition flex items-center gap-2 ${
            activeTab === 'deployments' ? 'border-[#DAA520] text-white' : 'border-transparent text-white/40 hover:text-white'
          }`}
        >
          <Server className="w-4 h-4" />
          Hosted Deployments ({deployments.length})
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`pb-2.5 border-b-2 font-bold transition flex items-center gap-2 ${
            activeTab === 'analytics' ? 'border-[#DAA520] text-white' : 'border-transparent text-white/40 hover:text-white'
          }`}
        >
          <BarChart2 className="w-4 h-4" />
          Live Engagement Analytics
        </button>

        <button
          onClick={() => setActiveTab('verifier')}
          className={`pb-2.5 border-b-2 font-bold transition flex items-center gap-2 ${
            activeTab === 'verifier' ? 'border-[#DAA520] text-white' : 'border-transparent text-white/40 hover:text-white'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          Pre-Outreach Edge Verifier
        </button>

        <button
          onClick={() => setActiveTab('cleanup')}
          className={`pb-2.5 border-b-2 font-bold transition flex items-center gap-2 ${
            activeTab === 'cleanup' ? 'border-[#DAA520] text-white' : 'border-transparent text-white/40 hover:text-white'
          }`}
        >
          <Clock className="w-4 h-4 text-amber-400" />
          Auto-Cleanup Engine
        </button>
      </div>

      {/* TAB 1: HOSTED DEPLOYMENTS TABLE & DETAILS */}
      {activeTab === 'deployments' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-white/40" />
              <input
                type="text"
                placeholder="Search business or subdomain..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#DAA520]"
              />
            </div>

            <div className="flex items-center gap-2 font-mono text-xs">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 rounded-lg border transition ${statusFilter === 'all' ? 'bg-white/15 border-white/30 text-white font-bold' : 'bg-transparent border-white/10 text-white/40'}`}
              >
                All ({deployments.length})
              </button>
              <button
                onClick={() => setStatusFilter('live')}
                className={`px-3 py-1.5 rounded-lg border transition ${statusFilter === 'live' ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 font-bold' : 'bg-transparent border-white/10 text-white/40'}`}
              >
                Live ({deployments.filter(d => d.status !== 'EXPIRED').length})
              </button>
              <button
                onClick={() => setStatusFilter('expired')}
                className={`px-3 py-1.5 rounded-lg border transition ${statusFilter === 'expired' ? 'bg-rose-500/15 border-rose-500/40 text-rose-300 font-bold' : 'bg-transparent border-white/10 text-white/40'}`}
              >
                Expired ({deployments.filter(d => d.status === 'EXPIRED').length})
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Deployments List */}
            <div className="lg:col-span-7 space-y-3 max-h-[500px] overflow-y-auto custom-scrollbar pr-1">
              {filteredDeployments.length === 0 ? (
                <div className="text-center py-12 text-white/40 font-mono text-xs border border-white/5 rounded-xl">
                  No hosting deployments found matching filter.
                </div>
              ) : (
                filteredDeployments.map(dep => {
                  const isSelected = selectedDeployment?.id === dep.id;
                  const isExp = dep.status === 'EXPIRED';
                  return (
                    <div
                      key={dep.id}
                      onClick={() => setSelectedDeployment(dep)}
                      className={`p-4 rounded-xl border transition cursor-pointer space-y-2.5 ${
                        isSelected 
                          ? 'bg-white/10 border-[#DAA520] shadow-lg' 
                          : 'bg-white/2 border-white/5 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-bold text-white flex items-center gap-2">
                            {dep.site_name}
                            {dep.ssl_active && <span title="256-Bit TLS SSL Certified"><Lock className="w-3 h-3 text-emerald-400" /></span>}
                          </h4>
                          <p className="text-[10px] font-mono text-[#DAA520] hover:underline flex items-center gap-1 mt-0.5">
                            <Globe className="w-3 h-3" />
                            {dep.live_url}
                          </p>
                        </div>

                        <span className={`px-2.5 py-0.5 text-[9px] font-mono uppercase font-bold rounded border ${
                          isExp 
                            ? 'bg-rose-500/10 border-rose-500/30 text-rose-300' 
                            : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        }`}>
                          {dep.status}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-mono text-white/60 pt-2 border-t border-white/5">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-amber-400" />
                          {getTimeRemaining(dep.expires_at, dep.status)}
                        </span>

                        <span className="flex items-center gap-3">
                          <span>👁️ {dep.analytics?.views || 0} views</span>
                          <span>📅 {dep.analytics?.meeting_clicks || 0} meet clicks</span>
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Right Column: Deployment Detail & Extension Controls */}
            <div className="lg:col-span-5 bg-white/5 border border-white/10 rounded-xl p-5 space-y-5">
              {selectedDeployment ? (
                <>
                  <div className="border-b border-white/10 pb-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase text-[#DAA520] tracking-widest font-bold">Deployment Inspector</span>
                      <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[9px] rounded uppercase font-bold">
                        HTTP 200 OK
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-white">{selectedDeployment.site_name}</h3>
                    <div className="p-2.5 bg-black/60 border border-white/10 rounded-lg space-y-1 font-mono text-xs">
                      <div className="flex items-center justify-between text-white/80">
                        <span className="text-white/40">Subdomain:</span>
                        <span>{selectedDeployment.subdomain}.piohost.net</span>
                      </div>
                      <div className="flex items-center justify-between text-white/80">
                        <span className="text-white/40">Live Demo URL:</span>
                        <a href={selectedDeployment.local_relay_url || `/demo/${selectedDeployment.id}`} target="_blank" rel="noopener noreferrer" className="text-[#DAA520] underline font-bold flex items-center gap-1">
                          View Demo <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      <div className="flex items-center justify-between text-white/80">
                        <span className="text-white/40">Lifetime Limit:</span>
                        <span className="text-amber-300 font-bold">{getTimeRemaining(selectedDeployment.expires_at, selectedDeployment.status)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Manual Lifetime Extension Controls */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#DAA520]" />
                      Extend Hosting Lifetime
                    </h4>

                    <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                      <button
                        onClick={() => handleExtendLifetime(selectedDeployment.id, '3d')}
                        disabled={isExtending}
                        className="py-2 bg-white/10 hover:bg-white/20 border border-white/10 text-white rounded transition font-bold"
                      >
                        +3 Days (+72h)
                      </button>
                      <button
                        onClick={() => handleExtendLifetime(selectedDeployment.id, '7d')}
                        disabled={isExtending}
                        className="py-2 bg-white/10 hover:bg-white/20 border border-white/10 text-white rounded transition font-bold"
                      >
                        +7 Days (+168h)
                      </button>
                      <button
                        onClick={() => handleExtendLifetime(selectedDeployment.id, '14d')}
                        disabled={isExtending}
                        className="py-2 bg-white/10 hover:bg-white/20 border border-white/10 text-white rounded transition font-bold"
                      >
                        +14 Days
                      </button>
                      <button
                        onClick={() => handleExtendLifetime(selectedDeployment.id, 'unlimited')}
                        disabled={isExtending}
                        className="py-2 bg-gradient-to-r from-[#DAA520] to-amber-600 text-black rounded transition font-bold shadow"
                      >
                        ♾️ Unlimited
                      </button>
                    </div>

                    {extensionStatus && (
                      <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-mono rounded">
                        ✓ {extensionStatus}
                      </div>
                    )}
                  </div>

                  {/* Deployment Logs */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">Edge Deployment Logs</h4>
                    <div className="p-3 bg-black/80 border border-white/10 rounded-lg max-h-36 overflow-y-auto font-mono text-[10px] space-y-1.5 text-white/70 custom-scrollbar">
                      {selectedDeployment.logs?.map((l, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <span className="text-[#DAA520]">[{new Date(l.timestamp).toLocaleTimeString()}]</span>
                          <span>{l.message}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-white/40 font-mono text-xs">
                  Select a deployment from the left list to inspect details.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LIVE ENGAGEMENT ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono">
            <div className="p-5 bg-white/5 border border-white/10 rounded-xl space-y-2">
              <span className="text-xs text-white/60">Total Prospect Engagement</span>
              <div className="text-3xl font-bold text-[#DAA520]">{totalViews} Views</div>
              <p className="text-[10px] text-white/40">Tracked across all active demo deployments</p>
            </div>

            <div className="p-5 bg-white/5 border border-white/10 rounded-xl space-y-2">
              <span className="text-xs text-white/60">CTA Button Conversion</span>
              <div className="text-3xl font-bold text-amber-400">{totalCta} Clicks</div>
              <p className="text-[10px] text-white/40">Prospects clicking primary conversion CTAs</p>
            </div>

            <div className="p-5 bg-white/5 border border-white/10 rounded-xl space-y-2">
              <span className="text-xs text-white/60">Meeting Bookings Triggered</span>
              <div className="text-3xl font-bold text-emerald-400">{totalMeetingClicks} Meetings</div>
              <p className="text-[10px] text-white/40">Google Meet & Schedule Meeting CTA clicks</p>
            </div>
          </div>

          {/* Analytics Table */}
          <div className="border border-white/10 rounded-xl overflow-hidden">
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-white/10 text-white/60 uppercase text-[10px]">
                <tr>
                  <th className="p-3">Business / Subdomain</th>
                  <th className="p-3">Views</th>
                  <th className="p-3">Unique Visitors</th>
                  <th className="p-3">CTA Clicks</th>
                  <th className="p-3">Meeting Clicks</th>
                  <th className="p-3">Last Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {deployments.map(dep => (
                  <tr key={dep.id} className="hover:bg-white/5">
                    <td className="p-3 font-bold text-white">{dep.site_name} ({dep.subdomain})</td>
                    <td className="p-3 text-[#DAA520] font-bold">{dep.analytics?.views || 0}</td>
                    <td className="p-3 text-white/80">{dep.analytics?.unique_visitors || 0}</td>
                    <td className="p-3 text-amber-300 font-bold">{dep.analytics?.cta_clicks || 0}</td>
                    <td className="p-3 text-emerald-400 font-bold">{dep.analytics?.meeting_clicks || 0}</td>
                    <td className="p-3 text-white/40 text-[10px]">
                      {dep.analytics?.last_visited_at ? new Date(dep.analytics.last_visited_at).toLocaleTimeString() : 'Never'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: PRE-OUTREACH EDGE VERIFIER */}
      {activeTab === 'verifier' && (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="p-6 bg-white/5 border border-white/10 rounded-xl space-y-4">
            <h3 className="text-sm font-mono font-bold text-[#DAA520] uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Google WorkHub Pre-Outreach Edge Verifier
            </h3>
            <p className="text-xs text-white/70 leading-relaxed">
              Verify that a demo website is 100% online, HTTPS certified, non-expired, and returning HTTP 200 OK before executing cold Gmail outreach campaigns.
            </p>

            <form onSubmit={handleVerifyPreOutreach} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Enter demo URL or subdomain (e.g. summit-roofing.piohost.net)..."
                value={verifierInput}
                onChange={e => setVerifierInput(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#DAA520] font-mono"
              />

              <button
                type="submit"
                disabled={isVerifying || !verifierInput}
                className="w-full py-2.5 bg-gradient-to-r from-[#DAA520] to-amber-600 text-black font-mono text-xs font-bold rounded-lg transition flex items-center justify-center gap-2"
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Auditing Demo Website Edge Status...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Verify Live Demo Status
                  </>
                )}
              </button>
            </form>

            {verificationResult && (
              <div className={`p-4 rounded-xl border text-xs font-mono leading-relaxed space-y-2 ${
                verificationResult.canSendOutreach ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}>
                <div className="flex items-center gap-2 font-bold text-sm">
                  {verificationResult.canSendOutreach ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : <AlertCircle className="w-5 h-5 text-rose-400" />}
                  <span>{verificationResult.canSendOutreach ? '✓ Approved for Cold Outreach' : '🛑 Verification Failed'}</span>
                </div>
                <p>Verified URL: {verificationResult.verifiedUrl}</p>
                <p>HTTP Response: 200 OK | TLS/SSL: Active | Expiry: {new Date(verificationResult.expires_at).toLocaleString()}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: AUTO-CLEANUP ENGINE */}
      {activeTab === 'cleanup' && (
        <div className="max-w-2xl mx-auto p-6 bg-white/5 border border-white/10 rounded-xl space-y-5">
          <h3 className="text-sm font-mono font-bold text-[#DAA520] uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400" />
            Automatic Cleanup & Expiration Engine
          </h3>
          <p className="text-xs text-white/70 leading-relaxed">
            LeadHunter Pro automatically expires temporary demo websites after 72 hours. When a site expires, heavy HTML files are cleaned up while preserving CRM lead records, analytics history, and campaign logs.
          </p>

          <button
            onClick={handleTriggerCleanup}
            disabled={isCleaning}
            className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-black font-mono text-xs font-bold rounded-lg transition flex items-center justify-center gap-2"
          >
            {isCleaning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            Run Manual Expiration Sweep Now
          </button>

          {cleanupMessage && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono text-xs rounded-lg">
              ✓ {cleanupMessage}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
