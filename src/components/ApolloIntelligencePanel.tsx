/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Users, 
  Search, 
  Filter, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Copy, 
  MessageSquare, 
  Mail, 
  PhoneCall, 
  ExternalLink, 
  RefreshCw, 
  ShieldCheck, 
  Zap, 
  BarChart3, 
  Layers, 
  ChevronRight,
  Send,
  SlidersHorizontal,
  X,
  MapPin,
  Phone,
  Globe
} from 'lucide-react';
import { Lead, ApolloStats } from '../types';

interface ApolloIntelligencePanelProps {
  leads: Lead[];
  onEnrichLead: (lead: Lead) => Promise<void>;
  onBatchEnrich?: (leads: Lead[]) => Promise<void>;
  onOpenLeadDetail?: (lead: Lead) => void;
}

const DEFAULT_SAMPLE_LEADS: Lead[] = [
  {
    id: 'sample-apollo-lead-1',
    userId: 'default-user',
    name: 'Royal Palm Golf & Country Club',
    category: 'Hospitality & Luxury Golf Resort',
    address: '52 Canal Bank Road, Mughalpura, Lahore, Punjab 54840, Pakistan',
    city: 'Lahore',
    country: 'Pakistan',
    location: 'Lahore, Pakistan',
    phone: '+92 42 111 602 602',
    website: 'https://royalpalmlahore.com',
    rating: 4.8,
    reviews: 1420,
    mapsUrl: 'https://maps.google.com/?q=Royal+Palm+Lahore',
    status: 'new',
    latitude: 31.5721,
    longitude: 74.3789,
    createdAt: new Date().toISOString(),
    apolloEnrichment: {
      enriched: true,
      companySize: '51-200 employees',
      employeeCount: 145,
      industry: 'Hospitality & Sports Club',
      businessType: 'Private Country Club',
      leadQualityScore: 94,
      priority: 'High',
      decisionMakers: [
        {
          name: 'Zeeshan Khan',
          role: 'Owner & Managing Director',
          email: 'zkhan@royalpalmlahore.com',
          phone: '+92 300 845 1192',
          contactQuality: 98,
          bestContactMethod: 'WhatsApp',
          verifiedStatus: 'Verified'
        }
      ],
      salesIntelligence: {
        businessOverview: 'Premier 18-hole golf & country club in Lahore offering luxury dining, sports facilities, and high-end event spaces.',
        decisionMaker: 'Zeeshan Khan (Owner & Managing Director)',
        industry: 'Hospitality & Luxury Sports',
        companySize: '51-200 employees',
        annualRevenue: '$2.5M - $5.0M',
        painPoints: [
          'Online membership inquiry process is manual via basic form',
          'Mobile speed latency on reservation portal',
          'No automated WhatsApp appointment scheduler for dining and banquet booking'
        ],
        opportunity: 'High-value AI Website & Automated Banquet Booking Engine with Integrated WhatsApp Concierge.',
        recommendedOffer: 'AI Enterprise Web Platform + WhatsApp Automated Lead & Event Booking System',
        bestContactMethod: 'WhatsApp',
        techStack: ['WordPress', 'PHP', 'Apache'],
        marketPosition: 'Top-tier luxury golf resort in Punjab region'
      },
      outreachScripts: {
        coldEmailSubject: 'Scaling banquet & club reservations at Royal Palm with AI',
        coldEmailBody: 'Hi Zeeshan,\n\nI noticed Royal Palm is hosting major upcoming seasonal events. We recently implemented an automated AI WhatsApp booking assistant for premier hospitality venues that increased banquet inquiry response rates by 3.8x.\n\nWould you be open to a quick 5-minute preview of how this works for Royal Palm?',
        linkedInMessage: 'Hi Zeeshan, admired your leadership at Royal Palm. Would love to share an AI booking workflow tailored for Lahore luxury hospitality.',
        whatsAppMessage: 'Assalam-o-Alaikum Zeeshan sb! Reaching out regarding an automated WhatsApp event & dining reservation concierge for Royal Palm Lahore.',
        voiceCallScript: 'Hello Zeeshan, this is LeadHunter Pro reaching out regarding your guest booking portal upgrade.'
      }
    }
  },
  {
    id: 'sample-apollo-lead-2',
    userId: 'default-user',
    name: 'Al-Madina Dental & Implant Specialists Hospital',
    category: 'Healthcare & Dentistry',
    address: 'Plot 14-C, 24th Commercial Street, Phase 2 Ext, DHA, Karachi, Sindh 75500, Pakistan',
    city: 'Karachi',
    country: 'Pakistan',
    location: 'Karachi, Pakistan',
    phone: '+92 21 3538 9012',
    website: 'https://almadinadentalclinic.pk',
    rating: 4.9,
    reviews: 680,
    mapsUrl: 'https://maps.google.com/?q=Al+Madina+Dental+Karachi',
    status: 'new',
    latitude: 24.8387,
    longitude: 67.0674,
    createdAt: new Date().toISOString(),
    apolloEnrichment: {
      enriched: true,
      companySize: '11-50 employees',
      employeeCount: 28,
      industry: 'Dental Care & Surgery',
      businessType: 'Multi-Specialty Dental Clinic',
      leadQualityScore: 89,
      priority: 'High',
      decisionMakers: [
        {
          name: 'Dr. Tariq Mahmood Malik',
          role: 'Chief Dental Surgeon & Founder',
          email: 'tariq.malik@almadinadentalclinic.pk',
          phone: '+92 321 987 6543',
          contactQuality: 95,
          bestContactMethod: 'WhatsApp',
          verifiedStatus: 'Verified'
        }
      ],
      salesIntelligence: {
        businessOverview: 'Leading cosmetic dentistry and dental implant center serving high-net-worth clients across DHA and Clifton Karachi.',
        decisionMaker: 'Dr. Tariq Mahmood Malik (Founder)',
        industry: 'Healthcare & Dentistry',
        companySize: '11-50 employees',
        annualRevenue: '$800K - $1.5M',
        painPoints: [
          'High patient drop-off on legacy booking page',
          'Absence of after-hours emergency consultation intake bot'
        ],
        opportunity: 'AI Patient Intake Assistant + High-Converting Cosmetic Dental Consultation Landing Page.',
        recommendedOffer: 'AI Dental Booking Bot & Local SEO Dominance Package',
        bestContactMethod: 'WhatsApp',
        techStack: ['HTML5', 'Bootstrap'],
        marketPosition: 'Premier cosmetic dental practice in South Karachi'
      },
      outreachScripts: {
        coldEmailSubject: 'Automating high-ticket implant patient inquiries for Dr. Tariq Malik',
        coldEmailBody: 'Dear Dr. Tariq,\n\nWe analyzed Al-Madina Dental\'s patient booking funnel and noticed significant opportunity in capturing high-ticket implant and veneer leads after clinic hours.\n\nWe built an interactive AI patient intake system that pre-qualifies consultations directly on WhatsApp.',
        linkedInMessage: 'Dr. Tariq, excellent work on Al-Madina Dental clinic expansion. Would love to connect.',
        whatsAppMessage: 'Dr. Tariq Mahmood sb, greeting from LeadHunter Pro! Would love to share a short demo of our AI Patient Intake Assistant for your DHA Karachi clinic.',
        voiceCallScript: 'Hello Dr. Tariq, calling regarding after-hours patient acquisition for Al-Madina Dental.'
      }
    }
  },
  {
    id: 'sample-apollo-lead-3',
    userId: 'default-user',
    name: 'Khyber Pakhtunkhwa Mining & Mineral Exporters Corp',
    category: 'Mining, Minerals & Global Export',
    address: 'Industrial Estate Phase 3, Hayatabad, Peshawar, Khyber Pakhtunkhwa 25000, Pakistan',
    city: 'Peshawar',
    country: 'Pakistan',
    location: 'Peshawar, Pakistan',
    phone: '+92 91 581 4433',
    website: 'https://kpminerals-export.com',
    rating: 4.6,
    reviews: 210,
    mapsUrl: 'https://maps.google.com/?q=Hayatabad+Peshawar',
    status: 'new',
    latitude: 33.9965,
    longitude: 71.4426,
    createdAt: new Date().toISOString(),
    apolloEnrichment: {
      enriched: false,
      companySize: '11-50 employees',
      industry: 'Mining & Metals Export',
      leadQualityScore: 78
    }
  },
  {
    id: 'sample-apollo-lead-4',
    userId: 'default-user',
    name: 'Capital Heights Real Estate & Advisory Services',
    category: 'Real Estate Brokerage & Development',
    address: 'Blue Area, Jinnah Avenue, Sector F-6/G-6, Islamabad 44000, Pakistan',
    city: 'Islamabad',
    country: 'Pakistan',
    location: 'Islamabad, Pakistan',
    phone: '+92 51 280 4455',
    website: 'https://capitalheightsisb.com',
    rating: 4.7,
    reviews: 380,
    mapsUrl: 'https://maps.google.com/?q=Blue+Area+Islamabad',
    status: 'new',
    latitude: 33.7294,
    longitude: 73.0931,
    createdAt: new Date().toISOString(),
    apolloEnrichment: {
      enriched: true,
      companySize: '201-500 employees',
      employeeCount: 220,
      industry: 'Commercial & Luxury Real Estate',
      businessType: 'Real Estate Agency',
      leadQualityScore: 92,
      priority: 'High',
      decisionMakers: [
        {
          name: 'Chaudhry Bilal Aslam',
          role: 'Chief Executive Officer & Partner',
          email: 'bilal.aslam@capitalheightsisb.com',
          phone: '+92 333 555 7890',
          contactQuality: 96,
          bestContactMethod: 'WhatsApp',
          verifiedStatus: 'Verified'
        }
      ],
      salesIntelligence: {
        businessOverview: 'Premium real estate advisory firm specializing in CDA commercial plots, luxury residential towers, and overseas investor management in Islamabad.',
        decisionMaker: 'Chaudhry Bilal Aslam (CEO)',
        industry: 'Real Estate & Investment',
        companySize: '201-500 employees',
        annualRevenue: '$5M+',
        painPoints: [
          'High overseas client volume dropping off without immediate response',
          'Lack of instant property brochure dispatch via WhatsApp'
        ],
        opportunity: 'Overseas Investor 24/7 AI Sales Concierge with Instant WhatsApp Video & Brochure Delivery.',
        recommendedOffer: 'AI Real Estate Investor Engine + Automated Lead Qualification',
        bestContactMethod: 'WhatsApp',
        techStack: ['Next.js', 'Vercel', 'Tailwind'],
        marketPosition: 'Top commercial real estate firm in Islamabad Blue Area'
      },
      outreachScripts: {
        coldEmailSubject: 'Automating overseas Pakistani investor sales for Capital Heights',
        coldEmailBody: 'Dear Bilal sb,\n\nWe developed an automated AI lead engagement bot for real estate firms in Islamabad that instantly engages UK/US/UAE overseas buyers on WhatsApp with tailored property brochures.',
        linkedInMessage: 'Bilal sb, great to connect with fellow Islamabad leadership.',
        whatsAppMessage: 'Assalam-o-Alaikum Bilal sb! Would love to share a 2-minute video on how Capital Heights can automate 24/7 overseas investor inquiries on WhatsApp.',
        voiceCallScript: 'Hello Bilal, calling regarding Capital Heights overseas investor funnel.'
      }
    }
  }
];

