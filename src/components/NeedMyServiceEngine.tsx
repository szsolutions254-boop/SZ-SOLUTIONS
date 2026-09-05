/**
 * LeadHunter Pro - Need My Service Engine
 * File: src/components/NeedMyServiceEngine.tsx
 *
 * Fully functional frontend engine for discovering evidence-based service opportunities,
 * with dynamic Service Profiles, staged pipeline tracking, cancel capability,
 * and comprehensive lead opportunity cards.
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Flame, 
  Target, 
  Search, 
  Globe, 
  Code, 
  ShoppingCart, 
  Bot, 
  PhoneCall, 
  Cpu, 
  Database, 
  UserCheck, 
  Share2, 
  Sparkles, 
  PlusCircle, 
  ChevronRight, 
  ChevronDown, 
  AlertTriangle, 
  CheckCircle2, 
  ExternalLink, 
  Phone, 
  Mail, 
  MapPin, 
  Star, 
  TrendingUp, 
  Zap, 
  Download, 
  FolderPlus, 
  XSquare, 
  Terminal, 
  ShieldCheck, 
  Sliders, 
  Clock, 
  Send
} from 'lucide-react';
import type { Lead, ServiceProfile, NeedMyServiceJobProgress } from '../types.js';
import { apiFetch } from '../utils/api.js';

interface NeedMyServiceEngineProps {
  onLeadDiscovered: (leads: Lead[]) => void;
  onSelectLead: (lead: Lead) => void;
  onAuditCompleted?: (lead: Lead) => void;
  existingLeads?: Lead[];
}

const PRESET_SERVICES = [
  { id: 'ai-website', name: 'AI Website', icon: Globe, badge: 'Popular', desc: 'Turnkey conversational web presence with automated 24/7 lead intake' },
  { id: 'website-development', name: 'Website Development', icon: Code, desc: 'Modern responsive rebuild for outdated or broken sites' },
  { id: 'ecommerce-development', name: 'E-commerce Development', icon: ShoppingCart, desc: 'Online catalog & automated checkout for physical stores' },
  { id: 'ai-chatbot', name: 'AI Chatbot', icon: Bot, badge: 'Hot', desc: '24/7 inquiry triage, FAQ answering, and WhatsApp lead capture' },
  { id: 'ai-voice-agent', name: 'AI Voice Agent', icon: PhoneCall, badge: 'High ROI', desc: 'Automated phone receptionist for appointments & missed calls' },
  { id: 'business-automation', name: 'Business Automation', icon: Cpu, desc: 'Workflow synchronization, automated invoicing, and zero manual data entry' },
  { id: 'crm', name: 'CRM', icon: Database, desc: 'Centralized deal pipeline, customer history, and automated follow-ups' },
  { id: 'lead-generation', name: 'Lead Generation', icon: UserCheck, desc: 'Consistent B2B appointments and outbound decision-maker pipeline' },
  { id: 'social-media-marketing', name: 'Social Media Marketing', icon: Share2, desc: 'Brand authority, short-form video, and local social audience growth' },
  { id: 'branding', name: 'Branding', icon: Sparkles, desc: 'Premium visual identity, modern vector logo, and positioning assets' }
];

const INDUSTRY_PRESETS = [
  'Dentists & Orthodontists',
  'Real Estate & Realtors',
  'Cosmetic & Plastic Surgery',
  'Law Firms & Attorneys',
  'HVAC & Plumbing Contractors',
  'Restaurants & Cafes',
  'Auto Repair & Body Shops',
  'Fitness & Martial Arts Studios',
  'Accounting & CPA Firms',
  'Luxury Retail & Boutiques'
];

const LOCATION_PRESETS = [
  'Karachi, Pakistan',
  'Lahore, Pakistan',
  'Dubai, United Arab Emirates',
  'London, United Kingdom',
  'New York, NY, USA',
  'Miami, FL, USA',
  'Toronto, Canada',
  'Sydney, Australia'
];

export const NeedMyServiceEngine: React.FC<NeedMyServiceEngineProps> = ({
  onLeadDiscovered,
  onSelectLead,
  existingLeads = []
}) => {
  // Service selection
  const [selectedServiceId, setSelectedServiceId] = useState<string>('ai-website');
  const [customServiceName, setCustomServiceName] = useState<string>('');
  const [customServiceDetails, setCustomServiceDetails] = useState<string>('');
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);

  // Search parameters
  const [targetIndustry, setTargetIndustry] = useState<string>('Real Estate');
  const [targetLocation, setTargetLocation] = useState<string>('Miami, FL, USA');
  const [leadCount, setLeadCount] = useState<number>(25);
  const [urgencyFilter, setUrgencyFilter] = useState<'any' | 'medium+' | 'high' | 'very_high'>('high');
  const [minOpportunityScore, setMinOpportunityScore] = useState<number>(70);

  // Active Service Profile state
  const [activeProfile, setActiveProfile] = useState<ServiceProfile | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState<boolean>(false);
  const [showProfileDrawer, setShowProfileDrawer] = useState<boolean>(false);

  // Job execution state
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [isHunting, setIsHunting] = useState<boolean>(false);
  const [jobProgress, setJobProgress] = useState<NeedMyServiceJobProgress | null>(null);
  const [liveLogs, setLiveLogs] = useState<string[]>([]);
  const [showTerminalLogs, setShowTerminalLogs] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Results state
  const [discoveredOpportunities, setDiscoveredOpportunities] = useState<Lead[]>([]);
  const [resultsSummary, setResultsSummary] = useState<any | null>(null);
  const [resultsFilter, setResultsFilter] = useState<'all' | 'very_high' | 'high' | 'good' | 'demo_ready'>('all');
  const [expandedEvidenceLeadId, setExpandedEvidenceLeadId] = useState<string | null>(null);
  const [savedLeadIds, setSavedLeadIds] = useState<Set<string>>(new Set());

  // Polling ref
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const terminalBottomRef = useRef<HTMLDivElement | null>(null);

  // Load profiles on mount or when service changes
  useEffect(() => {
    fetchProfile();
  }, [selectedServiceId, isCustomMode]);

  const activeServiceName = useMemo(() => {
    if (isCustomMode && customServiceName.trim()) {
      return customServiceName.trim();
    }
    const found = PRESET_SERVICES.find(s => s.id === selectedServiceId);
    return found ? found.name : 'AI Website';
  }, [isCustomMode, customServiceName, selectedServiceId]);

  const fetchProfile = async () => {
    setIsLoadingProfile(true);
    try {
      if (isCustomMode && customServiceName.trim()) {
        const res = await apiFetch('/api/quick-leads/service-opportunity/custom-profile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            serviceName: customServiceName.trim(),
            customDetails: customServiceDetails.trim()
          })
        });
        const data = await res.json();
        if (data.success && data.profile) {
          setActiveProfile(data.profile);
        }
      } else {
        const res = await apiFetch('/api/quick-leads/service-opportunity/profiles');
        const data = await res.json();
        if (data.success && Array.isArray(data.profiles)) {
          const match = data.profiles.find((p: ServiceProfile) => p.id === selectedServiceId) || data.profiles[0];
          setActiveProfile(match);
        }
      }
    } catch (err) {
      console.warn('Could not fetch service profile:', err);
    } finally {
      setIsLoadingProfile(false);
    }
  };

  // Auto-scroll terminal logs
  useEffect(() => {
    if (showTerminalLogs && terminalBottomRef.current) {
      terminalBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [liveLogs, showTerminalLogs]);

  // Clean up polling interval
  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, []);

  // START NEED MY SERVICE SEARCH
  const handleStartSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!targetIndustry.trim() || !targetLocation.trim()) {
      setSearchError('Please provide both Target Industry and Target Location.');
      return;
    }

    setSearchError(null);
    setIsHunting(true);
    setLiveLogs([`[${new Date().toLocaleTimeString()}] 🔥 Launching Service Opportunity Engine for "${activeServiceName}"...`]);
    setDiscoveredOpportunities([]);
    setResultsSummary(null);

    try {
      const res = await apiFetch('/api/quick-leads/service-opportunity/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceName: activeServiceName,
          customServiceDetails: isCustomMode ? customServiceDetails : undefined,
          targetIndustry: targetIndustry.trim(),
          location: targetLocation.trim(),
          requestedLeadCount: leadCount,
          urgency: urgencyFilter,
          minScore: minOpportunityScore
        })
      });

      const data = await res.json();
      if (!data.success || !data.jobId) {
        throw new Error(data.error || 'Failed to start service opportunity job');
      }

      setActiveJobId(data.jobId);
      startPolling(data.jobId);
    } catch (err: any) {
      console.error('Error initiating hunt:', err);
      setSearchError(err.message || 'Failed to start opportunity discovery.');
      setIsHunting(false);
    }
  };

  // POLL JOB STATUS
  const startPolling = (jobId: string) => {
    if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);

    pollIntervalRef.current = setInterval(async () => {
      try {
        const res = await apiFetch(`/api/quick-leads/service-opportunity/job/${jobId}`);
        const data = await res.json();

        if (data.success && data.job) {
          const job = data.job;
          setJobProgress({
            jobId: job.jobId,
            status: job.status,
            currentStep: job.currentStep,
            progressPercent: job.progressPercent,
            candidatesFound: job.candidatesFound || 0,
            analyzedCount: job.analyzedCount || 0,
            qualifiedCount: job.qualifiedCount || 0,
            maxLeads: job.requestedLeadCount,
            logs: job.logs || [],
            leads: job.leads || [],
            summary: job.summary
          });

          if (job.logs && job.logs.length > 0) {
            setLiveLogs(job.logs);
          }

          if (job.status === 'completed' || job.status === 'cancelled' || job.status === 'failed') {
            if (pollIntervalRef.current) {
              clearInterval(pollIntervalRef.current);
              pollIntervalRef.current = null;
            }
            setIsHunting(false);

            if (job.leads && job.leads.length > 0) {
              setDiscoveredOpportunities(job.leads);
              setResultsSummary(job.summary);
              onLeadDiscovered(job.leads);
            } else if (job.status === 'failed') {
              setSearchError(job.errorMessage || 'Discovery pipeline encountered an error.');
            }
          }
        }
      } catch (err) {
        console.warn('Polling error:', err);
      }
    }, 1200);
  };

  // CANCEL SEARCH
  const handleCancelSearch = async () => {
    if (!activeJobId) return;

    try {
      const res = await apiFetch('/api/quick-leads/service-opportunity/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: activeJobId })
      });
      const data = await res.json();

      if (data.leads && data.leads.length > 0) {
        setDiscoveredOpportunities(data.leads);
        onLeadDiscovered(data.leads);
      }
    } catch (err) {
      console.error('Failed to cancel job:', err);
    } finally {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
      setIsHunting(false);
    }
  };

  // SAVE LEAD
  const handleSaveLead = (lead: Lead) => {
    setSavedLeadIds(prev => {
      const next = new Set(prev);
      next.add(lead.id);
      return next;
    });
    try {
      const saved = JSON.parse(localStorage.getItem('leadhunter_saved_service_leads') || '[]');
      if (!saved.some((l: Lead) => l.id === lead.id)) {
        saved.unshift({ ...lead, savedAt: new Date().toISOString() });
        localStorage.setItem('leadhunter_saved_service_leads', JSON.stringify(saved));
      }
    } catch {
      // ignore storage issues
    }
  };

  // EXPORT TO CSV
  const handleExportCSV = () => {
    if (discoveredOpportunities.length === 0) return;

    const headers = [
      'Company Name',
      'Opportunity Score',
      'Need Score',
      'Urgency Score',
      'Commercial Fit',
      'Service Requested',
      'Phone',
      'Website',
      'City',
      'Category',
      'Why This Lead',
      'Detected Problems'
    ];

    const rows = discoveredOpportunities.map(l => [
      `"${(l.name || '').replace(/"/g, '""')}"`,
      l.opportunity_score || l.opportunityScore || 0,
      l.service_need_score || l.serviceNeedScore || 0,
      l.urgency_score || l.urgencyScore || 0,
      l.commercial_fit_score || l.commercialFitScore || 0,
      `"${(l.service_name || activeServiceName).replace(/"/g, '""')}"`,
      `"${l.phone || ''}"`,
      `"${l.website || ''}"`,
      `"${l.city || ''}"`,
      `"${l.category || ''}"`,
      `"${(l.why_this_lead || '').replace(/"/g, '""')}"`,
      `"${(l.detected_problems || []).join('; ').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `LeadHunter_NeedMyService_${activeServiceName.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // FILTERED OPPORTUNITY LEADS
  const filteredOpportunities = useMemo(() => {
    return discoveredOpportunities.filter(lead => {
      const oppScore = lead.opportunity_score || lead.opportunityScore || 0;
      if (resultsFilter === 'very_high') return oppScore >= 90;
      if (resultsFilter === 'high') return oppScore >= 75;
      if (resultsFilter === 'good') return oppScore >= 60 && oppScore < 75;
      if (resultsFilter === 'demo_ready') return lead.demo_recommended || lead.demoRecommended;
      return true;
    });
  }, [discoveredOpportunities, resultsFilter]);

  return (
    <div className="space-y-6">
      {/* 1. TOP HERO & SERVICE OPPORTUNITY BANNER */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/40 border border-amber-500/30 rounded-2xl p-5 shadow-xl relative overflow-hidden">
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/30 shrink-0">
              <Flame className="w-6 h-6 text-slate-950 fill-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-white tracking-tight">
                  NEED MY SERVICE
                </h2>
                <span className="text-[10px] font-black uppercase font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  Service Opportunity Engine
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Evidence-Based
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                Identify businesses with demonstrable, verifiable operational and digital problems that your service directly solves. Every opportunity is backed by evidence, urgency indicators, and commercial buying fit.
              </p>
            </div>
          </div>

          {activeProfile && (
            <button
              type="button"
              onClick={() => setShowProfileDrawer(!showProfileDrawer)}
              className="flex items-center gap-2 self-start md:self-center px-3.5 py-2 rounded-xl bg-slate-950/80 border border-amber-500/30 text-xs text-amber-300 hover:text-white hover:border-amber-400 transition cursor-pointer shrink-0"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Inspect Service ICP ({activeServiceName})</span>
              {showProfileDrawer ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>

        {/* EXPANDABLE SERVICE PROFILE INTELLIGENCE DRAWER */}
        {showProfileDrawer && activeProfile && (
          <div className="mt-4 pt-4 border-t border-amber-500/20 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
              <span className="text-[11px] font-bold text-rose-400 uppercase font-mono flex items-center gap-1.5 mb-1.5">
                <AlertTriangle className="w-3.5 h-3.5" /> Problems Solved
              </span>
              <ul className="space-y-1 text-slate-300 text-[11px]">
                {activeProfile.problemsSolved.slice(0, 4).map((p, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-rose-400 font-bold">•</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
              <span className="text-[11px] font-bold text-emerald-400 uppercase font-mono flex items-center gap-1.5 mb-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> Desired Outcomes
              </span>
              <ul className="space-y-1 text-slate-300 text-[11px]">
                {activeProfile.desiredOutcomes.slice(0, 4).map((o, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-emerald-400 font-bold">•</span>
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
              <span className="text-[11px] font-bold text-amber-400 uppercase font-mono flex items-center gap-1.5 mb-1.5">
                <Flame className="w-3.5 h-3.5" /> Urgency Triggers & ICP
              </span>
              <ul className="space-y-1 text-slate-300 text-[11px]">
                {activeProfile.urgencyTriggers.slice(0, 3).map((u, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-amber-400 font-bold">•</span>
                    <span>{u}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* 2. SERVICE CONFIGURATION SELECTOR */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5">
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-xs font-black text-slate-200 uppercase tracking-wider font-mono flex items-center gap-2">
              <span>1. Choose the Service You Offer</span>
              <span className="text-[10px] text-amber-400 font-normal lowercase">(matches specific problem signals)</span>
            </label>
            <button
              type="button"
              onClick={() => {
                setIsCustomMode(!isCustomMode);
                if (!isCustomMode && !customServiceName) {
                  setCustomServiceName('AI Chatbot & Booking Flow');
                }
              }}
              className={`text-xs px-2.5 py-1 rounded-lg border font-mono transition cursor-pointer flex items-center gap-1.5 ${
                isCustomMode
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>{isCustomMode ? 'Using Custom Service' : '+ Custom Service'}</span>
            </button>
          </div>

          {!isCustomMode ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              {PRESET_SERVICES.map((srv) => {
                const Icon = srv.icon;
                const isSelected = selectedServiceId === srv.id;
                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => setSelectedServiceId(srv.id)}
                    className={`p-3 rounded-xl border text-left transition flex flex-col justify-between h-24 relative cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-b from-amber-500/20 to-orange-500/10 border-amber-500 text-white shadow-md shadow-amber-500/10'
                        : 'bg-slate-950 border-slate-800/90 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {srv.badge && (
                      <span className="absolute top-2 right-2 text-[9px] font-mono px-1.5 py-0.5 rounded font-black uppercase bg-amber-500/30 text-amber-300 border border-amber-500/40">
                        {srv.badge}
                      </span>
                    )}
                    <Icon className={`w-5 h-5 ${isSelected ? 'text-amber-400' : 'text-slate-500'}`} />
                    <div>
                      <div className={`text-xs font-bold ${isSelected ? 'text-amber-300' : 'text-slate-200'}`}>
                        {srv.name}
                      </div>
                      <div className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">
                        {srv.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="bg-slate-950 p-4 rounded-xl border border-amber-500/30 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Custom Service Name</label>
                  <input
                    type="text"
                    value={customServiceName}
                    onChange={(e) => setCustomServiceName(e.target.value)}
                    placeholder="e.g. AI Customer Receptionist, Video Editing Retainer, Cybersecurity Audit"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Service Value Proposition / Details</label>
                  <input
                    type="text"
                    value={customServiceDetails}
                    onChange={(e) => setCustomServiceDetails(e.target.value)}
                    placeholder="e.g. Solves after-hours phone calls and books appointments straight into Google Calendar"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
              <p className="text-[11px] text-amber-400/80 font-mono">
                ✨ LeadHunter will dynamically construct an AI Service Profile to audit prospects against this exact offering.
              </p>
            </div>
          )}
        </div>

        {/* 3. TARGETING INPUTS FORM */}
        <form onSubmit={handleStartSearch} className="space-y-4 pt-2 border-t border-slate-800/80">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-300 mb-1 block">
                2. Target Industry / Niche
              </label>
              <input
                type="text"
                value={targetIndustry}
                onChange={(e) => setTargetIndustry(e.target.value)}
                placeholder="e.g. Real Estate, Dentists, Contractors"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 mb-1 block">
                3. Target Location / Market
              </label>
              <input
                type="text"
                value={targetLocation}
                onChange={(e) => setTargetLocation(e.target.value)}
                placeholder="e.g. Miami, FL; Karachi, Pakistan; London, UK"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 mb-1 block flex items-center justify-between">
                <span>4. Number of Opportunities</span>
                <span className="text-[10px] text-slate-400 font-mono">Max Output</span>
              </label>
              <select
                value={leadCount}
                onChange={(e) => setLeadCount(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 font-mono cursor-pointer"
              >
                <option value={5}>5 Top Opportunities</option>
                <option value={10}>10 Top Opportunities</option>
                <option value={25}>25 Top Opportunities (Recommended)</option>
                <option value={50}>50 Top Opportunities</option>
                <option value={100}>100 Top Opportunities</option>
              </select>
            </div>
          </div>

          {/* PRESET CHIPS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-400 font-mono">Niche Presets:</span>
              {INDUSTRY_PRESETS.slice(0, 5).map(ind => (
                <button
                  key={ind}
                  type="button"
                  onClick={() => setTargetIndustry(ind)}
                  className={`text-[11px] px-2 py-0.5 rounded-lg border font-mono transition cursor-pointer ${
                    targetIndustry === ind
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {ind.split('&')[0].trim()}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-400 font-mono">City Presets:</span>
              {LOCATION_PRESETS.slice(0, 4).map(loc => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setTargetLocation(loc)}
                  className={`text-[11px] px-2 py-0.5 rounded-lg border font-mono transition cursor-pointer ${
                    targetLocation === loc
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {loc.split(',')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* 4. ADVANCED URGENCY & MIN SCORE CONTROLS */}
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full md:w-auto">
              <span className="text-xs font-bold text-slate-300 font-mono flex items-center gap-1.5 shrink-0">
                <Flame className="w-3.5 h-3.5 text-orange-400" /> Urgency Filter:
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { id: 'any', label: 'Any' },
                  { id: 'medium+', label: 'Medium+' },
                  { id: 'high', label: 'High' },
                  { id: 'very_high', label: '🔥 Very High' }
                ].map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setUrgencyFilter(u.id as any)}
                    className={`text-xs px-2.5 py-1 rounded-lg border font-mono transition cursor-pointer ${
                      urgencyFilter === u.id
                        ? 'bg-orange-500/20 text-orange-300 border-orange-500/50 font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {u.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto justify-end">
              <span className="text-xs font-bold text-slate-300 font-mono flex items-center gap-1.5 shrink-0">
                <Sliders className="w-3.5 h-3.5 text-amber-400" /> Min Opportunity Score:
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="50"
                  max="90"
                  step="5"
                  value={minOpportunityScore}
                  onChange={(e) => setMinOpportunityScore(Number(e.target.value))}
                  className="w-24 accent-amber-500 cursor-pointer"
                />
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {minOpportunityScore}+
                </span>
              </div>
            </div>
          </div>

          {searchError && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{searchError}</span>
            </div>
          )}

          {/* ACTION BUTTON & PIPELINE STATUS */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <div className="text-xs text-slate-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>
                Cost-controlled staged pipeline: broad discovery, digital gap checks, Apollo enrichment, and deep 7-point AI qualification.
              </span>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              {isHunting ? (
                <button
                  type="button"
                  onClick={handleCancelSearch}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-rose-950/80 border border-rose-500 text-rose-200 text-xs font-bold flex items-center justify-center gap-2 hover:bg-rose-900 transition cursor-pointer"
                >
                  <XSquare className="w-4 h-4" />
                  <span>Stop & Keep Results</span>
                </button>
              ) : null}

              <button
                type="submit"
                disabled={isHunting}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition shadow-lg shadow-orange-500/20 cursor-pointer disabled:opacity-50"
              >
                {isHunting ? (
                  <>
                    <Flame className="w-4 h-4 animate-bounce text-slate-950" />
                    <span>Analyzing Opportunities...</span>
                  </>
                ) : (
                  <>
                    <Flame className="w-4 h-4 fill-slate-950 text-slate-950" />
                    <span>Find Businesses That Need {activeServiceName}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* 4. ACTIVE EXECUTION PIPELINE & TERMINAL LOGS */}
      {isHunting && jobProgress && (
        <div className="bg-slate-900 border border-amber-500/40 rounded-2xl p-5 space-y-4 animate-pulse-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Flame className="w-5 h-5 text-orange-400 animate-pulse" />
              <div>
                <h3 className="text-sm font-black text-white">
                  Executing Staged Opportunity Pipeline
                </h3>
                <p className="text-xs text-amber-300/80 font-mono mt-0.5">
                  {jobProgress.currentStep}
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-lg font-black font-mono text-amber-400">
                {jobProgress.progressPercent}%
              </span>
              <div className="text-[10px] text-slate-400 font-mono">
                {jobProgress.analyzedCount > 0 ? `${jobProgress.analyzedCount} Candidates Analyzed` : 'Broad Discovery Phase'}
              </div>
            </div>
          </div>

          {/* PROGRESS BAR */}
          <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800">
            <div
              className="bg-gradient-to-r from-amber-500 to-orange-500 h-full transition-all duration-500"
              style={{ width: `${jobProgress.progressPercent}%` }}
            />
          </div>

          {/* STAGE BREAKDOWN ICONS */}
          <div className="grid grid-cols-5 gap-1.5 text-center text-[10px] font-mono">
            <div className={`p-1.5 rounded-lg border ${jobProgress.progressPercent >= 20 ? 'bg-amber-500/10 border-amber-500/40 text-amber-300' : 'bg-slate-950 border-slate-800 text-slate-500'}`}>
              1. Discovery
            </div>
            <div className={`p-1.5 rounded-lg border ${jobProgress.progressPercent >= 45 ? 'bg-amber-500/10 border-amber-500/40 text-amber-300' : 'bg-slate-950 border-slate-800 text-slate-500'}`}>
              2. Digital Audit
            </div>
            <div className={`p-1.5 rounded-lg border ${jobProgress.progressPercent >= 60 ? 'bg-amber-500/10 border-amber-500/40 text-amber-300' : 'bg-slate-950 border-slate-800 text-slate-500'}`}>
              3. Apollo Intel
            </div>
            <div className={`p-1.5 rounded-lg border ${jobProgress.progressPercent >= 75 ? 'bg-amber-500/10 border-amber-500/40 text-amber-300' : 'bg-slate-950 border-slate-800 text-slate-500'}`}>
              4. AI 7-Pt Need
            </div>
            <div className={`p-1.5 rounded-lg border ${jobProgress.progressPercent >= 90 ? 'bg-amber-500/10 border-amber-500/40 text-amber-300' : 'bg-slate-950 border-slate-800 text-slate-500'}`}>
              5. Qualification
            </div>
          </div>

          {/* TERMINAL TOGGLE */}
          <div className="pt-2 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => setShowTerminalLogs(!showTerminalLogs)}
              className="text-slate-400 hover:text-white flex items-center gap-1.5 font-mono cursor-pointer"
            >
              <Terminal className="w-3.5 h-3.5 text-amber-400" />
              <span>{showTerminalLogs ? 'Hide Live Terminal Logs' : 'View Real-time Evidence Stream'}</span>
            </button>
            <span className="text-[11px] text-slate-500 font-mono">
              Candidates Found: <strong className="text-slate-300">{jobProgress.candidatesFound}</strong> | Target: <strong className="text-slate-300">{jobProgress.maxLeads}</strong>
            </span>
          </div>

          {showTerminalLogs && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 max-h-48 overflow-y-auto font-mono text-[11px] text-slate-300 space-y-1">
              {liveLogs.map((log, idx) => (
                <div key={idx} className="leading-tight text-slate-400">
                  {log}
                </div>
              ))}
              <div ref={terminalBottomRef} />
            </div>
          )}
        </div>
      )}

      {/* 5. OPPORTUNITY RESULTS SUMMARY DASHBOARD */}
      {discoveredOpportunities.length > 0 && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center">
                  <Flame className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <div className="text-lg font-black text-white">
                    {discoveredOpportunities.length} Qualified Opportunities Found
                  </div>
                  <div className="text-xs text-slate-400">
                    For <strong>{activeServiceName}</strong> in {targetLocation}
                  </div>
                </div>
              </div>

              {/* QUICK STATS PILLS */}
              <div className="flex items-center gap-1.5 font-mono text-xs">
                <span className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold">
                  🔥 {discoveredOpportunities.filter(l => (l.opportunity_score || l.opportunityScore || 0) >= 90).length} Very High
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                  🟢 {discoveredOpportunities.filter(l => (l.opportunity_score || l.opportunityScore || 0) >= 75 && (l.opportunity_score || l.opportunityScore || 0) < 90).length} High
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold">
                  🟡 {discoveredOpportunities.filter(l => (l.opportunity_score || l.opportunityScore || 0) >= 60 && (l.opportunity_score || l.opportunityScore || 0) < 75).length} Good
                </span>
              </div>
            </div>

            {/* EXPORT BUTTONS */}
            <div className="flex items-center gap-2 self-end md:self-center">
              <button
                type="button"
                onClick={handleExportCSV}
                className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 hover:text-white text-xs font-mono font-bold flex items-center gap-1.5 transition cursor-pointer"
                title="Download CSV report of all service opportunities"
              >
                <Download className="w-3.5 h-3.5 text-amber-400" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* FILTER TABS */}
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            {[
              { id: 'all', label: `All (${discoveredOpportunities.length})` },
              { id: 'very_high', label: `🔥 Very High (${discoveredOpportunities.filter(l => (l.opportunity_score || l.opportunityScore || 0) >= 90).length})` },
              { id: 'high', label: `🟢 High (${discoveredOpportunities.filter(l => (l.opportunity_score || l.opportunityScore || 0) >= 75).length})` },
              { id: 'demo_ready', label: `⚡ Demo Recommended (${discoveredOpportunities.filter(l => l.demo_recommended || l.demoRecommended).length})` }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setResultsFilter(tab.id as any)}
                className={`text-xs px-3 py-1.5 rounded-lg font-mono transition cursor-pointer ${
                  resultsFilter === tab.id
                    ? 'bg-amber-500 text-slate-950 font-black'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* 6. ENHANCED OPPORTUNITY LEADS GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredOpportunities.map((lead) => {
              const oppScore = lead.opportunity_score || lead.opportunityScore || 75;
              const needScore = lead.service_need_score || lead.serviceNeedScore || 80;
              const urgScore = lead.urgency_score || lead.urgencyScore || 75;
              const commScore = lead.commercial_fit_score || lead.commercialFitScore || 70;
              const isVeryHigh = oppScore >= 90;
              const isHigh = oppScore >= 75 && oppScore < 90;
              const isSaved = savedLeadIds.has(lead.id);
              const isEvidenceExpanded = expandedEvidenceLeadId === lead.id;

              return (
                <div
                  key={lead.id}
                  className="bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-4 transition-all shadow-md hover:shadow-xl flex flex-col justify-between"
                  style={{ display: 'flex', flexDirection: 'column' }}
                >
                  {/* TOP HEADER */}
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-extrabold text-white leading-snug">
                            {lead.name}
                          </h3>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                          <span className="font-medium text-slate-300">{lead.category}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-slate-500" />
                            {lead.city || targetLocation}
                          </span>
                        </div>
                      </div>

                      {/* OPPORTUNITY SCORE BADGE */}
                      <div className="shrink-0 text-right">
                        <div className={`px-2.5 py-1 rounded-xl font-mono text-xs font-black flex items-center gap-1 ${
                          isVeryHigh
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm'
                            : isHigh
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        }`}>
                          <Flame className="w-3.5 h-3.5 fill-current" />
                          <span>{oppScore}/100</span>
                        </div>
                        <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400 font-bold block mt-0.5">
                          {lead.need_level || (isVeryHigh ? 'Very High' : isHigh ? 'High' : 'Good')} Opportunity
                        </span>
                      </div>
                    </div>

                    {/* METRIC TRIO */}
                    <div className="grid grid-cols-3 gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800/80 my-3 font-mono text-xs">
                      <div>
                        <span className="text-[10px] text-slate-500 block uppercase">Service Need</span>
                        <strong className="text-amber-400 font-black">{needScore}%</strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block uppercase">Urgency</span>
                        <strong className="text-orange-400 font-black">{urgScore}%</strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block uppercase">Buying Fit</span>
                        <strong className="text-emerald-400 font-black">{commScore}%</strong>
                      </div>
                    </div>

                    {/* WHY THIS LEAD? (EVIDENCE EXPLANATION) */}
                    {lead.why_this_lead && (
                      <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-3 mb-3">
                        <div className="text-[10px] font-mono font-bold text-amber-400 uppercase flex items-center gap-1 mb-1">
                          <Zap className="w-3 h-3 text-amber-400" /> Why This Lead?
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed font-sans">
                          {lead.why_this_lead}
                        </p>
                      </div>
                    )}

                    {/* DETECTED SIGNALS / BADGES */}
                    {lead.detected_signals && lead.detected_signals.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {lead.detected_signals.map((sig, sIdx) => (
                          <span
                            key={sIdx}
                            className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-950 text-slate-300 border border-slate-800"
                          >
                            🏷️ {sig}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* DETECTED PROBLEMS LIST */}
                    {lead.detected_problems && lead.detected_problems.length > 0 && (
                      <div className="space-y-1 mb-3">
                        {lead.detected_problems.slice(0, 3).map((prob, pIdx) => (
                          <div key={pIdx} className="text-[11px] text-slate-400 flex items-start gap-1.5">
                            <span className="text-rose-400 font-bold shrink-0">⚠️</span>
                            <span>{prob}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* EVIDENCE CHECKLIST (EXPANDABLE) */}
                    {lead.evidence && lead.evidence.length > 0 && (
                      <div className="mb-3">
                        <button
                          type="button"
                          onClick={() => setExpandedEvidenceLeadId(isEvidenceExpanded ? null : lead.id)}
                          className="text-[11px] text-slate-400 hover:text-amber-300 font-mono flex items-center gap-1 cursor-pointer"
                        >
                          <ShieldCheck className="w-3 h-3 text-emerald-400" />
                          <span>{isEvidenceExpanded ? 'Hide Evidence Signals' : `View ${lead.evidence.length} Evidence Signals`}</span>
                          {isEvidenceExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                        </button>

                        {isEvidenceExpanded && (
                          <div className="mt-2 p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 space-y-1 text-[11px] font-mono text-slate-300">
                            {lead.evidence.map((ev, evIdx) => (
                              <div key={evIdx} className="flex items-start gap-1.5">
                                <span className="text-emerald-400 font-bold">✓</span>
                                <span>{ev}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* BOTTOM ACTION BAR */}
                  <div className="pt-3 border-t border-slate-800/80 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <div className="flex items-center gap-2">
                        {lead.phone && (
                          <a
                            href={`tel:${lead.phone}`}
                            className="flex items-center gap-1 hover:text-white transition"
                          >
                            <Phone className="w-3.5 h-3.5 text-slate-500" />
                            <span>{lead.phone}</span>
                          </a>
                        )}
                        {lead.website && lead.website !== 'No Website' && (
                          <a
                            href={lead.website.startsWith('http') ? lead.website : `https://${lead.website}`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1 text-slate-400 hover:text-white transition"
                          >
                            <Globe className="w-3.5 h-3.5 text-slate-500" />
                            <span className="truncate max-w-[120px]">{lead.website.replace(/^https?:\/\//, '')}</span>
                          </a>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSaveLead(lead)}
                        className={`text-xs px-2 py-1 rounded-lg border font-mono transition cursor-pointer flex items-center gap-1 ${
                          isSaved
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        <FolderPlus className="w-3 h-3" />
                        <span>{isSaved ? 'Saved' : 'Save'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectLead(lead)}
                        className="py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-xs font-black uppercase flex items-center justify-center gap-1.5 hover:from-amber-400 hover:to-orange-400 transition cursor-pointer shadow-sm"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>AI Pitch Script</span>
                      </button>

                      {lead.phone ? (
                        <a
                          href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hi ${lead.name}, I noticed an opportunity regarding your ${activeServiceName} in ${lead.city || targetLocation}. Would love to share a 60-second preview.`)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="py-2 px-3 rounded-xl bg-slate-950 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-950/40 text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition text-center"
                        >
                          <Send className="w-3.5 h-3.5 text-emerald-400" />
                          <span>WhatsApp</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectLead(lead)}
                          className="py-2 px-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 hover:text-white text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <span>View Full Profile</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default NeedMyServiceEngine;