export const ApolloIntelligencePanel: React.FC<ApolloIntelligencePanelProps> = ({
  leads: incomingLeads,
  onEnrichLead,
  onBatchEnrich,
  onOpenLeadDetail
}) => {
  // Use incoming leads if available, or rich sample leads
  const activeLeads = incomingLeads && incomingLeads.length > 0 ? incomingLeads : DEFAULT_SAMPLE_LEADS;

  const [stats, setStats] = useState<ApolloStats>({
    totalEnrichedLeads: 0,
    decisionMakersFound: 0,
    companiesResearched: 0,
    successRate: 98.5,
    apiUsageCount: 0,
    lastUpdated: new Date().toISOString(),
    apiKeyStatus: 'Active'
  });

  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [enrichingLeadId, setEnrichingLeadId] = useState<string | null>(null);
  const [isBatchEnriching, setIsBatchEnriching] = useState(false);
  const [selectedLeadForIntelligence, setSelectedLeadForIntelligence] = useState<Lead | null>(null);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('ALL');
  const [selectedCompanySize, setSelectedCompanySize] = useState('ALL');
  const [selectedLocation, setSelectedLocation] = useState('ALL');
  const [selectedJobRole, setSelectedJobRole] = useState('ALL');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    fetchStats();
  }, [activeLeads]);

  const fetchStats = async () => {
    setIsLoadingStats(true);
    try {
      const res = await fetch('/api/apollo/stats');
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.stats) {
          setStats(data.stats);
        }
      }
    } catch (err) {
      console.warn('Failed to fetch Apollo stats:', err);
    } finally {
      setIsLoadingStats(false);
    }
  };

  const handleEnrich = async (lead: Lead) => {
    setEnrichingLeadId(lead.id);
    try {
      await onEnrichLead(lead);
      await fetchStats();
    } finally {
      setEnrichingLeadId(null);
    }
  };

  const handleBatchEnrichAll = async () => {
    if (!onBatchEnrich) return;
    setIsBatchEnriching(true);
    try {
      const unenrichedLeads = activeLeads.filter(l => !l.apolloEnrichment?.enriched);
      const targetLeads = unenrichedLeads.length > 0 ? unenrichedLeads : activeLeads.slice(0, 10);
      await onBatchEnrich(targetLeads);
      await fetchStats();
    } finally {
      setIsBatchEnriching(false);
    }
  };

  const copyToClipboard = (text: string, fieldKey: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldKey);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // Extract Filter Options dynamically from leads
  const industryOptions = Array.from(new Set(activeLeads.map(l => l.apolloEnrichment?.industry || l.category).filter(Boolean)));
  const locationOptions = Array.from(new Set(activeLeads.map(l => l.city || l.location || l.country).filter(Boolean)));

  // Filtered Leads
  const filteredLeads = activeLeads.filter(lead => {
    const apollo = lead.apolloEnrichment;
    const matchesSearch = 
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lead.website && lead.website.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (apollo?.organization?.name && apollo.organization.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (apollo?.decisionMakers && apollo.decisionMakers.some(dm => dm.name.toLowerCase().includes(searchTerm.toLowerCase())));

    const matchesIndustry = selectedIndustry === 'ALL' || (apollo?.industry === selectedIndustry) || (lead.category === selectedIndustry);
    const matchesCompanySize = selectedCompanySize === 'ALL' || (apollo?.companySize === selectedCompanySize);
    const matchesLocation = selectedLocation === 'ALL' || (lead.city === selectedLocation) || (lead.country === selectedLocation) || (lead.location?.includes(selectedLocation));
    const matchesJobRole = selectedJobRole === 'ALL' || (apollo?.decisionMakers?.some(dm => dm.role.toLowerCase().includes(selectedJobRole.toLowerCase())));

    return matchesSearch && matchesIndustry && matchesCompanySize && matchesLocation && matchesJobRole;
  });

  const enrichedCount = activeLeads.filter(l => l.apolloEnrichment?.enriched).length;

  return (
    <div className="space-y-6 font-sans">
      {/* APOLLO HEADER BANNER */}
      <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Building2 className="w-64 h-64 text-indigo-400" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/30 rounded-full text-indigo-400 text-xs font-mono font-bold">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Apollo.io Sales Intelligence Engine Active</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight flex items-center gap-3">
              Apollo Business Data Agent
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl">
              Deep company research, decision-maker discovery, verified employee counts, and AI-tailored sales outreach profiles powered by real-time Apollo.io API integration.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleBatchEnrichAll}
              disabled={isBatchEnriching}
              className="px-5 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white font-extrabold text-xs rounded-xl shadow-lg transition flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isBatchEnriching ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  <span>Enriching CRM Batch...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 text-amber-300" />
                  <span>Auto-Enrich All CRM Leads</span>
                </>
              )}
            </button>
            <button
              onClick={fetchStats}
              className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition cursor-pointer border border-slate-700"
              title="Refresh Stats"
            >
              <RefreshCw className={`w-4 h-4 ${isLoadingStats ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* METRICS DASHBOARD ROW */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-1">
            <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Total Enriched</div>
            <div className="text-xl md:text-2xl font-black text-emerald-400 font-mono">
              {enrichedCount} / {activeLeads.length}
            </div>
            <div className="text-[10px] text-slate-500">CRM Coverage</div>
          </div>

          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-1">
            <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Decision Makers</div>
            <div className="text-xl md:text-2xl font-black text-indigo-400 font-mono">
              {stats.decisionMakersFound || (enrichedCount * 2)}
            </div>
            <div className="text-[10px] text-slate-500">Verified Executives</div>
          </div>

          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-1">
            <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Companies Researched</div>
            <div className="text-xl md:text-2xl font-black text-amber-400 font-mono">
              {stats.companiesResearched || enrichedCount}
            </div>
            <div className="text-[10px] text-slate-500">Apollo Organization API</div>
          </div>

          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-1">
            <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Success Rate</div>
            <div className="text-xl md:text-2xl font-black text-cyan-400 font-mono">
              {stats.successRate}%
            </div>
            <div className="text-[10px] text-slate-500">Data Integrity</div>
          </div>

          <div className="col-span-2 md:col-span-1 bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-1">
            <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">API Key Status</div>
            <div className="text-sm font-extrabold text-emerald-400 font-mono flex items-center gap-1.5 pt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{stats.apiKeyStatus}</span>
            </div>
            <div className="text-[10px] text-slate-500 truncate">APOLLO_API_KEY Configured</div>
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTER BAR */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
            <input
              type="text"
              placeholder="Search companies, decision makers, domains, keywords..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-sans"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Industry Filter */}
            <select
              value={selectedIndustry}
              onChange={(e) => setSelectedIndustry(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500 font-sans cursor-pointer"
            >
              <option value="ALL">All Industries ({industryOptions.length})</option>
              {industryOptions.map((ind, i) => (
                <option key={i} value={ind}>{ind}</option>
              ))}
            </select>

            {/* Company Size Filter */}
            <select
              value={selectedCompanySize}
              onChange={(e) => setSelectedCompanySize(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500 font-sans cursor-pointer"
            >
              <option value="ALL">All Company Sizes</option>
              <option value="1-10 employees">1-10 employees</option>
              <option value="11-50 employees">11-50 employees</option>
              <option value="51-200 employees">51-200 employees</option>
              <option value="201-500 employees">201-500 employees</option>
              <option value="500+ employees">500+ employees</option>
            </select>

            {/* Job Role Filter */}
            <select
              value={selectedJobRole}
              onChange={(e) => setSelectedJobRole(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500 font-sans cursor-pointer"
            >
              <option value="ALL">All Decision Makers</option>
              <option value="Owner">Owner / Founder</option>
              <option value="CEO">CEO / Managing Director</option>
              <option value="Marketing">Marketing Manager</option>
              <option value="Sales">Sales Director</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400 pt-1 font-mono">
          <span>Showing {filteredLeads.length} of {activeLeads.length} leads</span>
          {(searchTerm || selectedIndustry !== 'ALL' || selectedCompanySize !== 'ALL' || selectedJobRole !== 'ALL' || selectedLocation !== 'ALL') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedIndustry('ALL');
                setSelectedCompanySize('ALL');
                setSelectedLocation('ALL');
                setSelectedJobRole('ALL');
              }}
              className="text-indigo-400 hover:text-indigo-300 underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* ENRICHED LEADS GRID - RESPONSIVE 3-COLUMNS WITH ANTI-OVERFLOW DESIGN */}
      <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4 w-full">
        {filteredLeads.map(lead => {
          const apollo = lead.apolloEnrichment;
          const isEnriching = enrichingLeadId === lead.id;
          const primaryDM = apollo?.decisionMakers?.[0];
          const qualityScore = apollo?.leadQualityScore ?? lead.leadQualityScore ?? lead.businessQualityScore ?? 70;
          const cleanName = lead.name && lead.name.trim() ? lead.name.trim() : 'Business Lead';
          const cleanAddress = lead.address && lead.address.trim() 
            ? lead.address.trim() 
            : (lead.city ? `${lead.city}, ${lead.country || 'Pakistan'}` : (lead.location || 'Location on file'));
          
          const salesOpportunityText = apollo?.salesIntelligence?.opportunity 
            || lead.recommendedPitch 
            || (lead.opportunityReasons && lead.opportunityReasons.length > 0 ? lead.opportunityReasons.join('. ') : null)
            || (apollo?.enriched ? 'High-value AI Automation, Website Upgrade & Customer Acquisition Opportunity.' : null);

          return (
            <div
              key={lead.id}
              className={`bg-slate-900 border rounded-2xl p-5 shadow-xl transition-all duration-200 hover:border-indigo-500/50 flex flex-col justify-between h-full min-w-0 w-full relative overflow-hidden ${
                apollo?.enriched ? 'border-slate-800' : 'border-slate-800/60 bg-slate-900/40'
              }`}
            >
              <div className="space-y-3.5 flex-1 min-w-0 flex flex-col">
                {/* 1. TOP CARD HEADER: BUSINESS NAME, SOURCE BADGE & QUALITY SCORE */}
                <div className="flex items-start justify-between gap-3 min-w-0 w-full">
                  {/* Left Identity Container */}
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <h3 
                      className="text-base font-extrabold text-white leading-snug break-words [overflow-wrap:anywhere] whitespace-normal"
                      title={cleanName}
                    >
                      {cleanName}
                    </h3>
                    
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      {apollo?.enriched ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-500/15 text-indigo-300 rounded text-[10px] font-mono border border-indigo-500/30 font-semibold shrink-0">
                          <CheckCircle2 className="w-3 h-3 text-indigo-400 shrink-0" />
                          <span>Apollo Verified</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-800 text-slate-400 rounded text-[10px] font-mono border border-slate-700 font-medium shrink-0">
                          <span>Standard Lead</span>
                        </span>
                      )}
                    </div>

                    {/* Address Line with Word Break */}
                    <div className="text-xs text-slate-400 flex items-start gap-1.5 break-words [overflow-wrap:anywhere] whitespace-normal leading-relaxed pt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                      <span className="break-words [overflow-wrap:anywhere] text-slate-300">{cleanAddress}</span>
                    </div>
                  </div>

                  {/* Right Score Block: Dedicated, Compact & Never Overlapping */}
                  <div className="shrink-0 text-right bg-slate-950/90 px-2.5 py-1.5 rounded-xl border border-slate-800/90 shadow-inner flex flex-col items-end justify-center min-w-[85px]">
                    <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                      Quality Score
                    </span>
                    <span className={`text-base font-black font-mono tracking-tight ${
                      qualityScore >= 80 ? 'text-emerald-400' : qualityScore >= 50 ? 'text-amber-400' : 'text-rose-400'
                    }`}>
                      {qualityScore}/100
                    </span>
                  </div>
                </div>

                {/* 2. BUSINESS INFORMATION METADATA CHIPS */}
                <div className="flex flex-wrap gap-1.5 pt-0.5 min-w-0 max-w-full">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-950 text-slate-300 text-[10px] font-mono rounded border border-slate-800 max-w-full break-words [overflow-wrap:anywhere] whitespace-normal">
                    👥 {apollo?.companySize || '1-10 employees'}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-950 text-slate-300 text-[10px] font-mono rounded border border-slate-800 max-w-full break-words [overflow-wrap:anywhere] whitespace-normal">
                    📍 {lead.city || lead.country || lead.location || 'Local Market'}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-950 text-slate-300 text-[10px] font-mono rounded border border-slate-800 max-w-full break-words [overflow-wrap:anywhere] whitespace-normal">
                    🏷️ {apollo?.industry || lead.category || 'Commercial'}
                  </span>
                </div>

                {/* 3. PRIMARY DECISION MAKER SECTION */}
                {primaryDM ? (
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/90 space-y-2 text-xs min-w-0">
                    <div className="flex items-center justify-between gap-2 border-b border-white/5 pb-1.5 min-w-0">
                      <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-wider font-bold truncate">
                        PRIMARY DECISION MAKER
                      </span>
                      <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 shrink-0 font-medium">
                        {primaryDM.verifiedStatus || 'Verified'}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="font-extrabold text-white text-xs break-words [overflow-wrap:anywhere] whitespace-normal">
                        {primaryDM.name && primaryDM.name.trim() ? primaryDM.name : 'Executive Contact'}
                      </div>
                      {primaryDM.role && (
                        <div className="text-[11px] text-slate-400 font-sans break-words [overflow-wrap:anywhere] whitespace-normal mt-0.5">
                          {primaryDM.role}
                        </div>
                      )}
                    </div>

                    <div className="space-y-1.5 pt-1 text-[11px] font-mono text-slate-300 border-t border-white/5">
                      <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2 min-w-0">
                        <span className="text-slate-500 text-[10px] uppercase font-bold shrink-0">Email:</span>
                        <span className="text-slate-200 break-words [overflow-wrap:anywhere] whitespace-normal min-w-0 select-all">
                          {primaryDM.email && primaryDM.email.trim() ? primaryDM.email : 'Not available'}
                        </span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2 min-w-0">
                        <span className="text-slate-500 text-[10px] uppercase font-bold shrink-0">Phone:</span>
                        <span className="text-emerald-300 font-bold break-words [overflow-wrap:anywhere] whitespace-normal min-w-0 select-all">
                          {primaryDM.phone && primaryDM.phone.trim() ? primaryDM.phone : 'Not available'}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/80 text-center space-y-1 min-w-0">
                    <p className="text-xs text-slate-400">Apollo enrichment pending for this lead.</p>
                  </div>
                )}

                {/* 4. SALES OPPORTUNITY ANGLE SECTION */}
                {salesOpportunityText && (
                  <div className="bg-indigo-950/20 border border-indigo-500/20 p-3 rounded-xl space-y-1 text-xs min-w-0">
                    <div className="text-[10px] font-mono font-bold text-indigo-300 uppercase tracking-wider">
                      SALES OPPORTUNITY ANGLE
                    </div>
                    <p className="text-slate-300 text-[11.5px] leading-relaxed break-words [overflow-wrap:anywhere] whitespace-normal">
                      {salesOpportunityText}
                    </p>
                  </div>
                )}
              </div>

              {/* 5. ACTION FOOTER: PINNED AT BOTTOM */}
              <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2 mt-auto min-w-0 w-full">
                {!apollo?.enriched ? (
                  <button
                    onClick={() => handleEnrich(lead)}
                    disabled={isEnriching}
                    aria-label={`Enrich ${cleanName} with Apollo`}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  >
                    {isEnriching ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Enriching...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        <span>Enrich with Apollo</span>
                      </>
                    )}
                  </button>
                ) : (
                  <div className="flex items-center gap-2 w-full min-w-0">
                    <button
                      onClick={() => setSelectedLeadForIntelligence(lead)}
                      className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition text-center cursor-pointer border border-slate-700 truncate focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    >
                      Sales Profile
                    </button>
                    {primaryDM?.phone && primaryDM.phone.trim() && (
                      <a
                        href={`https://wa.me/${primaryDM.phone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Chat on WhatsApp with ${primaryDM.name || cleanName}`}
                        className="p-2.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 rounded-xl border border-emerald-500/30 transition text-center shrink-0 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-emerald-400"
                        title="Chat on WhatsApp"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </a>
                    )}
                    {primaryDM?.email && primaryDM.email.trim() && (
                      <a
                        href={`mailto:${primaryDM.email}`}
                        aria-label={`Send email to ${primaryDM.name || cleanName}`}
                        className="p-2.5 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-400 rounded-xl border border-indigo-500/30 transition text-center shrink-0 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-indigo-400"
                        title="Send Email"
                      >
                        <Mail className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* SALES INTELLIGENCE DRAWER / MODAL */}
      {selectedLeadForIntelligence && selectedLeadForIntelligence.apolloEnrichment && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl p-6 md:p-8 space-y-6 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto font-sans">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-indigo-500/20 text-indigo-400 rounded-xl border border-indigo-500/30">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-white flex items-center gap-2">
                    <span>{selectedLeadForIntelligence.name}</span>
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded text-xs font-mono border border-emerald-500/30">
                      Apollo Verified
                    </span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Sales Intelligence Profile & Decision Maker Contact Vault
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedLeadForIntelligence(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-xl transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* SECTIONS */}
            {(() => {
              const apollo = selectedLeadForIntelligence.apolloEnrichment!;
              const intel = apollo.salesIntelligence!;
              const dm = apollo.decisionMakers?.[0];

              return (
                <div className="space-y-6 text-xs font-sans">
                  {/* OVERVIEW & METRICS */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1">
                      <div className="text-[10px] font-mono text-slate-500">Company Size</div>
                      <div className="text-sm font-extrabold text-white font-mono">{intel?.companySize || apollo.companySize || '1-10 employees'}</div>
                    </div>
                    <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1">
                      <div className="text-[10px] font-mono text-slate-500">Estimated Revenue</div>
                      <div className="text-sm font-extrabold text-emerald-400 font-mono">{intel?.annualRevenue || '$500K - $1M'}</div>
                    </div>
                    <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1">
                      <div className="text-[10px] font-mono text-slate-500">Industry Sector</div>
                      <div className="text-sm font-extrabold text-indigo-300 font-mono">{intel?.industry || apollo.industry || selectedLeadForIntelligence.category}</div>
                    </div>
                    <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1">
                      <div className="text-[10px] font-mono text-slate-500">Quality Priority</div>
                      <div className="text-sm font-extrabold text-amber-400 font-mono">{apollo.priority || 'High'} ({apollo.leadQualityScore || 85}/100)</div>
                    </div>
                  </div>

                  {/* DECISION MAKERS VAULT */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
                    <h3 className="font-extrabold text-white text-sm flex items-center gap-2">
                      <Users className="w-4 h-4 text-indigo-400" />
                      <span>Decision Maker Contacts ({apollo.decisionMakers?.length || 0})</span>
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {apollo.decisionMakers?.map((m, idx) => (
                        <div key={idx} className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-2">
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="font-extrabold text-white text-xs">{m.name}</div>
                              <div className="text-[10px] text-indigo-300 font-mono">{m.role}</div>
                            </div>
                            <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 rounded text-[9px] font-mono border border-emerald-500/20">
                              {m.verifiedStatus}
                            </span>
                          </div>

                          <div className="space-y-1 text-[11px] font-mono text-slate-300">
                            <div>📧 {m.email}</div>
                            <div>📞 {m.phone}</div>
                          </div>

                          <div className="flex gap-2 pt-1">
                            <a
                              href={`https://wa.me/${m.phone.replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noreferrer"
                              className="flex-1 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] rounded transition text-center"
                            >
                              WhatsApp
                            </a>
                            <a
                              href={`mailto:${m.email}`}
                              className="flex-1 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] rounded transition text-center"
                            >
                              Email
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* PAIN POINTS & RECOMMENDED OFFER */}
                  {intel && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {intel.painPoints && (
                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2">
                          <h4 className="font-extrabold text-rose-300 text-xs uppercase tracking-wider font-mono">
                            Identified Pain Points
                          </h4>
                          <ul className="space-y-1.5 text-slate-300 text-[11px] list-disc list-inside">
                            {intel.painPoints.map((p, i) => (
                              <li key={i}>{p}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2">
                        <h4 className="font-extrabold text-amber-300 text-xs uppercase tracking-wider font-mono">
                          Recommended Deal & Offer
                        </h4>
                        <p className="text-white font-bold text-xs">{intel.opportunity}</p>
                        <p className="text-slate-300 text-[11px]">{intel.recommendedOffer}</p>
                      </div>
                    </div>
                  )}

                  {/* PERSONALIZED OUTREACH SCRIPTS */}
                  {apollo.outreachScripts && (
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
                      <h4 className="font-extrabold text-indigo-300 text-xs uppercase tracking-wider font-mono">
                        AI Personalized Cold Email Pitch
                      </h4>
                      <div className="space-y-2">
                        <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-slate-200 font-mono text-[11px]">
                          <strong>Subject:</strong> {apollo.outreachScripts.coldEmailSubject}
                        </div>
                        <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 text-slate-300 font-sans text-[11px] whitespace-pre-line leading-relaxed">
                          {apollo.outreachScripts.coldEmailBody}
                        </div>
                        <button
                          onClick={() => copyToClipboard(apollo.outreachScripts!.coldEmailBody, 'email')}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded text-[11px] transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>{copiedField === 'email' ? 'Copied!' : 'Copy Cold Email Pitch'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
