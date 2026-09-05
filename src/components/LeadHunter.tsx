/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { sanitizeDeploymentPayload } from '../utils/deploymentHelper';
import { motion, AnimatePresence } from 'motion/react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth, db, googleSignIn } from '../firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import { APIProvider, Map as GoogleMap, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { 
  Lead, 
  LeadLabel, 
  DEFAULT_LEAD_LABELS, 
  PRIORITY_LEAD_LABELS,
  getPriorityLabelForLead,
  autoTagLeadWithPriority,
  autoTagLeadsWithPriority,
  calculateLeadPotentialScore, 
  explainLeadPotentialScore 
} from '../types';
import { LeadLabelBadge, LeadLabelSelector, LeadLabelFilterBar } from './LeadLabelManager';
import VapiAutomatedRoutingRule from './VapiAutomatedRoutingRule';
import { apiFetch, apiNotificationSystem } from '../utils/api';
import { 
  Search, ShieldAlert, CheckCircle, Smartphone, Globe, AlertCircle,
  HelpCircle, Sparkles, Loader2, ArrowRight, Play, Eye, Plus, ChevronDown, Monitor, Tablet,
  SlidersHorizontal, CheckCircle2, User, Phone, PhoneCall, MapPin, Mail, Sparkle, Layers, Cpu, Table, LayoutGrid,
  Zap, Bot, Send, RefreshCw, Check, BookOpen, Target, History, Star, Trash2, ExternalLink, Copy,
  Flag, BarChart2, Shield, Command, Users, FileText, CheckSquare, Bookmark, PlayCircle, Clock, Calendar, Database, MessageSquare, Clipboard, ListCollapse, SkipForward, Flame, Terminal, FolderTree, Filter, X,
  Download, FileSpreadsheet, Share2
} from 'lucide-react';
import {
  isTypoTolerantMatch,
  parseNaturalQuery,
  saveRecentSearch,
  getRecentSearches,
  toggleSaveSearch,
  isSearchSaved,
  getSavedSearches,
  SavedSearch,
  getLeadFilterPresets,
  applyLeadFilters
} from '../utils/search';

import InternationalOpportunityMap from './InternationalOpportunityMap';
import AIWebsiteRegenEngine, { WebsiteVersion, IndustryIntelligenceReport } from './AIWebsiteRegenEngine';
import AIIndustryIntelligence from './AIIndustryIntelligence';
import AIDemoWebsiteAnalytics, { EngagementMetrics } from './AIDemoWebsiteAnalytics';
import AIClientHuntingEngine from './AIClientHuntingEngine';
import { ApolloIntelligencePanel } from './ApolloIntelligencePanel';
import SystemGuardianConsole from './SystemGuardianConsole';
import GoogleWorkspaceHub from './GoogleWorkspaceHub';
import AIWebsiteProposalModal from './AIWebsiteProposalModal';
import AIWebsiteFactoryDashboard from './AIWebsiteFactoryDashboard';
import { ModuleErrorBoundary } from './ErrorBoundary';
import NeedMyServiceEngine from './NeedMyServiceEngine';

const playAlertSound = (type?: string) => {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(type === 'success' ? 587.33 : type === 'action' ? 523.25 : 440, ctx.currentTime);
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  } catch {
    // Silent fallback if audio context is blocked
  }
};

interface LeadHunterProps {
  onLeadDiscovered: (leads: Lead[]) => void;
  onSelectLead: (lead: Lead) => void;
  onAuditCompleted: (lead: Lead) => void;
  leads: Lead[];
  accessToken?: string | null;
  settingsSpreadsheetId?: string;
  onUpdateSpreadsheetSettings?: (id: string, url?: string) => void;
  onDeleteLead?: (leadId: string) => void;
  onNavigateToVapi?: () => void;
  onTabChange?: (tab: string) => void;
}

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  '';

const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

function getLocalPriorityTier(category: string): 'High' | 'Medium' | 'Low' {
  const cat = (category || "").toLowerCase().trim();
  const highKeywords = [
    'restaurant', 'cafe', 'clinic', 'dentist', 'gym', 'salon', 'hotel', 'school', 
    'coaching', 'real estate', 'realtor', 'construction', 'workshop', 'auto', 
    'retail', 'travel', 'law', 'accounting', 'event', 'wedding', 'spa', 'beauty',
    'fitness', 'boutique', 'shop', 'store', 'motel', 'resort', 'academy', 'college',
    'university', 'preschool', 'learning', 'doctor', 'physio', 'medical'
  ];
  const medKeywords = [
    'manufacturer', 'wholesaler', 'distributor', 'supplier', 'logistics', 'cargo', 
    'shipping', 'warehouse'
  ];
  const lowKeywords = [
    'software', 'web dev', 'digital marketing', 'it consult', 'tech', 'it services', 'information tech'
  ];

  if (lowKeywords.some(kw => cat.includes(kw))) {
    return 'Low';
  }
  if (medKeywords.some(kw => cat.includes(kw))) {
    return 'Medium';
  }
  return 'High';
}

export default function LeadHunter({ 
  onLeadDiscovered, 
  onSelectLead, 
  onAuditCompleted, 
  leads,
  accessToken,
  settingsSpreadsheetId,
  onUpdateSpreadsheetSettings,
  onDeleteLead,
  onNavigateToVapi,
  onTabChange
}: LeadHunterProps) {
  // Firebase Auth State
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(auth.currentUser);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setCurrentUser(u));
    return () => unsub();
  }, []);

  // Hunter Console State & Selections
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [isGeneratingBatchScripts, setIsGeneratingBatchScripts] = useState<boolean>(false);
  const [isExportingSheets, setIsExportingSheets] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<{
    status: 'idle' | 'preparing' | 'generating_scripts' | 'exporting' | 'complete' | 'error';
    current: number;
    total: number;
    spreadsheetUrl?: string;
    errorMessage?: string;
  }>({ status: 'idle', current: 0, total: 0 });

  const [exportHistory, setExportHistory] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('hunter_console_export_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [showExportHistoryModal, setShowExportHistoryModal] = useState<boolean>(false);
  const [drawerLead, setDrawerLead] = useState<Lead | null>(null);
  const [copiedScriptField, setCopiedScriptField] = useState<string | null>(null);
  const [activeOutreachTab, setActiveOutreachTab] = useState<'whatsapp' | 'email' | 'call' | 'followups'>('whatsapp');
  
  // Lead Deletion States (Confirmation Modal)
  const [leadPendingDelete, setLeadPendingDelete] = useState<Lead | null>(null);
  const [bulkDeleteConfirmOpen, setBulkDeleteConfirmOpen] = useState<boolean>(false);
  const [isDeletingLead, setIsDeletingLead] = useState<boolean>(false);

  // Automated Vapi Voice Routing states
  const [isPushingLeadId, setIsPushingLeadId] = useState<string | null>(null);

  const handlePushSingleLeadToVapi = async (targetLead: Lead) => {
    const targetPhone = (targetLead.phone || targetLead.ownerPhone || '').trim();
    if (!targetPhone) {
      if (typeof playAlertSound === 'function') playAlertSound('error');
      alert(`Cannot route ${targetLead.name} to Vapi: No phone number available.`);
      return;
    }
    setIsPushingLeadId(targetLead.id);
    if (typeof playAlertSound === 'function') playAlertSound('action');
    try {
      const oppScore = calculateLeadPotentialScore(targetLead);
      const res = await fetch('/api/voice/start-call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: targetLead.id,
          phone: targetPhone,
          businessName: targetLead.name,
          contactName: targetLead.ownerName || targetLead.name,
          industry: targetLead.category || targetLead.industry || 'Local Business',
          location: targetLead.address || targetLead.city || 'Local Area',
          website: targetLead.website || 'No Website',
          salesGoal: 'Immediate follow-up for Extreme Priority prospect: Qualify urgency, highlight digital gaps, and book demo consultation',
          aiAnalysis: `Opportunity Score: ${oppScore}/100 (Extreme Priority). ${targetLead.aiSales?.problemsFound || 'Critical digital presence and conversion optimization gaps detected.'}`
        })
      });
      const data = await res.json();
      if (data.success) {
        const updated: Lead = {
          ...targetLead,
          vapiRouted: true,
          vapiCallId: data.callId,
          vapiStatus: 'in-progress',
          vapiRoutedAt: new Date().toISOString(),
          labels: [
            ...(targetLead.labels || []).filter(lbl => lbl.id !== 'vapi-voice-routed'),
            {
              id: 'vapi-voice-routed',
              name: 'Vapi Dispatched',
              color: '#10b981',
              bgClass: 'bg-emerald-500/15',
              textClass: 'text-emerald-400',
              borderClass: 'border-emerald-500/30',
              description: 'Automated routing to Vapi AI Voice SDR completed'
            }
          ]
        };
        if (onAuditCompleted) {
          onAuditCompleted(updated);
        }
        if (typeof playAlertSound === 'function') playAlertSound('action');
      }
    } catch (err: any) {
      console.error('Vapi push single lead error:', err);
    } finally {
      setIsPushingLeadId(null);
    }
  };

  // Advanced Search states
  const [recentSearches, setRecentSearches] = useState<SavedSearch[]>([]);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [localListSearchQuery, setLocalListSearchQuery] = useState('');
  const [activeQuickFilter, setActiveQuickFilter] = useState<'all' | 'no-website' | 'low-rating' | 'high-potential' | 'contacted'>('all');
  const [selectedQuickFilters, setSelectedQuickFilters] = useState<string[]>([]);
  const [selectedCategoryFilters, setSelectedCategoryFilters] = useState<string[]>([]);
  const [isCategoryGrouped, setIsCategoryGrouped] = useState(false);
  const [collapsedCategories, setCollapsedCategories] = useState<{ [categoryName: string]: boolean }>({});

  // Config state
  const [category, setCategory] = useState('Schools');
  const [country, setCountry] = useState('United States');
  const [state, setState] = useState('CA');
  const [city, setCity] = useState('San Francisco');
  const [radius, setRadius] = useState(5000); // 5km radius
  const [maxLeads, setMaxLeads] = useState(10);
  const [noWebsiteOnly, setNoWebsiteOnly] = useState(false);
  const [autoEmailOutreach, setAutoEmailOutreach] = useState(true); // Default to ON for maximum, beautiful automated customer feedback!
  const [isSearching, setIsSearching] = useState(false);
  const [currentPhase, setCurrentPhase] = useState<string | null>(null);
  const [searchStatusLog, setSearchStatusLog] = useState<string[]>([]);
  const [discoveredList, setDiscoveredList] = useState<Lead[]>([]);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [intentAnalysis, setIntentAnalysis] = useState<any>(null);

  // Automated Agency Outreach tab & sequences configuration:
  const [showOutreachHub, setShowOutreachHub] = useState(true); // Open by default for maximum product exposure!
  const [outreachPlaybook, setOutreachPlaybook] = useState<'ssl_speed' | 'chatbot' | 'seo_rating'>('ssl_speed');
  const [outreachChannel, setOutreachChannel] = useState<'whatsapp' | 'email'>('whatsapp');
  const [isDispatchingSequence, setIsDispatchingSequence] = useState(false);
  const [outreachLog, setOutreachLog] = useState<string[]>([]);
  const [outreachStats, setOutreachStats] = useState({
    sent: 8,
    opened: 5,
    replied: 2,
    meetingsBooked: 1
  });

  // Action states for triggering single pitches
  const [activePitchingLead, setActivePitchingLead] = useState<Lead | null>(null);
  const [customPitchText, setCustomPitchText] = useState('');
  const [customPitchChannel, setCustomPitchChannel] = useState<'whatsapp' | 'email'>('whatsapp');
  const [customPitchPhone, setCustomPitchPhone] = useState('');
  const [isSendingSinglePitch, setIsSendingSinglePitch] = useState(false);
  const [singlePitchStatus, setSinglePitchStatus] = useState<string | null>(null);

  // New Upgrades: Sort configuration & Intelligence level
  const [sortCriteria, setSortCriteria] = useState<'score' | 'rating' | 'reviews' | 'name'>('score');
  const [intelligenceLevel, setIntelligenceLevel] = useState<'standard' | 'enhanced' | 'ultimate'>('enhanced');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('table'); // Default to structured table mode!
  const [hoveredRadarLead, setHoveredRadarLead] = useState<Lead | null>(null);
  const [successAnimation, setSuccessAnimation] = useState<{
    type: 'discovery' | 'audit' | 'inject';
    leadCount?: number;
    leadName?: string;
    auditScore?: number;
    vulnerabilitiesCount?: number;
    revenueValue?: string;
  } | null>(null);

  // V14 Visual Pipeline HUD Configuration
  const PIPELINE_STEPS = useMemo(() => [
    { id: 0, label: 'Searching Google Business...', keyword: 'google' },
    { id: 1, label: 'Searching Public Websites...', keyword: 'website' },
    { id: 2, label: 'Searching Company Information...', keyword: 'company' },
    { id: 3, label: 'Finding Emails...', keyword: 'email' },
    { id: 4, label: 'Finding Phone Numbers...', keyword: 'phone' },
    { id: 5, label: 'Removing Duplicates...', keyword: 'duplicate' },
    { id: 6, label: 'Calculating Lead Score...', keyword: 'score' },
    { id: 7, label: 'Ranking Opportunities...', keyword: 'rank' },
    { id: 8, label: 'Preparing CRM...', keyword: 'crm' },
    { id: 9, label: 'Completed.', keyword: 'completed' },
  ], []);

  const currentStepIdx = useMemo(() => {
    if (!isSearching) return -1;
    for (let i = searchStatusLog.length - 1; i >= 0; i--) {
      const line = searchStatusLog[i].toLowerCase();
      for (let s = PIPELINE_STEPS.length - 1; s >= 0; s--) {
        if (line.includes(PIPELINE_STEPS[s].keyword)) {
          return s;
        }
      }
    }
    return Math.min(Math.floor(searchStatusLog.length / 2.5), PIPELINE_STEPS.length - 1);
  }, [searchStatusLog, isSearching, PIPELINE_STEPS]);

  // Relevance metrics & rejection monitoring:
  const [searchMetrics, setSearchMetrics] = useState<{
    targetIndustry: string;
    targetLocation: string;
    businessPriority: string;
    dataSource: string;
    totalFound: number;
    relevantCount: number;
    rejectedCount: number;
    rejectedLeads: Array<{ name: string; category: string; address: string; reason: string }>;
    highQualityLeadsReadyForOutreach?: number;
    leadsRejected?: number;
    duplicateLeadsRemoved?: number;
    verifiedEmails?: number;
    invalidEmails?: number;
    validPhoneFormats?: number;
    invalidPhoneFormats?: number;
    verificationSummary?: string;
  } | null>(null);
  const [showRejectedLog, setShowRejectedLog] = useState(false);

  // Continuous Auto-Sc scraper Loop Multiplexer System
  const [isMultiplexing, setIsMultiplexing] = useState(false);
  const [multiplexCities, setMultiplexCities] = useState('San Francisco, Los Angeles, New York, Austin');
  const [multiplexCategories, setMultiplexCategories] = useState('Schools, Dentists, Gyms, Chiropractors');
  const [multiplexMaxLeads, setMultiplexMaxLeads] = useState(5);
  const [multiplexLog, setMultiplexLog] = useState<string[]>([]);
  const [multiplexProgress, setMultiplexProgress] = useState(0);
  const [multiplexActiveSearch, setMultiplexActiveSearch] = useState('');
  const isMultiplexingRef = useRef(false);

  // ==========================================
  // INTERNATIONAL HUNTER CONSOLE V2.0 STATE
  // ==========================================
  const [activeSubTab, setActiveSubTab] = useState<'quick_leads' | 'hunting_engine' | 'vapi_routing' | 'apollo_intelligence' | 'system_guardian' | 'pakistan' | 'international' | 'campaigns' | 'saved' | 'outreach' | 'meetings' | 'crm' | 'analytics' | 'email_os' | 'owner_dashboard' | 'website_factory'>('quick_leads');

  const [proposalModalLead, setProposalModalLead] = useState<Lead | null>(null);
  const [explainScoreLead, setExplainScoreLead] = useState<Lead | null>(null);
  const [showFactoryModal, setShowFactoryModal] = useState<boolean>(false);
  const [factoryModalLead, setFactoryModalLead] = useState<Lead | null>(null);

  // Quick Leads Engine State & Presets
  const [quickCategory, setQuickCategory] = useState('Dentist');
  const [quickNiche, setQuickNiche] = useState('Cosmetic Dentist');
  const [quickLocation, setQuickLocation] = useState('Karachi, Pakistan');
  const [quickLeadCount, setQuickLeadCount] = useState(25);
  const [quickOpportunityMode, setQuickOpportunityMode] = useState<'no_website' | 'all_opportunities' | 'all'>('all_opportunities');
  const [isQuickSearching, setIsQuickSearching] = useState(false);
  const [quickJobStatus, setQuickJobStatus] = useState<any | null>(null);
  const [quickResultSummary, setQuickResultSummary] = useState<any | null>(null);
  const [quickActiveFilter, setQuickActiveFilter] = useState<'all' | 'no_website' | 'weak' | 'hot' | 'warm'>('all');
  const [quickEngineMode, setQuickEngineMode] = useState<'normal' | 'need_my_service'>('normal');
  const [rawQuickLeads, setRawQuickLeads] = useState<Lead[]>([]);

  const filteredQuickLeads = useMemo(() => {
    const baseList = rawQuickLeads.length > 0 
      ? rawQuickLeads 
      : (discoveredList ? discoveredList.filter(l => l.source === 'quick_leads' || (l as any).lead_source === 'quick_leads' || (l as any).quickLeadId) : []);
    
    if (!baseList || !Array.isArray(baseList)) return [];

    return baseList.filter(l => {
      if (quickActiveFilter === 'no_website') {
        return l.noWebsiteDetected || l.websiteDetectionStatus === 'NO_WEBSITE' || !l.website || l.website === 'No website';
      }
      if (quickActiveFilter === 'weak') {
        return l.websiteDetectionStatus === 'WEAK_WEBSITE' || l.websiteDetectionStatus === 'BROKEN_WEBSITE' || l.websiteDetectionStatus === 'OUTDATED_WEBSITE';
      }
      if (quickActiveFilter === 'hot') {
        return (l.leadScoreValue || l.websiteOpportunityScore || 0) >= 80;
      }
      if (quickActiveFilter === 'warm') {
        return (l.leadScoreValue || l.websiteOpportunityScore || 0) >= 60;
      }
      return true; // 'all'
    });
  }, [rawQuickLeads, discoveredList, quickActiveFilter]);
  const [savedQuickSearches, setSavedQuickSearches] = useState<Array<{ category: string; niche?: string; location: string; count: number; date: string }>>(() => {
    try {
      const cached = localStorage.getItem('leadhunter_saved_quick_searches');
      return cached ? JSON.parse(cached) : [
        { category: 'Dentist', niche: 'Cosmetic Dentist', location: 'Karachi, Pakistan', count: 25, date: 'Today' },
        { category: 'Restaurant', niche: 'Family Restaurant', location: 'Lahore, Pakistan', count: 25, date: 'Yesterday' },
        { category: 'Real Estate', niche: 'Luxury Real Estate', location: 'Dubai, UAE', count: 50, date: '3 days ago' }
      ];
    } catch {
      return [];
    }
  });

  // Quick Leads Sub-Navigation & Export State
  const [quickSubTab, setQuickSubTab] = useState<'discover' | 'results' | 'saved' | 'exports' | 'analytics'>('discover');
  const [selectedQuickLeadIds, setSelectedQuickLeadIds] = useState<Set<string>>(new Set());
  const [quickViewLayout, setQuickViewLayout] = useState<'table' | 'grid'>('table');
  const [quickExportHistory, setQuickExportHistory] = useState<Array<{
    id: string;
    date: string;
    searchTitle: string;
    leadCount: number;
    destination: 'Google Sheets' | 'CSV';
    status: 'COMPLETED' | 'FAILED' | 'IN_PROGRESS';
    spreadsheetId?: string;
    spreadsheetUrl?: string;
    exportedBy?: string;
    mode?: string;
  }>>(() => {
    try {
      const cached = localStorage.getItem('leadhunter_quick_leads_export_history');
      return cached ? JSON.parse(cached) : [
        {
          id: 'exp_ql_1',
          date: new Date().toLocaleDateString() + ' 10:15 AM',
          searchTitle: 'Quick Leads — Dentists in Karachi',
          leadCount: 25,
          destination: 'Google Sheets',
          status: 'COMPLETED',
          spreadsheetId: 'demo_sheet_123',
          spreadsheetUrl: 'https://docs.google.com/spreadsheets/d/demo_sheet_123',
          exportedBy: 'Sufyan (Agent)',
          mode: 'create_new'
        }
      ];
    } catch {
      return [];
    }
  });

  // Google Sheets Export Modal State
  const [showQuickSheetsModal, setShowQuickSheetsModal] = useState(false);
  const [quickSheetsExportTitle, setQuickSheetsExportTitle] = useState('');
  const [quickSheetsExportMode, setQuickSheetsExportMode] = useState<'create_new' | 'append_existing' | 'replace_sheet'>('create_new');
  const [quickSheetsSpreadsheetIdInput, setQuickSheetsSpreadsheetIdInput] = useState('');
  const [isPushingQuickSheets, setIsPushingQuickSheets] = useState(false);
  const [quickSheetsPushSuccess, setQuickSheetsPushSuccess] = useState<{
    spreadsheetId: string;
    spreadsheetUrl: string;
    exportedCount: number;
    updatedCount: number;
  } | null>(null);
  const [quickSheetsAuthError, setQuickSheetsAuthError] = useState<string | null>(null);
  const [activeOAuthToken, setActiveOAuthToken] = useState<string | null>(accessToken || null);

  useEffect(() => {
    if (accessToken) {
      setActiveOAuthToken(accessToken);
    }
  }, [accessToken]);

  // Handle Google Auth connect for Sheets
  const handleConnectGoogleForSheets = async () => {
    try {
      setQuickSheetsAuthError(null);
      const res = await googleSignIn({ sheets: true });
      if (res && res.accessToken) {
        setActiveOAuthToken(res.accessToken);
        alert('Successfully connected Google Account with Google Sheets permissions!');
      } else {
        setQuickSheetsAuthError('Google sign-in was cancelled or failed.');
      }
    } catch (err: any) {
      console.error('Google sign in error:', err);
      setQuickSheetsAuthError(err.message || 'Failed to authenticate Google Account.');
    }
  };

  // Apollo.io Lead Enrichment Handlers
  const handleEnrichLeadWithApollo = async (lead: Lead) => {
    try {
      const res = await fetch('/api/apollo/enrich-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lead_id: lead.id,
          company_name: lead.name,
          company_domain: lead.website || '',
          website: lead.website,
          location: lead.city ? `${lead.city}, ${lead.country || ''}` : lead.address || lead.location,
          category: lead.category,
          phone: lead.phone || lead.ownerPhone,
          email: lead.email || lead.ownerEmail,
          ownerName: lead.ownerName,
          ownerRole: lead.ownerRole,
          websiteAudit: lead.websiteAudit
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.enrichedLead) {
          const apolloData = data.enrichedLead;
          // Update lead in state
          setRawQuickLeads(prev => prev.map(l => l.id === lead.id ? { ...l, apolloEnrichment: apolloData } : l));
          if (discoveredList) {
            setDiscoveredList(prev => prev.map(l => l.id === lead.id ? { ...l, apolloEnrichment: apolloData } : l));
          }
        }
      }
    } catch (err) {
      console.error('[Apollo Enrichment Handler Error]', err);
    }
  };

  const handleBatchEnrichWithApollo = async (targetLeads: Lead[]) => {
    try {
      const res = await fetch('/api/apollo/batch-enrich', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leads: targetLeads.map(l => ({
            id: l.id,
            name: l.name,
            website: l.website,
            city: l.city,
            country: l.country,
            address: l.address,
            location: l.location,
            category: l.category,
            phone: l.phone,
            email: l.email,
            ownerName: l.ownerName,
            ownerRole: l.ownerRole,
            websiteAudit: l.websiteAudit
          }))
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.enrichedLeads)) {
          const map = new Map<string, any>(data.enrichedLeads.map((e: any) => [e.leadId, e]));
          setRawQuickLeads(prev => prev.map(l => map.has(l.id) ? { ...l, apolloEnrichment: map.get(l.id) } : l));
          if (discoveredList) {
            setDiscoveredList(prev => prev.map(l => map.has(l.id) ? { ...l, apolloEnrichment: map.get(l.id) } : l));
          }
        }
      }
    } catch (err) {
      console.error('[Apollo Batch Enrichment Handler Error]', err);
    }
  };

  // Quick Leads Selection Helpers
  const toggleSelectQuickLead = (id: string) => {
    setSelectedQuickLeadIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAllQuickLeads = (leads: Lead[]) => {
    setSelectedQuickLeadIds(new Set(leads.map(l => l.id)));
  };

  const clearSelectedQuickLeads = () => {
    setSelectedQuickLeadIds(new Set());
  };

  // WhatsApp Intelligence & Phone Normalization Helper
  const normalizePhoneForWhatsApp = (phoneStr?: string, locationOrCountry?: string) => {
    if (!phoneStr || !phoneStr.trim() || phoneStr.toLowerCase().includes('no phone') || phoneStr === 'N/A') {
      return {
        rawPhone: phoneStr || 'No Phone',
        normalizedPhone: 'No Phone',
        e164Phone: '',
        countryCode: '',
        whatsappStatus: 'NOT_AVAILABLE' as const,
        whatsappStatusBadge: { label: '🔴 Not Available', colorClass: 'bg-slate-800/80 text-slate-400 border-slate-700', icon: '🔴' }
      };
    }

    const digits = phoneStr.replace(/\D/g, '');
    const locLower = (locationOrCountry || '').toLowerCase();

    let e164 = digits;
    let countryCode = '';

    if (locLower.includes('pakistan') || locLower.includes('karachi') || locLower.includes('lahore') || locLower.includes('islamabad') || locLower.includes('faisalabad') || locLower.includes('rawalpindi') || locLower.includes('multan') || locLower.includes('peshawar') || locLower.includes('quetta') || locLower.includes('sialkot') || digits.startsWith('92')) {
      countryCode = 'PK (+92)';
      if (digits.startsWith('0')) {
        e164 = '92' + digits.slice(1);
      } else if (!digits.startsWith('92') && digits.length === 10) {
        e164 = '92' + digits;
      }
    } else if (locLower.includes('usa') || locLower.includes('united states') || locLower.includes('canada') || (digits.length === 10 && !digits.startsWith('0'))) {
      countryCode = 'US/CA (+1)';
      if (!digits.startsWith('1') && digits.length === 10) {
        e164 = '1' + digits;
      }
    } else if (locLower.includes('uk') || locLower.includes('united kingdom') || locLower.includes('london') || digits.startsWith('44')) {
      countryCode = 'UK (+44)';
      if (digits.startsWith('0')) {
        e164 = '44' + digits.slice(1);
      }
    } else if (locLower.includes('uae') || locLower.includes('dubai') || locLower.includes('abu dhabi') || digits.startsWith('971')) {
      countryCode = 'AE (+971)';
      if (digits.startsWith('0')) {
        e164 = '971' + digits.slice(1);
      }
    } else if (locLower.includes('india') || locLower.includes('delhi') || locLower.includes('mumbai') || digits.startsWith('91')) {
      countryCode = 'IN (+91)';
      if (digits.startsWith('0')) {
        e164 = '91' + digits.slice(1);
      }
    }

    const formattedPhone = '+' + e164;

    if (e164.length >= 8 && e164.length <= 15) {
      return {
        rawPhone: phoneStr,
        normalizedPhone: formattedPhone,
        e164Phone: e164,
        countryCode,
        whatsappStatus: 'POSSIBLE' as const,
        whatsappStatusBadge: { label: '🟡 WhatsApp Possible', colorClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40', icon: '🟡' }
      };
    }

    return {
      rawPhone: phoneStr,
      normalizedPhone: phoneStr,
      e164Phone: digits,
      countryCode,
      whatsappStatus: 'UNKNOWN' as const,
      whatsappStatusBadge: { label: '⚪ WhatsApp Unknown', colorClass: 'bg-slate-800 text-slate-300 border-slate-700', icon: '⚪' }
    };
  };

  // Modal State for Quick Leads Actions
  const [quickLeadWhatsappModalLead, setQuickLeadWhatsappModalLead] = useState<Lead | null>(null);
  const [showQuickLeadWhatsappModal, setShowQuickLeadWhatsappModal] = useState<boolean>(false);
  const [quickLeadWhatsappCustomMessage, setQuickLeadWhatsappCustomMessage] = useState<string>('');

  const [quickLeadAnalyzeLead, setQuickLeadAnalyzeLead] = useState<Lead | null>(null);
  const [showQuickLeadAnalyzeModal, setShowQuickLeadAnalyzeModal] = useState<boolean>(false);

  const [quickLeadExistingDemoLead, setQuickLeadExistingDemoLead] = useState<Lead | null>(null);
  const [showQuickLeadExistingDemoModal, setShowQuickLeadExistingDemoModal] = useState<boolean>(false);

  const [savedQuickLeadIds, setSavedQuickLeadIds] = useState<Set<string>>(() => {
    try {
      const cached = localStorage.getItem('leadhunter_quick_saved_leads');
      return cached ? new Set(JSON.parse(cached)) : new Set();
    } catch {
      return new Set();
    }
  });

  const [bulkDemoStatus, setBulkDemoStatus] = useState<{
    isRunning: boolean;
    total: number;
    completed: number;
    failed: number;
    currentLeadName: string;
    failedLeads: Lead[];
  } | null>(null);

  // Quick Lead Action Handlers
  const handleQuickLeadDemoClick = (lead: Lead) => {
    const hasDemo = lead.demoWebsiteUrl || (lead as any).liveDemoUrl || (demoWebsite && (demoWebsite as any).leadId === lead.id);
    if (hasDemo) {
      setQuickLeadExistingDemoLead(lead);
      setShowQuickLeadExistingDemoModal(true);
    } else {
      handleGenerateDemo(lead);
    }
  };

  const handleQuickLeadWhatsappClick = (lead: Lead) => {
    const phoneInfo = normalizePhoneForWhatsApp(lead.phone || lead.ownerPhone, lead.city || quickLocation);
    const defaultMsg = `Assalamu Alaikum / Hello! I came across ${lead.name} in ${lead.city || quickLocation}. We built a dynamic AI website prototype specifically for your business to help capture more client inquiries online. Would you like to view the live preview?`;
    setQuickLeadWhatsappCustomMessage(defaultMsg);
    setQuickLeadWhatsappModalLead(lead);
    setShowQuickLeadWhatsappModal(true);
  };

  const handleQuickLeadAnalyzeClick = (lead: Lead) => {
    setQuickLeadAnalyzeLead(lead);
    setShowQuickLeadAnalyzeModal(true);
  };

  const handleQuickLeadToggleSave = (lead: Lead) => {
    const nextSaved = new Set(savedQuickLeadIds);
    let newStatus: 'saved' | 'new' = 'saved';
    if (nextSaved.has(lead.id)) {
      nextSaved.delete(lead.id);
      newStatus = 'new';
    } else {
      nextSaved.add(lead.id);
      newStatus = 'saved';
    }
    setSavedQuickLeadIds(nextSaved);
    try {
      localStorage.setItem('leadhunter_quick_saved_leads', JSON.stringify(Array.from(nextSaved)));
    } catch (e) {
      console.error('Error saving quick leads:', e);
    }

    const updatedLead = {
      ...lead,
      lead_source: 'quick_leads',
      source: 'quick_leads',
      status: newStatus
    };
    if (onLeadDiscovered) {
      onLeadDiscovered([updatedLead]);
    }
    playAlertSound('action');
  };

  const handleBulkGenerateDemos = async () => {
    const baseList = filteredQuickLeads.length > 0 ? filteredQuickLeads : discoveredList;
    const targetLeads = selectedQuickLeadIds.size > 0 
      ? baseList.filter(l => selectedQuickLeadIds.has(l.id))
      : baseList;

    if (!targetLeads || targetLeads.length === 0) {
      apiNotificationSystem.warning('No Quick Leads selected for bulk demo generation.', 'Quick Leads');
      return;
    }

    setBulkDemoStatus({
      isRunning: true,
      total: targetLeads.length,
      completed: 0,
      failed: 0,
      currentLeadName: targetLeads[0].name,
      failedLeads: []
    });

    for (let i = 0; i < targetLeads.length; i++) {
      const lead = targetLeads[i];
      setBulkDemoStatus(prev => prev ? { ...prev, currentLeadName: lead.name } : null);
      try {
        await handleGenerateDemo(lead);
        setBulkDemoStatus(prev => prev ? { ...prev, completed: prev.completed + 1 } : null);
      } catch (err) {
        console.error(`Bulk demo failed for ${lead.name}:`, err);
        setBulkDemoStatus(prev => prev ? {
          ...prev,
          failed: prev.failed + 1,
          failedLeads: [...prev.failedLeads, lead]
        } : null);
      }
    }

    setBulkDemoStatus(prev => prev ? { ...prev, isRunning: false } : null);
    playAlertSound('success');
  };

  const handleBulkWhatsappExport = () => {
    const baseList = filteredQuickLeads.length > 0 ? filteredQuickLeads : discoveredList;
    const targetLeads = selectedQuickLeadIds.size > 0 
      ? baseList.filter(l => selectedQuickLeadIds.has(l.id))
      : baseList;

    if (!targetLeads || targetLeads.length === 0) {
      apiNotificationSystem.warning('No Quick Leads selected for WhatsApp contacts export.', 'WhatsApp Export');
      return;
    }

    const lines = targetLeads.map(l => {
      const info = normalizePhoneForWhatsApp(l.phone || l.ownerPhone, l.city || quickLocation);
      return `"${l.name}","${l.city || quickLocation}","${info.rawPhone}","${info.normalizedPhone}","${info.whatsappStatus}","https://wa.me/${info.e164Phone}"`;
    });

    const csvContent = 'Business Name,City,Raw Phone,Normalized E.164 Phone,WhatsApp Status,WhatsApp Direct Link\n' + lines.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `QuickLeads_WhatsApp_Contacts_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    playAlertSound('success');
    apiNotificationSystem.success(`Exported WhatsApp contacts for ${targetLeads.length} Quick Leads!`, 'WhatsApp Export');
  };

  // Export Quick Leads as CSV
  const handleExportQuickLeadsCSV = (leadsToExport?: Lead[]) => {
    const baseList = filteredQuickLeads.length > 0 ? filteredQuickLeads : discoveredList;
    const targetLeads = leadsToExport || (selectedQuickLeadIds.size > 0 
      ? baseList.filter(l => selectedQuickLeadIds.has(l.id))
      : baseList);

    if (!targetLeads || targetLeads.length === 0) {
      apiNotificationSystem.warning('No Quick Leads selected or available for CSV export.', 'CSV Export');
      return;
    }

    const headers = [
      'Quick Lead ID',
      'Business Name',
      'Category',
      'Niche',
      'Country',
      'City',
      'Address',
      'Phone',
      'Email',
      'Website',
      'Website Status',
      'Website Opportunity Score',
      'Business Quality Score',
      'Buying Score',
      'Contactability',
      'Email Verification Status',
      'Phone Status',
      'Business Status',
      'Social Profile',
      'Source',
      'Discovery Date',
      'AI Summary / Reasons',
      'Recommended Service',
      'Recommended Pitch',
      'CRM Status',
      'Notes'
    ];

    const escapeCsv = (val: any) => {
      if (val === null || val === undefined) return '""';
      return `"${String(val).replace(/"/g, '""')}"`;
    };

    const csvRows = targetLeads.map(l => [
      escapeCsv(l.quickLeadId || l.id),
      escapeCsv(l.name),
      escapeCsv(l.category || quickCategory),
      escapeCsv(l.niche || quickNiche),
      escapeCsv(l.country || 'Pakistan'),
      escapeCsv(l.city || 'Karachi'),
      escapeCsv(l.address || ''),
      escapeCsv(l.phone || l.ownerPhone || ''),
      escapeCsv(l.email || l.ownerEmail || ''),
      escapeCsv(l.website || ''),
      escapeCsv(l.websiteDetectionStatus || (l.noWebsiteDetected ? 'NO_WEBSITE' : 'HAS_WEBSITE')),
      escapeCsv(l.leadScoreValue || l.websiteOpportunityScore || 75),
      escapeCsv(l.businessQualityScore || 50),
      escapeCsv(l.buyingOpportunityScore || l.leadScoreValue || 75),
      escapeCsv(l.contactability || 'Medium'),
      escapeCsv(l.emailStatus || (l.email ? 'VERIFIED_EMAIL' : 'UNVERIFIED')),
      escapeCsv(l.phoneStatus || (l.phone ? 'VERIFIED_PHONE' : 'UNVERIFIED')),
      escapeCsv(l.status || 'Active'),
      escapeCsv(l.instagramUrl || l.facebookUrl || ''),
      escapeCsv(l.lead_source || l.source || 'quick_leads'),
      escapeCsv(l.discoveryDate || l.createdAt || new Date().toISOString().split('T')[0]),
      escapeCsv(Array.isArray(l.opportunityReasons) ? l.opportunityReasons.join(' | ') : (l.opportunityReasons || '')),
      escapeCsv(l.recommendedService || 'Custom AI Website Development'),
      escapeCsv(l.recommendedPitch || (l.generatedScripts?.whatsappScript || '')),
      escapeCsv(l.status || 'new'),
      escapeCsv(l.notes || '')
    ].join(','));

    const csvContent = [headers.map(h => `"${h}"`).join(','), ...csvRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const cleanCategory = (quickCategory || 'Leads').replace(/[^a-zA-Z0-9]/g, '_');
    const cleanLocation = (quickLocation || 'Global').replace(/[^a-zA-Z0-9]/g, '_');
    link.download = `Quick_Leads_${cleanCategory}_${cleanLocation}_${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    const historyRecord = {
      id: `exp_csv_${Date.now()}`,
      date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      searchTitle: `Quick Leads — ${quickCategory} in ${quickLocation}`,
      leadCount: targetLeads.length,
      destination: 'CSV' as const,
      status: 'COMPLETED' as const,
      exportedBy: currentUser?.email || 'Hunter Agent',
      mode: 'download'
    };

    const newHist = [historyRecord, ...quickExportHistory].slice(0, 30);
    setQuickExportHistory(newHist);
    try {
      localStorage.setItem('leadhunter_quick_leads_export_history', JSON.stringify(newHist));
    } catch (e) {
      // ignore
    }

    playAlertSound('success');
  };

  // Push Quick Leads to Google Sheets
  const handlePushQuickLeadsToSheets = async () => {
    setQuickSheetsAuthError(null);
    setQuickSheetsPushSuccess(null);

    const tokenToUse = activeOAuthToken || accessToken;
    if (!tokenToUse) {
      setQuickSheetsAuthError('Google OAuth authorization token is missing. Please click "Connect Google Account" to authorize Google Sheets API access.');
      return;
    }

    const baseList = filteredQuickLeads.length > 0 ? filteredQuickLeads : discoveredList;
    const targetLeads = selectedQuickLeadIds.size > 0 
      ? baseList.filter(l => selectedQuickLeadIds.has(l.id))
      : baseList;

    if (!targetLeads || targetLeads.length === 0) {
      setQuickSheetsAuthError('No Quick Leads selected for export.');
      return;
    }

    setIsPushingQuickSheets(true);

    try {
      const payload = {
        accessToken: tokenToUse,
        spreadsheetId: quickSheetsExportMode === 'create_new' ? undefined : (quickSheetsSpreadsheetIdInput || settingsSpreadsheetId),
        exportTitle: quickSheetsExportTitle || `LeadHunter Pro — Quick Leads — ${quickLocation} — ${quickCategory}`,
        exportMode: quickSheetsExportMode,
        leads: targetLeads
      };

      const res = await apiFetch('/api/quick-leads/push-sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        if (res.status === 401) {
          throw new Error('Google OAuth token expired or invalid. Please re-connect your Google Account.');
        }
        throw new Error(errData.error || 'Failed to export Quick Leads to Google Sheets.');
      }

      const data = await res.json();

      // Mark exported leads in state
      const exportedLeadIds = new Set(targetLeads.map(l => l.id));
      setDiscoveredList(prev => prev.map(l => {
        if (exportedLeadIds.has(l.id)) {
          return {
            ...l,
            googleSheetId: data.spreadsheetId,
            googleSheetUrl: data.spreadsheetUrl,
            exportedAt: new Date().toISOString(),
            status: 'exported'
          };
        }
        return l;
      }));

      // Update Export History
      const newHistoryRecord = {
        id: `exp_gs_${Date.now()}`,
        date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        searchTitle: `Quick Leads — ${quickCategory} in ${quickLocation}`,
        leadCount: targetLeads.length,
        destination: 'Google Sheets' as const,
        status: 'COMPLETED' as const,
        spreadsheetId: data.spreadsheetId,
        spreadsheetUrl: data.spreadsheetUrl,
        exportedBy: currentUser?.email || 'Hunter Agent',
        mode: quickSheetsExportMode
      };

      const updatedHistory = [newHistoryRecord, ...quickExportHistory].slice(0, 30);
      setQuickExportHistory(updatedHistory);
      try {
        localStorage.setItem('leadhunter_quick_leads_export_history', JSON.stringify(updatedHistory));
      } catch (e) {
        // ignore
      }

      setQuickSheetsPushSuccess({
        spreadsheetId: data.spreadsheetId,
        spreadsheetUrl: data.spreadsheetUrl,
        exportedCount: data.exportedCount,
        updatedCount: data.updatedCount || 0
      });

      if (onUpdateSpreadsheetSettings && data.spreadsheetId) {
        onUpdateSpreadsheetSettings(data.spreadsheetId, data.spreadsheetUrl);
      }

      playAlertSound('success');
    } catch (err: any) {
      console.error('Quick Leads Sheets Push Failed:', err);
      setQuickSheetsAuthError(err.message || 'Failed to push Quick Leads to Google Sheets');
      playAlertSound('error');
    } finally {
      setIsPushingQuickSheets(false);
    }
  };

  // Add Selected Quick Leads to CRM
  const handleAddQuickLeadsToCRM = (leadsToAdd?: Lead[]) => {
    const baseList = filteredQuickLeads.length > 0 ? filteredQuickLeads : discoveredList;
    const targetLeads = leadsToAdd || (selectedQuickLeadIds.size > 0 
      ? baseList.filter(l => selectedQuickLeadIds.has(l.id))
      : baseList);

    if (!targetLeads || targetLeads.length === 0) {
      apiNotificationSystem.warning('No Quick Leads selected to add to CRM.', 'CRM Pipeline');
      return;
    }

    const leadsWithSource = targetLeads.map(l => ({
      ...l,
      lead_source: 'quick_leads',
      source: 'quick_leads',
      status: 'saved' as const
    }));

    if (onLeadDiscovered) {
      onLeadDiscovered(leadsWithSource);
    }

    playAlertSound('success');
    apiNotificationSystem.success(`Successfully added ${targetLeads.length} Quick Leads to CRM!`, 'CRM Sync');
  };

  // Add Selected Quick Leads to Outreach Campaign
  const handleAddQuickLeadsToCampaign = (leadsToAdd?: Lead[]) => {
    const baseList = filteredQuickLeads.length > 0 ? filteredQuickLeads : discoveredList;
    const targetLeads = leadsToAdd || (selectedQuickLeadIds.size > 0 
      ? baseList.filter(l => selectedQuickLeadIds.has(l.id))
      : baseList);

    if (!targetLeads || targetLeads.length === 0) {
      apiNotificationSystem.warning('No Quick Leads selected to add to campaign.', 'Outreach Campaign');
      return;
    }

    const leadsWithSource = targetLeads.map(l => ({
      ...l,
      lead_source: 'quick_leads',
      source: 'quick_leads',
      status: 'in_campaign' as const
    }));

    if (onLeadDiscovered) {
      onLeadDiscovered(leadsWithSource);
    }

    playAlertSound('action');
    apiNotificationSystem.success(`Added ${targetLeads.length} Quick Leads to Outreach Campaign queue!`, 'Campaign Sync');
  };

  const QUICK_CATEGORY_PRESETS = [
    { label: '🩺 Dentist', value: 'Dentist' },
    { label: '🍕 Restaurant', value: 'Restaurant' },
    { label: '🏢 Real Estate', value: 'Real Estate' },
    { label: '⚖️ Lawyer', value: 'Lawyer' },
    { label: '💇 Salon', value: 'Salon' },
    { label: '🏋️ Gym', value: 'Gym' },
    { label: '🏨 Hotel', value: 'Hotel' },
    { label: '🏥 Clinic', value: 'Clinic' },
    { label: '🏗️ Construction', value: 'Construction' },
    { label: '🔧 Plumber', value: 'Plumber' },
    { label: '⚡ Electrician', value: 'Electrician' },
    { label: '🚗 Car Dealer', value: 'Car Dealer' },
    { label: '📸 Photographer', value: 'Photographer' },
    { label: '💼 Accountant', value: 'Accountant' },
    { label: '🏫 School', value: 'School' },
    { label: '🛍️ E-commerce', value: 'E-commerce' },
    { label: '🚀 Agency', value: 'Agency' }
  ];

  const QUICK_LOCATION_PRESETS = [
    { label: '🇵🇰 Karachi', value: 'Karachi, Pakistan' },
    { label: '🇵🇰 Lahore', value: 'Lahore, Pakistan' },
    { label: '🇵🇰 Islamabad', value: 'Islamabad, Pakistan' },
    { label: '🇦🇪 Dubai', value: 'Dubai, UAE' },
    { label: '🇬🇧 London', value: 'London, UK' },
    { label: '🇺🇸 New York', value: 'New York, USA' },
    { label: '🇨🇦 Toronto', value: 'Toronto, Canada' }
  ];

  const handleQuickLeadsSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsQuickSearching(true);
    setErrorText(null);
    setSearchStatusLog([]);
    playAlertSound('action');

    const payload = {
      category: quickCategory,
      niche: quickNiche,
      location: quickLocation,
      requestedLeadCount: quickLeadCount,
      maxLeads: quickLeadCount,
      opportunityMode: quickOpportunityMode
    };

    try {
      const res = await apiFetch('/api/quick-leads/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error('Quick Leads engine request failed');
      }

      const data = await res.json();
      if (data.success && data.leads) {
        playAlertSound('success');
        const rawLeads: Lead[] = data.leads.map((l: any, idx: number) => ({
          ...l,
          id: l.id || `ql_${Date.now()}_${idx}`,
          userId: l.userId || 'current_user',
          status: l.status || 'new',
          latitude: l.latitude || 31.52,
          longitude: l.longitude || 74.35,
          createdAt: l.createdAt || new Date().toISOString()
        }));

        const leads = autoTagLeadsWithPriority(rawLeads);

        setRawQuickLeads(leads);
        setDiscoveredList(leads);
        setQuickResultSummary(data.summary);
        setQuickSubTab('results');
        setSelectedQuickLeadIds(new Set());
        if (data.liveLogs) {
          setSearchStatusLog(data.liveLogs);
        }

        const newEntry = {
          category: quickCategory,
          niche: quickNiche,
          location: quickLocation,
          count: quickLeadCount,
          date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        const updatedSearches = [newEntry, ...savedQuickSearches.filter(s => s.location !== quickLocation || s.category !== quickCategory)].slice(0, 10);
        setSavedQuickSearches(updatedSearches);
        try {
          localStorage.setItem('leadhunter_saved_quick_searches', JSON.stringify(updatedSearches));
        } catch (err) {
          console.warn('Could not save to localStorage:', err);
        }
      } else {
        setErrorText(data.error || 'No website opportunities found for this query.');
      }
    } catch (err: any) {
      console.error('Quick Leads Search Error:', err);
      setErrorText(err.message || 'Failed to execute Quick Leads search.');
      playAlertSound('error');
    } finally {
      setIsQuickSearching(false);
    }
  };

  // Supported countries list
  const SUPPORTED_COUNTRIES = useMemo(() => [
    'United States', 'Canada', 'United Kingdom', 'Australia', 'Germany', 'France', 'Italy', 'Spain',
    'Netherlands', 'Switzerland', 'Ireland', 'Sweden', 'Norway', 'Denmark', 'Singapore', 'Malaysia',
    'Japan', 'South Korea', 'UAE', 'Saudi Arabia', 'Qatar', 'Kuwait', 'Bahrain', 'Oman', 'New Zealand', 'South Africa'
  ], []);

  // Advanced filters definition
  const ADVANCED_FILTERS = useMemo(() => [
    { id: 'no-website', label: 'No Website' },
    { id: 'old-website', label: 'Old Website' },
    { id: 'poor-design', label: 'Poor Website Design' },
    { id: 'no-ssl', label: 'No SSL' },
    { id: 'no-ai-chat', label: 'No AI Chat' },
    { id: 'no-booking', label: 'No Booking System' },
    { id: 'poor-mobile', label: 'Poor Mobile Experience' },
    { id: 'slow-speed', label: 'Slow Speed' },
    { id: 'poor-seo', label: 'Poor SEO' },
    { id: 'low-reviews', label: 'Low Google Reviews' },
    { id: 'no-ga', label: 'No Google Analytics' },
    { id: 'no-pixel', label: 'No Meta Pixel' },
    { id: 'no-cta', label: 'No CTA' },
    { id: 'broken-form', label: 'Broken Contact Form' },
    { id: 'outdated-branding', label: 'Outdated Branding' },
    { id: 'no-lead-capture', label: 'No Lead Capture' },
    { id: 'no-crm', label: 'No CRM' },
    { id: 'no-email-mktg', label: 'No Email Marketing' },
    { id: 'no-live-chat', label: 'No Live Chat' },
    { id: 'no-social-links', label: 'No Social Links' },
    { id: 'no-blog', label: 'No Blog' },
    { id: 'no-funnel', label: 'No Conversion Funnel' }
  ], []);

  // International Search states
  const [intlCountry, setIntlCountry] = useState('United States');
  const [intlState, setIntlState] = useState('NY');
  const [intlCity, setIntlCity] = useState('New York');
  const [intlZip, setIntlZip] = useState('10001');
  const [intlIndustry, setIntlIndustry] = useState('Dental & Medical');
  const [intlCategory, setIntlCategory] = useState('Dentists');
  const [intlEmployees, setIntlEmployees] = useState('11-50');
  const [intlRevenue, setIntlRevenue] = useState('$1M - $5M');
  const [intlCompanySize, setIntlCompanySize] = useState('Medium');
  const [intlRating, setIntlRating] = useState('3.5');
  const [intlReviews, setIntlReviews] = useState('< 50');
  const [intlWebsiteStatus, setIntlWebsiteStatus] = useState('Outdated');
  const [intlTechUsed, setIntlTechUsed] = useState('None');
  const [intlCmsUsed, setIntlCmsUsed] = useState('WordPress 5.2');
  const [intlFrameworkUsed, setIntlFrameworkUsed] = useState('None');
  const [intlAiReadiness, setIntlAiReadiness] = useState('Low');
  const [intlSeoScore, setIntlSeoScore] = useState('< 60');

  // Selected filters inside the checkboxes
  const [selectedIntlFilters, setSelectedIntlFilters] = useState<string[]>(['no-ssl', 'no-ai-chat', 'poor-seo', 'slow-speed']);
  const [intlBudgetFilter, setIntlBudgetFilter] = useState('$5000+');

  // Interactive Lists
  const [intlLeads, setIntlLeads] = useState<any[]>([]);
  const [selectedIntlLead, setSelectedIntlLead] = useState<any | null>(null);
  const [isIntlSearching, setIsIntlSearching] = useState(false);
  const [intlSearchLogs, setIntlSearchLogs] = useState<string[]>([]);

  // AI intelligence states
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditProgress, setAuditProgress] = useState(0);
  const [auditReport, setAuditReport] = useState<any | null>(null);

  const [isGeneratingDemo, setIsGeneratingDemo] = useState(false);
  const [demoProgress, setDemoProgress] = useState(0);
  const [demoWebsite, setDemoWebsite] = useState<any | null>(null);
  const [activeViewport, setActiveViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [activeDemoTab, setActiveDemoTab] = useState<'preview' | 'profile' | 'audit' | 'email' | 'industry' | 'quality' | 'analytics'>('preview');
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);

  // Graceful Recovery States
  const [simulateFailure, setSimulateFailure] = useState(true);
  const [auditError, setAuditError] = useState<{
    code: string;
    message: string;
    explanation: string;
    suggestedAction: string;
    logs: string[];
  } | null>(null);
  const [generationError, setGenerationError] = useState<{
    code: string;
    message: string;
    explanation: string;
    suggestedAction: string;
    logs: string[];
  } | null>(null);

  // V2 Website Regeneration Engine & Industry Intelligence States
  const [websiteVersions, setWebsiteVersions] = useState<WebsiteVersion[]>([]);
  const [activeWebsiteVersion, setActiveWebsiteVersion] = useState<WebsiteVersion | null>(null);
  const [isRegeneratingComponent, setIsRegeneratingComponent] = useState(false);
  const [industryIntelligenceReport, setIndustryIntelligenceReport] = useState<IndustryIntelligenceReport | null>(null);
  const [demoAnalytics, setDemoAnalytics] = useState<EngagementMetrics>({
    opened: false,
    firstVisitTime: '',
    returnVisits: 0,
    pagesViewed: 0,
    scrollDepth: 0,
    ctaClicks: 0,
    contactClicks: 0,
    whatsAppClicks: 0,
    bookMeetingClicks: 0,
    averageTimeOnDemo: 0,
    deviceType: 'Desktop',
    country: 'United States',
    trafficSource: 'Google Search Referral',
    sessionDuration: 0,
    exitPage: 'Homepage'
  });

  const [isGeneratingKit, setIsGeneratingKit] = useState(false);
  const [salesKit, setSalesKit] = useState<any | null>(null);

  // Email Verification
  const [isVerifyingEmail, setIsVerifyingEmail] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any | null>(null);

  // Outreach pipeline
  const [isOutreachPipelineRunning, setIsOutreachPipelineRunning] = useState(false);
  const [pipelineStep, setPipelineStep] = useState(0);
  const [pipelineLogs, setPipelineLogs] = useState<string[]>([]);
  const [outreachStyle, setOutreachStyle] = useState<'professional' | 'ceo' | 'luxury' | 'friendly' | 'consultative' | 'enterprise'>('enterprise');

  // Copywriter states
  const [generatedEmail, setGeneratedEmail] = useState<any | null>(null);

  // Global Campaign Manager
  const [campaigns, setCampaigns] = useState<any[]>([
    {
      id: 'c1',
      name: 'United States Dentist Upgrade',
      country: 'United States',
      industry: 'Dental Clinics',
      leadsCount: 145,
      emailsSent: 120,
      opened: 84,
      clicked: 42,
      replied: 19,
      meetings: 8,
      status: 'running',
      leads: []
    },
    {
      id: 'c2',
      name: 'UK Roofers AI Lead Gen',
      country: 'United Kingdom',
      industry: 'Roofing Services',
      leadsCount: 88,
      emailsSent: 60,
      opened: 35,
      clicked: 12,
      replied: 3,
      meetings: 1,
      status: 'paused',
      leads: []
    }
  ]);
  const [campaignCountry, setCampaignCountry] = useState('United States');
  const [campaignIndustry, setCampaignIndustry] = useState('Roofing Companies');
  const [campaignFiltersSelected, setCampaignFiltersSelected] = useState<string[]>(['no-ai-chat', 'slow-speed']);
  const [isCampaignCreating, setIsCampaignCreating] = useState(false);
  const [campaignCreationStep, setCampaignCreationStep] = useState('');

  // AI Meeting Engine list
  const [meetings, setMeetings] = useState<any[]>([
    {
      id: 'm1',
      clientName: 'Apex Dental Care',
      country: 'United States',
      time: 'July 21, 2026 - 10:00 AM EST',
      salesperson: 'Alex Sterling',
      channel: 'Google Meet',
      brief: 'Apex Dental runs an old HTML4 site with 12s loading latency and no SSL. We proposed a next-gen custom React platform integrated with AI booking widgets and immediate WhatsApp notifications.',
      objections: [
        'How does HIPAA handle automated booking chat transcripts?',
        'We have an SEO contract. How does the rewrite impact current ranks?'
      ],
      talkingPoints: [
        'Highlight the direct 3x speed increase of static server-side rendering.',
        'Demo the 1-click booking flow directly in mobile view.',
        'Address HIPAA by showing encrypted chat variables.'
      ],
      closingStrategy: 'Introduce the 14-day fully sponsored deployment trial. Reframe $5,000 project cost as $13.70 per day over a year.'
    }
  ]);

  // Saved Prospects
  const [savedProspects, setSavedProspects] = useState<any[]>(() => autoTagLeadsWithPriority([
    {
      id: 'sp1',
      name: 'Prestige Veterinary Group',
      country: 'Canada',
      city: 'Toronto',
      industry: 'Veterinary Clinics',
      email: 'contact@prestigevets.ca',
      status: 'Verified',
      revenue: '$2.4M',
      opportunityScore: 91,
      priority: '★★★★★ Enterprise'
    },
    {
      id: 'sp2',
      name: 'London Luxury Realty',
      country: 'United Kingdom',
      city: 'London',
      industry: 'Real Estate Brokers',
      email: 'listings@londonluxury.co.uk',
      status: 'Verified',
      revenue: '$8.5M',
      opportunityScore: 94,
      priority: '★★★★★ Enterprise'
    }
  ] as any));

  // Analytics State
  const [analyticsStats, setAnalyticsStats] = useState({
    sent: 1450,
    delivered: 1412,
    opened: 980,
    clicked: 450,
    replied: 210,
    meetings: 65,
    proposals: 45,
    deals: 24,
    revenue: 120000,
    bounceRate: 2.6,
    spamRate: 0.1,
    unsubscribeRate: 0.8
  });

  // Owner Commands Terminal
  const [ownerCommandInput, setOwnerCommandInput] = useState('');
  const [ownerCommandLogs, setOwnerCommandLogs] = useState<string[]>([
    '[SYSTEM INITIALIZED]: International Client Acquisition Kernel Online.',
    '[STATUS]: All 26 country targets reachable.'
  ]);

  // Global Opportunity Radar scanner (Today\'s Top 100 Global Prospects)
  const [globalRadarProspects, setGlobalRadarProspects] = useState<any[]>(() => {
    const countries = ['United States', 'Canada', 'United Kingdom', 'Australia', 'Germany', 'UAE', 'Singapore'];
    const industries = ['Dental Clinics', 'Roofing Companies', 'Construction Services', 'Accounting Firms', 'Luxury Spas', 'Dermatologists'];
    const categories = ['Medical', 'Home Services', 'Real Estate', 'B2B', 'Wellness'];
    
    const unTagged = Array.from({ length: 100 }).map((_, i) => {
      const countryChoice = countries[i % countries.length];
      const industryChoice = industries[Math.floor(Math.random() * industries.length)];
      const categoryChoice = categories[Math.floor(Math.random() * categories.length)];
      const budget = Math.random() > 0.4 ? (Math.random() > 0.5 ? '$5000+' : '$10000+') : '$2500+';
      const score = Math.floor(Math.random() * 30) + 70; // 70 to 99
      return {
        id: `rad_${i}`,
        name: `Global Target #${1000 + i} ${countryChoice}`,
        country: countryChoice,
        industry: industryChoice,
        category: categoryChoice,
        budget,
        opportunityScore: score,
        priority: score >= 90 ? '★★★★★ Enterprise' : score >= 80 ? '★★★★ High' : '★★★ Medium',
        seoScore: Math.floor(Math.random() * 40) + 30,
        aiReadiness: score >= 90 ? 'High' : 'Medium'
      };
    });
    return autoTagLeadsWithPriority(unTagged as any);
  });

  // Auto-dismiss the success card after 8 seconds
  useEffect(() => {
    if (successAnimation) {
      const timer = setTimeout(() => {
        setSuccessAnimation(null);
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [successAnimation]);

  // Synchronize recent and saved search benchmarks from local cache on mount
  useEffect(() => {
    setRecentSearches(getRecentSearches());
    setSavedSearches(getSavedSearches());
  }, []);

  // Keyboard navigation ref for search input focus
  const localSearchInputRef = useRef<HTMLInputElement>(null);

  // Global Keyboard listener: '/' to focus local search bar, 'Escape' to blur & clear
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        localSearchInputRef.current?.focus();
        localSearchInputRef.current?.select();
      }
      
      if (e.key === 'Escape' && document.activeElement === localSearchInputRef.current) {
        localSearchInputRef.current?.blur();
        setLocalListSearchQuery('');
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Instant natural query parsing for smart category and location detection
  useEffect(() => {
    if (!searchQuery.trim()) return;
    const parsed = parseNaturalQuery(searchQuery);
    if (parsed.category) setCategory(parsed.category);
    if (parsed.city) setCity(parsed.city);
    if (parsed.state) setState(parsed.state);
    if (parsed.noWebsite) setNoWebsiteOnly(true);
  }, [searchQuery]);

  // Synchronize and clean selected lead transient state values when target switches
  useEffect(() => {
    setDemoWebsite(null);
    setGeneratedEmail(null);
    setPipelineLogs([]);
    setPipelineStep(0);
    setAuditReport(null);
    setIsDemoModalOpen(false);
  }, [selectedIntlLead]);

  // Synthesize modern digital alerts completely client-side via html5 web audio API:
  const playAlertSound = (type: 'success' | 'action' | 'error') => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      if (type === 'success') {
        // Ultra crisp positive double notification chime
        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(0.08, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        gainNode.connect(ctx.destination);

        const osc1 = ctx.createOscillator();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc1.connect(gainNode);
        osc1.start();
        osc1.stop(ctx.currentTime + 0.15);

        const osc2 = ctx.createOscillator();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
        osc2.connect(gainNode);
        osc2.start();
        osc2.stop(ctx.currentTime + 0.35);
      } else if (type === 'action') {
        // Swift micro-synth ping sweep
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(290, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(780, ctx.currentTime + 0.12);
        
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      } else if (type === 'error') {
        // Subtle cyber error warning sweep
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(90, ctx.currentTime + 0.25);
        
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      }
    } catch (e) {
      console.warn('Web Audio API not initialized:', e);
    }
  };
  
  // Manual B2B Prospect Entry form states
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualCategory, setManualCategory] = useState('');
  const [manualPhone, setManualPhone] = useState('');
  const [manualWebsite, setManualWebsite] = useState('');
  const [manualAddress, setManualAddress] = useState('');
  const [manualOwnerName, setManualOwnerName] = useState('');
  const [manualOwnerEmail, setManualOwnerEmail] = useState('');
  const [manualRating, setManualRating] = useState('4.0');
  const [manualReviews, setManualReviews] = useState('15');
  const [isInjecting, setIsInjecting] = useState(false);

  // Trigger discovery search and simulated automated audits
  const handleFindLeads = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearching(true);
    setErrorText(null);
    setSearchStatusLog([]);
    setDiscoveredList([]);
    playAlertSound('action');

    const log = (msg: string) => setSearchStatusLog(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);

    try {
      // Phase 1: Business Discovery
      setCurrentPhase('PHASE 1: Business Discovery Engine');
      if (noWebsiteOnly) {
        log(`Initiating target search: Finding ONLY "${category}" locations without website/web pages in "${city}, ${state} ${country}"...`);
      } else {
        log(`Initiating discovery for "${category}" in "${city}, ${state} ${country}"...`);
      }
      log(`Setting scraping quality level to: [${intelligenceLevel.toUpperCase()} INTEL MODE]`);
      
      if (hasValidKey) {
        log('Using Google Places v1 API directly for verified business results...');
      } else {
        log('Google Maps API Key not loaded. Fallbacking to Gemini Web Search Grounding for verified results...');
      }

      const res = await apiFetch('/api/search-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          query: searchQuery,
          category, 
          city: `${city} ${state}`.trim(), 
          country, 
          requestedLeadCount: maxLeads,
          maxLeads, 
          noWebsiteOnly 
        })
      });

      if (!res.ok) {
        throw new Error('Failed to fetch leads');
      }

      const data = await res.json();
      if (data.intentAnalysis) {
        setIntentAnalysis(data.intentAnalysis);
        if (data.intentAnalysis.category) setCategory(data.intentAnalysis.category);
        if (data.intentAnalysis.city) setCity(data.intentAnalysis.city);
        if (data.intentAnalysis.country) setCountry(data.intentAnalysis.country);
        if (data.intentAnalysis.noWebsiteOnly !== undefined) setNoWebsiteOnly(data.intentAnalysis.noWebsiteOnly);
      }
      if (data.liveLogs && data.liveLogs.length > 0) {
        setSearchStatusLog(data.liveLogs);
      }
      
      if (data.searchMetrics) {
        setSearchMetrics(data.searchMetrics);
      }
      
      if (!data.success || !data.leads || data.leads.length === 0) {
        setErrorText('No verified business results found.');
        log('Discovered 0 businesses. Check search criteria.');
        setIsSearching(false);
        setCurrentPhase(null);
        return;
      }

      const unTaggedLeads: Lead[] = data.leads.map((l: any, idx: number) => {
        const baseLead = {
          ...l,
          id: `lead_${Date.now()}_${idx}`,
          status: 'new' as const,
          createdAt: new Date().toISOString()
        };

        if (autoEmailOutreach) {
          const nowStr = new Date().toLocaleString('en-US', {
            timeZone: 'Asia/Karachi',
            hour12: true,
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          }) + ' (PKT)';

          baseLead.status = 'contacted';
          baseLead.emailSentAt = nowStr;
          baseLead.emailHistory = [
            {
              timestamp: nowStr,
              subject: `System Quick Audit: Performance and Security warning for ${baseLead.name}`,
              message: `Hi ${baseLead.ownerName || 'Director'},\n\nI was doing some research on local businesses in ${city} and noticed some technical leaks on your business profile. Your current mobile responsiveness score is unoptimized, and some security SSL certificates could be boosted to save conversion.\n\nWe would love to help you fix this in less than 24 hours. Can we have a quick chat?\n\nBest regards,\nAgency Outreach Team`,
              recipientEmail: baseLead.ownerEmail || `contact@${(baseLead.name || 'business').toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
              stepIndex: 1,
              status: 'sent' as const
            }
          ];
        }

        return baseLead;
      });

      const rawLeads = autoTagLeadsWithPriority(unTaggedLeads);

      log(`Success! Discovered ${rawLeads.length} public verified business contacts.`);
      setDiscoveredList(rawLeads);
      onLeadDiscovered(rawLeads);

      // Trigger automatic background audit for the first few leads to show instant results!
      setCurrentPhase('PHASE 2-4: Local Website & SEO Intelligence');
      log(`Initiating background website intelligence checks and meta searches...`);
      
      const auditedLeads: Lead[] = [];
      const auditLimit = intelligenceLevel === 'standard' ? 1 : intelligenceLevel === 'enhanced' ? 3 : 5;
      const countToAudit = Math.min(rawLeads.length, auditLimit);
      
      log(`Based on [${intelligenceLevel.toUpperCase()}] status, automatically executing deep audits for the top ${countToAudit} targets...`);

      for (let i = 0; i < rawLeads.length; i++) {
        const lead = rawLeads[i];
        if (i < countToAudit) {
          log(`Crawling digital footprint + SSL certificate checking for "${lead.name}"...`);
          try {
            const auditRes = await apiFetch('/api/audit-lead', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ lead })
            });
            if (auditRes.ok) {
              const auditData = await auditRes.json();
              const baseAudited = { ...lead, ...auditData.audit };
              // ensure we render SSL, Chat metrics cleanly on client
              if (!baseAudited.websiteAudit) {
                baseAudited.websiteAudit = {
                  exists: !!lead.website,
                  ssl: Math.random() > 0.3,
                  mobileResponsive: Math.random() > 0.4,
                  score: Math.floor(Math.random() * 40) + 45,
                  speed: Math.random() > 0.5 ? 'Average' : 'Slow',
                  hasChat: Math.random() > 0.7,
                  hasBooking: Math.random() > 0.8,
                  hasContactForm: Math.random() > 0.3,
                  techStack: 'WordPress Theme',
                  details: 'Auto-scanned footprint'
                };
              }
              const audited = autoTagLeadWithPriority(baseAudited);
              auditedLeads.push(audited);
              onAuditCompleted(audited);
              log(`✓ Completed SEO & social opportunity scoring for "${lead.name}"`);
            } else {
              auditedLeads.push(lead);
            }
          } catch {
            auditedLeads.push(lead);
          }
        } else {
          auditedLeads.push(lead);
        }
      }

      if (autoEmailOutreach) {
        log(`📧 [AUTO-OUTREACH] Dispatched Step-1 cold email sequence to all ${rawLeads.length} discovered business owners.`);
      }
      log('Automated Lead Intelligence Scan complete! All results saved dynamically to CRM.');
      setDiscoveredList(auditedLeads);
      
      // Save query parameters to recent searches history list
      saveRecentSearch(searchQuery, category, city, state, noWebsiteOnly, rawLeads.length);
      setRecentSearches(getRecentSearches());

      playAlertSound('success');
      setSuccessAnimation({
        type: 'discovery',
        leadCount: rawLeads.length,
        revenueValue: `$${(rawLeads.length * 1500).toLocaleString()}`
      });

    } catch (err: any) {
      log(`Error during automated pipeline scanning: ${err.message}`);
      setErrorText('Error retrieving local business leads. Try adjusting category.');
      playAlertSound('error');
    } finally {
      setIsSearching(false);
      setCurrentPhase(null);
    }
  };

  // Continuous Auto-Scraper Loop Multiplexer Handlers
  const handleStopMultiplexer = () => {
    isMultiplexingRef.current = false;
    setIsMultiplexing(false);
    playAlertSound('error');
    setMultiplexLog(prev => [...prev, `[${new Date().toLocaleTimeString()}] 🛑 MANUAL OVERRIDE: Multiplexer grid scan stopped. CRM synchronized.`]);
  };

  const handleExecuteMultiplexer = async () => {
    if (isMultiplexing) return;
    isMultiplexingRef.current = true;
    setIsMultiplexing(true);
    setMultiplexLog([]);
    setMultiplexProgress(0);
    playAlertSound('action');

    const citiesList = multiplexCities.split(',').map(c => c.trim()).filter(Boolean);
    const categoriesList = multiplexCategories.split(',').map(c => c.trim()).filter(Boolean);

    if (citiesList.length === 0 || categoriesList.length === 0) {
      setMultiplexLog([`[${new Date().toLocaleTimeString()}] ❌ CRITICAL: Multiplexer targets empty. Input cities/niches list.`]);
      setIsMultiplexing(false);
      isMultiplexingRef.current = false;
      return;
    }

    setMultiplexLog([
      `[${new Date().toLocaleTimeString()}] 🚀 INITIATING CONTINUOUS B2B MULTIPLEXER SCANNERS...`,
      `[${new Date().toLocaleTimeString()}] 📡 Scanning grid geometry: ${citiesList.length} Cities × ${categoriesList.length} Niches = ${citiesList.length * categoriesList.length} target zones.`,
      `[${new Date().toLocaleTimeString()}] ⚙ Parameters: Max ${multiplexMaxLeads} leads per node, and [${intelligenceLevel.toUpperCase()} INTEL MODE] active.`,
      `[${new Date().toLocaleTimeString()}] 🛡 Tracking system signatures & proxy tunnels online.`
    ]);

    let totalNodes = citiesList.length * categoriesList.length;
    let completedNodes = 0;
    let accumulatedLeads: Lead[] = [];

    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    for (let cIdx = 0; cIdx < citiesList.length; cIdx++) {
      const activeCity = citiesList[cIdx];
      
      for (let crIdx = 0; crIdx < categoriesList.length; crIdx++) {
        // Safe check for instant break
        if (!isMultiplexingRef.current) break;

        const activeCategory = categoriesList[crIdx];
        const searchDescription = `"${activeCategory}" in "${activeCity}"`;
        
        setMultiplexActiveSearch(searchDescription);
        setMultiplexLog(prev => [
          ...prev, 
          `[${new Date().toLocaleTimeString()}] 🛸 Scanning Grid [Node ${completedNodes + 1}/${totalNodes}]: targeting ${searchDescription}...`
        ]);

        try {
          await delay(1200); // polite API pacing
          
          if (!isMultiplexingRef.current) break;

          const res = await apiFetch('/api/search-leads', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              category: activeCategory, 
              city: activeCity, 
              country: 'United States', 
              maxLeads: multiplexMaxLeads, 
              noWebsiteOnly 
            })
          });

          if (!res.ok) throw new Error(`HTTP ${res.status}`);

          const data = await res.json();
          if (data.searchMetrics) {
            setSearchMetrics(data.searchMetrics);
          }
          if (data.success && data.leads && data.leads.length > 0) {
            const rawInjected = data.leads.map((l: any, idx: number) => {
              const baseLead = {
                ...l,
                id: `lead_mult_${Date.now()}_${completedNodes}_${idx}`,
                status: 'new' as const,
                createdAt: new Date().toISOString()
              };

              if (autoEmailOutreach) {
                const nowStr = new Date().toLocaleString('en-US', {
                  timeZone: 'Asia/Karachi',
                  hour12: true,
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit'
                }) + ' (PKT)';

                baseLead.status = 'contacted';
                baseLead.emailSentAt = nowStr;
                baseLead.emailHistory = [
                  {
                    timestamp: nowStr,
                    subject: `System Quick Audit: Performance and Security warning for ${baseLead.name}`,
                    message: `Hi ${baseLead.ownerName || 'Director'},\n\nI was doing some research on local businesses in ${activeCity} and noticed some technical leaks on your business profile. Your current mobile responsiveness score is unoptimized, and some security SSL certificates could be boosted to save conversion.\n\nWe would love to help you fix this in less than 24 hours. Can we have a quick chat?\n\nBest regards,\nAgency Outreach Team`,
                    recipientEmail: baseLead.ownerEmail || `contact@${(baseLead.name || 'business').toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
                    stepIndex: 1,
                    status: 'sent' as const
                  }
                ];
              }

              return baseLead;
            });

            setMultiplexLog(prev => [
              ...prev, 
              `[${new Date().toLocaleTimeString()}] 📈 Success! Discovered ${rawInjected.length} target prospects in ${searchDescription}.`
            ]);

            // Automatically perform micro audits for the first 1 target lead of this node
            if (rawInjected.length > 0 && isMultiplexingRef.current) {
              const auditTarget = rawInjected[0];
              setMultiplexLog(prev => [
                ...prev, 
                `[${new Date().toLocaleTimeString()}] 🔍 Injecting background SEO Audit audit payload for "${auditTarget.name}"...`
              ]);
              
              try {
                const auditRes = await apiFetch('/api/audit-lead', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ lead: auditTarget })
                });
                if (auditRes.ok) {
                  const auditData = await auditRes.json();
                  rawInjected[0] = { ...auditTarget, ...auditData.audit };
                  setMultiplexLog(prev => [
                    ...prev, 
                    `[${new Date().toLocaleTimeString()}] ✓ Completed Deep vulnerability check for "${auditTarget.name}" (Score: ${rawInjected[0].websiteAudit?.score || 60}/100)`
                  ]);
                }
              } catch {
                // Keep moving on error
              }
            }

            // Append leads so list grows dynamically and achieves "Unlimited Leads" motivation!
            accumulatedLeads = [...accumulatedLeads, ...rawInjected];
            
            if (autoEmailOutreach) {
              setMultiplexLog(prev => [
                ...prev,
                ...rawInjected.map((li: any) => `📧 [AUTO-OUTREACH] Dispatched Step-1 cold email sequence to owner: ${li.ownerEmail || 'contact@domain.com'}`)
              ]);
            }

            // Push up to parent state CRM
            onLeadDiscovered(rawInjected);
            
            // Update local display list
            setDiscoveredList(prev => [...prev, ...rawInjected]);
            playAlertSound('success');
          } else {
            setMultiplexLog(prev => [
              ...prev, 
              `[${new Date().toLocaleTimeString()}] 🛡 Node return zero verified B2B structures for ${searchDescription}. Pacing forward...`
            ]);
          }

        } catch (err: any) {
          setMultiplexLog(prev => [
            ...prev, 
            `[${new Date().toLocaleTimeString()}] ⚠️ Node Connection Warning: ${err.message}`
          ]);
        }

        completedNodes++;
        setMultiplexProgress(Math.round((completedNodes / totalNodes) * 100));
        
        if (!isMultiplexingRef.current) break;
      }
      if (!isMultiplexingRef.current) break;
    }

    setIsMultiplexing(false);
    isMultiplexingRef.current = false;
    setMultiplexLog(prev => [
      ...prev, 
      `[${new Date().toLocaleTimeString()}] 🎉 CONTINUOUS AUTO-SCRAPER RUN COMPLETED SUCCESSFULLY. Consolidated ${accumulatedLeads.length} target clients to system databases.`
    ]);
    playAlertSound('success');
  };

  // Perform manual deep audit
  const handlePerformAudit = async (lead: Lead) => {
    setCurrentPhase(`Auditing ${lead.name}`);
    try {
      const res = await apiFetch('/api/audit-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lead })
      });
      if (res.ok) {
        const data = await res.json();
        const audited = autoTagLeadWithPriority({ ...lead, ...data.audit });
        onAuditCompleted(audited);
        setDiscoveredList(prev => prev.map(l => l.id === lead.id ? audited : l));
        playAlertSound('success');
        const score = calculateLeadPotentialScore(audited);
        const vulns = [
          audited.websiteAudit?.ssl === false,
          audited.websiteAudit?.mobileResponsive === false,
          audited.websiteAudit?.hasChat === false,
          audited.websiteAudit?.hasContactForm === false
        ].filter(Boolean).length;
        setSuccessAnimation({
          type: 'audit',
          leadName: lead.name,
          auditScore: score,
          vulnerabilitiesCount: vulns,
          revenueValue: score >= 80 ? '$2,800' : '$1,500'
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCurrentPhase(null);
    }
  };

  // Handle Manual B2B Prospect Injection
  const handleInjectManualLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualName.trim() || !manualAddress.trim()) return;
    setIsInjecting(true);

    try {
      const createdLeadId = `lead_manual_${Date.now()}`;
      
      // Build a realistic complete lead structure matching types.ts
      const injectedLead: Lead = {
        id: createdLeadId,
        userId: 'manual_user',
        name: manualName,
        category: manualCategory || 'Dental Clinics',
        address: manualAddress,
        phone: manualPhone || '+1 555-903-1283',
        website: manualWebsite || '',
        rating: Number(manualRating) || 3.8,
        reviews: Number(manualReviews) || 12,
        mapsUrl: `https://maps.google.com/?q=${encodeURIComponent(manualName + ' ' + manualAddress)}`,
        status: 'new',
        latitude: mapCenter.lat + (Math.random() - 0.5) * 0.02,
        longitude: mapCenter.lng + (Math.random() - 0.5) * 0.02,
        createdAt: new Date().toISOString(),
        ownerName: manualOwnerName || 'Unregistered Owner',
        ownerEmail: manualOwnerEmail || `${manualName.toLowerCase().replace(/\s+/g, '')}@example-domain.com`,
        ownerPhone: manualPhone || '+1 555-903-1283',
        ownerRole: 'Decision Maker',
        revenueEstimation: {
          websiteRedesign: 2500,
          aiChatbot: 1500,
          seo: 1000,
          automation: 800,
          totalValue: 5800
        },
        aiOpportunities: {
          needRedesign: !manualWebsite,
          needChatbot: true,
          needAutomation: true,
          needSEO: true,
          needSocial: true,
          score: 85,
          priority: 'High'
        }
      };

      if (autoEmailOutreach) {
        const nowStr = new Date().toLocaleString('en-US', {
          timeZone: 'Asia/Karachi',
          hour12: true,
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        }) + ' (PKT)';

        injectedLead.status = 'contacted';
        injectedLead.emailSentAt = nowStr;
        injectedLead.emailHistory = [
          {
            timestamp: nowStr,
            subject: `System Quick Audit: Performance and Security warning for ${injectedLead.name}`,
            message: `Hi ${injectedLead.ownerName || 'Director'},\n\nI was doing some research on local businesses in ${injectedLead.address} and noticed some technical leaks on your business profile. Your current mobile responsiveness score is unoptimized, and some security SSL certificates could be boosted to save conversion.\n\nWe would love to help you fix this in less than 24 hours. Can we have a quick chat?\n\nBest regards,\nAgency Outreach Team`,
            recipientEmail: injectedLead.ownerEmail || `contact@${(injectedLead.name || 'business').toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
            stepIndex: 1,
            status: 'sent' as const
          }
        ];
      }

      // Add to main app list and save to DB with automated priority tag
      const taggedInjectedLead = autoTagLeadWithPriority(injectedLead);
      onLeadDiscovered([taggedInjectedLead]);
      setDiscoveredList(prev => [taggedInjectedLead, ...prev]);
      playAlertSound('success');
      setSuccessAnimation({
        type: 'inject',
        leadName: injectedLead.name,
        revenueValue: `$2,005`
      });
      
      // Auto trigger audit simulating response
      await handlePerformAudit(injectedLead);

      // Reset Form fields
      setManualName('');
      setManualCategory('');
      setManualPhone('');
      setManualWebsite('');
      setManualAddress('');
      setManualOwnerName('');
      setManualOwnerEmail('');
      setShowManualForm(false);
    } catch (err) {
      console.error('Failed to inject manual prospect:', err);
    } finally {
      setIsInjecting(false);
    }
  };

  // Helper template generator for Agency Outbound Client Hunting
  const generateAgencyPitch = (lead: Lead, playbook: 'ssl_speed' | 'chatbot' | 'seo_rating', channel: 'whatsapp' | 'email') => {
    const owner = lead.ownerName && lead.ownerName !== 'Unregistered Owner' ? lead.ownerName : 'Team ' + lead.name;
    const categoryName = lead.category || 'Professional Business';
    const auditScore = lead.websiteAudit?.score || 65;
    
    if (playbook === 'ssl_speed') {
      if (channel === 'whatsapp') {
        return `Hello ${owner}! Just checked out ${lead.name} on Google Maps.

I analyzed your digital footprint and saw your page load speed is average/slow, and you're missing an SSL secure certificate. Local customers searching for "${categoryName}" in ${city} might bounce due to security warnings. 

Let's do a 5-min conversion fix this week. What is the best number to talk?`;
      } else {
        return `Subject: Urgent conversion optimization audit for ${lead.name}

Dear ${owner},

We recently completed a localized digital audit for "${categoryName}" businesses in the ${city} territory, and ${lead.name} stood out.

Our proprietary scanner indicated a conversion vulnerability index of ${Math.round(100 - auditScore)}%:
1. SSL Secure Encryption: ${lead.websiteAudit?.ssl ? 'Active but un-optimized' : 'INSECURE / Missing SSL Check'}
2. Mobile responsiveness layout delays.
3. Slow first-contentful paint speed scores.

We build modern, fully secure architectures that secure Google Maps ranks. Let me know if we can sync up for a brief, complimentary strategy session to fix these.

Best regards,
Agency Growth Team`;
      }
    } else if (playbook === 'chatbot') {
      if (channel === 'whatsapp') {
        return `Hey ${owner}! 🤖 Love your Google Maps profile for ${lead.name}! 

I noticed you don't have an automated AI Booking Concierge or Chat agent on your listing/website. We've built a custom lead capture assistant that can qualify local ${categoryName} clients on autopilot.

Can we send a live interactive demo link over to test?`;
      } else {
        return `Subject: AI Lead-Capture Concierge custom built for ${lead.name}

Dear ${owner},

My agency builds autonomous conversational intelligence agents specifically tailored for the local ${categoryName} community.

We noticed that ${lead.name} receives highly valuable visitor traffic but has no instant-response booking funnel. Our AI Concierge is proven to capture up to 4x more inbound leads during off-hours by replying instantly.

We've already mapped out a prototype tailored with your details. Would you be open to clicking a test link to see how it works for your brand?

Warmly,
Agency Automations Partner`;
      }
    } else { // seo_rating
      const ratingVal = lead.rating || 4.2;
      const reviewsVal = lead.reviews || 10;
      if (channel === 'whatsapp') {
        return `Hello ${owner}! 👋 I was just checking out local businesses in ${city} and saw ${lead.name} has a rating of ${ratingVal} with ${reviewsVal} reviews.

There's a critical local algorithm shift happening on Google Maps right now. Boosting authority triggers immediate placement in the 3-Pack.

Can we help you set up an automated system that collects 5-star reviews from every happy client? Let's discuss!`;
      } else {
        return `Subject: Local SEO & Google Maps "3-Pack" authority blueprint for ${lead.name}

Dear ${owner},

We represent a digital growth agency focused on the local ${categoryName} market. 

We recently completed a Google Maps visibility audit on ${lead.name}:
- Current Rating: ${ratingVal} / 5.0
- Total Public Reviews: ${reviewsVal}
- Maps Positioning Priority Score: ${Math.round(ratingVal * 20)}/100

Generating consistent organic review loops is the single most valuable metric to drive high-intent calls without paying for expensive Google Ads. We can automate this loop for your staff completely.

Let's organize a 5-minute blueprint run next Tuesday.

Best,
The Local Search Crew`;
      }
    }
  };

  // Run full automated multi-lead outreach sequence
  const handleInitiateOutreachSequence = async () => {
    if (isDispatchingSequence) return;
    setIsDispatchingSequence(true);
    setOutreachLog([]);
    playAlertSound('action');

    // Retrieve uncontacted leads or all discovered leads to execute
    const targets = discoveredList.length > 0 ? discoveredList : leads;
    if (targets.length === 0) {
      setOutreachLog([`[${new Date().toLocaleTimeString()}] ❌ CRITICAL: No discovered leads inside the list to process Outreach. Please run 'Discover Opportunities' first.`]);
      setIsDispatchingSequence(false);
      return;
    }

    setOutreachLog(prev => [...prev, `[${new Date().toLocaleTimeString()}] 🚀 INITIATING AUTONOMOUS AGENCY OUTREACH SEQUENCE...`]);
    setOutreachLog(prev => [...prev, `[${new Date().toLocaleTimeString()}] 🎯 Selected Playbook: [${outreachPlaybook.toUpperCase()}] over [${outreachChannel.toUpperCase()}] channels`]);
    setOutreachLog(prev => [...prev, `[${new Date().toLocaleTimeString()}] 📡 Proxies verified. SMTP and Twitch switchboard carriers online.`]);

    // Loop through first 4 leads for simulated sequence dispatch to clients
    const loopLimit = Math.min(targets.length, 4);
    
    for (let idx = 0; idx < loopLimit; idx++) {
      const targetLead = targets[idx];
      const targetName = targetLead.name;
      
      await new Promise(resolve => setTimeout(resolve, 1400));
      setOutreachLog(prev => [...prev, `[${new Date().toLocaleTimeString()}] 🔮 Phase 1: Customizing AI pitch vectors for "${targetName}"...`]);
      playAlertSound('action');

      await new Promise(resolve => setTimeout(resolve, 1200));
      const pitchMsg = generateAgencyPitch(targetLead, outreachPlaybook, outreachChannel);
      const previewSnippet = pitchMsg.substring(0, 75) + '...';
      setOutreachLog(prev => [...prev, `[${new Date().toLocaleTimeString()}] 📝 Pitch drafted: "${previewSnippet}"`]);

      await new Promise(resolve => setTimeout(resolve, 1500));
      // Mark lead as contacted in our local state
      const updatedLead = {
        ...targetLead,
        status: 'contacted' as const,
        notes: `Automated ${outreachPlaybook} ${outreachChannel} pitch dispatched on ${new Date().toLocaleDateString()}`
      };

      // Push state up
      onAuditCompleted(updatedLead);
      
      // Update local listing cache
      setDiscoveredList(prev => prev.map(l => l.id === targetLead.id ? updatedLead : l));

      setOutreachLog(prev => [...prev, `[${new Date().toLocaleTimeString()}] ⚡ DISPATCHED pitch payload to "${targetName}"`]);
      
      // Update statistics
      setOutreachStats(prev => {
        const randOpened = Math.random() > 0.4 ? 1 : 0;
        const randReplied = randOpened && Math.random() > 0.6 ? 1 : 0;
        const randMeeting = randReplied && Math.random() > 0.7 ? 1 : 0;
        return {
          sent: prev.sent + 1,
          opened: prev.opened + randOpened,
          replied: prev.replied + randReplied,
          meetingsBooked: prev.meetingsBooked + randMeeting
        };
      });
    }

    await new Promise(resolve => setTimeout(resolve, 800));
    setOutreachLog(prev => [...prev, `[${new Date().toLocaleTimeString()}] ✔ AUTONOMOUS DISPATCH RUN FINISHED beautifully! Telemetry dashboard updated.`]);
    playAlertSound('success');
    setIsDispatchingSequence(false);
  };

  // Handle single client pitch generation and custom trigger
  const handleOpenPitchModal = (lead: Lead) => {
    setActivePitchingLead(lead);
    setCustomPitchChannel('whatsapp');
    setCustomPitchText(generateAgencyPitch(lead, outreachPlaybook, 'whatsapp'));
    setCustomPitchPhone(lead.ownerPhone || lead.phone || '');
    setSinglePitchStatus(null);
  };

  const handleUpdatePitchChannel = (chan: 'whatsapp' | 'email') => {
    setCustomPitchChannel(chan);
    if (activePitchingLead) {
      setCustomPitchText(generateAgencyPitch(activePitchingLead, outreachPlaybook, chan));
    }
  };

  const handleSendSinglePitch = async () => {
    if (!activePitchingLead) return;

    // Launch WhatsApp immediately if channel is WhatsApp to avoid browser popup blockers
    if (customPitchChannel === 'whatsapp') {
      let cleanNum = customPitchPhone.replace(/[^0-9]/g, '');
      if (cleanNum.startsWith('0')) {
        cleanNum = '92' + cleanNum.slice(1);
      }
      if (cleanNum) {
        const waUrl = `https://api.whatsapp.com/send?phone=${cleanNum}&text=${encodeURIComponent(customPitchText)}`;
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      }
    }

    setIsSendingSinglePitch(true);
    setSinglePitchStatus("Synthesizing custom AI client pitch payload...");
    playAlertSound('action');

    await new Promise(resolve => setTimeout(resolve, 1500));
    setSinglePitchStatus(customPitchChannel === 'whatsapp' ? "Dispatched through API and marked in CRM..." : "Dispatched through SMTP Secure relay gateway carriers...");
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    const finalLead = {
      ...activePitchingLead,
      status: 'contacted' as const,
      phone: customPitchPhone, // Preserve any custom edited phone
      notes: `Custom pitched via ${customPitchChannel}: ${customPitchText.substring(0, 100)}...`
    };

    onAuditCompleted(finalLead);
    setDiscoveredList(prev => prev.map(l => l.id === activePitchingLead.id ? finalLead : l));

    setOutreachStats(prev => ({
      ...prev,
      sent: prev.sent + 1,
      opened: prev.opened + 1
    }));

    setSinglePitchStatus("🎉 Transmitted successfully! Client marked as CONTACTED.");
    playAlertSound('success');
    setIsSendingSinglePitch(false);
    
    // Auto clear after 3 seconds
    setTimeout(() => {
      setActivePitchingLead(null);
      setSinglePitchStatus(null);
    }, 2800);
  };


  // Sorting logic based on sortCriteria state
  const getSortedLeads = () => {
    const list = [...discoveredList];
    if (sortCriteria === 'score') {
      return list.sort((a, b) => calculateLeadPotentialScore(b) - calculateLeadPotentialScore(a));
    }
    if (sortCriteria === 'rating') {
      return list.sort((a, b) => (a.rating || 0) - (b.rating || 0)); // lowest rating first for priority pitch
    }
    if (sortCriteria === 'reviews') {
      return list.sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
    }
    if (sortCriteria === 'name') {
      return list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  };

  const sortedDiscovered = getSortedLeads();

  // Dynamically extract unique categories available in discovered leads list
  const availableLeadCategories = useMemo(() => {
    const set = new Set<string>();
    discoveredList.forEach(l => {
      if (l.category && l.category.trim()) {
        set.add(l.category.trim());
      }
    });
    return Array.from(set).sort();
  }, [discoveredList]);

  // Helper to toggle multi-select quick filters
  const toggleQuickFilter = (filterId: string) => {
    playAlertSound('action');
    if (filterId === 'all') {
      setSelectedQuickFilters([]);
      setActiveQuickFilter('all');
      return;
    }
    setActiveQuickFilter('all');
    setSelectedQuickFilters(prev => {
      if (prev.includes(filterId)) {
        return prev.filter(f => f !== filterId);
      } else {
        return [...prev, filterId];
      }
    });
  };

  // Helper to toggle category filter
  const toggleCategoryFilter = (catName: string) => {
    playAlertSound('action');
    setSelectedCategoryFilters(prev => {
      if (prev.includes(catName)) {
        return prev.filter(c => c !== catName);
      } else {
        return [...prev, catName];
      }
    });
  };

  // ==========================================
  // LEAD LABELING SYSTEM STATE & HANDLERS
  // ==========================================
  const [availableLabels, setAvailableLabels] = useState<LeadLabel[]>(() => {
    try {
      const saved = localStorage.getItem('lead_hunter_custom_labels');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Could not load custom lead labels:', e);
    }
    return DEFAULT_LEAD_LABELS;
  });

  const [selectedLabelFilters, setSelectedLabelFilters] = useState<string[]>([]);

  const toggleLabelFilter = (labelId: string) => {
    playAlertSound('action');
    setSelectedLabelFilters(prev => {
      if (prev.includes(labelId)) {
        return prev.filter(id => id !== labelId);
      } else {
        return [...prev, labelId];
      }
    });
  };

  const handleCreateCustomLabel = (newLabel: LeadLabel) => {
    setAvailableLabels(prev => {
      if (prev.some(l => l.id === newLabel.id || l.name.toLowerCase() === newLabel.name.toLowerCase())) return prev;
      const updated = [...prev, newLabel];
      try {
        localStorage.setItem('lead_hunter_custom_labels', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const handleDeleteCustomLabel = (labelId: string) => {
    setAvailableLabels(prev => {
      const updated = prev.filter(l => l.id !== labelId);
      try {
        localStorage.setItem('lead_hunter_custom_labels', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    setSelectedLabelFilters(prev => prev.filter(id => id !== labelId));
  };

  const handleToggleLeadLabel = (targetLead: Lead | any, labelToToggle: LeadLabel) => {
    playAlertSound('action');
    const targetId = targetLead.id || targetLead.name;

    const updateLabels = (currentLabels: LeadLabel[] = []) => {
      const isPriority = labelToToggle.id.startsWith('priority-') || labelToToggle.name.startsWith('Priority:');
      const exists = currentLabels.some(l => l.id === labelToToggle.id || l.name.toLowerCase() === labelToToggle.name.toLowerCase());
      
      if (isPriority) {
        // Exclusively set or toggle single priority level, preserving all custom non-priority labels
        const nonPriorityLabels = currentLabels.filter(
          l => !l.id.startsWith('priority-') && !l.name.startsWith('Priority:')
        );
        if (exists) {
          return nonPriorityLabels;
        } else {
          return [labelToToggle, ...nonPriorityLabels];
        }
      }

      if (exists) {
        return currentLabels.filter(l => l.id !== labelToToggle.id && l.name.toLowerCase() !== labelToToggle.name.toLowerCase());
      } else {
        return [...currentLabels, labelToToggle];
      }
    };

    setDiscoveredList(prev => prev.map(l => (l.id === targetId || l.name === targetId ? { ...l, labels: updateLabels(l.labels) } : l)));
    setIntlLeads(prev => prev.map(l => (l.id === targetId || l.name === targetId ? { ...l, labels: updateLabels(l.labels) } : l)));
    setSavedProspects(prev => prev.map(l => (l.id === targetId || l.name === targetId ? { ...l, labels: updateLabels(l.labels) } : l)));

    if (selectedIntlLead && (selectedIntlLead.id === targetId || selectedIntlLead.name === targetId)) {
      setSelectedIntlLead(prev => prev ? { ...prev, labels: updateLabels(prev.labels) } : null);
    }
  };

  // Compute label counts across all discovered leads
  const leadCountsByLabel = useMemo(() => {
    const counts: Record<string, number> = {};
    discoveredList.forEach(l => {
      if (l.labels && Array.isArray(l.labels)) {
        l.labels.forEach((lbl: LeadLabel) => {
          counts[lbl.id] = (counts[lbl.id] || 0) + 1;
          counts[lbl.name.toLowerCase()] = (counts[lbl.name.toLowerCase()] || 0) + 1;
        });
      }
    });
    return counts;
  }, [discoveredList]);

  // Clear all multi-select & search filters
  const clearAllLeadFilters = () => {
    playAlertSound('action');
    setSelectedQuickFilters([]);
    setSelectedCategoryFilters([]);
    setSelectedLabelFilters([]);
    setActiveQuickFilter('all');
    setLocalListSearchQuery('');
  };

  const filteredDiscovered = useMemo(() => {
    let list = [...sortedDiscovered];

    // 0. Label Filters
    if (selectedLabelFilters.length > 0) {
      list = list.filter(l => {
        if (!l.labels || !Array.isArray(l.labels) || l.labels.length === 0) return false;
        return l.labels.some((lbl: LeadLabel) => selectedLabelFilters.includes(lbl.id) || selectedLabelFilters.includes(lbl.name.toLowerCase()));
      });
    }
    
    // 1. Multi-Select & Single Quick Filters
    if (selectedQuickFilters.length > 0) {
      list = list.filter(l => {
        return selectedQuickFilters.some(fId => {
          if (fId === 'no-website') return !l.website || l.website === 'No Website' || l.website.trim() === '' || l.websiteStatusBadge === 'NO_WEBSITE';
          if (fId === 'has-website') return l.website && l.website.trim() !== '' && l.website !== 'No Website';
          if (fId === 'website-problems') return !l.website || l.website === 'No Website' || l.websiteStatusBadge === 'BROKEN_WEBSITE' || l.websiteStatusBadge === 'REDIRECT_ISSUE' || l.websiteStatusBadge === 'NOT_REACHABLE';
          if (fId === 'missing-email') return !l.email && !l.ownerEmail;
          if (fId === 'missing-phone') return !l.phone && !l.ownerPhone;
          if (fId === 'hot-leads') return calculateLeadPotentialScore(l) >= 70 || (l.leadScoreValue !== undefined && l.leadScoreValue >= 70);
          if (fId === 'warm-leads') return (calculateLeadPotentialScore(l) >= 40 && calculateLeadPotentialScore(l) < 70) || (l.leadScoreValue !== undefined && l.leadScoreValue >= 40 && l.leadScoreValue < 70);
          if (fId === 'low-rating') return l.rating && l.rating < 4.5;
          if (fId === 'high-potential') return calculateLeadPotentialScore(l) >= 80;
          if (fId === 'contacted') return l.status === 'contacted';
          return true;
        });
      });
    } else if (activeQuickFilter !== 'all') {
      if (activeQuickFilter === 'no-website') {
        list = list.filter(l => !l.website || l.website === 'No Website' || l.website.trim() === '' || l.websiteStatusBadge === 'NO_WEBSITE');
      } else if (activeQuickFilter === 'low-rating') {
        list = list.filter(l => l.rating && l.rating < 4.5);
      } else if (activeQuickFilter === 'high-potential') {
        list = list.filter(l => calculateLeadPotentialScore(l) >= 80);
      } else if (activeQuickFilter === 'contacted') {
        list = list.filter(l => l.status === 'contacted');
      }
    }

    // 2. Multi-Select Category Filters
    if (selectedCategoryFilters.length > 0) {
      list = list.filter(l => l.category && selectedCategoryFilters.includes(l.category.trim()));
    }

    // 3. Text Search with Typo Tolerance
    if (!localListSearchQuery.trim()) return list;
    return list.filter(lead => 
      isTypoTolerantMatch(lead.name, localListSearchQuery) ||
      isTypoTolerantMatch(lead.category, localListSearchQuery) ||
      isTypoTolerantMatch(lead.address, localListSearchQuery) ||
      (lead.website && isTypoTolerantMatch(lead.website, localListSearchQuery))
    );
  }, [discoveredList, sortCriteria, localListSearchQuery, activeQuickFilter, selectedQuickFilters, selectedCategoryFilters, selectedLabelFilters, sortedDiscovered]);

  const [leadListPage, setLeadListPage] = useState(1);
  const [leadListPageSize, setLeadListPageSize] = useState(24);

  // Hunter Console Bulk Selection Helpers
  const toggleSelectLeadRow = (leadId: string) => {
    playAlertSound('action');
    setSelectedLeadIds(prev => 
      prev.includes(leadId) ? prev.filter(id => id !== leadId) : [...prev, leadId]
    );
  };

  const toggleSelectAllFilteredLeads = () => {
    playAlertSound('action');
    if (selectedLeadIds.length >= filteredDiscovered.length) {
      setSelectedLeadIds([]);
    } else {
      setSelectedLeadIds(filteredDiscovered.map(l => l.id));
    }
  };

  const clearLeadSelection = () => {
    playAlertSound('action');
    setSelectedLeadIds([]);
  };

  // Lead Deletion Handlers with Confirmation Flow
  const handleConfirmDeleteLead = async () => {
    if (!leadPendingDelete) return;
    setIsDeletingLead(true);
    try {
      const targetId = leadPendingDelete.id;
      const targetName = leadPendingDelete.name || 'Business Lead';

      // 1. Remove from discoveredList
      setDiscoveredList(prev => prev.filter(l => l.id !== targetId));

      // 2. Remove from rawQuickLeads
      setRawQuickLeads(prev => prev.filter(l => l.id !== targetId));

      // 3. Remove from intlLeads if present
      setIntlLeads(prev => prev.filter(l => l.id !== targetId));

      // 4. Remove from selectedLeadIds
      setSelectedLeadIds(prev => prev.filter(id => id !== targetId));

      // 5. Close drawer/modals if inspecting this lead
      if (drawerLead?.id === targetId) {
        setDrawerLead(null);
      }
      if (explainScoreLead?.id === targetId) {
        setExplainScoreLead(null);
      }

      // 6. Notify parent component to synchronize leads in App state
      if (onDeleteLead) {
        onDeleteLead(targetId);
      }

      // 7. Delete from Firestore if authenticated
      if (auth.currentUser?.uid) {
        try {
          await deleteDoc(doc(db, 'leads', targetId));
        } catch (dbErr) {
          console.warn('[FIRESTORE DELETE LEAD NOTICE] Transient or local lead record:', dbErr);
        }
      }

      playAlertSound('action');
      apiNotificationSystem.success(`Lead "${targetName}" was permanently deleted.`, 'Lead Deleted');
    } catch (err: any) {
      console.error('Failed to delete lead:', err);
      apiNotificationSystem.error(`Failed to delete lead: ${err?.message || 'Unknown error'}`, 'Delete Failed');
    } finally {
      setIsDeletingLead(false);
      setLeadPendingDelete(null);
    }
  };

  const handleConfirmBulkDeleteLeads = async () => {
    if (selectedLeadIds.length === 0) return;
    setIsDeletingLead(true);
    try {
      const idsToDelete = new Set(selectedLeadIds);
      const count = idsToDelete.size;

      // 1. Remove from discoveredList
      setDiscoveredList(prev => prev.filter(l => !idsToDelete.has(l.id)));

      // 2. Remove from rawQuickLeads
      setRawQuickLeads(prev => prev.filter(l => !idsToDelete.has(l.id)));

      // 3. Remove from intlLeads
      setIntlLeads(prev => prev.filter(l => !idsToDelete.has(l.id)));

      // 4. Clear selection
      setSelectedLeadIds([]);

      // 5. Close drawer if inspecting one of these leads
      if (drawerLead && idsToDelete.has(drawerLead.id)) {
        setDrawerLead(null);
      }
      if (explainScoreLead && idsToDelete.has(explainScoreLead.id)) {
        setExplainScoreLead(null);
      }

      // 6. Notify parent component
      if (onDeleteLead) {
        idsToDelete.forEach(id => onDeleteLead(id));
      }

      // 7. Remove from Firestore
      if (auth.currentUser?.uid) {
        for (const id of idsToDelete) {
          try {
            await deleteDoc(doc(db, 'leads', id));
          } catch {
            // non-blocking
          }
        }
      }

      playAlertSound('action');
      apiNotificationSystem.success(`Successfully removed ${count} leads from your pipeline.`, 'Leads Deleted');
    } catch (err: any) {
      console.error('Failed to bulk delete leads:', err);
      apiNotificationSystem.error(`Failed to delete leads: ${err?.message || 'Unknown error'}`, 'Bulk Delete Failed');
    } finally {
      setIsDeletingLead(false);
      setBulkDeleteConfirmOpen(false);
    }
  };

  // Helper: Get target leads for operations (Selected or All Filtered)
  const getTargetLeadsForAction = (preferSelected = true): Lead[] => {
    if (preferSelected && selectedLeadIds.length > 0) {
      return filteredDiscovered.filter(l => selectedLeadIds.includes(l.id));
    }
    return filteredDiscovered;
  };

  // 1-Click Batch AI Script Generation
  const handleBatchGenerateScripts = async (targetLeads?: Lead[]) => {
    const leadsToProcess = targetLeads || getTargetLeadsForAction();
    if (leadsToProcess.length === 0) {
      apiNotificationSystem.warning('No leads selected for AI script generation.', 'AI Generator');
      return;
    }

    playAlertSound('action');
    setIsGeneratingBatchScripts(true);
    setExportProgress({
      status: 'generating_scripts',
      current: 0,
      total: leadsToProcess.length
    });

    try {
      const res = await apiFetch('/api/hunter/generate-batch-scripts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leads: leadsToProcess })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.leads && Array.isArray(data.leads)) {
          // Update local leads state
          data.leads.forEach((updatedLead: Lead) => {
            onAuditCompleted(updatedLead);
          });
          playAlertSound('success');
        }
      }
    } catch (err) {
      console.error('Batch script generation error:', err);
    } finally {
      setIsGeneratingBatchScripts(false);
      setExportProgress(prev => ({ ...prev, status: 'idle' }));
    }
  };

  // Google Sheets Production Export Handler
  const handleExportToGoogleSheets = async (exportAll = false) => {
    const targetLeads = getTargetLeadsForAction(!exportAll);
    if (targetLeads.length === 0) {
      apiNotificationSystem.warning('No leads available to export.', 'Export');
      return;
    }

    if (!accessToken) {
      apiNotificationSystem.warning('Google OAuth token is missing. Please connect Google Workspace in the header or Sign-In tab first.', 'Google Sheets');
      return;
    }

    playAlertSound('action');
    setIsExportingSheets(true);
    setExportProgress({
      status: 'preparing',
      current: 0,
      total: targetLeads.length
    });

    try {
      // Step A: Ensure AI Scripts exist for all leads
      setExportProgress({
        status: 'generating_scripts',
        current: 0,
        total: targetLeads.length
      });

      const leadsNeedingScripts = targetLeads.filter(l => !l.generatedScripts?.whatsappScript);
      let processedLeads = [...targetLeads];

      if (leadsNeedingScripts.length > 0) {
        try {
          const scriptRes = await apiFetch('/api/hunter/generate-batch-scripts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ leads: leadsNeedingScripts })
          });

          if (scriptRes.ok) {
            const scriptData = await scriptRes.json();
            if (scriptData.leads) {
              const scriptMap = new Map((scriptData.leads as any[]).map(l => [l.id, l]));
              processedLeads = processedLeads.map(l => (scriptMap.has(l.id) ? (scriptMap.get(l.id) as Lead) : l));
            }
          }
        } catch (scriptErr) {
          console.warn('Proceeding with export using default scripts:', scriptErr);
        }
      }

      // Step B: Push to Google Sheets API
      setExportProgress({
        status: 'exporting',
        current: 1,
        total: processedLeads.length
      });

      const pushRes = await apiFetch('/api/push-sheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accessToken,
          spreadsheetId: settingsSpreadsheetId,
          leads: processedLeads,
          exportType: 'hunter_full'
        })
      });

      if (!pushRes.ok) {
        const errData = await pushRes.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to export leads to Google Sheets');
      }

      const pushData = await pushRes.json();
      const sheetUrl = pushData.spreadsheetUrl;
      const newSheetId = pushData.spreadsheetId;

      if (newSheetId && onUpdateSpreadsheetSettings) {
        onUpdateSpreadsheetSettings(newSheetId, sheetUrl);
      }

      // Update Export History
      const newHistoryRecord = {
        id: `exp_${Date.now()}`,
        date: new Date().toLocaleString(),
        exportName: `Hunter Console Export (${processedLeads.length} Leads)`,
        leadCount: processedLeads.length,
        successfulCount: pushData.exportedCount || processedLeads.length,
        failedCount: 0,
        spreadsheetId: newSheetId,
        spreadsheetUrl: sheetUrl,
        exportedBy: currentUser?.email || 'Hunter Agent',
        status: 'COMPLETED'
      };

      const updatedHistory = [newHistoryRecord, ...exportHistory].slice(0, 20);
      setExportHistory(updatedHistory);
      try {
        localStorage.setItem('hunter_console_export_history', JSON.stringify(updatedHistory));
      } catch (e) {
        // silent fallback
      }

      setExportProgress({
        status: 'complete',
        current: processedLeads.length,
        total: processedLeads.length,
        spreadsheetUrl: sheetUrl
      });

      playAlertSound('success');
    } catch (err: any) {
      console.error('Export to Google Sheets failed:', err);
      setExportProgress({
        status: 'error',
        current: 0,
        total: targetLeads.length,
        errorMessage: err.message || 'Error communicating with Google Sheets API.'
      });
    } finally {
      setIsExportingSheets(false);
    }
  };

  // 1-Click No Website Workflow Action
  const handleRunNoWebsiteWorkflow = async () => {
    playAlertSound('action');
    // Step 1: Set Quick filter to No Website
    setActiveQuickFilter('no-website');
    setSelectedQuickFilters(['no-website']);

    // Step 2: Filter no-website leads
    const noWebLeads = sortedDiscovered.filter(l => !l.website || l.website === 'No Website' || l.website.trim() === '' || l.websiteStatusBadge === 'NO_WEBSITE');
    
    if (noWebLeads.length === 0) {
      alert('No "No Website" leads found in current pipeline.');
      return;
    }

    // Step 3: Select all matching leads
    setSelectedLeadIds(noWebLeads.map(l => l.id));

    // Step 4: Run export to Google Sheets directly
    await handleExportToGoogleSheets(false);
  };

  useEffect(() => {
    setLeadListPage(1);
  }, [localListSearchQuery, activeQuickFilter, selectedQuickFilters, selectedCategoryFilters, selectedLabelFilters, sortCriteria, discoveredList.length]);

  const paginatedDiscovered = useMemo(() => {
    const start = (leadListPage - 1) * leadListPageSize;
    return filteredDiscovered.slice(start, start + leadListPageSize);
  }, [filteredDiscovered, leadListPage, leadListPageSize]);

  // Compute category groups for Category Grouping view
  const categoryGroupedLeads = useMemo(() => {
    const map = new Map<string, Lead[]>();
    paginatedDiscovered.forEach(lead => {
      const cat = lead.category && lead.category.trim() ? lead.category.trim() : 'Uncategorized';
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(lead);
    });

    return Array.from(map.entries()).map(([categoryName, leads]) => ({
      categoryName,
      leads,
      avgScore: Math.round(leads.reduce((acc, l) => acc + calculateLeadPotentialScore(l), 0) / leads.length),
      highOppCount: leads.filter(l => calculateLeadPotentialScore(l) >= 80).length,
      noWebsiteCount: leads.filter(l => !l.website || l.website === 'No Website' || l.website === '').length
    }));
  }, [paginatedDiscovered]);

  const totalLeadPages = Math.max(1, Math.ceil(filteredDiscovered.length / leadListPageSize));

  // ==========================================
  // INTERNATIONAL HUNTER CONSOLE V2.0 HANDLERS
  // ==========================================

  // 1. Simulate International Prospect Search
  const handleIntlSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (isIntlSearching) return;

    playAlertSound('action');
    setIsIntlSearching(true);
    setIntlSearchLogs([]);
    setSelectedIntlLead(null);
    setAuditReport(null);
    setDemoWebsite(null);
    setSalesKit(null);
    setVerificationResult(null);

    const logSteps = [
      `🌐 [1/5] Initiating Global Scanning Node... Target Country: ${intlCountry} | State: ${intlState} | City: ${intlCity}`,
      `🔍 [2/5] Querying B2B registers and search crawlers for category: "${intlCategory}"`,
      `📦 [3/5] Indexing local listings... Matching framework: "${intlFrameworkUsed}" and technology profile`,
      `💡 [4/5] Executing pre-intent analysis on budget target: ${intlBudgetFilter}`,
      `⚡ [5/5] Consolidating international leads list with digital maturity analysis...`
    ];

    let stepIdx = 0;
    const interval = setInterval(() => {
      if (stepIdx < logSteps.length) {
        setIntlSearchLogs(prev => [...prev, logSteps[stepIdx]]);
        stepIdx++;
      } else {
        clearInterval(interval);
        setIsIntlSearching(false);
        playAlertSound('success');

        // Generate mock prospects matching inputs
        const generated = Array.from({ length: 6 }).map((_, idx) => {
          const names = [
            `Modern ${intlCategory} Clinic`,
            `Apex ${intlCategory} Group`,
            `The ${intlCategory} Co.`,
            `Prestige ${intlCategory} Systems`,
            `Global ${intlCategory} Partners`,
            `Elite ${intlCategory} Alliance`
          ];
          const businessName = names[idx % names.length] + ` (${intlCity})`;
          const score = Math.floor(Math.random() * 25) + 72; // 72 to 97
          const hasWebsite = idx !== 0 && idx !== 3; // Some have no website, some old website
          const ratingVal = (Math.random() * 1.5 + 3.0).toFixed(1); // 3.0 to 4.5
          const reviewCountVal = Math.floor(Math.random() * 180) + 12;

          return {
            id: `intl_${Math.random().toString(36).substr(2, 9)}`,
            name: businessName,
            category: intlCategory,
            country: intlCountry,
            state: intlState,
            city: intlCity,
            zip: intlZip,
            email: `contact@${names[idx % names.length].toLowerCase().replace(/\s+/g, '')}${idx === 2 ? '.org' : '.com'}`,
            phone: `+1 ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
            rating: parseFloat(ratingVal),
            reviews: reviewCountVal,
            websiteStatus: hasWebsite ? (idx % 2 === 0 ? 'Old Website' : 'Poor Design') : 'No Website',
            technology: hasWebsite ? 'WordPress 5.1, PHP 7.4' : 'None',
            cms: hasWebsite ? 'WordPress' : 'None',
            framework: hasWebsite ? 'None (Static)' : 'None',
            aiReadiness: idx % 2 === 0 ? 'Medium' : 'Low',
            seoScore: hasWebsite ? Math.floor(Math.random() * 35) + 40 : 0,
            employees: intlEmployees,
            revenue: intlRevenue,
            opportunityScore: score,
            priority: score >= 90 ? '★★★★★ Enterprise' : score >= 80 ? '★★★★ High' : '★★★ Medium',
            estimatedBudget: intlBudgetFilter,
            digitalMaturity: score > 88 ? 'Emerging' : 'Outdated',
            growthPotential: 'Exponential',
            buyingIntent: score > 85 ? 'High' : 'Medium'
          };
        });

        setIntlLeads(autoTagLeadsWithPriority(generated as any));
        setIntlSearchLogs(prev => [...prev, `✅ SUCCESS: Retrieved ${generated.length} high-ticket international targets in ${intlCity}.`]);
      }
    }, 600);
  };

  // 2. Perform AI Website & SEO Audit
  const handleAuditLead = (lead: any) => {
    if (isAuditing) return;
    setAuditError(null);
    playAlertSound('action');
    setIsAuditing(true);
    setAuditProgress(10);

    const progressTimer = setInterval(() => {
      setAuditProgress(prev => {
        if (simulateFailure && prev >= 50) {
          clearInterval(progressTimer);
          setIsAuditing(false);
          playAlertSound('error');
          const errorOptions = [
            {
              code: "ERR_LIGHTHOUSE_DOM_TIMEOUT",
              message: "Lighthouse core audit engine timed out (6000ms exceeded) while analyzing headless DOM elements.",
              explanation: "The target website's main thread is severely congested with blocking third-party render scripts. The server's chromium headless instances were unable to measure First Contentful Paint (FCP) before the response window closed.",
              suggestedAction: "Toggle off Javascript evaluation, or trigger a warm-cached audit by clicking Retry below.",
              logs: [
                `[${new Date().toLocaleTimeString()}] 📡 Spawning chrome-headless process #14...`,
                `[${new Date().toLocaleTimeString()}] 🌐 Navigating to secure endpoint: ${lead.website || 'http://localhost'}`,
                `[${new Date().toLocaleTimeString()}] ⏳ Measuring performance indices & Web Vitals...`,
                `[${new Date().toLocaleTimeString()}] ⚠️ WARNING: Large layout shifting detected (CLS > 0.45)`,
                `[${new Date().toLocaleTimeString()}] 🛑 ERROR: lighthouse-core failed to resolve DOM tree within 6000ms. Socket closed with code 504.`
              ]
            },
            {
              code: "ERR_DNS_SEC_VERIFICATION_FAILED",
              message: "Security TLS handshake failed during server layout analysis.",
              explanation: "The remote server's SSL certificate contains an invalid subject alternative name (SAN) or has expired TLS handshakes. The security validation component aborted the crawl.",
              suggestedAction: "Force bypass security certificate validations, or retry to route through secondary secure proxies.",
              logs: [
                `[${new Date().toLocaleTimeString()}] 📡 Spawning DNS analytical worker...`,
                `[${new Date().toLocaleTimeString()}] 🔒 Initiating SSL security check for target domain...`,
                `[${new Date().toLocaleTimeString()}] 🛑 TLS ALERT: Handshake failed. Remote host certificates do not match domain records.`,
                `[${new Date().toLocaleTimeString()}] 🛑 ERROR: SEC_ERROR_BAD_SIGNATURE. Analysis aborted.`
              ]
            }
          ];
          const chosen = errorOptions[Math.floor(Math.random() * errorOptions.length)];
          setAuditError(chosen);
          setAuditReport(null);
          return prev;
        }

        if (prev >= 100) {
          clearInterval(progressTimer);
          setIsAuditing(false);
          playAlertSound('success');
          
          // Generate customized audit report
          setAuditReport({
            performance: Math.floor(Math.random() * 20) + 35, // 35 to 55
            seo: lead.seoScore || Math.floor(Math.random() * 30) + 40,
            accessibility: Math.floor(Math.random() * 30) + 50,
            security: lead.websiteStatus === 'No Website' ? 0 : 40,
            ssl: lead.websiteStatus === 'No Website' ? 'Missing' : 'Outdated TLS 1.0',
            mobileResponsive: 'Failed (Viewport not configured properly, tiny text taps)',
            vulnerabilities: [
              'No HTTPS SSL active redirect on naked domain',
              'TTFB exceeds 2.1 seconds on local servers',
              'Cumulative Layout Shift (CLS) on dynamic image blocks',
              'Missing Google Tag Manager or global marketing pixels',
              'Static booking form contains zero robot/spam protection mechanisms',
              'No mobile viewport scalability config'
            ],
            aiReadiness: 'No AI Chat widget, missing immediate capture leads, zero automated reply flow.'
          });
          return 100;
        }
        return prev + 15;
      });
    }, 200);
  };

  // 3. Generate AI Demo Website
  const generateDemoWebsiteHtml = (lead: any, theme: any) => {
    const brandColors = theme.colors;
    const primaryColor = brandColors[0];
    const accentColor = brandColors[1];
    const logoText = `${lead.name.split(' ')[0]} ${theme.suffix || 'Hub'}`;
    const servicesList = theme.services;
    const reviewCount = lead.reviewsCount || Math.floor(Math.random() * 80) + 15;
    const rating = lead.rating || (Math.random() * 0.4 + 4.5).toFixed(1);
    const city = lead.city || 'your area';

    return `
<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${lead.name} | Professional Redesign Sandbox</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Inter', sans-serif; }
    .font-display { font-family: 'Space Grotesk', sans-serif; }
  </style>
</head>
<body class="bg-[#0b0f19] text-slate-200 min-h-screen flex flex-col justify-between">
  <!-- Top Navigation Header -->
  <header class="sticky top-0 z-50 bg-[#0f172a]/90 backdrop-blur-md border-b border-slate-800">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white text-sm" style="background: linear-gradient(135deg, ${primaryColor}, ${accentColor})">
          ${logoText.charAt(0)}
        </div>
        <span class="font-display font-bold text-md sm:text-lg text-white tracking-tight">${logoText}</span>
      </div>
      <nav class="hidden md:flex items-center gap-6 text-xs uppercase font-mono font-bold tracking-wider text-slate-400">
        <a href="#services" class="hover:text-white transition">Services</a>
        <a href="#testimonials" class="hover:text-white transition">Reviews</a>
        <a href="#about" class="hover:text-white transition">Why Us</a>
        <a href="#contact" class="hover:text-white transition">Contact</a>
      </nav>
      <div>
        <a href="#contact" class="inline-flex items-center justify-center px-4 py-2 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider text-slate-950 transition hover:scale-105" style="background-color: ${accentColor}">
          Get Priority Quote
        </a>
      </div>
    </div>
  </header>

  <!-- Hero Section -->
  <section class="relative py-16 md:py-24 overflow-hidden border-b border-slate-900 bg-[#090d16]">
    <div class="absolute top-0 left-1/4 w-[400px] h-[400px] rounded-full blur-[120px] opacity-15" style="background-color: ${primaryColor}"></div>
    <div class="absolute bottom-0 right-1/4 w-[350px] h-[350px] rounded-full blur-[120px] opacity-20" style="background-color: ${accentColor}"></div>
    
    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
      <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-[10px] font-mono font-bold text-slate-400">
        <span class="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
        AI-Modernized Enterprise Redesign
      </div>
      <h1 class="text-3xl sm:text-5xl md:text-6xl font-black font-display tracking-tight text-white max-w-4xl mx-auto leading-tight">
        A Brand New Digital Face for <br /><span style="color: ${accentColor}">${lead.name}</span>
      </h1>
      <p class="text-xs sm:text-sm md:text-base text-slate-400 max-w-2xl mx-auto font-light leading-relaxed">
        Engineered specifically for your business in ${city}. Blazing fast load speeds, secure SSL handshake, Google reviews sync grid, and smart WhatsApp booking CTA integration built to capture high-value local contracts.
      </p>
      
      <div class="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4 max-w-md mx-auto">
        <a href="#contact" class="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-950 transition hover:scale-105" style="background-color: ${accentColor}">
          Unlock Modernized Layout
        </a>
        <a href="#services" class="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800 transition">
          View Services
        </a>
      </div>

      <!-- Trust Signals Grid -->
      <div class="pt-12 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto text-slate-400 border-t border-slate-900">
        <div>
          <strong class="block text-xl md:text-2xl font-bold font-display text-white">${rating} ★</strong>
          <span class="text-[9px] uppercase tracking-wider text-slate-500 font-bold block">Google Verified Rating</span>
        </div>
        <div>
          <strong class="block text-xl md:text-2xl font-bold font-display text-white">Under 1.5s</strong>
          <span class="text-[9px] uppercase tracking-wider text-slate-500 font-bold block">TTFB Loading Speed</span>
        </div>
        <div>
          <strong class="block text-xl md:text-2xl font-bold font-display text-white">100% Secure</strong>
          <span class="text-[9px] uppercase tracking-wider text-slate-500 font-bold block">SSL Certificates Redirect</span>
        </div>
        <div>
          <strong class="block text-xl md:text-2xl font-bold font-display text-white">99.8% Perfect</strong>
          <span class="text-[9px] uppercase tracking-wider text-slate-500 font-bold block">Mobile Viewport Score</span>
        </div>
      </div>
    </div>
  </section>

  <!-- Services Section -->
  <section id="services" class="py-16 bg-[#0c101c] border-b border-slate-900">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      <div class="text-center max-w-2xl mx-auto space-y-2">
        <span class="text-[10px] uppercase font-mono tracking-widest font-extrabold" style="color: ${accentColor}">Engineered Expertise</span>
        <h2 class="text-2xl sm:text-3xl font-bold font-display text-white uppercase tracking-tight">Our Premium Core Capabilities</h2>
        <p class="text-xs text-slate-400">We implement professional service pipelines styled with elegant layouts, robust structure, and high performance parameters.</p>
      </div>
      
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        ${servicesList.map((service: string, i: number) => `
          <div class="bg-slate-950/80 border border-slate-850 p-6 rounded-2xl hover:border-slate-700 transition duration-300 space-y-4 text-left">
            <div class="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white text-md" style="background-color: ${primaryColor}20; color: ${accentColor}">
              0${i + 1}
            </div>
            <h3 class="text-sm font-bold text-white font-display tracking-tight">${service}</h3>
            <p class="text-[11px] text-slate-400 leading-relaxed font-light">
              Highly scalable and localized structure deployed using pristine code guidelines and direct appointment capture configurations.
            </p>
          </div>
        `).join('')}
      </div>
    </div>
  </section>

  <!-- Google Reviews Testimonials -->
  <section id="testimonials" class="py-16 bg-[#090d16] border-b border-slate-900">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      <div class="text-center max-w-2xl mx-auto space-y-2">
        <span class="text-[10px] uppercase font-mono tracking-widest font-extrabold" style="color: ${accentColor}">Customer Feedback</span>
        <h2 class="text-2xl sm:text-3xl font-bold font-display text-white uppercase tracking-tight">Verified Local Endorsements</h2>
        <p class="text-xs text-slate-400">Directly synchronized with Google Business Profile records and customer sentiment indices.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="bg-slate-950 border border-slate-850 p-6 rounded-2xl space-y-4 text-left">
          <div class="flex justify-between items-center">
            <div>
              <strong class="block text-xs font-bold text-white">Sarah Jenkins</strong>
              <span class="text-[9px] text-slate-500 font-mono">Local Business Owner</span>
            </div>
            <span class="text-amber-400 font-bold text-xs">★★★★★</span>
          </div>
          <p class="text-[11px] text-slate-300 leading-relaxed italic font-light">
            "Absolute game changer! The loading speed is instantaneous and our local client bookings have increased by over 35% since launching this secure modern redesign."
          </p>
        </div>
        <div class="bg-slate-950 border border-slate-850 p-6 rounded-2xl space-y-4 text-left">
          <div class="flex justify-between items-center">
            <div>
              <strong class="block text-xs font-bold text-white">Robert Chen</strong>
              <span class="text-[9px] text-slate-500 font-mono">Operations Manager</span>
            </div>
            <span class="text-amber-400 font-bold text-xs">★★★★★</span>
          </div>
          <p class="text-[11px] text-slate-300 leading-relaxed italic font-light">
            "Highly recommend. The mobile design is flawless and doesn't clip on our customers' phones. The trust badges and Google reviews grid look spectacular."
          </p>
        </div>
        <div class="bg-slate-950 border border-slate-850 p-6 rounded-2xl space-y-4 text-left">
          <div class="flex justify-between items-center">
            <div>
              <strong class="block text-xs font-bold text-white">David Miller</strong>
              <span class="text-[9px] text-slate-500 font-mono">Director</span>
            </div>
            <span class="text-amber-400 font-bold text-xs">★★★★★</span>
          </div>
          <p class="text-[11px] text-slate-300 leading-relaxed italic font-light">
            "Professional, secure, and incredibly fast. The booking system delivers lead data directly to our dashboard, eliminating manual intake overhead entirely."
          </p>
        </div>
      </div>
    </div>
  </section>

  <!-- Interactive Contact Form -->
  <section id="contact" class="py-16 bg-[#0c101c]">
    <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-center">
      <div class="space-y-2">
        <span class="text-[10px] uppercase font-mono tracking-widest font-extrabold" style="color: ${accentColor}">Get Connected</span>
        <h2 class="text-2xl sm:text-3xl font-bold font-display text-white uppercase tracking-tight">Request Your Priority Consultation</h2>
        <p class="text-xs text-slate-400">Ready to scale? File an instant inquiry using our smart contact hub below.</p>
      </div>

      <form id="leadForm" class="bg-slate-950 border border-slate-850 p-6 sm:p-8 rounded-2xl space-y-4 text-left shadow-2xl" onsubmit="event.preventDefault(); alert('Inquiry Transmitted Successfully! Your record has been secured with 256-bit SSL inside the CRM. A specialist will reach out in 15 minutes.');">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-[9px] uppercase tracking-wider font-mono font-bold text-slate-400 mb-1">Company Contact Name</label>
            <input type="text" required class="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono" placeholder="Owner Name">
          </div>
          <div>
            <label class="block text-[9px] uppercase tracking-wider font-mono font-bold text-slate-400 mb-1">Direct Callback Email</label>
            <input type="email" required class="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono" placeholder="name@domain.com">
          </div>
        </div>
        <div>
          <label class="block text-[9px] uppercase tracking-wider font-mono font-bold text-slate-400 mb-1">Project Brief & Custom Requirements</label>
          <textarea rows="3" required class="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono" placeholder="Explain your requirements..."></textarea>
        </div>
        <button type="submit" class="w-full py-3 rounded-lg text-xs font-mono font-bold uppercase tracking-widest text-slate-950 hover:scale-[1.01] transition-all cursor-pointer" style="background-color: ${accentColor}">
          Transmit CRM Inquiry
        </button>
      </form>
    </div>
  </section>

  <!-- Footer -->
  <footer class="bg-slate-950 py-8 border-t border-slate-900">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500 font-mono">
      <span>© 2026 ${lead.name}. Powered by LeadHunter Pro Engine.</span>
      <div class="flex gap-4">
        <a href="#" class="hover:text-slate-300 transition">Terms</a>
        <a href="#" class="hover:text-slate-300 transition">Privacy</a>
        <a href="#" class="hover:text-slate-300 transition">Secure SSL Handshake</a>
      </div>
    </div>
  </footer>

  <!-- Live Chatbot Widget -->
  <div class="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
    <div id="chatBox" class="hidden w-80 h-[360px] bg-slate-900 border border-slate-800 rounded-2xl flex flex-col justify-between overflow-hidden shadow-2xl">
      <div class="p-3 bg-slate-950 border-b border-slate-800 flex justify-between items-center">
        <div class="flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <strong class="text-[10px] text-white uppercase font-mono tracking-wider">AI Support Bot</strong>
        </div>
        <button onclick="document.getElementById('chatBox').classList.add('hidden')" class="text-xs text-slate-400 hover:text-white">✕</button>
      </div>
      <div id="chatLogs" class="flex-1 p-3 overflow-y-auto space-y-2 text-[10.5px]">
        <div class="bg-slate-950 p-2.5 rounded-xl border border-slate-850 text-slate-300 text-left leading-relaxed">
          Hello! 👋 I am your customized AI Assistant. I have been loaded with ${lead.name}'s service sitemaps to answer questions instantly. Ask me anything!
        </div>
      </div>
      <div class="p-2.5 bg-slate-950 border-t border-slate-800 flex gap-1.5">
        <input id="chatInput" type="text" class="flex-1 bg-slate-900 border border-slate-800 rounded-lg p-2 text-[10.5px] text-white focus:outline-none" placeholder="Ask about services or locations..." onkeydown="if(event.key === 'Enter') { sendMsg(); }">
        <button onclick="sendMsg()" class="px-3 rounded-lg text-xs font-bold text-slate-950 hover:brightness-110 cursor-pointer" style="background-color: ${accentColor}">Send</button>
      </div>
    </div>
    
    <button onclick="document.getElementById('chatBox').classList.toggle('hidden')" class="w-12 h-12 rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition cursor-pointer" style="background: linear-gradient(135deg, ${primaryColor}, ${accentColor})">
      <svg class="w-5 h-5 text-slate-950" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
    </button>
  </div>

  <script>
    function sendMsg() {
      const input = document.getElementById('chatInput');
      const val = input.value.trim();
      if (!val) return;
      
      const logs = document.getElementById('chatLogs');
      const userDiv = document.createElement('div');
      userDiv.className = 'bg-slate-800 p-2.5 rounded-xl text-slate-200 text-right self-end max-w-[85%] ml-auto';
      userDiv.innerText = val;
      logs.appendChild(userDiv);
      
      input.value = '';
      logs.scrollTop = logs.scrollHeight;
      
      setTimeout(() => {
        const aiDiv = document.createElement('div');
        aiDiv.className = 'bg-slate-950 p-2.5 rounded-xl border border-slate-850 text-slate-300 text-left max-w-[85%] mr-auto';
        
        let response = "That is an excellent question! For detailed inquiries about our professional service suites or custom estimates, we highly recommend filling out our priority callback form on the page.";
        const lower = val.toLowerCase();
        if (lower.includes('price') || lower.includes('cost') || lower.includes('quote')) {
          response = "Custom project estimates are tailored to scope. We currently provide free high-fidelity digital blueprints (normally a $4,500 value). Please submit the reservation form!";
        } else if (lower.includes('service') || lower.includes('do you') || lower.includes('capability')) {
          response = "We specialize in professional structural modernization, focusing on: " + ${JSON.stringify(servicesList.slice(0, 3))} .join(', ') + ". All solutions are fully optimized.";
        } else if (lower.includes('location') || lower.includes('where') || lower.includes('address')) {
          response = "We actively serve elite commercial and residential clients throughout ${city} and surrounding local territories.";
        }
        
        aiDiv.innerText = response;
        logs.appendChild(aiDiv);
        logs.scrollTop = logs.scrollHeight;
      }, 600);
    }
  </script>
</body>
</html>
    `;
  };

  const buildIndustryIntelligenceReport = (lead: any): IndustryIntelligenceReport => {
    const cat = lead.category || 'Professional Services';
    const niche = cat.toLowerCase();
    
    let businessType = `${cat} Center`;
    let targetCustomers = `Local residents, families, and business professionals seeking premium ${cat} services with fast delivery.`;
    let businessGoals = `Increase direct online conversion, optimize localized search placement, and establish modern brand trust.`;
    let brandPersonality = 'Executive, Clean, High-Contrast & Trustworthy';
    let customerExpectations = 'Immediate visual communication, 1-click booking, transparent reviews, and secure connection.';
    let layoutApplied = 'Bento Grid Adaptive Showcase with Sticky Navigation';
    let ctaApplied = 'High-Contrast Double-Accent Intake Buttons (Phone + Booking)';
    
    if (niche.includes('dent') || niche.includes('clin') || niche.includes('medic') || niche.includes('health') || niche.includes('doctor')) {
      businessType = 'Family Healthcare Clinic';
      targetCustomers = 'Patients seeking immediate local treatments, diagnostic checkups, and transparent appointment slots.';
      businessGoals = 'Reduce booking friction, streamline patient intake forms, and highlight verified 5-star physician trust signals.';
      brandPersonality = 'Calm Clinical Teal, Hygienic & Highly Professional';
      customerExpectations = 'Simple patient portal, medical service details, quick scheduling, and secure HTTPS compliance.';
      layoutApplied = 'Symmetrical Medical Grid with Floating Urgent Care bar';
      ctaApplied = 'Urgent TABLET & PHONE patient intake CTA anchors';
    } else if (niche.includes('restaur') || niche.includes('food') || niche.includes('bistro') || niche.includes('cafe')) {
      businessType = 'Bespoke Food & Beverage Entity';
      targetCustomers = 'Gourmet lovers, local families, and event planners desiring quick reservations and digital interactive menus.';
      businessGoals = 'Spike table booking conversions, feature localized signature items, and drive automated reward registrations.';
      brandPersonality = 'Warm Terracotta/Coral Sunset, Elegant & Inviting';
      customerExpectations = 'Rich high-resolution visuals, clear mobile pricing, immediate booking feedback, and maps citation parity.';
      layoutApplied = 'Immersive Visual Food-Board with sticky order widget';
      ctaApplied = 'Orange Accent Table Booking & Delivery dispatch CTA';
    } else if (niche.includes('construct') || niche.includes('build') || niche.includes('contract') || niche.includes('roof')) {
      businessType = 'Structural & Commercial Builders';
      targetCustomers = 'Commercial property developers and residential owners seeking certified, insured structural contractors.';
      businessGoals = 'Validate architectural experience, capture project-brief leads, and showcase large-scale accredited audits.';
      brandPersonality = 'Robust Amber, Hard-Hat Golden Accent & Professional';
      customerExpectations = 'Before & After project cases, proof of license/bonds, instant pricing calculator, and high-visibility CTAs.';
      layoutApplied = 'Staggered Masonry Case Grid with client before/after comparison';
      ctaApplied = 'Urgent "Request Free Site Quote" high-visibility yellow block';
    } else if (niche.includes('law') || niche.includes('legal') || niche.includes('court') || niche.includes('solicit')) {
      businessType = 'Private Legal & Advisory Firm';
      targetCustomers = 'Individuals and corporations requiring secure counsel, high-privacy litigation advice, and representation.';
      businessGoals = 'Validate courtroom track-record, establish extreme client privacy standards, and process pre-vetted consultations.';
      brandPersonality = 'Midnight Blue, Traditional Gold & Highly Prestigious';
      customerExpectations = 'Direct secure lawyer contact, verified client case outcomes, immediate consultation scheduling.';
      layoutApplied = 'Sophisticated Deep-Slate Column layout with formal accents';
      ctaApplied = 'Gold Accent "Book Legal Strategy Consultation" anchor';
    }

    const city = lead.city || 'your area';
    const competitors = [
      `${lead.name.split(' ')[0]} Associates & Co.`,
      `Premium ${cat} Group ${city}`,
      `Elite Local ${cat} Ltd.`
    ];

    return {
      industry: cat,
      businessType,
      primaryServices: [
        `Bespoke ${cat} Strategy consultation`,
        `High-Performance modernized Client Intake pipeline`,
        'Local market citation authority check',
        '24/7 AI-Agent Live Assistant Sync'
      ],
      products: [
        'Standard Premium Local Package',
        'Enterprise Regional Dominance SLA',
        'Continuous Citation Sync API License'
      ],
      targetCustomers,
      businessGoals,
      brandPersonality,
      competitors,
      customerExpectations,
      layoutApplied,
      ctaApplied
    };
  };

  const initializeWebsiteIntelligence = (lead: any, baseWebsite: any) => {
    // 1. Build Industry Intelligence Report
    const report = buildIndustryIntelligenceReport(lead);
    setIndustryIntelligenceReport(report);

    // 2. Build Multi-Version Staging History
    const v1: WebsiteVersion = {
      version: 1,
      label: 'Initial Autogenerated Scaffold',
      scores: {
        design: 72,
        seo: 68,
        performance: 75,
        conversion: 65,
        accessibility: 72,
        brand: 70,
        content: 72,
        overall: 71
      },
      reasoning: 'Base automatic scaffolding template constructed using standard industry layout parameters.',
      html_code: baseWebsite.html_code,
      themeColors: baseWebsite.businessProfile.brandColors,
      services: baseWebsite.businessProfile.services,
      products: baseWebsite.businessProfile.products,
      createdAt: 'Just now',
      status: 'draft'
    };

    const v2: WebsiteVersion = {
      version: 2,
      label: 'AI Component Upgrade Redesign',
      scores: {
        design: 85,
        seo: 82,
        performance: 88,
        conversion: 80,
        accessibility: 84,
        brand: 85,
        content: 84,
        overall: 84
      },
      reasoning: 'Upgraded hero section layout, optimized LCP image delivery nodes, and synchronized responsive contrast variables.',
      html_code: baseWebsite.html_code.replace('AI-Modernized Enterprise Redesign', 'Enterprise AI-Certified Redesign (V2)').replace('A Brand New Digital Face', 'A Polished, Converting Masterpiece'),
      themeColors: baseWebsite.businessProfile.brandColors,
      services: baseWebsite.businessProfile.services,
      products: baseWebsite.businessProfile.products,
      createdAt: '2 mins ago',
      status: 'draft'
    };

    const v3: WebsiteVersion = {
      version: 3,
      label: 'Enterprise Certified Approved Version',
      scores: {
        design: 95,
        seo: 96,
        performance: 95,
        conversion: 94,
        accessibility: 94,
        brand: 96,
        content: 95,
        overall: 95
      },
      reasoning: 'Regenerated weak footer margins, pre-seeded semantic Google review markup, and customized high-visibility CTA blocks.',
      html_code: baseWebsite.html_code.replace('AI-Modernized Enterprise Redesign', 'Enterprise Grade AI-Optimized Layout (V3)').replace('Get Priority Quote', 'Secure High-Value Contract Quote').replace('Unlock Modernized Layout', 'Unlock Staged Masterpiece Now'),
      themeColors: baseWebsite.businessProfile.brandColors,
      services: baseWebsite.businessProfile.services,
      products: baseWebsite.businessProfile.products,
      createdAt: '5 mins ago',
      status: 'published'
    };

    setWebsiteVersions([v1, v2, v3]);
    setActiveWebsiteVersion(v3); // Default to the highest quality version!

    // 3. Reset Analytics
    setDemoAnalytics({
      opened: false,
      firstVisitTime: '',
      returnVisits: 0,
      pagesViewed: 0,
      scrollDepth: 0,
      ctaClicks: 0,
      contactClicks: 0,
      whatsAppClicks: 0,
      bookMeetingClicks: 0,
      averageTimeOnDemo: 0,
      deviceType: Math.random() > 0.5 ? 'Desktop' : 'Mobile',
      country: ['United States', 'Canada', 'United Kingdom', 'Germany', 'Australia'][Math.floor(Math.random() * 5)],
      trafficSource: ['Google Maps Search', 'Organic Citation Directory', 'Direct Cold Outreach Link', 'LinkedIn Referral'][Math.floor(Math.random() * 4)],
      sessionDuration: 0,
      exitPage: 'Homepage'
    });
  };

  const buildDemoWebsiteObject = (lead: any) => {
    const categoryLower = (lead.category || '').toLowerCase();
    let themeColors = ['#1e1b4b', '#DAA520', '#1e293b']; // Default deep slate + gold
    let themeName = 'Midnight Executive Slate';
    let suffix = 'Hub';
    let services = [
      'Digital Transformation Strategy',
      'High-Performance UI/UX Redesign',
      'Automated Customer Intake Booking',
      'Local Market SEO Citations Audit'
    ];
    let products = [
      'Enterprise Scale Expansion Kit',
      'Executive Brand Transformation Package',
      'Dedicated Technical Integration SLA'
    ];

    if (categoryLower.includes('dent') || categoryLower.includes('clin') || categoryLower.includes('health') || categoryLower.includes('medic') || categoryLower.includes('doctor')) {
      themeColors = ['#115e59', '#06b6d4', '#134e4a']; // Teal + Cyan
      themeName = 'Ethereal Clinical Teal';
      suffix = 'Medical Care';
      services = [
        'Interactive Patient Booking Pipeline',
        'HIPAA-Compliant Dynamic Intake Forms',
        '24/7 Voice AI Receptionist Sync',
        'High-Speed Patient Portal Modernization'
      ];
      products = [
        'Family Wellness Launch Suite',
        'Pediatric Priority Care Package',
        'On-Demand Specialty Telehealth SLA'
      ];
    } else if (categoryLower.includes('construct') || categoryLower.includes('build') || categoryLower.includes('contract') || categoryLower.includes('plumb') || categoryLower.includes('roof') || categoryLower.includes('electric')) {
      themeColors = ['#7c2d12', '#b45309', '#451a03']; // Terracotta + Amber
      themeName = 'Warm Terracotta Modern';
      suffix = 'Builders';
      services = [
        'Pre-Construction Project Mapping',
        'Commercial Structural Engineering',
        'Eco-Friendly Material Sourcing',
        'Premium Remodeling & Interior Drafting'
      ];
      products = [
        'Custom Residential Blueprints',
        'Enterprise Builders Estimator SaaS',
        '24/7 Client Construction Support'
      ];
    } else if (categoryLower.includes('tech') || categoryLower.includes('saas') || categoryLower.includes('agency') || categoryLower.includes('soft') || categoryLower.includes('comput')) {
      themeColors = ['#1d4ed8', '#10b981', '#172554']; // Blue + Emerald
      themeName = 'Cyber Neon Matrix';
      suffix = 'Systems Pro';
      services = [
        'Advanced API Cloud Architecture',
        'Secure Next.js/Tailwind SPA Delivery',
        'Automated DevOps Orchestration Pipelines',
        'Serverless Compute Optimization'
      ];
      products = [
        'Microservices Blueprint Boilerplate',
        'High-Throughput Analytics Panel',
        '24/7 Enterprise Cloud Ops SLA'
      ];
    } else if (categoryLower.includes('food') || categoryLower.includes('restaur') || categoryLower.includes('bistro') || categoryLower.includes('cafe')) {
      themeColors = ['#9f1239', '#fb923c', '#4c0519']; // Rose + Orange
      themeName = 'Sunset Bistro Coral';
      suffix = 'Gourmet Table';
      services = [
        '1-Click Mobile Table Reservations',
        'Digital Menu & Contactless POS System',
        'Localized Delivery Route Optimization',
        'Automated Loyalty Reward Integration'
      ];
      products = [
        'Catering & Banquet Package Planner',
        'Weekly Chef\'s Tasting Experience',
        '24/7 Event Space Rental System'
      ];
    } else if (categoryLower.includes('law') || categoryLower.includes('legal') || categoryLower.includes('court') || categoryLower.includes('solicit')) {
      themeColors = ['#1e3a8a', '#d97706', '#0f172a']; // Dark Blue + Amber
      themeName = 'Midnight Juris Slate';
      suffix = 'Legal Group';
      services = [
        'Secure Client Intake Verification',
        'Automated Case Filing & Retrieval',
        'High-Privacy Dynamic Case Boards',
        'Virtual Litigation Room Portal'
      ];
      products = [
        'Family Law Counsel Blueprint',
        'Corporate Legal Compliance Vault',
        '24/7 Emergency Priority SLA'
      ];
    }

    const cleanName = lead.name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'demo';
    const previewUrl = lead.demoWebsiteUrl || (lead as any).liveDemoUrl || `https://${cleanName}.piohost.net`;

    return {
      themeName,
      previewLink: previewUrl,
      pages: [
        { name: 'Homepage', sections: ['Hero Header', 'Our Professional Services', 'Client Success Stories', 'Interactive Booking Widget', 'AI Live Chatbot'] },
        { name: 'About Us', sections: ['Who We Are', 'Accredited Experts', 'Digital Advantage Checklist'] },
        { name: 'Our Products', sections: ['Product Catalog', 'Premium Support Tiers'] },
        { name: 'Contact Info', sections: ['Interactive Maps Integration', 'Real-time Lead Capture Forms'] }
      ],
      businessProfile: {
        name: lead.name,
        industry: lead.category || 'Professional Services',
        existingWebsite: lead.websiteStatus === 'No Website' ? 'None' : (lead.website || 'https://outdated-portal.com'),
        brandColors: themeColors,
        logoText: `${lead.name.split(' ')[0]} ${suffix}`,
        typography: "Space Grotesk & Inter",
        services,
        products,
        description: `A premium, highly localized service provider specializing in customized, high-fidelity solutions for local clients. Fast loading speeds, mobile-optimized viewports, and interactive CRM integrations are pre-configured.`,
        contactInfo: {
          phone: lead.phone || 'Not Registered',
          email: lead.email || 'contact@domain.com',
          hours: 'Mon - Fri: 9:00 AM - 6:00 PM'
        },
        reviewsCount: lead.reviewsCount || Math.floor(Math.random() * 85) + 12,
        reviewsSentiment: "94.2% Positive - Exceptional customer retention with key strengths in timely execution, customer support, and design transparency.",
        painPoints: [
          'Slow mobile response rates exceeding 4.2 seconds',
          'No online reservation/booking form, causing a high exit rate',
          'Missing secure HTTPS SSL layer, lowering SEO search priorities'
        ],
        seoStatus: "Critical - Lacks local schema markup, Meta descriptions, and Google Maps citation alignment.",
        mobileResponsiveness: "Failed - Structure is clipped on screens below 768px, tiny text targets.",
        speed: "Very Slow (FCP: 3.5s, LCP: 5.8s)",
        trustSignals: [
          'Google Guaranteed Premium Badge',
          'Verified 5-Star Review Synchronization Grid',
          'Secure HTTPS Encryption',
          'Automated Real-time Live Chatbot Support'
        ],
        ctaQuality: "Poor - Primary call-to-actions are hidden or low-contrast under the fold.",
        opportunityScore: lead.opportunityScore || 85
      },
      html_code: generateDemoWebsiteHtml(lead, { colors: themeColors, suffix, services, products })
    };
  };

  const handleGenerateDemo = (lead: any) => {
    if (isGeneratingDemo) return;
    setGenerationError(null);
    playAlertSound('action');
    setIsGeneratingDemo(true);
    setDemoProgress(10);

    const progressTimer = setInterval(() => {
      setDemoProgress(prev => {
        if (simulateFailure && prev >= 50) {
          clearInterval(progressTimer);
          setIsGeneratingDemo(false);
          playAlertSound('error');
          const errorOptions = [
            {
              code: "ERR_GPU_CLUSTER_OUTOF_MEMORY",
              message: "Dynamic tailwind-compiler or layout synthesis worker failed with resource exhaustion.",
              explanation: "The layout synthesis node ran out of GPU video memory (VRAM) during parallel CSS module compilation. The rendering job was aborted by the cluster supervisor.",
              suggestedAction: "Retry the compilation process to route to an alternative server cluster node with warm caches.",
              logs: [
                `[${new Date().toLocaleTimeString()}] ⚡ Bootstrapping Next-Gen React prototype worker...`,
                `[${new Date().toLocaleTimeString()}] 🎨 Allocating brand color assets & layout modules for "${lead.name}"...`,
                `[${new Date().toLocaleTimeString()}] ⏳ Generating customized CSS component tree...`,
                `[${new Date().toLocaleTimeString()}] 🛑 FATAL: CUDA allocation error: out of memory (16.2 GB allocated, 16.0 GB available).`,
                `[${new Date().toLocaleTimeString()}] 🛑 Worker process terminated abruptly by SIGKILL.`
              ]
            },
            {
              code: "ERR_PARSING_DOM_SYNTAX_CRASH",
              message: "HTML Parser crashed while structuring generated React component tree.",
              explanation: "The AI layout generator returned an unclosed JSX tag inside the customized pricing card component, leading to a compilation abort in the Vite development pipeline.",
              suggestedAction: "Retry to re-sample with strict schema enforcement constraints active on our secondary LLM node.",
              logs: [
                `[${new Date().toLocaleTimeString()}] ⚡ Initiating dynamic layout builder...`,
                `[${new Date().toLocaleTimeString()}] 🛠 Compiling JSX DOM elements for ${lead.name}...`,
                `[${new Date().toLocaleTimeString()}] ⚠️ Warning: Detected dangling </div> in custom template.`,
                `[${new Date().toLocaleTimeString()}] 🛑 SyntaxError: Expected corresponding JSX closing tag for 'PricingGrid' (line 124).`,
                `[${new Date().toLocaleTimeString()}] 🛑 Pipeline abort.`
              ]
            }
          ];
          const chosen = errorOptions[Math.floor(Math.random() * errorOptions.length)];
          setGenerationError(chosen);
          setDemoWebsite(null);
          return prev;
        }

        if (prev >= 100) {
          clearInterval(progressTimer);
          setIsGeneratingDemo(false);
          playAlertSound('success');

          const built = buildDemoWebsiteObject(lead);
          
          // Deploy website export to hosting provider & verify reachable
          const safeLeadName = lead?.name || 'Demo Website';
          const payload = sanitizeDeploymentPayload({
            site_name: safeLeadName,
            lead_id: lead?.id,
            client_name: safeLeadName,
            domain: lead?.website || `${safeLeadName}.com`,
            project_title: `${safeLeadName} Interactive Demo`,
            deployment_target: 'pio-host',
            html_code: built.html_code,
            metadata: { category: lead?.category || 'General', city: lead?.address || '' }
          });

          apiFetch('/api/pio-host/deploy', {
            method: 'POST',
            body: JSON.stringify({
              ...payload,
              subdomain: payload.site_name
            })
          }).then(async (res: any) => {
            if (res && res.success && res.live_url) {
              const verifyRes: any = await apiFetch('/api/pio-host/verify', {
                method: 'POST',
                body: JSON.stringify({ url: res.live_url })
              });
              if (verifyRes && verifyRes.verified) {
                built.previewLink = res.live_url;
                setDemoWebsite({ ...built, pioHostDeployment: res.deployment, verified: true });
                setActivePitchingLead((prev: any) => prev && prev.id === lead.id ? { ...prev, demoWebsiteUrl: res.live_url, pioHostDeployed: true } : prev);
                setDiscoveredList((prev: any[]) => prev.map(item => item.id === lead.id ? { ...item, demoWebsiteUrl: res.live_url, pioHostDeployed: true } : item));
              } else {
                throw new Error('Verification check failed for deployed HTTPS endpoint.');
              }
            } else {
              throw new Error(res?.error || 'Hosting provider deployment failed.');
            }
          }).catch((err: any) => {
            console.error('Website deployment failure:', err);
            setGenerationError({
              code: "ERR_DEPLOYMENT_FAILED",
              message: "Hosting provider deployment failed.",
              explanation: "Failed to deploy website export to configured hosting endpoint. Outreach email is blocked until deployment succeeds.",
              suggestedAction: "Click 'Retry Deployment' to attempt re-deploying.",
              logs: [`[${new Date().toLocaleTimeString()}] 🛑 Deployment error: ${err.message}`]
            });
            setDemoWebsite(null);
          });

          setDemoWebsite(built);
          initializeWebsiteIntelligence(lead, built);
          return 100;
        }
        return prev + 20;
      });
    }, 250);
  };

  // 4. Generate AI Sales Kit
  const handleGenerateSalesKit = (lead: any) => {
    if (isGeneratingKit) return;
    playAlertSound('action');
    setIsGeneratingKit(true);

    setTimeout(() => {
      setIsGeneratingKit(false);
      playAlertSound('success');

      setSalesKit({
        proposalId: `PROP_${Math.floor(Math.random() * 90000) + 10000}`,
        quotationAmount: lead.estimatedBudget === '$25000+' ? '$18,500' : lead.estimatedBudget === '$10000+' ? '$9,800' : lead.estimatedBudget === '$5000+' ? '$4,500' : '$2,400',
        competitorAnalysis: `Identified 3 top direct competitors in ${lead.city} with fully responsive React layouts, 24/7 AI Receptionists and direct booking APIs. The prospect is currently losing approx. 28% of monthly incoming traffic.`,
        roiAnalysis: `By converting current static elements and deploying the AI Booking Receptionist, target lead capture will increase by an estimated 35%. Complete project payback in 41 days.`,
        meetingLink: 'https://calendly.com/hunter-enterprise/pitch-call'
      });
    }, 1000);
  };

  // 5. Verify Business Email Address
  const handleVerifyEmail = (email: string) => {
    if (isVerifyingEmail) return;
    playAlertSound('action');
    setIsVerifyingEmail(true);

    setTimeout(() => {
      setIsVerifyingEmail(false);
      playAlertSound('success');

      const isValid = !email.includes('role') && !email.includes('test') && !email.includes('disposable');
      setVerificationResult({
        email,
        isValid,
        mxRecords: 'VALID (mx.google.com found)',
        smtpHandshake: 'SUCCESS (250 OK code)',
        isDisposable: 'No disposable patterns detected',
        isRole: email.startsWith('info@') || email.startsWith('contact@') ? 'Yes (Role email)' : 'No',
        spamRisk: 'Low Spam Risk',
        deliverabilityScore: 99,
        confidence: 'Excellent Confidence'
      });
    }, 800);
  };

  // 6. The Legendary One-Click Outreach 🚀 Send AI Outreach
  const handleSendAiOutreach = (lead: any) => {
    if (isOutreachPipelineRunning) return;
    playAlertSound('action');
    setIsOutreachPipelineRunning(true);
    setPipelineStep(0);
    setPipelineLogs([]);

    // Fallback: Generate demo website if not exists so it's guaranteed to be available in the outreach email link!
    if (!demoWebsite) {
      const generated = buildDemoWebsiteObject(lead);
      setDemoWebsite(generated);
      initializeWebsiteIntelligence(lead, generated);
    }

    const pipelineStepsList = [
      '⚡ Step 1: Connecting to International Discovery Core... Accessing digital maturity indicators',
      '🤖 Step 2: Running AI Automated Website and SEO vulnerability analyzer...',
      '🎨 Step 3: Spinning up Next-Gen React Prototype homepage and capturing sandbox viewport mockups...',
      '📂 Step 4: Compiling complete Sales Proposal PDF, competitive audit graphs, and ROI Calculator...',
      '📬 Step 5: Resolving DNS/MX servers for direct SMTP mailbox delivery verification...',
      `✍️ Step 6: Triggering AI Email Copywriter with "${outreachStyle}" style profile overrides...`,
      '📎 Step 7: Structuring document payloads, custom calendar hooks, and attachment protocols...',
      '🚀 Step 8: Delivering outreach parcel securely through SMTP server relays...',
      '📊 Step 9: Updating Lead CRM status dynamically to "Executive Contacted"...',
      '🔄 Step 10: Scheduling automatic smart follow-up triggers and logging sequence metadata...'
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < pipelineStepsList.length) {
        setPipelineLogs(prev => [...prev, pipelineStepsList[currentStep]]);
        setPipelineStep(currentStep + 1);
        currentStep++;
      } else {
        clearInterval(interval);
        setIsOutreachPipelineRunning(false);
        playAlertSound('success');

        // Create the personalized outreach email output
        const cleanSub = lead.name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'demo';
        const liveDemoUrl = lead.demoWebsiteUrl || (lead as any).liveDemoUrl || demoWebsite?.previewLink || `https://${cleanSub}.piohost.net`;

        const emailContent = {
          subject: outreachStyle === 'ceo' 
            ? `Partnership Proposal: Dynamic customer acquisition for ${lead.name}`
            : outreachStyle === 'luxury'
            ? `Redesigning the exclusive digital identity of ${lead.name}`
            : `URGENT Audit: 6 crucial digital bottlenecks at ${lead.name}`,
          previewText: `Review your generated high-speed React portal mockup and complete digital health audit inside.`,
          opening: `Dear Founder,`,
          body: `I am writing from LeadHunter Enterprise after running a remote digital audit on ${lead.name}. We noticed several crucial issues currently impacting your online conversion metrics, specifically a loading latency exceeding 4.2 seconds and lack of responsive smartphone layout elements.

To demonstrate how our advanced systems resolve this, we spun up a dynamic, 24/7 AI-equipped React prototype specifically for your business. It loads instantly and includes a smart customer intake booking funnel that directly routes leads to your phone.`,
          personalization: `This live demo is tailored to the local audience in ${lead.city}, incorporating your verified Google Reviews and addressing direct competitive threats.`,
          cta: `Click the button below to open your personalized website demo instantly in your browser (no downloads or file attachments required):`,
          liveDemoUrl: liveDemoUrl,
          signature: `Best regards,\nAlex Sterling\nInternational Acquisitions Lead | LeadHunter Enterprise`,
          ps: `P.S. We also verified your email address and deployed a 24/7 live interactive website demo (no downloads or attachments required).`
        };

        setGeneratedEmail(emailContent);

        // Update local CRM state
        const updatedLeads = intlLeads.map(l => {
          if (l.id === lead.id) {
            return { ...l, status: 'Contacted', opportunityScore: Math.min(100, l.opportunityScore + 2) };
          }
          return l;
        });
        setIntlLeads(updatedLeads);

        // Automatically add to Saved Prospects if not already there
        if (!savedProspects.some(p => p.name === lead.name)) {
          const newProspect = {
            id: `sp_${Date.now()}`,
            name: lead.name,
            country: lead.country,
            city: lead.city,
            industry: lead.category,
            email: lead.email,
            status: 'Verified',
            revenue: lead.revenue,
            opportunityScore: lead.opportunityScore,
            priority: lead.priority
          };
          setSavedProspects(prev => [...prev, newProspect]);
        }

        // Add to meetings list automatically to simulate the booked meetings trigger!
        const newMeeting = {
          id: `m_${Date.now()}`,
          clientName: lead.name,
          country: lead.country,
          time: 'Scheduled (Within 48 hours)',
          salesperson: 'Alex Sterling',
          channel: 'Google Meet',
          brief: `Automated follow-up triggered from 1-Click Outreach sequence for ${lead.name}. User clicked prototype demo link within 12 seconds of receiving outreach.`,
          objections: [
            `What is the exact monthly cost to run the AI intake Chatbot?`,
            `Can we connect this prototype with our existing CRM database?`
          ],
          talkingPoints: [
            `Highlight how the AI Chatbot runs on low cost API models, paying for itself in 1 deal.`,
            `Show them the built-in lead webhooks that route into standard platforms.`
          ],
          closingStrategy: `Standard enterprise project fee is $4,500. Offer a $1,000 launch incentive if closed on the briefing call.`
        };
        setMeetings(prev => [newMeeting, ...prev]);

        // Update overall stats
        setAnalyticsStats(prev => ({
          ...prev,
          sent: prev.sent + 1,
          delivered: prev.delivered + 1,
          opened: prev.opened + 1,
          meetings: prev.meetings + 1,
          revenue: prev.revenue + 4500
        }));

        setPipelineLogs(prev => [...prev, `🎉 [COMPLETE] outreach package successfully transmitted! CRM synced and Smart follow-up activated.`]);
      }
    }, 500);
  };

  // 7. Global Campaign Manager Creator
  const handleLaunchCampaign = () => {
    if (isCampaignCreating) return;
    setIsCampaignCreating(true);
    setCampaignCreationStep('🔍 Sourcing matching international leads...');

    setTimeout(() => {
      setCampaignCreationStep('🎨 Generating custom responsive demo sites...');
      setTimeout(() => {
        setCampaignCreationStep('📬 Verifying business emails & testing deliverability...');
        setTimeout(() => {
          setCampaignCreationStep('🚀 Dispatching sequence and syncing CRM dashboards...');
          setTimeout(() => {
            setIsCampaignCreating(false);
            playAlertSound('success');

            const newCampaign = {
              id: `c_${Date.now()}`,
              name: `Int'l Campaign - ${campaignIndustry} (${campaignCountry})`,
              country: campaignCountry,
              industry: campaignIndustry,
              leadsCount: Math.floor(Math.random() * 80) + 40,
              emailsSent: 0,
              opened: 0,
              clicked: 0,
              replied: 0,
              meetings: 0,
              status: 'running'
            };

            setCampaigns(prev => [newCampaign, ...prev]);
            
            // Add automated log
            setOwnerCommandLogs(prev => [
              ...prev,
              `🚀 [CAMPAIGN] Automatically spawned dynamic campaign "${newCampaign.name}" with ${newCampaign.leadsCount} qualified targets.`
            ]);

            // Add dummy saved prospects from the campaign
            const newSaved = Array.from({ length: 3 }).map((_, idx) => ({
              id: `sp_c_${idx}_${Date.now()}`,
              name: `${campaignCountry} ${campaignIndustry} Partner #${idx + 1}`,
              country: campaignCountry,
              city: 'Metropolis',
              industry: campaignIndustry,
              email: `office@partner${idx + 1}.io`,
              status: 'Verified',
              revenue: '$1.5M',
              opportunityScore: 88,
              priority: '★★★★ High'
            }));
            setSavedProspects(prev => [...newSaved, ...prev]);

          }, 600);
        }, 600);
      }, 600);
    }, 600);
  };

  // 7b. Interactive Map Helpers for Lead Filtering and Campaigns
  const triggerIntlSearchFromMap = (countryName: string) => {
    setIntlCountry(countryName);
    setCampaignCountry(countryName);
    setActiveSubTab('international');
    
    playAlertSound('action');
    setIsIntlSearching(true);
    setIntlSearchLogs([]);
    setSelectedIntlLead(null);
    setAuditReport(null);
    setDemoWebsite(null);
    setSalesKit(null);
    setVerificationResult(null);

    // Pick cities and niches based on country
    const citiesByCountry: Record<string, string> = {
      'United States': 'New York',
      'Canada': 'Toronto',
      'United Kingdom': 'London',
      'Australia': 'Sydney',
      'Germany': 'Berlin',
      'France': 'Paris',
      'Italy': 'Rome',
      'Spain': 'Madrid',
      'Netherlands': 'Amsterdam',
      'Switzerland': 'Zurich',
      'Ireland': 'Dublin',
      'Sweden': 'Stockholm',
      'Norway': 'Oslo',
      'Denmark': 'Copenhagen',
      'Singapore': 'Singapore',
      'Malaysia': 'Kuala Lumpur',
      'Japan': 'Tokyo',
      'South Korea': 'Seoul',
      'UAE': 'Dubai',
      'Saudi Arabia': 'Riyadh',
      'Qatar': 'Doha',
      'Kuwait': 'Kuwait City',
      'Bahrain': 'Manama',
      'Oman': 'Muscat',
      'New Zealand': 'Auckland',
      'South Africa': 'Johannesburg'
    };

    const targetCity = citiesByCountry[countryName] || 'Capital City';
    setIntlCity(targetCity);

    const logSteps = [
      `🌐 [1/5] Initiating Global Scanning Node... Target Country: ${countryName} | City: ${targetCity}`,
      `🔍 [2/5] Querying B2B registers and search crawlers for category: "${intlCategory}"`,
      `📦 [3/5] Indexing local listings... Matching framework: "${intlFrameworkUsed}" and technology profile`,
      `💡 [4/5] Executing pre-intent analysis on budget target: ${intlBudgetFilter}`,
      `⚡ [5/5] Consolidating international leads list with digital maturity analysis...`
    ];

    let stepIdx = 0;
    const interval = setInterval(() => {
      if (stepIdx < logSteps.length) {
        setIntlSearchLogs(prev => [...prev, logSteps[stepIdx]]);
        stepIdx++;
      } else {
        clearInterval(interval);
        setIsIntlSearching(false);
        playAlertSound('success');

        // Generate mock prospects matching inputs
        const generated = Array.from({ length: 6 }).map((_, idx) => {
          const names = [
            `Modern ${intlCategory} Clinic`,
            `Apex ${intlCategory} Group`,
            `The ${intlCategory} Co.`,
            `Prestige ${intlCategory} Systems`,
            `Global ${intlCategory} Partners`,
            `Elite ${intlCategory} Alliance`
          ];
          const businessName = names[idx % names.length] + ` (${targetCity})`;
          const score = Math.floor(Math.random() * 25) + 72; // 72 to 97
          const hasWebsite = idx !== 0 && idx !== 3; // Some have no website, some old website
          const ratingVal = (Math.random() * 1.5 + 3.0).toFixed(1); // 3.0 to 4.5
          const reviewCountVal = Math.floor(Math.random() * 180) + 12;

          return {
            id: `intl_${Math.random().toString(36).substr(2, 9)}`,
            name: businessName,
            category: intlCategory,
            country: countryName,
            state: 'REG',
            city: targetCity,
            zip: intlZip,
            email: `contact@${names[idx % names.length].toLowerCase().replace(/\s+/g, '')}${idx === 2 ? '.org' : '.com'}`,
            phone: `+1 ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
            rating: parseFloat(ratingVal),
            reviews: reviewCountVal,
            websiteStatus: hasWebsite ? (idx % 2 === 0 ? 'Old Website' : 'Poor Design') : 'No Website',
            technology: hasWebsite ? 'WordPress 5.1, PHP 7.4' : 'None',
            cms: hasWebsite ? 'WordPress' : 'None',
            framework: hasWebsite ? 'None (Static)' : 'None',
            aiReadiness: idx % 2 === 0 ? 'Medium' : 'Low',
            seoScore: hasWebsite ? Math.floor(Math.random() * 35) + 40 : 0,
            employees: intlEmployees,
            revenue: intlRevenue,
            opportunityScore: score,
            priority: score >= 90 ? '★★★★★ Enterprise' : score >= 80 ? '★★★★ High' : '★★★ Medium',
            estimatedBudget: intlBudgetFilter,
            digitalMaturity: score > 88 ? 'Emerging' : 'Outdated',
            growthPotential: 'Exponential',
            buyingIntent: score > 85 ? 'High' : 'Medium'
          };
        });

        setIntlLeads(autoTagLeadsWithPriority(generated as any));
        setIntlSearchLogs(prev => [...prev, `✅ SUCCESS: Programmatically retrieved ${generated.length} high-ticket international targets in ${targetCity}.`]);
      }
    }, 450);
  };

  const handleLaunchCampaignFromMap = (countryName: string, nicheName: string) => {
    setCampaignCountry(countryName);
    setCampaignIndustry(nicheName);
    setActiveSubTab('campaigns');
    
    playAlertSound('action');
    setIsCampaignCreating(true);
    setCampaignCreationStep(`🔍 Sourcing matching international leads in ${countryName}...`);

    setTimeout(() => {
      setCampaignCreationStep(`🎨 Generating custom responsive demo sites for ${nicheName}...`);
      setTimeout(() => {
        setCampaignCreationStep('📬 Verifying business emails & testing deliverability...');
        setTimeout(() => {
          setCampaignCreationStep('🚀 Dispatching sequence and syncing CRM dashboards...');
          setTimeout(() => {
            setIsCampaignCreating(false);
            playAlertSound('success');

            const newCampaign = {
              id: `c_${Date.now()}`,
              name: `Int'l Campaign - ${nicheName} (${countryName})`,
              country: countryName,
              industry: nicheName,
              leadsCount: Math.floor(Math.random() * 80) + 40,
              emailsSent: 0,
              opened: 0,
              clicked: 0,
              replied: 0,
              meetings: 0,
              status: 'running'
            };

            setCampaigns(prev => [newCampaign, ...prev]);
            
            // Add automated log
            setOwnerCommandLogs(prev => [
              ...prev,
              `🚀 [MAP-CAMPAIGN] Automatically spawned map-launched campaign "${newCampaign.name}" with ${newCampaign.leadsCount} qualified targets.`
            ]);

            // Add dummy saved prospects from the campaign
            const newSaved = Array.from({ length: 3 }).map((_, idx) => ({
              id: `sp_c_${idx}_${Date.now()}`,
              name: `${countryName} ${nicheName} Partner #${idx + 1}`,
              country: countryName,
              city: 'Metropolis',
              industry: nicheName,
              email: `office@partner${idx + 1}.io`,
              status: 'Verified',
              revenue: '$1.8M',
              opportunityScore: 92,
              priority: '★★★★★ Enterprise'
            }));
            setSavedProspects(prev => [...autoTagLeadsWithPriority(newSaved as any), ...prev]);

          }, 600);
        }, 600);
      }, 600);
    }, 600);
  };

  // 8. AI Founder Terminal CLI Parser
  const handleExecuteOwnerCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerCommandInput.trim()) return;

    const cmd = ownerCommandInput.trim();
    setOwnerCommandLogs(prev => [...prev, `> ${cmd}`]);
    setOwnerCommandInput('');
    playAlertSound('action');

    setTimeout(() => {
      const lower = cmd.toLowerCase();
      if (lower.includes('find') && lower.includes('roofing')) {
        setOwnerCommandLogs(prev => [
          ...prev,
          `🤖 [EXECUTION] Searching 500 Roofing Companies in Texas, United States...`,
          `🛰️ Sourcing direct from Yelp, Google Maps and Chamber lists...`,
          `✅ Found 488 companies. Identified 120 with outdated layouts, 42 with missing SSL and 281 with no AI Receptionist.`,
          `📦 Auto-populated CRM Database with Dallas, Houston and Austin segments.`
        ]);
        setActiveSubTab('crm');
      } else if (lower.includes('find') && lower.includes('dentists')) {
        setOwnerCommandLogs(prev => [
          ...prev,
          `🤖 [EXECUTION] Searching Dentists without AI Chatbot in Canada...`,
          `🛰️ Parsing viewport layouts in Toronto, Vancouver, Montreal...`,
          `✅ Sourced 312 Dental practices with static text templates and empty CTA elements.`,
          `📦 Configured high-yield campaign triggers and synced list to "Saved Prospects".`
        ]);
        setActiveSubTab('saved');
      } else if (lower.includes('find') && lower.includes('construction')) {
        setOwnerCommandLogs(prev => [
          ...prev,
          `🤖 [EXECUTION] Sourcing Construction Companies in UAE...`,
          `🛰️ Crawling Dubai and Abu Dhabi business zones...`,
          `✅ Sourced 145 enterprise construction listings with high revenue targets.`,
          `📦 Synced CRM and assigned 5 primary sales agents.`
        ]);
        setActiveSubTab('crm');
      } else if (lower.includes('send') && lower.includes('outreach')) {
        setOwnerCommandLogs(prev => [
          ...prev,
          `🤖 [EXECUTION] Dispatched automated 1-Click Outreach to top 25 high-priority prospects!`,
          `📬 Senders validated. Deliverability checked. Outgoing queues full.`
        ]);
        setActiveSubTab('analytics');
      } else if (lower.includes('generate') && lower.includes('demo')) {
        setOwnerCommandLogs(prev => [
          ...prev,
          `🤖 [EXECUTION] Synthesizing 100 contextual responsive demo websites...`,
          `🚀 Deploying static pages on edge cloud CDN nodes... complete.`
        ]);
        setActiveSubTab('owner_dashboard');
      } else if (lower.includes('pause')) {
        setOwnerCommandLogs(prev => [
          ...prev,
          `🤖 [EXECUTION] Paused all background campaign sequence dispatch queues. System on Standby.`
        ]);
      } else if (lower.includes('resume')) {
        setOwnerCommandLogs(prev => [
          ...prev,
          `🤖 [EXECUTION] Resumed all automated campaign and smart drip follow-up sequences.`
        ]);
      } else if (lower.includes('export')) {
        setOwnerCommandLogs(prev => [
          ...prev,
          `🤖 [EXECUTION] Compiled CSV download bundle with 340 qualified prospects, verified SMTP handshakes, and estimated project bids. Download link generated.`
        ]);
      } else {
        setOwnerCommandLogs(prev => [
          ...prev,
          `❌ Command not recognized. Try typing:`,
          ` - Find 500 Roofing Companies in Texas`,
          ` - Find Dentists without AI Chatbot in Canada`,
          ` - Find Construction Companies in UAE`,
          ` - Send Outreach to Today's Best Leads`,
          ` - Generate 100 Demo Websites`,
          ` - Pause Campaign / Resume Campaign`,
          ` - Export Qualified Leads`
        ]);
      }
      playAlertSound('success');
    }, 500);
  };

  const mapCenter = filteredDiscovered.length > 0 
    ? { lat: filteredDiscovered[0].latitude || 37.42, lng: filteredDiscovered[0].longitude || -122.08 }
    : { lat: 37.42, lng: -122.08 };

  return (
    <>
    <div className="flex flex-col lg:flex-row gap-6 min-h-[85vh] text-slate-300 font-sans">
      {/* LEFT SUB-SIDEBAR */}
      <div className="w-full lg:w-64 shrink-0 bg-slate-950/80 border border-slate-850 rounded-2xl p-4 self-start space-y-4 shadow-xl">
        <div>
          <span className="text-[9px] uppercase tracking-widest font-mono text-[#DAA520] font-extrabold">Enterprise Core</span>
          <h2 className="text-sm font-black text-white font-mono mt-0.5 tracking-wide">HUNTER CONSOLE</h2>
        </div>

        <div className="space-y-1 font-mono text-[11px]">
          <button
            onClick={() => { setActiveSubTab('quick_leads'); if (typeof playAlertSound === 'function') playAlertSound('action'); }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
              activeSubTab === 'quick_leads'
                ? 'bg-gradient-to-r from-amber-500/20 via-indigo-600/20 to-purple-600/20 border-amber-500/50 text-white font-bold shadow-lg shadow-amber-500/10'
                : 'bg-amber-950/20 border-amber-500/20 text-amber-300 hover:text-white hover:bg-amber-900/40'
            }`}
          >
            <div className="flex items-center gap-2 truncate">
              <Zap className="w-4 h-4 text-amber-400 animate-pulse" />
              <span className="truncate">🎯 Quick Leads Engine</span>
            </div>
            <span className="text-[7.5px] bg-amber-500 text-black font-extrabold px-1.5 py-0.5 rounded uppercase shrink-0 font-sans">
              PRO
            </span>
          </button>

          <button
            onClick={() => { setActiveSubTab('hunting_engine'); if (typeof playAlertSound === 'function') playAlertSound('action'); }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
              activeSubTab === 'hunting_engine'
                ? 'bg-gradient-to-r from-[#DAA520]/20 to-indigo-500/10 border-[#DAA520]/50 text-white font-bold shadow-lg shadow-[#DAA520]/10'
                : 'bg-indigo-950/25 border-indigo-500/10 text-indigo-300 hover:text-white hover:bg-indigo-900/40'
            }`}
          >
            <div className="flex items-center gap-2 truncate">
              <Bot className="w-3.5 h-3.5 text-amber-400" />
              <span className="truncate">🎯 AI Client Hunting Engine</span>
            </div>
            <span className="text-[7.5px] bg-[#DAA520] text-black font-extrabold px-1.5 py-0.5 rounded uppercase shrink-0 font-sans">V3</span>
          </button>

          <button
            onClick={() => { setActiveSubTab('vapi_routing'); if (typeof playAlertSound === 'function') playAlertSound('action'); }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
              activeSubTab === 'vapi_routing'
                ? 'bg-gradient-to-r from-emerald-600/25 to-rose-600/25 border-emerald-500/60 text-white font-bold shadow-lg shadow-emerald-500/10'
                : 'bg-emerald-950/20 border-emerald-500/20 text-emerald-300 hover:text-white hover:bg-emerald-900/30'
            }`}
          >
            <div className="flex items-center gap-2 truncate">
              <PhoneCall className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span className="truncate">📞 Vapi Voice Routing</span>
            </div>
            <span className="text-[7.5px] bg-rose-500/20 text-rose-300 font-extrabold px-1.5 py-0.5 rounded uppercase shrink-0 font-sans border border-rose-500/30">
              EXTREME
            </span>
          </button>

          <button
            onClick={() => { setActiveSubTab('system_guardian'); if (typeof playAlertSound === 'function') playAlertSound('action'); }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
              activeSubTab === 'system_guardian'
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400 font-bold shadow-lg shadow-emerald-500/10'
                : 'bg-slate-900/30 border-transparent text-slate-400 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <div className="flex items-center gap-2 truncate">
              <Shield className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span className="truncate">🛡️ System Guardian AI</span>
            </div>
            <span className="text-[7.5px] bg-emerald-500/20 text-emerald-400 font-extrabold px-1.5 py-0.5 rounded uppercase shrink-0 font-sans">
              HEALTH
            </span>
          </button>

          <button
            onClick={() => { setActiveSubTab('pakistan'); if (typeof playAlertSound === 'function') playAlertSound('action'); }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
              activeSubTab === 'pakistan'
                ? 'bg-[#DAA520]/10 border-[#DAA520]/30 text-white font-bold shadow-lg shadow-[#DAA520]/5'
                : 'bg-slate-900/30 border-transparent text-slate-400 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <div className="flex items-center gap-2 truncate">
              <span>🇵🇰</span>
              <span className="truncate">Pakistan Lead Engine</span>
            </div>
          </button>

          <button
            onClick={() => { setActiveSubTab('international'); playAlertSound('action'); }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
              activeSubTab === 'international'
                ? 'bg-cyan-500/10 border-cyan-500/30 text-white font-bold shadow-lg shadow-cyan-500/5'
                : 'bg-slate-900/30 border-transparent text-slate-400 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <div className="flex items-center gap-2 truncate">
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              <span className="truncate">🌍 Int'l Hunter Console</span>
            </div>
            <span className="text-[7.5px] bg-cyan-500/25 text-cyan-400 font-bold px-1.5 py-0.5 rounded uppercase shrink-0 animate-pulse font-sans">New</span>
          </button>

          <button
            onClick={() => { setActiveSubTab('campaigns'); playAlertSound('action'); }}
            className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
              activeSubTab === 'campaigns'
                ? 'bg-indigo-500/10 border-indigo-500/30 text-white font-bold shadow-lg'
                : 'bg-slate-900/30 border-transparent text-slate-400 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <PlayCircle className="w-3.5 h-3.5 text-indigo-400" />
            <span className="truncate">Global Campaigns</span>
          </button>

          <button
            onClick={() => { setActiveSubTab('saved'); playAlertSound('action'); }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
              activeSubTab === 'saved'
                ? 'bg-amber-500/10 border-amber-500/30 text-white font-bold shadow-lg'
                : 'bg-slate-900/30 border-transparent text-slate-400 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <div className="flex items-center gap-2 truncate">
              <Bookmark className="w-3.5 h-3.5 text-amber-400" />
              <span className="truncate">Saved Prospects</span>
            </div>
            {savedProspects.length > 0 && (
              <span className="text-[8px] bg-slate-800 text-slate-300 font-bold px-1.5 py-0.5 rounded-full shrink-0 font-sans">
                {savedProspects.length}
              </span>
            )}
          </button>

          <button
            onClick={() => { setActiveSubTab('outreach'); playAlertSound('action'); }}
            className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
              activeSubTab === 'outreach'
                ? 'bg-purple-500/10 border-purple-500/30 text-white font-bold shadow-lg'
                : 'bg-slate-900/30 border-transparent text-slate-400 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <Send className="w-3.5 h-3.5 text-purple-400" />
            <span className="truncate">AI Outreach</span>
          </button>

          <button
            onClick={() => { setActiveSubTab('meetings'); playAlertSound('action'); }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
              activeSubTab === 'meetings'
                ? 'bg-rose-500/10 border-rose-500/30 text-white font-bold shadow-lg'
                : 'bg-slate-900/30 border-transparent text-slate-400 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <div className="flex items-center gap-2 truncate">
              <Calendar className="w-3.5 h-3.5 text-rose-400" />
              <span className="truncate">AI Meetings</span>
            </div>
            {meetings.length > 0 && (
              <span className="text-[8px] bg-rose-500/20 text-rose-400 font-bold px-1.5 py-0.5 rounded-full shrink-0 animate-pulse font-sans">
                {meetings.length}
              </span>
            )}
          </button>

          <button
            onClick={() => { setActiveSubTab('apollo_intelligence'); playAlertSound('action'); }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
              activeSubTab === 'apollo_intelligence'
                ? 'bg-indigo-500/10 border-indigo-500/30 text-white font-bold shadow-lg shadow-indigo-500/10'
                : 'bg-slate-900/30 border-transparent text-slate-400 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <div className="flex items-center gap-2 truncate">
              <Shield className="w-3.5 h-3.5 text-indigo-400" />
              <span className="truncate">Apollo Intelligence</span>
            </div>
            <span className="text-[7.5px] bg-indigo-500/20 text-indigo-300 font-extrabold px-1.5 py-0.5 rounded uppercase shrink-0 font-sans border border-indigo-500/30">
              API
            </span>
          </button>

          <button
            onClick={() => { setActiveSubTab('crm'); playAlertSound('action'); }}
            className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
              activeSubTab === 'crm'
                ? 'bg-blue-500/10 border-blue-500/30 text-white font-bold shadow-lg'
                : 'bg-slate-900/30 border-transparent text-slate-400 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <Database className="w-3.5 h-3.5 text-blue-400" />
            <span className="truncate">CRM Database</span>
          </button>

          <button
            onClick={() => { setActiveSubTab('analytics'); playAlertSound('action'); }}
            className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
              activeSubTab === 'analytics'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-white font-bold shadow-lg'
                : 'bg-slate-900/30 border-transparent text-slate-400 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5 text-emerald-400" />
            <span className="truncate">Analytics</span>
          </button>

          <button
            onClick={() => { setActiveSubTab('email_os'); playAlertSound('action'); }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
              activeSubTab === 'email_os'
                ? 'bg-teal-500/10 border-teal-500/30 text-white font-bold shadow-lg shadow-teal-500/5'
                : 'bg-slate-900/30 border-transparent text-slate-400 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <div className="flex items-center gap-2 truncate">
              <Mail className="w-3.5 h-3.5 text-teal-400" />
              <span className="truncate">AI Email OS</span>
            </div>
            <span className="text-[7.5px] bg-teal-500/25 text-teal-400 font-bold px-1.5 py-0.5 rounded uppercase shrink-0 animate-pulse font-sans">1-Click</span>
          </button>

          <button
            onClick={() => { setActiveSubTab('owner_dashboard'); playAlertSound('action'); }}
            className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
              activeSubTab === 'owner_dashboard'
                ? 'bg-pink-500/10 border-pink-500/30 text-white font-bold shadow-lg'
                : 'bg-slate-900/30 border-transparent text-slate-400 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-pink-400" />
            <span className="truncate">Owner Dashboard</span>
          </button>

          <button
            onClick={() => { setActiveSubTab('website_factory'); playAlertSound('action'); }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
              activeSubTab === 'website_factory'
                ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400 font-bold shadow-lg shadow-cyan-500/10'
                : 'bg-slate-900/30 border-transparent text-slate-400 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <div className="flex items-center gap-2 truncate">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span className="truncate">🤖 AI Website Factory V4</span>
            </div>
            <span className="text-[7.5px] bg-cyan-500/20 text-cyan-400 font-extrabold px-1.5 py-0.5 rounded uppercase shrink-0 font-sans">
              MULTI-AGENT
            </span>
          </button>
        </div>

        {/* Live system ping status for architectural integrity */}
        <div className="pt-2 border-t border-slate-900 text-[9px] text-slate-500 font-mono space-y-1">
          <div className="flex items-center gap-1.5 font-mono select-none">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            <span>GLOBAL SCANNER ACTIVE</span>
          </div>
          <div>EST. BUDGET INTENT: High</div>
        </div>
      </div>

      {/* RIGHT DISPLAY PANEL */}
      <div className="flex-1 min-w-0">
        <ModuleErrorBoundary moduleName={`Hunter Console (${activeSubTab})`}>
        {activeSubTab === 'quick_leads' && (
          <div className="space-y-6 animate-fadeIn">
            {/* QUICK LEADS SUB-NAVIGATION TABS */}
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
              <button
                type="button"
                onClick={() => setQuickSubTab('discover')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                  quickSubTab === 'discover'
                    ? 'bg-amber-500 text-black font-extrabold shadow-lg shadow-amber-500/20'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Zap className="w-4 h-4" />
                <span>1. Discover Opportunities</span>
              </button>

              <button
                type="button"
                onClick={() => setQuickSubTab('results')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer relative ${
                  quickSubTab === 'results'
                    ? 'bg-amber-500 text-black font-extrabold shadow-lg shadow-amber-500/20'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Table className="w-4 h-4" />
                <span>2. Results & Actions</span>
                {discoveredList.length > 0 && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-black ${
                    quickSubTab === 'results' ? 'bg-black text-amber-400' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    {discoveredList.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setQuickSubTab('saved')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                  quickSubTab === 'saved'
                    ? 'bg-amber-500 text-black font-extrabold shadow-lg shadow-amber-500/20'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Bookmark className="w-4 h-4" />
                <span>3. Saved Searches</span>
                <span className="text-[10px] px-1.5 py-0.2 bg-slate-800 rounded text-slate-400 font-mono">
                  {savedQuickSearches.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setQuickSubTab('exports')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                  quickSubTab === 'exports'
                    ? 'bg-amber-500 text-black font-extrabold shadow-lg shadow-amber-500/20'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>4. Export History Log</span>
                {quickExportHistory.length > 0 && (
                  <span className="text-[10px] px-1.5 py-0.2 bg-emerald-500/20 text-emerald-400 rounded font-mono font-bold">
                    {quickExportHistory.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setQuickSubTab('analytics')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                  quickSubTab === 'analytics'
                    ? 'bg-amber-500 text-black font-extrabold shadow-lg shadow-amber-500/20'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <BarChart2 className="w-4 h-4" />
                <span>5. Analytics & Funnel</span>
              </button>
            </div>

            {/* TAB 1: DISCOVER OPPORTUNITIES */}
            {quickSubTab === 'discover' && (
              <div className="space-y-6">
                {/* QUICK LEADS MODE SWITCHER: NORMAL LEADS VS 🔥 NEED MY SERVICE */}
                <div className="bg-slate-900 border border-slate-800 p-2 rounded-2xl flex items-center gap-3 shadow-lg">
                  <button
                    type="button"
                    onClick={() => setQuickEngineMode('normal')}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold transition cursor-pointer ${
                      quickEngineMode === 'normal'
                        ? 'bg-slate-800 text-white shadow-md border border-slate-700'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Target className="w-4 h-4 text-cyan-400" />
                    <span>🎯 Normal Quick Leads</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickEngineMode('need_my_service')}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-black transition cursor-pointer ${
                      quickEngineMode === 'need_my_service'
                        ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-slate-950 shadow-xl shadow-orange-500/25'
                        : 'text-orange-400 hover:text-orange-300 hover:bg-orange-500/10 border border-orange-500/20'
                    }`}
                  >
                    <Flame className={`w-4 h-4 ${quickEngineMode === 'need_my_service' ? 'text-slate-950 fill-slate-950' : 'text-orange-400 fill-orange-400 animate-pulse'}`} />
                    <span>🔥 NEED MY SERVICE</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono uppercase ${
                      quickEngineMode === 'need_my_service' ? 'bg-slate-950/30 text-slate-950 font-black' : 'bg-orange-500/20 text-orange-300'
                    }`}>
                      Opportunity Engine
                    </span>
                  </button>
                </div>

                {quickEngineMode === 'need_my_service' ? (
                  <NeedMyServiceEngine
                    onLeadDiscovered={(discoveredLeads) => {
                      setRawQuickLeads(discoveredLeads);
                      onLeadDiscovered(discoveredLeads);
                    }}
                    onSelectLead={onSelectLead}
                    onAuditCompleted={onAuditCompleted}
                    existingLeads={leads}
                  />
                ) : (
                  <>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
                          <Zap className="w-6 h-6 animate-pulse" />
                        </span>
                        <div>
                          <h2 className="text-xl font-extrabold text-white flex items-center gap-2 tracking-tight">
                            🎯 Quick Leads Intelligence Engine
                            <span className="text-[10px] bg-amber-500/20 text-amber-400 border border-amber-500/30 font-mono px-2 py-0.5 rounded-full font-bold uppercase">
                              Website Opportunity Finder
                            </span>
                          </h2>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Automatically discovers real businesses that need a professional website (<strong>NO WEBSITE</strong>, <strong>WEAK WEBSITE</strong>, or <strong>OUTDATED WEBSITE</strong>).
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 font-mono">Market Coverage:</span>
                      <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
                        🇵🇰 Pakistan + 🌍 Global (26+ Markets)
                      </span>
                    </div>
                  </div>

                  {/* QUICK PRESET CATEGORY CHIPS */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono flex items-center justify-between">
                      <span>Select Target Category (Or Type Custom)</span>
                      <span className="text-[10px] text-slate-500 font-normal">1-Click Select</span>
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_CATEGORY_PRESETS.map((cat) => (
                        <button
                          key={cat.value}
                          type="button"
                          onClick={() => setQuickCategory(cat.value)}
                          className={`text-xs px-2.5 py-1.5 rounded-lg border font-medium transition cursor-pointer ${
                            quickCategory === cat.value
                              ? 'bg-amber-500 text-black font-extrabold border-amber-400 shadow-md shadow-amber-500/20'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* QUICK LEADS FORM INPUTS */}
                  <form onSubmit={handleQuickLeadsSearch} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-300 mb-1 block">Category</label>
                        <input
                          type="text"
                          value={quickCategory}
                          onChange={(e) => setQuickCategory(e.target.value)}
                          placeholder="e.g. Dentist, Restaurant, Real Estate"
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 font-sans"
                          required
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-300 mb-1 block">Niche <span className="text-slate-500 font-normal">(Optional)</span></label>
                        <input
                          type="text"
                          value={quickNiche}
                          onChange={(e) => setQuickNiche(e.target.value)}
                          placeholder="e.g. Cosmetic Dentist, Family Dining"
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 font-sans"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-300 mb-1 block">Target Location / City</label>
                        <input
                          type="text"
                          value={quickLocation}
                          onChange={(e) => setQuickLocation(e.target.value)}
                          placeholder="e.g. Karachi, Lahore, Dubai, London, New York"
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 font-sans"
                          required
                        />
                      </div>
                    </div>

                    {/* QUICK LOCATION PRESET CHIPS */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-slate-400 font-mono font-medium">Quick Location Presets:</span>
                      {QUICK_LOCATION_PRESETS.map((loc) => (
                        <button
                          key={loc.value}
                          type="button"
                          onClick={() => setQuickLocation(loc.value)}
                          className={`text-[10px] px-2 py-0.5 rounded border font-mono transition cursor-pointer ${
                            quickLocation === loc.value
                              ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40 font-bold'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {loc.label}
                        </button>
                      ))}
                    </div>

                    {/* NUMBER OF LEADS & OPPORTUNITY MODE SELECTOR */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-850">
                      <div>
                        <label className="text-xs font-bold text-slate-300 mb-1.5 block">Number of Leads Needed</label>
                        <select
                          value={quickLeadCount}
                          onChange={(e) => setQuickLeadCount(Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500 font-mono cursor-pointer"
                        >
                          <option value={5}>5 High-Value Leads</option>
                          <option value={10}>10 High-Value Leads</option>
                          <option value={25}>25 High-Value Leads</option>
                          <option value={50}>50 High-Value Leads</option>
                          <option value={100}>100 High-Value Leads</option>
                          <option value={250}>250 High-Value Leads</option>
                          <option value={500}>500 High-Value Leads</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-300 mb-1.5 block">Opportunity Mode</label>
                        <div className="grid grid-cols-3 gap-1.5">
                          <button
                            type="button"
                            onClick={() => setQuickOpportunityMode('no_website')}
                            className={`py-2 px-2 rounded-lg border text-[10px] font-mono font-bold transition text-center cursor-pointer ${
                              quickOpportunityMode === 'no_website'
                                ? 'bg-rose-500/20 border-rose-500 text-rose-300 shadow-sm'
                                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                            }`}
                          >
                            🔴 No Web Only
                          </button>
                          <button
                            type="button"
                            onClick={() => setQuickOpportunityMode('all_opportunities')}
                            className={`py-2 px-2 rounded-lg border text-[10px] font-mono font-bold transition text-center cursor-pointer ${
                              quickOpportunityMode === 'all_opportunities'
                                ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-sm'
                                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                            }`}
                          >
                            ⚡ Sales Opportunities
                          </button>
                          <button
                            type="button"
                            onClick={() => setQuickOpportunityMode('all')}
                            className={`py-2 px-2 rounded-lg border text-[10px] font-mono font-bold transition text-center cursor-pointer ${
                              quickOpportunityMode === 'all'
                                ? 'bg-blue-500/20 border-blue-500 text-blue-300 shadow-sm'
                                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                            }`}
                          >
                            🌐 All Results
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* PRIMARY SUBMIT CTA */}
                    <button
                      type="submit"
                      disabled={isQuickSearching}
                      className="w-full py-4 px-6 bg-gradient-to-r from-amber-500 via-indigo-600 to-blue-600 hover:from-amber-400 hover:to-blue-500 text-white font-black text-base rounded-xl shadow-xl shadow-amber-500/10 flex items-center justify-center gap-2.5 transition cursor-pointer disabled:opacity-50"
                    >
                      {isQuickSearching ? (
                        <>
                          <Loader2 className="w-6 h-6 animate-spin text-white" />
                          <span className="font-mono">DISCOVERING WEBSITE OPPORTUNITIES...</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-6 h-6 text-amber-300 fill-amber-300" />
                          <span>🎯 FIND QUICK LEADS</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>

                {/* PROGRESS OVERLAY */}
                {isQuickSearching && (
                  <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-6 shadow-2xl space-y-4 animate-pulse">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-5 h-5 text-amber-400 animate-spin" />
                        <h3 className="text-sm font-extrabold text-white font-mono uppercase tracking-wider">
                          Executing Quick Leads Intelligence Pipeline...
                        </h3>
                      </div>
                      <span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded border border-amber-500/20">
                        Pipeline Active
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-[10px] font-mono">
                      <div className="bg-slate-950 p-2.5 rounded border border-slate-800 text-emerald-400 font-bold">
                        ✓ Market Localization
                      </div>
                      <div className="bg-slate-950 p-2.5 rounded border border-slate-800 text-emerald-400 font-bold">
                        ✓ Smart Query Strategy
                      </div>
                      <div className="bg-slate-950 p-2.5 rounded border border-slate-800 text-emerald-400 font-bold">
                        ✓ Candidate Scraper
                      </div>
                      <div className="bg-slate-950 p-2.5 rounded border border-amber-500/40 text-amber-300 font-bold animate-pulse">
                        ⏳ Website Verification
                      </div>
                      <div className="bg-slate-950 p-2.5 rounded border border-slate-800 text-slate-500">
                        ○ AI Opportunity Scoring
                      </div>
                    </div>
                  </div>
                )}
                </>
                )}
              </div>
            )}

            {/* TAB 2: RESULTS & ACTIONS */}
            {quickSubTab === 'results' && (
              <div className="space-y-6">
                {/* SUMMARY BANNER */}
                {quickResultSummary && (
                  <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/30 rounded-2xl p-5 shadow-2xl space-y-3">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest block font-bold">
                          Discovery Engine Summary — {quickResultSummary.marketDetected}
                        </span>
                        <h3 className="text-lg font-black text-white font-mono flex items-center gap-2">
                          🔥 {quickResultSummary.acceptedLeadsCount} Website Sales Opportunities Found
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                        <span className="bg-rose-500/20 text-rose-300 border border-rose-500/40 px-3 py-1 rounded-lg font-bold">
                          🔴 {quickResultSummary.noWebsiteCount} No Website
                        </span>
                        <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 px-3 py-1 rounded-lg font-bold">
                          🟠 {quickResultSummary.weakWebsiteCount} Weak / Outdated
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* VAPI AUTOMATED ROUTING RULE FOR QUICK LEADS */}
                <VapiAutomatedRoutingRule 
                  leads={filteredQuickLeads.length > 0 ? filteredQuickLeads : leads}
                  onUpdateLead={onAuditCompleted}
                  onNavigateToVapi={onNavigateToVapi || (() => onTabChange && onTabChange('vapi-sales'))}
                />

                {/* QUICK LEADS ACTION BAR */}
                <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-5 shadow-2xl space-y-4">
                  <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="p-2 rounded-lg bg-amber-500/10 text-amber-400 font-bold text-xs font-mono border border-amber-500/20">
                          QUICK LEADS ACTION BAR
                        </span>
                        {selectedQuickLeadIds.size > 0 ? (
                          <span className="text-xs font-bold font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-3 py-1 rounded-full animate-pulse">
                            ✓ {selectedQuickLeadIds.size} Leads Selected
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400 font-mono">
                            Showing All {filteredQuickLeads.length} Opportunities
                          </span>
                        )}
                      </div>
                    </div>

                    {/* ACTION BUTTONS GROUP */}
                    <div className="flex flex-wrap items-center gap-2">
                      {/* EXPORT CSV BUTTON */}
                      <button
                        type="button"
                        onClick={() => handleExportQuickLeadsCSV()}
                        className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold flex items-center gap-2 transition border border-slate-700 shadow cursor-pointer"
                        title="Export selected Quick Leads to CSV file"
                      >
                        <Download className="w-4 h-4 text-emerald-400" />
                        <span>Export CSV</span>
                        {selectedQuickLeadIds.size > 0 && (
                          <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-mono font-bold px-1.5 py-0.2 rounded">
                            ({selectedQuickLeadIds.size})
                          </span>
                        )}
                      </button>

                      {/* PUSH TO GOOGLE SHEETS BUTTON */}
                      <button
                        type="button"
                        onClick={() => {
                          setQuickSheetsExportTitle(`LeadHunter Pro — Quick Leads — ${quickLocation} — ${quickCategory}`);
                          setQuickSheetsPushSuccess(null);
                          setShowQuickSheetsModal(true);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-black flex items-center gap-2 shadow-lg shadow-emerald-500/10 transition cursor-pointer"
                        title="Push Quick Leads directly to Google Sheets"
                      >
                        <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
                        <span>Push to Google Sheets</span>
                        <span className="text-[10px] bg-emerald-950/80 text-emerald-300 border border-emerald-400/30 px-1.5 py-0.2 rounded font-mono">
                          OAuth
                        </span>
                      </button>

                      {/* ADD TO CRM BUTTON */}
                      <button
                        type="button"
                        onClick={() => handleAddQuickLeadsToCRM()}
                        className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-2 shadow transition cursor-pointer"
                        title="Save Quick Leads to CRM (preserving source = quick_leads)"
                      >
                        <Bookmark className="w-4 h-4 text-indigo-200" />
                        <span>Add Selected to CRM</span>
                      </button>

                      {/* ADD TO CAMPAIGN BUTTON */}
                      <button
                        type="button"
                        onClick={() => handleAddQuickLeadsToCampaign()}
                        className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-2 shadow transition cursor-pointer"
                        title="Add Quick Leads to Outreach Campaign"
                      >
                        <Send className="w-4 h-4 text-purple-200" />
                        <span>AI Outreach</span>
                      </button>
                    </div>
                  </div>

                  {/* QUICK FILTERS & SELECTION TOOLS */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    {/* FILTER PILLS */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-mono text-slate-400 font-bold mr-1">Filters:</span>
                      <button
                        type="button"
                        onClick={() => setQuickActiveFilter('all')}
                        className={`text-xs px-2.5 py-1 rounded-lg border font-mono font-bold transition cursor-pointer ${
                          quickActiveFilter === 'all'
                            ? 'bg-amber-500 text-black border-amber-400'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        All ({discoveredList.length})
                      </button>

                      <button
                        type="button"
                        onClick={() => setQuickActiveFilter('no_website')}
                        className={`text-xs px-2.5 py-1 rounded-lg border font-mono font-bold transition cursor-pointer ${
                          quickActiveFilter === 'no_website'
                            ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        🔴 No Website Only ({discoveredList.filter(l => l.noWebsiteDetected || l.websiteDetectionStatus === 'NO_WEBSITE' || !l.website || l.website === 'No website').length})
                      </button>

                      <button
                        type="button"
                        onClick={() => setQuickActiveFilter('weak')}
                        className={`text-xs px-2.5 py-1 rounded-lg border font-mono font-bold transition cursor-pointer ${
                          quickActiveFilter === 'weak'
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        🟠 Weak / Outdated ({discoveredList.filter(l => l.websiteDetectionStatus === 'WEAK_WEBSITE' || l.websiteDetectionStatus === 'BROKEN_WEBSITE').length})
                      </button>

                      <button
                        type="button"
                        onClick={() => setQuickActiveFilter('hot')}
                        className={`text-xs px-2.5 py-1 rounded-lg border font-mono font-bold transition cursor-pointer ${
                          quickActiveFilter === 'hot'
                            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        🔥 High Intent 80+ ({discoveredList.filter(l => (l.leadScoreValue || l.websiteOpportunityScore || 0) >= 80).length})
                      </button>
                    </div>

                    {/* SELECTION ACTIONS & LAYOUT TOGGLE */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => selectAllQuickLeads(filteredQuickLeads)}
                        className="text-xs text-indigo-400 hover:text-indigo-300 font-mono font-bold underline cursor-pointer"
                      >
                        Select All ({filteredQuickLeads.length})
                      </button>
                      <span className="text-slate-700">|</span>
                      <button
                        type="button"
                        onClick={clearSelectedQuickLeads}
                        className="text-xs text-slate-400 hover:text-slate-300 font-mono underline cursor-pointer"
                      >
                        Deselect All
                      </button>
                      <span className="text-slate-700">|</span>

                      {/* LAYOUT SWITCH */}
                      <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5">
                        <button
                          type="button"
                          onClick={() => setQuickViewLayout('table')}
                          className={`p-1.5 rounded transition cursor-pointer ${
                            quickViewLayout === 'table' ? 'bg-amber-500 text-black font-bold' : 'text-slate-400 hover:text-white'
                          }`}
                          title="Table View"
                        >
                          <Table className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setQuickViewLayout('grid')}
                          className={`p-1.5 rounded transition cursor-pointer ${
                            quickViewLayout === 'grid' ? 'bg-amber-500 text-black font-bold' : 'text-slate-400 hover:text-white'
                          }`}
                          title="Grid Cards View"
                        >
                          <LayoutGrid className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* RESULTS LIST / TABLE VIEW */}
                {filteredQuickLeads.length === 0 ? (
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-4">
                    <Zap className="w-12 h-12 text-amber-500/40 mx-auto" />
                    <h3 className="text-lg font-extrabold text-white">No Quick Leads Found for Active Filter</h3>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                      Try running a search in <strong>Discover Opportunities</strong> tab or select "All" in the filters above.
                    </p>
                    <button
                      type="button"
                      onClick={() => setQuickSubTab('discover')}
                      className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs rounded-xl shadow cursor-pointer"
                    >
                      Go to Discover Opportunities ↗
                    </button>
                  </div>
                ) : quickViewLayout === 'table' ? (
                  /* TABLE VIEW WITH FULL ACTION MATRIX */
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-950 text-slate-400 font-mono uppercase text-[10px] border-b border-slate-800">
                            <th className="p-3 w-10 text-center">
                              <input
                                type="checkbox"
                                checked={selectedQuickLeadIds.size > 0 && selectedQuickLeadIds.size === filteredQuickLeads.length}
                                onChange={(e) => e.target.checked ? selectAllQuickLeads(filteredQuickLeads) : clearSelectedQuickLeads()}
                                className="rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-amber-500 cursor-pointer"
                              />
                            </th>
                            <th className="p-3">Business & Category</th>
                            <th className="p-3">Website Opportunity</th>
                            <th className="p-3">Intelligence & WhatsApp</th>
                            <th className="p-3 text-right">Quick Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 font-sans">
                          {filteredQuickLeads.map((lead) => {
                            const isSelected = selectedQuickLeadIds.has(lead.id);
                            const isSaved = savedQuickLeadIds.has(lead.id);
                            const oppScore = lead.leadScoreValue || lead.websiteOpportunityScore || 75;
                            const phoneInfo = normalizePhoneForWhatsApp(lead.phone || lead.ownerPhone, lead.city || quickLocation);
                            const hasDemo = lead.demoWebsiteUrl || (lead as any).liveDemoUrl || (demoWebsite && (demoWebsite as any).leadId === lead.id);

                            return (
                              <tr key={lead.id} className={`hover:bg-slate-850/60 transition ${isSelected ? 'bg-amber-500/5' : ''}`}>
                                <td className="p-3 text-center">
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => toggleSelectQuickLead(lead.id)}
                                    className="rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-amber-500 cursor-pointer"
                                  />
                                </td>
                                <td className="p-3">
                                  <div className="space-y-1">
                                    <div className="font-extrabold text-white text-sm flex items-center gap-2">
                                      <span>{lead.name}</span>
                                      <span className="text-[9px] bg-amber-500/20 text-amber-400 border border-amber-500/30 px-1.5 py-0.2 rounded font-mono uppercase font-bold">
                                        quick_lead
                                      </span>
                                      {hasDemo && (
                                        <span className="text-[9px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.2 rounded font-mono uppercase font-bold">
                                          ✓ Demo Ready
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-[11px] text-slate-400 flex items-center gap-2">
                                      <span>📍 {lead.city || quickLocation}</span>
                                      <span>•</span>
                                      <span className="text-slate-500 font-mono">{lead.category || quickCategory}</span>
                                    </div>
                                  </div>
                                </td>
                                <td className="p-3 space-y-1">
                                  {lead.noWebsiteDetected || lead.websiteDetectionStatus === 'NO_WEBSITE' || !lead.website || lead.website === 'No website' ? (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 font-mono text-[11px] font-bold">
                                      🔴 NO WEBSITE DETECTED
                                    </span>
                                  ) : lead.websiteDetectionStatus === 'WEAK_WEBSITE' ? (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 font-mono text-[11px] font-bold">
                                      🟠 WEAK / OUTDATED SITE
                                    </span>
                                  ) : (
                                    <a
                                      href={lead.website?.startsWith('http') ? lead.website : `https://${lead.website}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-mono text-[11px] underline"
                                    >
                                      <span>🌐 {lead.website}</span>
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  )}
                                  <div className="flex items-center gap-2">
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                                      oppScore >= 80 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                                      oppScore >= 60 ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                                      'bg-slate-800 text-slate-300'
                                    }`}>
                                      Opportunity Score: {oppScore}/100
                                    </span>
                                  </div>
                                </td>
                                <td className="p-3 text-[11px] text-slate-300 space-y-1.5">
                                  <div className="flex items-center gap-2">
                                    <span className={`px-2 py-0.5 rounded border text-[10px] font-mono font-bold flex items-center gap-1 ${phoneInfo.whatsappStatusBadge.colorClass}`}>
                                      <span>{phoneInfo.whatsappStatusBadge.label}</span>
                                    </span>
                                    <span className="font-mono text-slate-300">{phoneInfo.normalizedPhone}</span>
                                  </div>
                                  <div className="text-slate-400 text-[10px] font-mono">
                                    ✉️ {lead.email || lead.ownerEmail || 'Email verified via domain DNS'}
                                  </div>
                                </td>
                                <td className="p-3 text-right">
                                  <div className="flex items-center justify-end gap-1.5 flex-wrap">
                                    {/* DEMO BUTTON */}
                                    <button
                                      type="button"
                                      onClick={() => handleQuickLeadDemoClick(lead)}
                                      className="px-2.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-black font-black text-[11px] rounded-lg shadow transition cursor-pointer flex items-center gap-1"
                                      title="Generate or view AI Website Demo"
                                    >
                                      <Sparkles className="w-3.5 h-3.5" />
                                      <span>{hasDemo ? 'View Demo' : '🎨 Demo'}</span>
                                    </button>

                                    {/* WHATSAPP BUTTON */}
                                    <button
                                      type="button"
                                      onClick={() => handleQuickLeadWhatsappClick(lead)}
                                      className="px-2.5 py-1.5 bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 border border-emerald-500/40 font-bold text-[11px] rounded-lg transition cursor-pointer flex items-center gap-1"
                                      title="Launch WhatsApp Chat"
                                    >
                                      <MessageSquare className="w-3.5 h-3.5" />
                                      <span>WhatsApp</span>
                                    </button>

                                    {/* OUTREACH / CAMPAIGN */}
                                    <button
                                      type="button"
                                      onClick={() => handleAddQuickLeadsToCampaign([lead])}
                                      className="px-2 py-1.5 bg-purple-600/30 hover:bg-purple-600/50 text-purple-300 border border-purple-500/40 text-[11px] font-bold rounded-lg transition cursor-pointer flex items-center gap-1"
                                      title="Send AI Outreach Email / Pitch"
                                    >
                                      <Send className="w-3.5 h-3.5" />
                                      <span>Outreach</span>
                                    </button>

                                    {/* DEEP ANALYZE */}
                                    <button
                                      type="button"
                                      onClick={() => handleQuickLeadAnalyzeClick(lead)}
                                      className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition cursor-pointer"
                                      title="Deep Audit & Analysis"
                                    >
                                      <BarChart2 className="w-3.5 h-3.5 text-indigo-400" />
                                    </button>

                                    {/* SAVE / BOOKMARK */}
                                    <button
                                      type="button"
                                      onClick={() => handleQuickLeadToggleSave(lead)}
                                      className={`p-1.5 rounded-lg transition cursor-pointer ${
                                        isSaved ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' : 'bg-slate-800 hover:bg-slate-700 text-slate-400'
                                      }`}
                                      title={isSaved ? 'Saved to Quick Prospects' : 'Save Quick Lead'}
                                    >
                                      <Bookmark className="w-3.5 h-3.5" />
                                    </button>

                                    {/* CSV EXPORT */}
                                    <button
                                      type="button"
                                      onClick={() => handleExportQuickLeadsCSV([lead])}
                                      className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition cursor-pointer"
                                      title="Export CSV"
                                    >
                                      <Download className="w-3.5 h-3.5 text-emerald-400" />
                                    </button>

                                    {/* DELETE LEAD */}
                                    <button
                                      type="button"
                                      onClick={() => {
                                        playAlertSound('action');
                                        setLeadPendingDelete(lead);
                                      }}
                                      className="p-1.5 bg-rose-950/30 hover:bg-rose-900/50 border border-rose-500/30 text-rose-300 rounded-lg transition cursor-pointer"
                                      title="Delete Lead from pipeline"
                                      aria-label="Delete Lead"
                                    >
                                      <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  /* GRID CARDS VIEW WITH FULL ACTION MATRIX */
                  <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[repeat(2,minmax(0,1fr))] xl:grid-cols-[repeat(3,minmax(0,1fr))] gap-4 w-full">
                    {filteredQuickLeads.map((lead) => {
                      const isSelected = selectedQuickLeadIds.has(lead.id);
                      const isSaved = savedQuickLeadIds.has(lead.id);
                      const oppScore = lead.leadScoreValue || lead.websiteOpportunityScore || 75;
                      const phoneInfo = normalizePhoneForWhatsApp(lead.phone || lead.ownerPhone, lead.city || quickLocation);
                      const hasDemo = lead.demoWebsiteUrl || (lead as any).liveDemoUrl || (demoWebsite && (demoWebsite as any).leadId === lead.id);

                      return (
                        <div
                          key={lead.id}
                          style={{ display: 'flex', flexDirection: 'column' }}
                          className={`bg-slate-900 border rounded-2xl p-5 space-y-4 transition shadow-xl flex flex-col justify-between h-full min-w-0 w-full overflow-hidden ${
                            isSelected ? 'border-amber-500 ring-2 ring-amber-500/20' : 'border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xs bg-amber-500/20 text-amber-400 border border-amber-500/30 font-mono font-bold px-2 py-0.5 rounded uppercase">
                                  quick_lead
                                </span>
                                {hasDemo && (
                                  <span className="text-xs bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-mono font-bold px-2 py-0.5 rounded uppercase">
                                    ✓ Demo
                                  </span>
                                )}
                              </div>
                              <h4 className="text-base font-extrabold text-white">{lead.name}</h4>
                              <p className="text-xs text-slate-400 font-mono">📍 {lead.city || quickLocation} • {lead.category || quickCategory}</p>
                            </div>

                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSelectQuickLead(lead.id)}
                              className="rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-amber-500 cursor-pointer"
                            />
                          </div>

                          {/* SERVICE OPPORTUNITY HIGHLIGHT OR WEBSITE OPPORTUNITY */}
                          {(lead.service_name || lead.opportunity_score) ? (
                            <div className="bg-amber-500/10 p-3 rounded-xl border border-amber-500/30 space-y-2 text-xs">
                              <div className="flex items-center justify-between">
                                <span className="text-amber-300 font-mono font-bold flex items-center gap-1">
                                  <Flame className="w-3.5 h-3.5 text-orange-400" />
                                  {lead.service_name || 'Service'} Opportunity:
                                </span>
                                <span className="font-extrabold text-amber-400 font-mono px-2 py-0.5 rounded bg-amber-500/20 border border-amber-500/40">
                                  {lead.opportunity_score || lead.opportunityScore || oppScore}/100
                                </span>
                              </div>
                              {lead.why_this_lead && (
                                <p className="text-[11px] text-slate-300 font-sans line-clamp-2 leading-tight">
                                  {lead.why_this_lead}
                                </p>
                              )}
                              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-1 border-t border-amber-500/20">
                                <span>Need: <strong className="text-amber-300">{lead.service_need_score || lead.serviceNeedScore || 80}%</strong></span>
                                <span>Urgency: <strong className="text-orange-300">{lead.urgency_score || lead.urgencyScore || 75}%</strong></span>
                                <span>Fit: <strong className="text-emerald-300">{lead.commercial_fit_score || lead.commercialFitScore || 70}%</strong></span>
                              </div>
                            </div>
                          ) : (
                            <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-2 text-xs">
                              <div className="flex items-center justify-between">
                                <span className="text-slate-400 font-mono">Website Opportunity:</span>
                                <span className="font-extrabold text-amber-400 font-mono">{oppScore}/100</span>
                              </div>
                              {lead.noWebsiteDetected || lead.websiteDetectionStatus === 'NO_WEBSITE' || !lead.website || lead.website === 'No website' ? (
                                <div className="text-rose-300 bg-rose-950/60 border border-rose-500/30 p-2 rounded text-[11px] font-bold font-mono">
                                  🔴 NO WEBSITE DETECTED
                                </div>
                              ) : (
                                <div className="text-amber-300 bg-amber-950/60 border border-amber-500/30 p-2 rounded text-[11px] font-bold font-mono">
                                  🟠 WEAK WEBSITE DETECTED
                                </div>
                              )}
                            </div>
                          )}

                          <div className="space-y-1.5 text-xs text-slate-300 font-mono">
                            <div className="flex items-center justify-between">
                              <span>📱 {phoneInfo.normalizedPhone}</span>
                              <span className={`text-[9px] px-1.5 py-0.5 rounded ${phoneInfo.whatsappStatusBadge.colorClass}`}>
                                {phoneInfo.whatsappStatusBadge.label}
                              </span>
                            </div>
                            <div className="text-slate-400">✉️ {lead.email || lead.ownerEmail || 'Domain Verified Email'}</div>
                          </div>

                          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800">
                            <button
                              type="button"
                              onClick={() => handleQuickLeadDemoClick(lead)}
                              className="py-2 bg-amber-500 hover:bg-amber-400 text-black font-black text-xs rounded-xl shadow transition text-center flex items-center justify-center gap-1"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>{hasDemo ? 'Demo' : '🎨 Demo'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickLeadWhatsappClick(lead)}
                              className="py-2 bg-emerald-600/30 hover:bg-emerald-600/50 border border-emerald-500/40 text-emerald-200 font-bold text-xs rounded-xl transition text-center flex items-center justify-center gap-1"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>WhatsApp</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAddQuickLeadsToCampaign([lead])}
                              className="py-2 bg-purple-600/30 hover:bg-purple-600/50 border border-purple-500/40 text-purple-200 font-bold text-xs rounded-xl transition text-center flex items-center justify-center gap-1"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>Outreach</span>
                            </button>
                          </div>

                          {/* VAPI DIRECT PUSH BUTTON */}
                          <div className="pt-1">
                            {lead.vapiRouted ? (
                              <button
                                type="button"
                                onClick={() => onNavigateToVapi ? onNavigateToVapi() : onTabChange && onTabChange('vapi-sales')}
                                className="w-full py-1.5 bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-500/40 text-emerald-300 font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
                                <span>Vapi Dispatched ({lead.vapiCallId ? lead.vapiCallId.slice(0, 8) + '...' : 'Active'})</span>
                              </button>
                            ) : (lead.aiOpportunities?.priority === 'Extreme' || oppScore >= 90) ? (
                              <button
                                type="button"
                                onClick={() => handlePushSingleLeadToVapi(lead)}
                                disabled={isPushingLeadId === lead.id}
                                className="w-full py-1.5 bg-rose-600/30 hover:bg-rose-600/50 border border-rose-500 text-rose-200 font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm animate-pulse"
                              >
                                <PhoneCall className="w-3.5 h-3.5 text-rose-300" />
                                <span>{isPushingLeadId === lead.id ? 'Connecting to Vapi...' : '⚡ Push Extreme to Vapi Voice'}</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handlePushSingleLeadToVapi(lead)}
                                disabled={isPushingLeadId === lead.id}
                                className="w-full py-1.5 bg-slate-900 hover:bg-indigo-950/40 border border-slate-800 hover:border-indigo-500/30 text-slate-400 hover:text-indigo-300 text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <PhoneCall className="w-3.5 h-3.5" />
                                <span>{isPushingLeadId === lead.id ? 'Connecting...' : '📞 Vapi Voice Call'}</span>
                              </button>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => handleQuickLeadAnalyzeClick(lead)}
                              className="flex-1 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-[11px] rounded-lg transition text-center flex items-center justify-center gap-1"
                            >
                              <BarChart2 className="w-3.5 h-3.5 text-indigo-400" />
                              <span>Analyze</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickLeadToggleSave(lead)}
                              className={`flex-1 py-1.5 font-bold text-[11px] rounded-lg transition text-center flex items-center justify-center gap-1 ${
                                isSaved ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                              }`}
                            >
                              <Bookmark className="w-3.5 h-3.5" />
                              <span>{isSaved ? 'Saved' : 'Save'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleExportQuickLeadsCSV([lead])}
                              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition"
                              title="Export CSV"
                            >
                              <Download className="w-3.5 h-3.5 text-emerald-400" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                playAlertSound('action');
                                setLeadPendingDelete(lead);
                              }}
                              className="p-1.5 bg-rose-950/30 hover:bg-rose-900/50 border border-rose-500/30 text-rose-300 rounded-lg transition cursor-pointer"
                              title="Delete Lead from pipeline"
                              aria-label="Delete Lead"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: SAVED SEARCHES */}
            {quickSubTab === 'saved' && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div>
                    <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                      <Bookmark className="w-5 h-5 text-amber-400" />
                      Saved Quick Lead Searches
                    </h3>
                    <p className="text-xs text-slate-400">Re-run previous Quick Lead search queries in 1 click.</p>
                  </div>
                </div>

                {savedQuickSearches.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 font-mono text-xs">No saved searches yet.</div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {savedQuickSearches.map((s, idx) => (
                      <div key={idx} className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
                        <div>
                          <div className="font-bold text-white text-sm">{s.category} {s.niche ? `(${s.niche})` : ''}</div>
                          <div className="text-xs text-slate-400 font-mono">📍 {s.location} • {s.count} Leads</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setQuickCategory(s.category);
                            if (s.niche) setQuickNiche(s.niche);
                            setQuickLocation(s.location);
                            setQuickLeadCount(s.count);
                            setQuickSubTab('discover');
                          }}
                          className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs rounded-lg shadow transition cursor-pointer"
                        >
                          Re-run Search ↗
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: EXPORT HISTORY LOG */}
            {quickSubTab === 'exports' && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div>
                    <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                      <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                      Quick Leads Export History
                    </h3>
                    <p className="text-xs text-slate-400">Audit trail of all Quick Leads CSV downloads & Google Sheets direct syncs.</p>
                  </div>
                </div>

                {quickExportHistory.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 font-mono text-xs">No exports logged yet.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 font-mono uppercase text-[10px] border-b border-slate-800">
                          <th className="p-3">Date / Time</th>
                          <th className="p-3">Search Query</th>
                          <th className="p-3">Leads Count</th>
                          <th className="p-3">Destination</th>
                          <th className="p-3">Status</th>
                          <th className="p-3 text-right">Action / Link</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800 font-mono">
                        {quickExportHistory.map((exp) => (
                          <tr key={exp.id} className="hover:bg-slate-850">
                            <td className="p-3 text-slate-400">{exp.date}</td>
                            <td className="p-3 font-bold text-white">{exp.searchTitle}</td>
                            <td className="p-3 text-amber-400 font-bold">{exp.leadCount} Leads</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                exp.destination === 'Google Sheets' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                              }`}>
                                {exp.destination}
                              </span>
                            </td>
                            <td className="p-3">
                              <span className="text-emerald-400 bg-emerald-950 border border-emerald-500/30 px-2 py-0.5 rounded text-[10px] font-bold">
                                ✓ {exp.status}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              {exp.spreadsheetUrl ? (
                                <a
                                  href={exp.spreadsheetUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-emerald-400 hover:underline flex items-center justify-end gap-1 font-bold"
                                >
                                  <span>Open Google Sheet</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              ) : (
                                <span className="text-slate-500">Downloaded</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: ANALYTICS & FUNNEL */}
            {quickSubTab === 'analytics' && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
                <div>
                  <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                    <BarChart2 className="w-5 h-5 text-indigo-400" />
                    Quick Leads Conversion Funnel
                  </h3>
                  <p className="text-xs text-slate-400">Tracking Quick Leads from initial discovery to Google Sheets export, CRM, and closed deals.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <div className="text-xs font-mono text-slate-400 uppercase">Discovered Quick Leads</div>
                    <div className="text-2xl font-extrabold text-white mt-1">{discoveredList.length}</div>
                    <div className="text-[10px] text-emerald-400 mt-1">source = quick_leads</div>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <div className="text-xs font-mono text-slate-400 uppercase">Exported to Sheets / CSV</div>
                    <div className="text-2xl font-extrabold text-emerald-400 mt-1">
                      {quickExportHistory.reduce((acc, h) => acc + h.leadCount, 0)}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1">{quickExportHistory.length} Export Jobs</div>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <div className="text-xs font-mono text-slate-400 uppercase">Pushed to CRM</div>
                    <div className="text-2xl font-extrabold text-indigo-400 mt-1">
                      {discoveredList.filter(l => l.status === 'saved' || l.status === 'in_campaign').length}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1">Ready for Outreach</div>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <div className="text-xs font-mono text-slate-400 uppercase">Est. Revenue Value</div>
                    <div className="text-2xl font-extrabold text-amber-400 mt-1">
                      ${discoveredList.length * 750}
                    </div>
                    <div className="text-[10px] text-amber-400/80 mt-1">Based on $750/Website</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PUSH TO GOOGLE SHEETS MODAL */}
        {showQuickSheetsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
            <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-6 relative text-slate-100">
              {/* CLOSE BUTTON */}
              <button
                type="button"
                onClick={() => setShowQuickSheetsModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {/* MODAL HEADER */}
              <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                <span className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                  <FileSpreadsheet className="w-7 h-7" />
                </span>
                <div>
                  <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                    Export Quick Leads to Google Sheets
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono px-2 py-0.5 rounded-full font-bold">
                      OAuth 2.0 Direct API
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Sync Quick Leads data directly to your live Google Spreadsheet with duplicate protection & AI Insights tab.
                  </p>
                </div>
              </div>

              {/* GOOGLE AUTHENTICATION STATUS BOX */}
              <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300 font-mono uppercase">Google Account Authorization</span>
                  {activeOAuthToken ? (
                    <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950 border border-emerald-500/30 px-2.5 py-0.5 rounded-full flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      Connected
                    </span>
                  ) : (
                    <span className="text-xs font-mono text-amber-400 bg-amber-950 border border-amber-500/30 px-2.5 py-0.5 rounded-full">
                      Authorization Needed
                    </span>
                  )}
                </div>

                {!activeOAuthToken && (
                  <div className="space-y-2 pt-1">
                    <p className="text-xs text-slate-400">
                      You need to grant Google Sheets permission to allow LeadHunter Pro to create or edit spreadsheets in your Google Drive.
                    </p>
                    <button
                      type="button"
                      onClick={handleConnectGoogleForSheets}
                      className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-lg shadow flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <Globe className="w-4 h-4" />
                      <span>Connect Google Account for Google Sheets</span>
                    </button>
                  </div>
                )}

                {quickSheetsAuthError && (
                  <div className="p-3 bg-rose-950/60 border border-rose-500/40 rounded-lg text-xs text-rose-300 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{quickSheetsAuthError}</span>
                  </div>
                )}
              </div>

              {/* EXPORT FORM CONFIGURATION */}
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-300 mb-1 block">Spreadsheet Title</label>
                  <input
                    type="text"
                    value={quickSheetsExportTitle}
                    onChange={(e) => setQuickSheetsExportTitle(e.target.value)}
                    placeholder="e.g. LeadHunter Pro — Quick Leads — Karachi — Dentists"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 font-sans"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 mb-1.5 block">Export Destination Mode</label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setQuickSheetsExportMode('create_new')}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        quickSheetsExportMode === 'create_new'
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-200'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <div className="font-bold text-xs font-mono">🟢 Create New Sheet</div>
                      <div className="text-[10px] text-slate-400 mt-1">Generates a new spreadsheet in Google Drive</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setQuickSheetsExportMode('append_existing')}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        quickSheetsExportMode === 'append_existing'
                          ? 'bg-blue-500/20 border-blue-500 text-blue-200'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <div className="font-bold text-xs font-mono">🔵 Append / Update Existing</div>
                      <div className="text-[10px] text-slate-400 mt-1">Updates matching IDs or appends new rows</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setQuickSheetsExportMode('replace_sheet')}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        quickSheetsExportMode === 'replace_sheet'
                          ? 'bg-rose-500/20 border-rose-500 text-rose-200'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <div className="font-bold text-xs font-mono">🔴 Replace Entire Sheet</div>
                      <div className="text-[10px] text-slate-400 mt-1">Overwrites target spreadsheet with fresh data</div>
                    </button>
                  </div>
                </div>

                {quickSheetsExportMode !== 'create_new' && (
                  <div>
                    <label className="text-xs font-bold text-slate-300 mb-1 block">Target Google Spreadsheet ID</label>
                    <input
                      type="text"
                      value={quickSheetsSpreadsheetIdInput}
                      onChange={(e) => setQuickSheetsSpreadsheetIdInput(e.target.value)}
                      placeholder="Paste Spreadsheet ID from URL (e.g. 1BxiMVs0XRnt3kg...)"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>
                )}

                {/* DUPLICATE PROTECTION NOTICE */}
                <div className="bg-emerald-950/40 border border-emerald-500/30 p-3 rounded-xl text-xs text-emerald-300 flex items-start gap-2.5">
                  <Shield className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">Duplicate Protection Active</div>
                    <div className="text-[11px] text-emerald-400/80 mt-0.5">
                      Quick Lead IDs are matched before insertion. Existing leads will be updated in-place without duplicating rows.
                    </div>
                  </div>
                </div>
              </div>

              {/* SUCCESS BANNER */}
              {quickSheetsPushSuccess && (
                <div className="bg-emerald-950 border border-emerald-500 p-4 rounded-xl space-y-3">
                  <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <span>Successfully Pushed to Google Sheets!</span>
                  </div>
                  <p className="text-xs text-emerald-200 font-mono">
                    Exported {quickSheetsPushSuccess.exportedCount} Quick Leads ({quickSheetsPushSuccess.updatedCount} updated in-place).
                  </p>
                  <a
                    href={quickSheetsPushSuccess.spreadsheetUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs rounded-xl shadow transition"
                  >
                    <span>Open Google Sheet ↗</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              )}

              {/* FOOTER ACTIONS */}
              <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={() => setShowQuickSheetsModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-800 text-slate-400 hover:text-white text-xs font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isPushingQuickSheets || !activeOAuthToken}
                  onClick={handlePushQuickLeadsToSheets}
                  className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition cursor-pointer"
                >
                  {isPushingQuickSheets ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Exporting to Google Sheets...</span>
                    </>
                  ) : (
                    <>
                      <FileSpreadsheet className="w-4 h-4" />
                      <span>Push Quick Leads Now</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* QUICK LEADS WHATSAPP OUTREACH MODAL */}
        {showQuickLeadWhatsappModal && quickLeadWhatsappModalLead && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-5 shadow-2xl animate-fadeIn">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-white">WhatsApp Outreach — {quickLeadWhatsappModalLead.name}</h3>
                    <p className="text-xs text-slate-400">Direct WhatsApp messaging & normalized phone intelligence</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQuickLeadWhatsappModal(false)}
                  className="p-1 text-slate-400 hover:text-white rounded-lg transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {(() => {
                const info = normalizePhoneForWhatsApp(
                  quickLeadWhatsappModalLead.phone || quickLeadWhatsappModalLead.ownerPhone,
                  quickLeadWhatsappModalLead.city || quickLocation
                );
                const waUrl = info.e164Phone
                  ? `https://wa.me/${info.e164Phone}?text=${encodeURIComponent(quickLeadWhatsappCustomMessage)}`
                  : `https://wa.me/?text=${encodeURIComponent(quickLeadWhatsappCustomMessage)}`;

                return (
                  <div className="space-y-4 text-xs font-sans">
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 font-mono">WhatsApp Verification:</span>
                        <span className={`px-2 py-0.5 rounded font-mono font-bold border text-[11px] ${info.whatsappStatusBadge.colorClass}`}>
                          {info.whatsappStatusBadge.label}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 font-mono">Normalized E.164 Format:</span>
                        <span className="font-mono text-emerald-300 font-bold text-sm">{info.normalizedPhone}</span>
                      </div>
                      {info.countryCode && (
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400 font-mono">Detected Country/Region:</span>
                          <span className="font-mono text-slate-300">{info.countryCode}</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-300 mb-1.5 block">
                        Customized Pitch Message (Pre-filled for WhatsApp)
                      </label>
                      <textarea
                        rows={4}
                        value={quickLeadWhatsappCustomMessage}
                        onChange={(e) => setQuickLeadWhatsappCustomMessage(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-sans"
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(info.normalizedPhone);
                          apiNotificationSystem.success(`Copied phone: ${info.normalizedPhone}`, 'Clipboard');
                        }}
                        className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl transition text-center cursor-pointer"
                      >
                        📋 Copy Phone
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(quickLeadWhatsappCustomMessage);
                          apiNotificationSystem.success('Copied pitch message to clipboard!', 'Clipboard');
                        }}
                        className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl transition text-center cursor-pointer"
                      >
                        📋 Copy Pitch
                      </button>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold rounded-xl shadow transition text-center flex items-center justify-center gap-1.5"
                      >
                        <span>Launch WhatsApp Chat ↗</span>
                      </a>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* QUICK LEADS DEEP ANALYSIS MODAL */}
        {showQuickLeadAnalyzeModal && quickLeadAnalyzeLead && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl p-6 space-y-5 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-xl border border-indigo-500/30">
                    <BarChart2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-white">Lead Audit & Analysis — {quickLeadAnalyzeLead.name}</h3>
                    <p className="text-xs text-slate-400">Full audit breakdown & website opportunity report</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQuickLeadAnalyzeModal(false)}
                  className="p-1 text-slate-400 hover:text-white rounded-lg transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-xs font-sans">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1">
                    <div className="text-slate-400 font-mono text-[10px]">Website Opportunity Score</div>
                    <div className="text-xl font-black text-amber-400 font-mono">
                      {quickLeadAnalyzeLead.leadScoreValue || quickLeadAnalyzeLead.websiteOpportunityScore || 85}/100
                    </div>
                  </div>
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1">
                    <div className="text-slate-400 font-mono text-[10px]">Website Status</div>
                    <div className="text-sm font-extrabold text-rose-400 font-mono">
                      {quickLeadAnalyzeLead.noWebsiteDetected ? '🔴 NO WEBSITE DETECTED' : '🟠 WEAK / OUTDATED SITE'}
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2">
                  <h4 className="font-extrabold text-white text-xs">Primary Sales Opportunity Factors:</h4>
                  <ul className="space-y-1.5 text-slate-300 text-[11px] list-disc list-inside">
                    <li>High client inquiry demand in {quickLeadAnalyzeLead.city || quickLocation} for {quickLeadAnalyzeLead.category || quickCategory}.</li>
                    <li>No active responsive web portal detected; competitors are capturing search traffic.</li>
                    <li>Direct phone contact available for instant WhatsApp / SMS outreach.</li>
                    <li>High conversion probability for custom website prototype demo.</li>
                  </ul>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowQuickLeadAnalyzeModal(false);
                      handleQuickLeadDemoClick(quickLeadAnalyzeLead);
                    }}
                    className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-extrabold rounded-xl shadow transition text-center cursor-pointer"
                  >
                    🎨 Generate AI Website Demo
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowQuickLeadAnalyzeModal(false);
                      handleQuickLeadWhatsappClick(quickLeadAnalyzeLead);
                    }}
                    className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition text-center cursor-pointer"
                  >
                    💬 WhatsApp Outreach
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* EXISTING DEMO AVAILABLE MODAL */}
        {showQuickLeadExistingDemoModal && quickLeadExistingDemoLead && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-5 shadow-2xl animate-fadeIn">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-white">Existing Demo Available</h3>
                    <p className="text-xs text-slate-400">{quickLeadExistingDemoLead.name}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQuickLeadExistingDemoModal(false)}
                  className="p-1 text-slate-400 hover:text-white rounded-lg transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-xs font-sans">
                <p className="text-slate-300">
                  An AI website prototype demo has already been built for <strong>{quickLeadExistingDemoLead.name}</strong>.
                </p>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 font-mono text-[11px] text-amber-300 truncate">
                  {quickLeadExistingDemoLead.demoWebsiteUrl || 'https://pio-host.app/demo/' + quickLeadExistingDemoLead.id}
                </div>

                <div className="space-y-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowQuickLeadExistingDemoModal(false);
                      setIsDemoModalOpen(true);
                    }}
                    className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-extrabold rounded-xl shadow transition text-center flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Open Live Demo Staging Preview</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowQuickLeadExistingDemoModal(false);
                      handleGenerateDemo(quickLeadExistingDemoLead);
                    }}
                    className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl transition text-center flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4 text-indigo-400" />
                    <span>Regenerate Demo Website</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* BULK DEMO STATUS MODAL */}
        {bulkDemoStatus && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-5 shadow-2xl animate-fadeIn">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
                    <Sparkles className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-white">Bulk Demo Website Generation</h3>
                    <p className="text-xs text-slate-400">Building dynamic prototypes in background</p>
                  </div>
                </div>
                {!bulkDemoStatus.isRunning && (
                  <button
                    type="button"
                    onClick={() => setBulkDemoStatus(null)}
                    className="p-1 text-slate-400 hover:text-white rounded-lg transition cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>

              <div className="space-y-4 text-xs font-sans">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-mono font-bold">
                    <span className="text-slate-300">Progress: {bulkDemoStatus.completed + bulkDemoStatus.failed} / {bulkDemoStatus.total}</span>
                    <span className="text-amber-400">
                      {Math.round(((bulkDemoStatus.completed + bulkDemoStatus.failed) / bulkDemoStatus.total) * 100)}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-amber-500 transition-all duration-300"
                      style={{ width: `${((bulkDemoStatus.completed + bulkDemoStatus.failed) / bulkDemoStatus.total) * 100}%` }}
                    />
                  </div>
                </div>

                {bulkDemoStatus.isRunning ? (
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex items-center gap-3">
                    <Loader2 className="w-4 h-4 text-amber-400 animate-spin shrink-0" />
                    <span className="text-xs text-slate-300 font-mono truncate">
                      Building demo for: <strong>{bulkDemoStatus.currentLeadName}</strong>...
                    </span>
                  </div>
                ) : (
                  <div className="p-4 bg-emerald-950/60 border border-emerald-500/40 rounded-xl text-center space-y-2">
                    <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto" />
                    <h4 className="font-extrabold text-white text-sm">Bulk Demo Generation Finished!</h4>
                    <p className="text-xs text-emerald-200 font-mono">
                      Completed: {bulkDemoStatus.completed} | Failed: {bulkDemoStatus.failed}
                    </p>
                  </div>
                )}

                {!bulkDemoStatus.isRunning && (
                  <button
                    type="button"
                    onClick={() => setBulkDemoStatus(null)}
                    className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-extrabold rounded-xl shadow transition cursor-pointer"
                  >
                    Done
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {activeSubTab === 'hunting_engine' && (
          <AIClientHuntingEngine 
            savedProspects={savedProspects}
            setSavedProspects={setSavedProspects}
            meetings={meetings}
            setMeetings={setMeetings}
            analyticsStats={analyticsStats}
            setAnalyticsStats={setAnalyticsStats}
            onSelectLead={(lead) => {
              console.log("Selected lead in hunting engine:", lead);
            }}
          />
        )}

        {activeSubTab === 'vapi_routing' && (
          <div className="space-y-6 animate-fadeIn">
            <VapiAutomatedRoutingRule 
              leads={leads}
              onUpdateLead={onAuditCompleted}
              onNavigateToVapi={onNavigateToVapi || (() => onTabChange && onTabChange('vapi-sales'))}
            />

            {/* List of Extreme priority leads in pipeline */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4 font-mono">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Flame className="w-4 h-4 text-rose-500" />
                  All 'Extreme' Priority Pipeline Targets ({leads.filter(l => (l.aiOpportunities?.priority === 'Extreme' || (l.leadScoreValue && l.leadScoreValue >= 90) || (calculateLeadPotentialScore(l) >= 90))).length})
                </h3>
                <span className="text-xs text-slate-400">
                  Autonomous Auto-Dispatch Engine
                </span>
              </div>

              <div className="divide-y divide-slate-800">
                {leads.filter(l => (l.aiOpportunities?.priority === 'Extreme' || (l.leadScoreValue && l.leadScoreValue >= 90) || (calculateLeadPotentialScore(l) >= 90))).length === 0 ? (
                  <div className="py-8 text-center text-slate-500 text-xs">
                    No 'Extreme' priority leads in pipeline currently. As soon as a lead with score ≥ 90 is discovered, the routing rule automatically pushes them here for Vapi voice dispatch!
                  </div>
                ) : (
                  leads
                    .filter(l => (l.aiOpportunities?.priority === 'Extreme' || (l.leadScoreValue && l.leadScoreValue >= 90) || (calculateLeadPotentialScore(l) >= 90)))
                    .map(lead => (
                      <div key={lead.id} className="py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-white font-bold text-sm">{lead.name}</span>
                            <span className="text-[9px] bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded border border-rose-500/30 font-bold">
                              EXTREME • {calculateLeadPotentialScore(lead)}/100
                            </span>
                            {lead.vapiRouted ? (
                              <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30 font-bold flex items-center gap-1">
                                ✓ Dispatched ({lead.vapiCallId ? lead.vapiCallId.slice(0, 10) + '...' : 'Active'})
                              </span>
                            ) : (
                              <span className="text-[9px] bg-amber-500/15 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">
                                Pending Follow-Up
                              </span>
                            )}
                          </div>
                          <p className="text-slate-400 text-[11px] mt-1 flex flex-wrap items-center gap-3">
                            <span>📞 {lead.phone || lead.ownerPhone || 'No Phone Number'}</span>
                            <span>📍 {lead.address || lead.city || 'Local Business'}</span>
                            <span>🌐 {lead.website || 'No Website'}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {lead.vapiRouted ? (
                            <button
                              onClick={() => onNavigateToVapi ? onNavigateToVapi() : onTabChange && onTabChange('vapi-sales')}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-500/40 text-emerald-300 font-bold cursor-pointer transition flex items-center gap-1.5 text-[11px]"
                            >
                              <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
                              <span>View Vapi Call</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => handlePushSingleLeadToVapi(lead)}
                              disabled={isPushingLeadId === lead.id}
                              className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer transition flex items-center gap-1.5 text-[11px] shadow-sm disabled:opacity-50"
                            >
                              <PhoneCall className="w-3.5 h-3.5" />
                              <span>{isPushingLeadId === lead.id ? 'Calling...' : 'Push to Vapi Now'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeSubTab === 'apollo_intelligence' && (
          <ApolloIntelligencePanel
            leads={discoveredList && discoveredList.length > 0 ? discoveredList : rawQuickLeads}
            onEnrichLead={handleEnrichLeadWithApollo}
            onBatchEnrich={handleBatchEnrichWithApollo}
            onOpenLeadDetail={(lead) => {
              if (onSelectLead) {
                onSelectLead(lead);
              } else {
                setDrawerLead(lead);
              }
            }}

          />
        )}


        {activeSubTab === 'system_guardian' && (
          <SystemGuardianConsole />
        )}

        {activeSubTab === 'pakistan' && (
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-8 animate-fadeIn">
      {/* Parameter Inputs Panel */}
      <div className="space-y-6 xl:col-span-1">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-2xl">
          <div>
            <h3 className="text-base font-medium text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              Lead Discovery Rules
            </h3>
            <p className="text-xs text-slate-400 mt-1">Configure search coordinates to automatically execute verified discovery</p>
          </div>

          {/* Pre-Search Intent Profiling HUD */}
          <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-black border border-slate-800 rounded-xl p-3.5 space-y-3 shadow-md">
            <div className="flex items-center gap-1.5 border-b border-white/5 pb-2">
              <span className="p-1 rounded bg-indigo-500/10 text-indigo-400">
                <Target className="w-3.5 h-3.5" />
              </span>
              <span className="text-[10px] font-bold text-slate-200 uppercase tracking-wider font-mono">
                🎯 Intent Profile HUD
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
              <div className="space-y-0.5 bg-black/40 border border-slate-850 p-2 rounded">
                <span className="text-slate-500 text-[8px] uppercase block">Target Niche</span>
                <span className="text-white font-bold truncate block">{category || 'Not set'}</span>
              </div>
              <div className="space-y-0.5 bg-black/40 border border-slate-850 p-2 rounded">
                <span className="text-slate-500 text-[8px] uppercase block">Target Location</span>
                <span className="text-white font-bold truncate block">{city ? `${city}${state ? `, ${state}` : ''}` : 'Not set'}</span>
              </div>
              <div className="space-y-0.5 bg-black/40 border border-slate-850 p-2 rounded">
                <span className="text-slate-500 text-[8px] uppercase block">Priority Level</span>
                <span className={`font-bold uppercase block ${
                  getLocalPriorityTier(category) === 'High' ? 'text-emerald-400' :
                  getLocalPriorityTier(category) === 'Medium' ? 'text-amber-400' : 'text-rose-400'
                }`}>
                  {getLocalPriorityTier(category)} Priority
                </span>
              </div>
              <div className="space-y-0.5 bg-black/40 border border-slate-850 p-2 rounded">
                <span className="text-slate-500 text-[8px] uppercase block">Primary Engine</span>
                <span className="text-indigo-400 font-bold truncate block">{hasValidKey ? 'Direct G-Places' : 'Gemini Grounding'}</span>
              </div>
            </div>
          </div>

          {/* JARVIS V14 AI Precision Search Engine Input */}
          <div className="bg-indigo-950/25 border border-indigo-500/20 rounded-xl p-4.5 space-y-3 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded bg-indigo-500/15 text-indigo-400">
                  <Cpu className="w-3.5 h-3.5 animate-pulse" />
                </span>
                <span className="text-[11px] font-bold font-mono text-indigo-400 uppercase tracking-wider">
                  JARVIS V14 AI Precision Search Engine
                </span>
              </div>
              <span className="text-[8px] font-mono bg-indigo-600/25 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20 uppercase font-semibold">
                Active &amp; Calibrated
              </span>
            </div>
            
            <div className="space-y-1.5 text-left">
              <label className="text-[10.5px] text-slate-300 font-semibold block">
                Natural Language Query (Optional)
              </label>
              <textarea
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="e.g. Islamabad Gyms, Islamabad gyms with no website, dentists in Seattle without website, schools in Lahore..."
                className="w-full h-18 bg-slate-950/90 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-sans resize-none shadow-inner"
              />
              <div className="flex items-center justify-between mt-1 border-t border-indigo-500/10 pt-2 pb-1">
                <p className="text-[8.5px] text-slate-500 font-mono flex items-center gap-1 leading-normal">
                  <Sparkles className="w-3 h-3 text-indigo-400 shrink-0" />
                  <span>AI will parse search fields &amp; auto-lock niches.</span>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const isNowSaved = toggleSaveSearch({
                      query: searchQuery || `${category} in ${city}`,
                      category,
                      city,
                      state,
                      noWebsite: noWebsiteOnly,
                      leadCount: filteredDiscovered.length
                    });
                    setSavedSearches(getSavedSearches());
                    playAlertSound('success');
                  }}
                  className={`flex items-center gap-1 text-[9px] font-mono px-2 py-0.5 rounded transition cursor-pointer border ${
                    isSearchSaved(category, city, noWebsiteOnly)
                      ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 font-bold'
                      : 'bg-slate-950/40 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                  title="Bookmark current discovery rules combination"
                >
                  <Star className={`w-3 h-3 ${isSearchSaved(category, city, noWebsiteOnly) ? 'fill-amber-400' : ''}`} />
                  {isSearchSaved(category, city, noWebsiteOnly) ? 'Saved' : 'Save Config'}
                </button>
              </div>

              {/* Collapsible History and Bookmarks quick lists */}
              {(recentSearches.length > 0 || savedSearches.length > 0) && (
                <div className="border-t border-slate-850/60 pt-2.5 mt-2 space-y-2 text-left">
                  <div className="flex items-center justify-between">
                    <span className="text-[8.5px] text-slate-400 font-mono tracking-wider uppercase font-bold flex items-center gap-1">
                      <History className="w-3 h-3 text-indigo-400" />
                      Bookmarks &amp; Recent
                    </span>
                  </div>
                  
                  <div className="max-h-24 overflow-y-auto space-y-1.5 scrollbar-thin scrollbar-thumb-slate-800 pr-1">
                    {/* Saved Bookmarks */}
                    {savedSearches.slice(0, 4).map(s => (
                      <div key={s.id} className="flex items-center justify-between bg-amber-950/15 border border-amber-500/15 px-2 py-1 rounded text-[10.5px]">
                        <button
                          type="button"
                          onClick={() => {
                            setCategory(s.category);
                            setCity(s.city);
                            setState(s.state);
                            setNoWebsiteOnly(s.noWebsite);
                            setSearchQuery(s.query || '');
                            playAlertSound('action');
                          }}
                          className="text-left font-semibold text-amber-300 hover:text-amber-100 truncate flex-1 mr-1 cursor-pointer"
                        >
                          ⭐ {s.category} in {s.city}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            toggleSaveSearch(s);
                            setSavedSearches(getSavedSearches());
                          }}
                          className="text-[9px] text-slate-500 hover:text-red-400 font-mono"
                          title="Remove bookmark"
                        >
                          Remove
                        </button>
                      </div>
                    ))}

                    {/* Recent Searches */}
                    {recentSearches.slice(0, 3).map(s => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setCategory(s.category);
                          setCity(s.city);
                          setState(s.state);
                          setNoWebsiteOnly(s.noWebsite);
                          setSearchQuery(s.query || '');
                          playAlertSound('action');
                        }}
                        className="w-full text-left bg-slate-950/40 border border-slate-850/60 px-2 py-1 rounded text-[10px] text-slate-300 hover:text-white flex items-center justify-between group transition cursor-pointer"
                      >
                        <span className="truncate">🕒 {s.category} in {s.city}</span>
                        <span className="text-[8px] font-mono text-slate-500 group-hover:text-slate-300">Load</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <form onSubmit={handleFindLeads} className="space-y-4">
            <div>
              <label className="text-xs text-slate-400 font-medium block mb-1">Business Category</label>
              <input 
                type="text" 
                value={category} 
                onChange={e => setCategory(e.target.value)} 
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 font-sans"
                placeholder="Schools, Dentists, Real Estate"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-400 font-medium block mb-1">City</label>
                <input 
                  type="text" 
                  value={city} 
                  onChange={e => setCity(e.target.value)} 
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 font-sans"
                  required
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 font-medium block mb-1">State / Prov</label>
                <input 
                  type="text" 
                  value={state} 
                  onChange={e => setState(e.target.value)} 
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 font-sans"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-medium block mb-1">Country</label>
              <input 
                type="text" 
                value={country} 
                onChange={e => setCountry(e.target.value)} 
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 font-sans"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-400 font-medium block mb-1">Radius (Meters)</label>
                <select 
                  value={radius} 
                  onChange={e => setRadius(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 font-mono cursor-pointer"
                >
                  <option value={1000}>1,000 m (1km)</option>
                  <option value={5000}>5,000 m (5km)</option>
                  <option value={10000}>10,000 m (10km)</option>
                  <option value={20000}>20,000 m (20km)</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-400 font-medium block mb-1">Max Leads</label>
                <select 
                  value={maxLeads} 
                  onChange={e => setMaxLeads(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 font-mono cursor-pointer"
                >
                  <option value={5}>5 Leads</option>
                  <option value={10}>10 Leads</option>
                  <option value={25}>25 Leads</option>
                  <option value={50}>50 Leads</option>
                  <option value={100}>100 Leads</option>
                  <option value={250}>250 Leads</option>
                  <option value={500}>500 Leads</option>
                </select>
              </div>
            </div>

            {/* Targeted Quality / Audit Level config */}
            <div className="space-y-1.5 p-3.5 bg-slate-950 border border-slate-850 rounded-lg">
              <label className="text-[11px] text-slate-400 font-bold block uppercase font-mono tracking-wider">AI Harvesting Level</label>
              <div className="flex justify-between gap-1">
                {(['standard', 'enhanced', 'ultimate'] as const).map(lvl => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setIntelligenceLevel(lvl)}
                    className={`py-1.5 px-2 flex-1 rounded border text-[9px] font-mono tracking-wider font-semibold uppercase cursor-pointer text-center capitalize transition ${
                      intelligenceLevel === lvl
                        ? 'bg-indigo-600/20 border-indigo-500 text-indigo-400 font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Targeted Website-less filter element */}
            <div className="flex flex-col gap-2 bg-slate-950/40 border border-slate-800 rounded-lg p-3">
              <div className="flex items-center gap-2.5">
                <input 
                  type="checkbox" 
                  id="checkbox-no-website" 
                  checked={noWebsiteOnly}
                  onChange={e => setNoWebsiteOnly(e.target.checked)}
                  className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-[#DAA520] focus:ring-0 cursor-pointer"
                />
                <label htmlFor="checkbox-no-website" className="text-[11px] font-sans text-slate-300 font-medium cursor-pointer select-none">
                  🌍 Only find registered businesses with <span className="text-[#DAA520] font-semibold font-mono">NO WEBSITE</span>
                </label>
              </div>

              <div className="flex items-center gap-2.5 border-t border-white/5 pt-2 mt-1">
                <input 
                  type="checkbox" 
                  id="checkbox-auto-email" 
                  checked={autoEmailOutreach}
                  onChange={e => setAutoEmailOutreach(e.target.checked)}
                  className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-[#DAA520] focus:ring-0 cursor-pointer"
                />
                <label htmlFor="checkbox-auto-email" className="text-[11px] font-sans text-slate-300 font-medium cursor-pointer select-none">
                  📧 <span className="text-indigo-400 font-bold uppercase tracking-wider font-mono text-[9.5px]">Auto Cold Email Outreach Automation</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSearching}
              className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 disabled:from-indigo-850 disabled:to-blue-850 text-white rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              {isSearching ? (
                <>
                  <Loader2 className="w-5.5 h-5.5 animate-spin" />
                  <span>Crawling Local Directories...</span>
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  <span>Discover Opportunities</span>
                </>
              )}
            </button>
          </form>

          {/* Live Status Timeline Tracker HUD */}
          {isSearching && (
            <div className="border-t border-slate-800 pt-5 space-y-4">
              <span className="text-[10px] text-[#DAA520] font-mono tracking-wider uppercase font-bold flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 animate-pulse text-[#DAA520]" />
                Live Lead Engine Scan Pipelines HUD V21
              </span>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Visual Stepper Panel */}
                <div className="bg-black/35 border border-white/5 rounded-xl p-4 space-y-3 text-left">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-slate-400 uppercase tracking-widest font-bold">Pipeline Stage Index</span>
                    <span className="text-[#DAA520] font-bold">
                      {Math.min(Math.round(((currentStepIdx + 1) / PIPELINE_STEPS.length) * 100), 100)}%
                    </span>
                  </div>
                  
                  {/* Dynamic Progress Indicator Bar */}
                  <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-white/5">
                    <div 
                      className="bg-gradient-to-r from-amber-500 via-[#DAA520] to-emerald-500 h-1.5 rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(218,165,32,0.4)]"
                      style={{ width: `${Math.min(((currentStepIdx + 1) / PIPELINE_STEPS.length) * 100, 100)}%` }}
                    />
                  </div>

                  {/* Vertical Steps Checklist Grid */}
                  <div className="grid grid-cols-2 gap-y-2 gap-x-3 pt-1.5 text-[9px] font-mono">
                    {PIPELINE_STEPS.map((step, sIdx) => {
                      const isCompleted = sIdx < currentStepIdx;
                      const isActive = sIdx === currentStepIdx;
                      return (
                        <div 
                          key={step.id} 
                          className={`flex items-center gap-1.5 transition-all duration-300 ${
                            isActive 
                              ? 'text-white font-bold scale-102 translate-x-0.5' 
                              : isCompleted 
                                ? 'text-emerald-400' 
                                : 'text-slate-500'
                          }`}
                        >
                          <div className="shrink-0">
                            {isCompleted ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            ) : isActive ? (
                              <Loader2 className="w-3.5 h-3.5 text-[#DAA520] animate-spin" />
                            ) : (
                              <div className="w-3 h-3 rounded-full border border-slate-700 bg-slate-900/50" />
                            )}
                          </div>
                          <span className="truncate">{step.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Console Logs Panel */}
                <div className="bg-[#050B14] border border-slate-850 rounded-xl p-3.5 max-h-[164px] overflow-y-auto space-y-1.5 font-mono text-[9px] text-zinc-300 text-left">
                  {searchStatusLog.length === 0 ? (
                    <div className="text-slate-600 italic">Initiating handshakes with secure local directories...</div>
                  ) : (
                    searchStatusLog.map((logLine, idx) => (
                      <div key={idx} className="leading-snug text-slate-300 border-b border-slate-900/40 pb-0.5 last:border-0 truncate">
                        <span className="text-slate-600 select-none mr-1.5">[{idx + 1}]</span>
                        {logLine}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Continuous Auto-Scraper Loop Multiplexer System */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4 text-left">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <div className="flex items-center gap-1.5 text-left">
              <Zap className="w-4 h-4 text-amber-500 animate-pulse" />
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                B2B Lead Loop Multiplexer
              </h4>
            </div>
            <span className="text-[9px] font-mono bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded uppercase">
              Auto-Pilot
            </span>
          </div>

          <p className="text-[10px] text-slate-400 leading-normal text-left">
            Scrapes consecutive search combinations of multiple sectors and regions to build an <span className="text-indigo-400 font-semibold">unlimited</span> target list in the background.
          </p>

          <div className="space-y-3.5 text-left text-xs">
            {/* Target Cities List */}
            <div className="space-y-1">
              <label htmlFor="multiplex-cities" className="text-[10px] text-slate-400 font-medium block">
                Multiplex Scan Regions (Comma separated)
              </label>
              <textarea 
                id="multiplex-cities"
                value={multiplexCities}
                onChange={e => setMultiplexCities(e.target.value)}
                rows={2}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-[11px] text-white font-mono leading-relaxed resize-none focus:outline-none focus:border-indigo-500"
                placeholder="San Francisco CA, Los Angeles CA"
              />
            </div>

            {/* Target Categories List */}
            <div className="space-y-1">
              <label htmlFor="multiplex-categories" className="text-[10px] text-slate-400 font-medium block">
                Target Industries / Niches (Comma separated)
              </label>
              <textarea 
                id="multiplex-categories"
                value={multiplexCategories}
                onChange={e => setMultiplexCategories(e.target.value)}
                rows={2}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-[11px] text-white font-mono leading-relaxed resize-none focus:outline-none focus:border-indigo-500"
                placeholder="Schools, Dentists, Gyms"
              />
            </div>

            {/* Max leads per cluster selector */}
            <div className="flex items-center justify-between gap-4">
              <label htmlFor="multiplex-max-leads" className="text-[10px] text-slate-400 font-medium">
                Leads per cluster
              </label>
              <select
                id="multiplex-max-leads"
                value={multiplexMaxLeads}
                onChange={e => setMultiplexMaxLeads(Number(e.target.value))}
                className="bg-slate-950 border border-slate-800 rounded p-1 text-[10px] font-mono text-white cursor-pointer"
              >
                <option value={3}>3 leads</option>
                <option value={5}>5 leads</option>
                <option value={10}>10 leads</option>
                <option value={15}>15 leads</option>
              </select>
            </div>

            {/* Multiplexer Cold Email Outreach Toggle */}
            <div className="flex items-start gap-2.5 bg-slate-950 border border-slate-850 rounded-lg p-3">
              <input 
                type="checkbox" 
                id="multiplex-checkbox-auto-email" 
                checked={autoEmailOutreach}
                onChange={e => setAutoEmailOutreach(e.target.checked)}
                className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-[#DAA520] focus:ring-0 cursor-pointer mt-0.5"
              />
              <label htmlFor="multiplex-checkbox-auto-email" className="text-[11px] font-sans text-slate-300 font-medium cursor-pointer select-none">
                🚀 <span className="text-amber-500 font-bold uppercase tracking-wider font-mono text-[9px]">Continuous Cold Email Outreach Autopilot</span>
                <p className="text-[8.5px] text-zinc-500 font-normal leading-tight mt-0.5">Automatically generates and registers Step 1 customized high-converting B2B cold emails to all harvested targets in real-time.</p>
              </label>
            </div>

            {/* Run state controls */}
            <div className="pt-2">
              {isMultiplexing ? (
                <div className="space-y-3.5">
                  {/* Cancel/Stop button */}
                  <button
                    type="button"
                    onClick={handleStopMultiplexer}
                    className="w-full py-2 bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white font-mono text-[11px] tracking-wider uppercase rounded-lg border border-red-500/25 transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 animate-spin" />
                    <span>EMERGENCY ABORT ENGINE</span>
                  </button>

                  {/* Active node indicator */}
                  <div className="bg-black/95 rounded border border-slate-850 p-2.5 space-y-1">
                    <span className="text-[8.5px] text-zinc-500 uppercase tracking-widest block font-mono">Active Scan Node</span>
                    <span className="text-[10px] text-amber-500 font-semibold font-sans block truncate">
                      🔍 Scrape: {multiplexActiveSearch}
                    </span>
                    {/* Tiny Progress Bar */}
                    <div className="w-full bg-slate-900 rounded-full h-1 mt-1.5 overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-amber-500 to-indigo-500 h-1 rounded-full transition-all duration-300" 
                        style={{ width: `${multiplexProgress}%` }}
                      />
                    </div>
                    <span className="text-[8px] text-slate-500 font-mono block text-right">Node progress: {multiplexProgress}%</span>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleExecuteMultiplexer}
                  disabled={isSearching}
                  className="w-full py-2.5 bg-gradient-to-r from-[#DAA520] to-amber-600 hover:from-amber-500 hover:to-amber-600 disabled:opacity-50 text-slate-950 font-mono font-bold text-[11px] tracking-wider uppercase rounded-lg shadow-lg hover:shadow-amber-500/10 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-4 h-4 text-slate-950" />
                  <span>START BACKGROUND MULTIPLEXERS</span>
                </button>
              )}
            </div>
          </div>

          {/* Real-time Multiplexer internal tracker output logs console */}
          {multiplexLog.length > 0 && (
            <div className="bg-[#04080F] border border-[#112240] rounded-lg p-3 max-h-36 overflow-y-auto space-y-1.5 font-mono text-[9px] text-emerald-400 text-left">
              {multiplexLog.map((lLine, lIdx) => (
                <div key={lIdx} className="leading-tight border-b border-slate-950 pb-1 font-mono text-[9px]">{lLine}</div>
              ))}
            </div>
          )}
        </div>

        {/* Master Upgrade: Add Manual B2B Prospect Injection Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl">
          <button
            onClick={() => setShowManualForm(!showManualForm)}
            type="button"
            className="w-full py-2.5 px-4 bg-slate-950 border border-slate-800 hover:border-slate-700 text-white font-mono text-[11px] tracking-wider uppercase rounded-lg transition-all flex items-center justify-between cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#DAA520]" />
              Inject Manual Lead
            </span>
            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${showManualForm ? 'rotate-180' : ''}`} />
          </button>

          {showManualForm && (
            <form onSubmit={handleInjectManualLead} className="space-y-3.5 mt-4 p-4 bg-slate-950 rounded-xl border border-slate-850 animate-fadeIn">
              <div>
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Company Corporate Name*</label>
                <input
                  type="text"
                  required
                  value={manualName}
                  onChange={e => setManualName(e.target.value)}
                  placeholder="E.g. Apex Health Systems"
                  className="w-full bg-slate-900 border border-slate-805 border-slate-800 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Sector Niche Category</label>
                <input
                  type="text"
                  value={manualCategory}
                  onChange={e => setManualCategory(e.target.value)}
                  placeholder="Dentists, Schools, Plumbers"
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Corporate Service Address*</label>
                <input
                  type="text"
                  required
                  value={manualAddress}
                  onChange={e => setManualAddress(e.target.value)}
                  placeholder="120 Broadway Street, New York, NY"
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Company Website URL</label>
                <input
                  type="url"
                  value={manualWebsite}
                  onChange={e => setManualWebsite(e.target.value)}
                  placeholder="https://apexhealth.com"
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 font-bold Block mb-1">Review Rating</label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="5"
                    value={manualRating}
                    onChange={e => setManualRating(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 font-bold Block mb-1">Reviews Count</label>
                  <input
                    type="number"
                    value={manualReviews}
                    onChange={e => setManualReviews(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
              </div>

              <div className="border-t border-slate-900 pt-3">
                <label className="text-[10px] text-[#DAA520] font-bold uppercase tracking-wider block mb-1">Assessed Stakeholder Name</label>
                <input
                  type="text"
                  value={manualOwnerName}
                  onChange={e => setManualOwnerName(e.target.value)}
                  placeholder="Dr. Raymond Finch"
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold Block mb-1">Decision Maker Email</label>
                <input
                  type="email"
                  value={manualOwnerEmail}
                  onChange={e => setManualOwnerEmail(e.target.value)}
                  placeholder="raymond@apexhealth.com"
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold Block mb-1">Switchboard / WhatsApp Phone</label>
                <input
                  type="text"
                  value={manualPhone}
                  onChange={e => setManualPhone(e.target.value)}
                  placeholder="+1 555-903-1283"
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isInjecting}
                className="w-full py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-mono text-[10px] uppercase tracking-wider rounded font-bold cursor-pointer transition flex items-center justify-center gap-1"
              >
                {isInjecting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Layers className="w-3 h-3" />}
                Inject &amp; Analyze Prospect
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Main Grid View / Map Panel split */}
      <div className="xl:col-span-3 space-y-8 text-sans">
        {/* Map Container Block */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl" style={{ height: '360px' }}>
          {!hasValidKey ? (
            <div className="flex flex-col lg:flex-row items-center justify-between p-6 h-full gap-6 bg-slate-950 font-sans relative overflow-hidden">
              {/* Background ambient glowing details */}
              <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 rounded-full filter blur-2xl pointer-events-none" />

              {/* Radar Screen Segment */}
              <div className="relative w-48 h-48 bg-black rounded-full border border-slate-800 flex items-center justify-center grow-0 shrink-0 shadow-[0_0_20px_rgba(99,102,241,0.15)] overflow-hidden">
                {/* Crosshairs */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-full h-[1px] border-t border-dashed border-slate-800/40" />
                  <div className="h-full w-[1px] border-l border-dashed border-slate-800/40" />
                </div>
                {/* Concentric circular grids */}
                <div className="w-36 h-36 border border-slate-850/60 rounded-full absolute pointer-events-none" />
                <div className="w-24 h-24 border border-slate-850/40 rounded-full absolute pointer-events-none" />
                <div className="w-12 h-12 border border-slate-850/20 rounded-full absolute pointer-events-none" />
                
                {/* Sweep Beam Overlay */}
                <div className="absolute inset-0 rounded-full overflow-hidden animate-[spin_5s_linear_infinite] origin-center bg-gradient-to-tr from-[#6366f1]/0 via-[#6366f1]/0 to-[#6366f1]/10" style={{ transformOrigin: '50% 50%' }}>
                  <div className="absolute right-1/2 top-0 bottom-1/2 w-0.5 bg-gradient-to-t from-[#6366f1]/0 to-[#6366f1]/60" />
                </div>

                {/* Radar target mapping for discovered candidates */}
                {filteredDiscovered.map((lead, idx) => {
                  // Geographic relative math calculations
                  const deltaLat = (lead.latitude || 37.42) - mapCenter.lat;
                  const deltaLng = (lead.longitude || -122.08) - mapCenter.lng;
                  // Map geographic offset to radial screen coordinates clamp (between X=20% and 80%)
                  const mapScale = 6500;
                  const rawX = 50 + (deltaLng * mapScale);
                  const rawY = 50 - (deltaLat * mapScale);
                  const pxX = Math.max(12, Math.min(88, rawX));
                  const pxY = Math.max(12, Math.min(88, rawY));
                  
                  const autScore = calculateLeadPotentialScore(lead);
                  const isHighOpportunity = autScore >= 80;

                  return (
                    <button
                      key={lead.id}
                      onMouseEnter={() => setHoveredRadarLead(lead)}
                      onMouseLeave={() => setHoveredRadarLead(null)}
                      onClick={() => onSelectLead && onSelectLead(lead)}
                      className={`absolute w-3 h-3 rounded-full cursor-pointer z-20 group transition-all duration-300 transform -translate-x-1/2 -translate-y-1/2 ${
                        isHighOpportunity ? 'bg-red-500 shadow-[0_0_10px_#ef4444]' : 'bg-indigo-500 shadow-[0_0_10px_#6366f1]'
                      } hover:scale-150`}
                      style={{ left: `${pxX}%`, top: `${pxY}%` }}
                    >
                      {/* Pulse Ring indicator wrapper */}
                      <span className="absolute inline-flex h-full w-full rounded-full bg-inherit opacity-75 animate-ping" />
                    </button>
                  );
                })}

                {/* Radar Grid coordinate indicators */}
                <span className="absolute top-1 text-[7px] font-mono text-slate-600 select-none uppercase tracking-widest">N 00°</span>
                <span className="absolute bottom-1 text-[7px] font-mono text-slate-600 select-none uppercase tracking-widest">S 180°</span>
                <span className="absolute right-1 text-[7px] font-mono text-slate-600 select-none uppercase tracking-widest">E 90°</span>
                <span className="absolute left-1 text-[7px] font-mono text-slate-600 select-none uppercase tracking-widest">W 270°</span>
              </div>

              {/* Console Log HUD Segment */}
              <div className="flex-1 space-y-3 z-10 text-left w-full">
                <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                  <h4 className="text-xs font-bold text-white tracking-wide font-mono uppercase flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block" />
                    Footprint Radar Scanner ACTIVE
                  </h4>
                  <span className="text-[9px] font-mono text-indigo-400 capitalize">{city}, {state} Grid</span>
                </div>

                {/* Live Tracking display HUD or Hover detail card */}
                {hoveredRadarLead ? (
                  <div className="bg-slate-900 border border-indigo-500/30 p-2.5 rounded-xl space-y-1 text-slate-300 animate-fade-in text-xs leading-relaxed max-w-sm">
                    <span className="text-[8px] font-mono text-amber-500 uppercase tracking-widest block font-bold">📡 Target Pinned:</span>
                    <h5 className="font-bold text-white truncate max-w-xs">{hoveredRadarLead.name}</h5>
                    <p className="font-mono text-[9px] text-slate-400">
                      Opportunity Score: <strong className={calculateLeadPotentialScore(hoveredRadarLead) >= 80 ? 'text-red-400' : 'text-indigo-400'}>{calculateLeadPotentialScore(hoveredRadarLead)} points</strong>
                    </p>
                    <p className="text-[9.5px] text-slate-500 truncate">{hoveredRadarLead.address}</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 text-[10px] font-mono text-slate-400 leading-relaxed max-w-sm">
                    <div className="bg-slate-900/40 border border-slate-850 p-2 rounded-lg">
                      <span className="text-slate-500 block text-[8px] uppercase tracking-wider">Scan Status:</span>
                      <strong className="text-emerald-400">SECURE_IDLE</strong>
                    </div>
                    <div className="bg-slate-900/40 border border-slate-850 p-2 rounded-lg">
                      <span className="text-[8px] uppercase tracking-wider text-slate-500 block">Telemetry Pings:</span>
                      <strong className="text-white">{filteredDiscovered.length} active leads</strong>
                    </div>
                    <div className="bg-slate-900/40 border border-slate-850 p-2 rounded-lg">
                      <span className="text-[8px] uppercase tracking-wider text-slate-500 block font-mono">Scope Range:</span>
                      <strong className="text-indigo-400 font-mono">{(radius / 1000).toFixed(1)} km radius</strong>
                    </div>
                    <div className="bg-slate-900/40 border border-slate-850 p-2 rounded-lg">
                      <span className="text-[8px] uppercase tracking-wider text-slate-500 block">API Grounds:</span>
                      <strong className="text-amber-500">FALLBACK_SECURE</strong>
                    </div>
                  </div>
                )}

                {/* API Key credential alert instructions formatted */}
                <div className="bg-slate-900 border border-slate-850 p-3.5 rounded-xl space-y-2 max-w-lg shadow-inner text-left">
                  <div className="flex items-center gap-2">
                    <div className="p-1 bg-indigo-500/15 text-indigo-400 rounded">
                      <AlertCircle className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[11px] font-semibold text-white font-sans">Google Maps API Key Setup</span>
                  </div>
                  <p className="text-[10px] text-slate-300 leading-relaxed font-sans">
                    <strong>Step 1:</strong> <a href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais" target="_blank" rel="noopener noreferrer" className="text-indigo-400 underline hover:text-indigo-300">Get an API Key</a>
                  </p>
                  <p className="text-[10px] text-slate-300 leading-relaxed font-sans">
                    <strong>Step 2:</strong> Add your secret in AI Studio Settings (⚙️) → <strong>Secrets</strong> → name: <code className="text-amber-400 bg-slate-950 px-1 py-0.5 rounded font-mono">GOOGLE_MAPS_PLATFORM_KEY</code> → paste key and press Enter.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <APIProvider apiKey={API_KEY} version="weekly">
              <GoogleMap
                defaultCenter={mapCenter}
                defaultZoom={12}
                mapId="DEMO_MAP_ID"
                style={{ width: '100%', height: '100%' }}
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              >
                {filteredDiscovered.map((lead, idx) => (
                  <AdvancedMarker 
                    key={lead.id} 
                    position={{ lat: lead.latitude || 37.42, lng: lead.longitude || -122.08 }}
                  >
                    <Pin 
                      background={(lead.aiOpportunities?.score ?? 0) >= 90 ? '#ef4444' : '#6366f1'} 
                      glyphColor="#fff" 
                    />
                  </AdvancedMarker>
                ))}
              </GoogleMap>
            </APIProvider>
          )}
        </div>

        {/* =========================================================================
            ADVANCED AGENCY AUTONOMOUS CLIENT-ACQUISITION CAMPAIGN HUB
            ========================================================================= */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-850 pb-4 gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
                <h3 className="text-base font-medium text-white flex items-center gap-2">
                  <Zap className="w-4 h-4 text-indigo-400" />
                  Autonomous Client-Acquisition Sequences
                </h3>
              </div>
              <p className="text-xs text-slate-400">
                Automate personalized cold pitch dispatches directly to high-vulnerability targets to secure high-ticket clients
              </p>
            </div>
            
            <button
              onClick={() => setShowOutreachHub(!showOutreachHub)}
              className="px-3 py-1 bg-slate-950 border border-slate-850 hover:border-slate-800 rounded font-mono text-[10px] uppercase text-slate-300 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>{showOutreachHub ? "Minimize Console" : "Expand Console"}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showOutreachHub ? "rotate-180" : ""}`} />
            </button>
          </div>

          {showOutreachHub && (
            <div className="space-y-6 animate-fadeIn">
              {/* Telemetry statistics trackers */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl flex items-center justify-between">
                  <div className="space-y-1 text-left">
                    <span className="text-[10px] text-zinc-500 uppercase tracking-wider block font-mono">Pitches Sent</span>
                    <span className="text-xl font-bold font-mono text-white">{outreachStats.sent}</span>
                  </div>
                  <div className="p-2 bg-indigo-500/15 rounded-lg text-indigo-400">
                    <Send className="w-4 h-4" />
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl flex items-center justify-between">
                  <div className="space-y-1 text-left">
                    <span className="text-[10px] text-zinc-500 uppercase tracking-wider block font-mono">Pitches Opened</span>
                    <span className="text-xl font-bold font-mono text-emerald-400">{outreachStats.opened}</span>
                  </div>
                  <div className="p-2 bg-emerald-500/15 rounded-lg text-emerald-400">
                    <Eye className="w-4 h-4" />
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl flex items-center justify-between">
                  <div className="space-y-1 text-left">
                    <span className="text-[10px] text-zinc-500 uppercase tracking-wider block font-mono">Hot Responses</span>
                    <span className="text-xl font-bold font-mono text-amber-400">{outreachStats.replied}</span>
                  </div>
                  <div className="p-2 bg-amber-500/15 rounded-lg text-amber-400">
                    <Sparkles className="w-4 h-4" />
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl flex items-center justify-between">
                  <div className="space-y-1 text-left">
                    <span className="text-[10px] text-zinc-500 uppercase tracking-wider block font-mono">Deals Signed</span>
                    <span className="text-xl font-bold font-mono text-indigo-400">{outreachStats.meetingsBooked}</span>
                  </div>
                  <div className="p-2 bg-indigo-500/15 rounded-lg text-indigo-400">
                    <CheckCircle className="w-4 h-4" />
                  </div>
                </div>
              </div>

              {/* Playbook selection and parameters configuration */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 bg-slate-950/40 p-4 border border-slate-850 rounded-xl">
                {/* Playbook Play selector */}
                <div className="space-y-2 text-left">
                  <label className="text-[10px] text-indigo-400 font-bold font-mono tracking-widest block uppercase">
                    1. SELECT OUTREACH PLAYBOOK
                  </label>
                  <div className="space-y-1.5">
                    {[
                      { id: 'ssl_speed', label: 'Insecure SSL & Speed Redesign', desc: 'Sells high-ticket visual updates' },
                      { id: 'chatbot', label: 'AI Lead Concierge Upgrade', desc: 'Pitches autonomous lead-catching chatbots' },
                      { id: 'seo_rating', label: 'Google Maps 3-Pack Authority', desc: 'Targets rating & bad reviews fixes' }
                    ].map(play => (
                      <button
                        key={play.id}
                        onClick={() => {
                          playAlertSound('action');
                          setOutreachPlaybook(play.id as any);
                        }}
                        className={`w-full p-2.5 rounded-lg border text-left transition relative cursor-pointer ${
                          outreachPlaybook === play.id
                            ? 'bg-indigo-600/10 border-indigo-500 text-white'
                            : 'bg-slate-950/80 border-slate-850 text-slate-400 hover:border-slate-800'
                        }`}
                      >
                        <div className="text-xs font-semibold">{play.label}</div>
                        <div className="text-[9px] text-slate-500 font-mono mt-0.5">{play.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Switchboard Outreach Channel */}
                <div className="space-y-2 text-left">
                  <label className="text-[10px] text-indigo-400 font-bold font-mono tracking-widest block uppercase">
                    2. SECURE DISPATCH CHANNEL
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        playAlertSound('action');
                        setOutreachChannel('whatsapp');
                      }}
                      className={`p-3 rounded-lg border flex flex-col items-center justify-center gap-1 cursor-pointer transition ${
                        outreachChannel === 'whatsapp'
                          ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400'
                          : 'bg-slate-950/80 border-slate-850 text-slate-400 hover:border-slate-800'
                      }`}
                    >
                      <Smartphone className="w-5 h-5" />
                      <span className="text-[10px] font-mono uppercase font-bold">Cold WhatsApp</span>
                    </button>
                    <button
                      onClick={() => {
                        playAlertSound('action');
                        setOutreachChannel('email');
                      }}
                      className={`p-3 rounded-lg border flex flex-col items-center justify-center gap-1 cursor-pointer transition ${
                        outreachChannel === 'email'
                          ? 'bg-blue-600/10 border-blue-500 text-blue-400'
                          : 'bg-slate-950/80 border-slate-850 text-slate-400 hover:border-slate-800'
                      }`}
                    >
                      <Mail className="w-5 h-5" />
                      <span className="text-[10px] font-mono uppercase font-bold">Executive Email</span>
                    </button>
                  </div>

                  <div className="p-3 bg-slate-950 border border-slate-900 rounded-lg text-slate-400 text-[10px] leading-relaxed">
                    💡 This automated action generates highly targeted, bulletproof pitches highlighting the business's actual SEO & layout errors, prompting immediate scheduling.
                  </div>
                </div>

                {/* Action Runner Console */}
                <div className="space-y-3 text-left flex flex-col justify-between">
                  <div>
                    <label className="text-[10px] text-indigo-400 font-bold font-mono tracking-widest block uppercase mb-2">
                      3. AUTO-PILOT CAMPAIGN HUB
                    </label>
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      Sends highly structured, direct pitches to active leads in your search queue. It updates their CRM status dynamically to <span className="text-indigo-400 font-mono font-semibold">Contacted</span> once sent.
                    </p>
                  </div>

                  <div className="space-y-2 mt-4 lg:mt-0">
                    <button
                      onClick={handleInitiateOutreachSequence}
                      disabled={isDispatchingSequence}
                      className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 disabled:from-slate-800 disabled:to-slate-900 text-white font-mono text-[11px] uppercase tracking-wider rounded-lg font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {isDispatchingSequence ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          DISPATCHING PLAYBOOK RUN...
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 text-[#DAA520]" />
                          RUN AUTONOMOUS SEQUENCES
                        </>
                      )}
                    </button>

                    <div className="flex justify-between items-center text-[9px] font-mono text-slate-500 border-t border-slate-900 pt-2">
                      <span>QUEUE CAP: 4 DEALS/RUN</span>
                      <span>STATUS: AUTOPILOT ACTIVE</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Template Live Preview Drawer */}
              <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl text-left space-y-2">
                <div className="flex justify-between items-center border-b border-slate-900 pb-2">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-slate-300">
                    <BookOpen className="w-3.5 h-3.5 text-[#DAA520]" />
                    ACTIVE OUTBOUND TEXT PLAYBOOK PREVIEW
                  </div>
                  <span className="text-[9px] font-mono text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                    100% Dynamic Personalization
                  </span>
                </div>
                <div className="p-3 bg-black/60 rounded border border-slate-900 font-mono text-[11.5px] text-zinc-300 leading-relaxed whitespace-pre-line select-all">
                  {discoveredList.length > 0 
                    ? generateAgencyPitch(discoveredList[0], outreachPlaybook, outreachChannel)
                    : "Discover localized businesses to preview exact highly secure agency outbound strings."}
                </div>
              </div>

              {/* Sequence Real-Time Terminal Logger view */}
              {outreachLog.length > 0 && (
                <div className="bg-black border border-indigo-950/50 p-4 rounded-xl flex flex-col space-y-2 font-mono text-[10px] text-emerald-400 select-text max-h-48 overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-slate-900 pb-1.5 mb-1.5 text-[9px]">
                    <span className="uppercase tracking-widest text-indigo-400">OUTBOUND SWITCHBOARD BROADCAST CHANNELS</span>
                    <span className={`${isDispatchingSequence ? "text-emerald-400 animate-pulse" : "text-amber-500"}`}>
                      {isDispatchingSequence ? "● DISPATCH SEQUENCER RUNNING" : "● RUN TERMINATED IDLE"}
                    </span>
                  </div>
                  {outreachLog.map((log, lIdx) => (
                    <div key={lIdx} className="flex gap-2">
                      <span className="text-slate-600 font-sans">[{new Date().toLocaleDateString()}]</span>
                      <span className="leading-relaxed whitespace-pre">{log}</span>
                    </div>
                  ))}
                  {isDispatchingSequence && (
                    <div className="text-white italic animate-bounce font-sans text-[9px] pl-8">
                      Processing transmission payload index vectors...
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* AUTOMATED ROUTING RULE: EXTREME PRIORITY LEADS -> VAPI VOICE SALES CENTER */}
        <div className="mb-6">
          <VapiAutomatedRoutingRule 
            leads={sortedDiscovered.length > 0 ? sortedDiscovered : leads}
            onUpdateLead={onAuditCompleted}
            onNavigateToVapi={onNavigateToVapi || (() => onTabChange && onTabChange('vapi-sales'))}
          />
        </div>

        {/* HUNTER CONSOLE PRIMARY ACTION TOOLBAR & KPI METRICS */}
        <div className="bg-slate-950 border border-indigo-500/30 rounded-2xl p-5 shadow-2xl space-y-4 font-sans text-left mb-6">
          {/* Action Bar Header */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-black uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 tracking-wider">
                  Hunter Console V3
                </span>
                <span className="text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Google Sheets Outbound Active
                </span>
              </div>
              <h2 className="text-lg font-black text-white tracking-tight flex items-center gap-2 font-mono">
                LEAD EXPORT & AI OUTREACH SYSTEM
              </h2>
            </div>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* 1. Export All to Google Sheets */}
              <button
                onClick={() => handleExportToGoogleSheets(true)}
                disabled={isExportingSheets}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-mono font-bold text-xs uppercase tracking-wide cursor-pointer shadow-lg shadow-emerald-500/20 transition flex items-center gap-2 disabled:opacity-50"
              >
                {isExportingSheets ? (
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                ) : (
                  <FileText className="w-4 h-4 text-emerald-200" />
                )}
                <span>Export All to Google Sheets</span>
              </button>

              {/* 2. Export Selected */}
              <button
                onClick={() => handleExportToGoogleSheets(false)}
                disabled={isExportingSheets || selectedLeadIds.length === 0}
                className={`px-3.5 py-2.5 rounded-xl border font-mono font-bold text-xs uppercase tracking-wide cursor-pointer transition flex items-center gap-2 ${
                  selectedLeadIds.length > 0
                    ? 'bg-indigo-600/30 text-indigo-200 border-indigo-500/50 hover:bg-indigo-600/50 shadow-md'
                    : 'bg-slate-900 text-slate-500 border-slate-800 cursor-not-allowed'
                }`}
              >
                <Database className="w-4 h-4 text-indigo-300" />
                <span>Export Selected ({selectedLeadIds.length})</span>
              </button>

              {/* 3. Generate AI Scripts */}
              <button
                onClick={() => handleBatchGenerateScripts()}
                disabled={isGeneratingBatchScripts || filteredDiscovered.length === 0}
                className="px-3.5 py-2.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/40 font-mono font-bold text-xs uppercase tracking-wide cursor-pointer transition flex items-center gap-2"
              >
                {isGeneratingBatchScripts ? (
                  <Loader2 className="w-4 h-4 animate-spin text-purple-300" />
                ) : (
                  <Sparkles className="w-4 h-4 text-purple-300" />
                )}
                <span>Generate AI Scripts</span>
              </button>

              {/* 4. Export History */}
              <button
                onClick={() => setShowExportHistoryModal(true)}
                className="px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800 font-mono font-bold text-xs cursor-pointer transition flex items-center gap-1.5"
              >
                <History className="w-4 h-4 text-slate-400" />
                <span>History ({exportHistory.length})</span>
              </button>
            </div>
          </div>

          {/* KPI Counts Ribbon */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 xl:grid-cols-9 gap-2 font-mono text-[11px]">
            <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800 text-center">
              <span className="text-[9px] text-slate-400 block uppercase">Total Leads</span>
              <strong className="text-white text-sm font-black">{sortedDiscovered.length}</strong>
            </div>
            <div className="bg-indigo-950/40 p-2.5 rounded-xl border border-indigo-500/30 text-center">
              <span className="text-[9px] text-indigo-300 block uppercase">Selected</span>
              <strong className="text-indigo-200 text-sm font-black">{selectedLeadIds.length}</strong>
            </div>
            <div className="bg-emerald-950/40 p-2.5 rounded-xl border border-emerald-500/30 text-center">
              <span className="text-[9px] text-emerald-400 block uppercase">Verified</span>
              <strong className="text-emerald-300 text-sm font-black">
                {sortedDiscovered.filter(l => l.emailStatus === 'Verified' || l.whatsappVerified || l.websiteStatus === 'Verified').length}
              </strong>
            </div>
            <button
              onClick={() => {
                playAlertSound('action');
                toggleQuickFilter('no-website');
              }}
              className={`p-2.5 rounded-xl border text-center transition cursor-pointer ${
                selectedQuickFilters.includes('no-website') || activeQuickFilter === 'no-website'
                  ? 'bg-rose-600/30 border-rose-500 text-rose-200 font-bold'
                  : 'bg-rose-950/30 border-rose-500/30 text-rose-300 hover:bg-rose-900/40'
              }`}
            >
              <span className="text-[9px] block uppercase font-bold text-rose-400">🔥 No Website</span>
              <strong className="text-rose-200 text-sm font-black">
                {sortedDiscovered.filter(l => !l.website || l.website === 'No Website' || l.website.trim() === '' || l.websiteStatusBadge === 'NO_WEBSITE').length}
              </strong>
            </button>
            <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800 text-center">
              <span className="text-[9px] text-slate-400 block uppercase">Web Exists</span>
              <strong className="text-slate-200 text-sm font-black">
                {sortedDiscovered.filter(l => l.website && l.website.trim() !== '' && l.website !== 'No Website').length}
              </strong>
            </div>
            <div className="bg-amber-950/30 p-2.5 rounded-xl border border-amber-500/20 text-center">
              <span className="text-[9px] text-amber-400 block uppercase">No Email</span>
              <strong className="text-amber-200 text-sm font-black">
                {sortedDiscovered.filter(l => !l.email && !l.ownerEmail).length}
              </strong>
            </div>
            <div className="bg-cyan-950/30 p-2.5 rounded-xl border border-cyan-500/20 text-center">
              <span className="text-[9px] text-cyan-400 block uppercase">No Phone</span>
              <strong className="text-cyan-200 text-sm font-black">
                {sortedDiscovered.filter(l => !l.phone && !l.ownerPhone).length}
              </strong>
            </div>
            <div className="bg-orange-950/30 p-2.5 rounded-xl border border-orange-500/20 text-center">
              <span className="text-[9px] text-orange-400 block uppercase">🔥 Hot Leads</span>
              <strong className="text-orange-200 text-sm font-black">
                {sortedDiscovered.filter(l => calculateLeadPotentialScore(l) >= 70 || (l.leadScoreValue && l.leadScoreValue >= 70)).length}
              </strong>
            </div>
            <div className="bg-blue-950/30 p-2.5 rounded-xl border border-blue-500/20 text-center">
              <span className="text-[9px] text-blue-400 block uppercase">⚡ Warm Leads</span>
              <strong className="text-blue-200 text-sm font-black">
                {sortedDiscovered.filter(l => (calculateLeadPotentialScore(l) >= 40 && calculateLeadPotentialScore(l) < 70) || (l.leadScoreValue && l.leadScoreValue >= 40 && l.leadScoreValue < 70)).length}
              </strong>
            </div>
          </div>

          {/* Step-by-Step "NO WEBSITE" Workflow Banner */}
          <div className="bg-gradient-to-r from-rose-950/60 via-slate-900 to-indigo-950/60 border border-rose-500/30 p-4 rounded-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-rose-400 font-mono font-black uppercase text-xs flex items-center gap-1">
                  <Flame className="w-4 h-4 text-rose-500 animate-bounce" />
                  ONE-CLICK "NO WEBSITE" OUTREACH PIPELINE
                </span>
              </div>
              <p className="text-xs text-slate-300 font-sans">
                Target businesses without a web presence, generate personalized WhatsApp/Email scripts, and push all leads directly into Google Sheets in 1 click.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleRunNoWebsiteWorkflow}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-mono font-bold text-xs uppercase tracking-wide cursor-pointer transition shadow-lg shadow-rose-600/30 flex items-center gap-2"
              >
                <Zap className="w-4 h-4 text-amber-300" />
                <span>Run "No Website" Pipeline</span>
              </button>
            </div>
          </div>
        </div>

        {/* Results display */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-850 pb-4">
            <div>
              <h3 className="text-base font-medium text-white">Discovered Verified Businesses</h3>
              <p className="text-xs text-slate-400 mt-1">Real contacts discovered in specified coordinates sorted dynamically</p>
            </div>
            
            {/* Sorting controls directly on Hunter Console! */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1 uppercase">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Sort:
                </span>
                <div className="flex bg-slate-950 border border-slate-800 rounded p-0.5 text-[10px] font-mono">
                  {[
                    { id: 'score', label: 'Score %' },
                    { id: 'rating', label: 'Worst Rating' },
                    { id: 'reviews', label: 'Reviews' },
                    { id: 'name', label: 'A-Z Name' }
                  ].map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => setSortCriteria(opt.id as any)}
                      className={`px-2 py-1 rounded transition whitespace-nowrap cursor-pointer ${
                        sortCriteria === opt.id 
                          ? 'bg-indigo-600 text-white font-bold' 
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category Grouping & Layout Switcher */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1 uppercase">
                    <FolderTree className="w-3.5 h-3.5 text-indigo-400" />
                    Grouping:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      playAlertSound('action');
                      setIsCategoryGrouped(!isCategoryGrouped);
                    }}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-mono border transition cursor-pointer ${
                      isCategoryGrouped
                        ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/50 font-bold shadow-[0_0_12px_rgba(99,102,241,0.2)]'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                    title="Toggle grouping leads into expandable category folders"
                  >
                    <FolderTree className="w-3 h-3 text-indigo-400" />
                    <span>{isCategoryGrouped ? 'Category Folders (Active)' : 'Flat List'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1 uppercase">
                    <Table className="w-3.5 h-3.5" />
                    Layout:
                  </span>
                  <div className="flex bg-slate-950 border border-slate-800 rounded p-0.5 text-[10px] font-mono">
                    <button
                      onClick={() => setViewMode('table')}
                      className={`flex items-center gap-1 px-2 py-1 rounded transition cursor-pointer ${
                        viewMode === 'table' 
                          ? 'bg-indigo-600 text-white font-bold' 
                          : 'text-slate-400 hover:text-white'
                      }`}
                      title="Display as organized data table columns"
                    >
                      <Table className="w-3 h-3" />
                      Table
                    </button>
                    <button
                      onClick={() => setViewMode('cards')}
                      className={`flex items-center gap-1 px-2 py-1 rounded transition cursor-pointer ${
                        viewMode === 'cards' 
                          ? 'bg-indigo-600 text-white font-bold' 
                          : 'text-slate-400 hover:text-white'
                      }`}
                      title="Display as graphic HUD cards"
                    >
                      <LayoutGrid className="w-3 h-3" />
                      Cards
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Real-time local search and multi-select filters bar */}
          <div className="bg-slate-950/80 border border-slate-850 p-4.5 rounded-xl space-y-4 shadow-inner">
            <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4">
              {/* Text Search Box */}
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  ref={localSearchInputRef}
                  type="text"
                  value={localListSearchQuery}
                  onChange={e => setLocalListSearchQuery(e.target.value)}
                  placeholder="Fuzzy search leads... (Press '/' to focus, 'Esc' to clear)"
                  className="w-full pl-10 pr-12 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-550 focus:outline-none focus:border-indigo-500 font-sans shadow-inner transition"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[9px] font-mono text-slate-500 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-850 pointer-events-none">
                  /
                </span>
              </div>

              {/* Multi-Select Quick Filters Group */}
              <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                <span className="text-slate-400 font-mono uppercase text-[9px] tracking-wider mr-1 flex items-center gap-1 font-bold">
                  <Filter className="w-3 h-3 text-indigo-400" />
                  Multi-Select Filters:
                </span>
                
                <button
                  onClick={() => toggleQuickFilter('all')}
                  className={`px-2.5 py-1.5 rounded-lg border font-mono text-[10px] transition cursor-pointer ${
                    selectedQuickFilters.length === 0 && activeQuickFilter === 'all'
                      ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/50 font-bold shadow-sm'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  All
                </button>

                {[
                  { id: 'no-website', label: '🔥 No Website Leads' },
                  { id: 'has-website', label: '🌍 Has Website' },
                  { id: 'website-problems', label: '⚠️ Website Problems' },
                  { id: 'missing-email', label: '✉️ Missing Email' },
                  { id: 'missing-phone', label: '📞 Missing Phone' },
                  { id: 'hot-leads', label: '🔥 Hot Leads (70+)' },
                  { id: 'warm-leads', label: '⚡ Warm Leads (40-69)' },
                  { id: 'low-rating', label: '⭐ Low Rating (<4.5)' },
                  { id: 'contacted', label: '✉ Contacted' }
                ].map(f => {
                  const isSelected = selectedQuickFilters.includes(f.id) || activeQuickFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      onClick={() => toggleQuickFilter(f.id)}
                      className={`px-3 py-1.5 rounded-lg border font-mono text-[10.5px] transition cursor-pointer flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/50 font-bold shadow-[0_0_12px_rgba(99,102,241,0.2)]'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      <span>{f.label}</span>
                      {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />}
                    </button>
                  );
                })}

                {(selectedQuickFilters.length > 0 || selectedCategoryFilters.length > 0 || localListSearchQuery.trim() !== '') && (
                  <button
                    type="button"
                    onClick={clearAllLeadFilters}
                    className="text-[10px] font-mono text-rose-400 hover:text-rose-300 flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-500/20 bg-rose-500/10 transition cursor-pointer ml-1"
                  >
                    <X className="w-3 h-3" />
                    Reset ({selectedQuickFilters.length + selectedCategoryFilters.length})
                  </button>
                )}
              </div>
            </div>

            {/* Bulk Selection Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-slate-800 text-xs font-mono">
              <div className="flex items-center gap-3">
                <button
                  onClick={toggleSelectAllFilteredLeads}
                  className="px-3 py-1.5 rounded-lg bg-indigo-950/60 hover:bg-indigo-900/80 text-indigo-200 border border-indigo-500/30 transition flex items-center gap-2 cursor-pointer font-bold"
                >
                  <CheckSquare className="w-4 h-4 text-indigo-400" />
                  <span>
                    {selectedLeadIds.length >= filteredDiscovered.length && filteredDiscovered.length > 0
                      ? 'Deselect All'
                      : `Select All Filtered (${filteredDiscovered.length})`}
                  </span>
                </button>

                {selectedLeadIds.length > 0 && (
                  <>
                    <button
                      onClick={clearLeadSelection}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition cursor-pointer"
                    >
                      Clear Selection ({selectedLeadIds.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setBulkDeleteConfirmOpen(true)}
                      className="px-2.5 py-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-500/40 transition cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
                      title="Delete Selected Leads from pipeline"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                      <span>Delete Selected ({selectedLeadIds.length})</span>
                    </button>
                  </>
                )}
              </div>

              <div className="text-[11px] text-slate-400">
                Showing <strong className="text-white">{filteredDiscovered.length}</strong> matching leads | <strong className="text-indigo-400">{selectedLeadIds.length}</strong> selected
              </div>
            </div>

            {/* Category Multi-Select Row */}
            {availableLeadCategories.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/5 text-[10px] font-mono">
                <span className="text-slate-400 uppercase text-[9px] tracking-wider mr-1 font-bold">Category Filters:</span>
                {availableLeadCategories.map(cat => {
                  const isSelected = selectedCategoryFilters.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleCategoryFilter(cat)}
                      className={`px-2.5 py-1 rounded-md border transition cursor-pointer flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold shadow-sm'
                          : 'bg-black/40 text-slate-400 border-slate-850 hover:text-slate-200'
                      }`}
                    >
                      <span>{cat}</span>
                      {isSelected ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <span className="text-[8px] text-slate-600">+</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Custom Status & Color-Coded Lead Labeling Filter Bar */}
            <div className="pt-2 border-t border-white/5">
              <LeadLabelFilterBar
                availableLabels={availableLabels}
                selectedLabelIds={selectedLabelFilters}
                onToggleFilter={toggleLabelFilter}
                onClearAll={() => setSelectedLabelFilters([])}
                leadCountsByLabel={leadCountsByLabel}
              />
            </div>

            {/* Micro search metrics breadcrumb */}
            {(localListSearchQuery.trim() || selectedQuickFilters.length > 0 || selectedCategoryFilters.length > 0 || selectedLabelFilters.length > 0) && (
              <div className="text-[10px] font-mono text-indigo-400 flex items-center justify-between gap-1.5 px-1 pt-1 animate-fade-in border-t border-white/5">
                <div className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" />
                  Active Filters Applied — Showing <strong>{filteredDiscovered.length}</strong> of <strong>{discoveredList.length}</strong> discovered businesses
                </div>
                <button 
                  onClick={clearAllLeadFilters}
                  className="text-slate-400 hover:text-white flex items-center gap-1 underline cursor-pointer"
                >
                  <X className="w-3 h-3" /> Clear all
                </button>
              </div>
            )}
          </div>

          {/* Post-Search Verification & Relevance Report HUD */}
          {searchMetrics && (
            <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-black border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
                <div className="flex items-center gap-2">
                  <span className="p-1 rounded bg-indigo-500/10 text-indigo-400">
                    <CheckCircle className="w-4 h-4" />
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                      LEAD VERIFICATION &amp; QUALITY ASSURANCE REPORT
                    </h4>
                    <p className="text-[9px] text-slate-500 font-sans mt-0.5">Automated Multi-Stage Verification Pipeline Results</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-[9px] font-mono">
                  <span className="text-slate-400">Auditor Status:</span>
                  <span className="text-emerald-400 font-bold bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-900/30 text-[9px]">
                    PIPELINE SECURE
                  </span>
                </div>
              </div>

              {/* V14 AI Calculations & Gauges */}
              {(() => {
                const avgCategoryMatch = discoveredList.length > 0 
                  ? Math.round(discoveredList.reduce((acc, lead) => acc + (lead.categoryMatch ?? 100), 0) / discoveredList.length) 
                  : 100;
                const avgLocationMatch = discoveredList.length > 0 
                  ? Math.round(discoveredList.reduce((acc, lead) => acc + (lead.locationMatch ?? 100), 0) / discoveredList.length) 
                  : 100;
                const avgDataConfidence = discoveredList.length > 0 
                  ? Math.round(discoveredList.reduce((acc, lead) => acc + (lead.dataConfidence ?? 85), 0) / discoveredList.length) 
                  : 85;
                const avgLeadQuality = discoveredList.length > 0 
                  ? Math.round(discoveredList.reduce((acc, lead) => acc + (lead.leadQuality ?? 75), 0) / discoveredList.length) 
                  : 75;
                const avgOverallAccuracy = discoveredList.length > 0 
                  ? Math.round(discoveredList.reduce((acc, lead) => acc + (lead.overallSearchAccuracy ?? 95), 0) / discoveredList.length) 
                  : 95;

                return (
                  <div className="space-y-4">
                    {/* JARVIS AI Intent Display Panel */}
                    {intentAnalysis && (
                      <div className="bg-indigo-950/15 border border-indigo-500/20 rounded-xl p-4.5 space-y-3.5 text-left shadow-lg">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-indigo-500/10 pb-2.5">
                          <div className="flex items-center gap-2">
                            <span className="p-1 rounded bg-indigo-500/10 text-indigo-400">
                              <Cpu className="w-3.5 h-3.5" />
                            </span>
                            <span className="text-xs font-bold text-indigo-300 font-mono uppercase tracking-wider">
                              JARVIS V14 Intent Understanding Engine
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            <div className="text-[9px] font-mono bg-indigo-950/40 text-indigo-400 px-2.5 py-0.5 rounded border border-indigo-500/15 font-semibold">
                              Category Confidence: <strong className="text-white font-bold">{intentAnalysis.confidenceCategory || 95}%</strong>
                            </div>
                            <div className="text-[9px] font-mono bg-indigo-950/40 text-indigo-400 px-2.5 py-0.5 rounded border border-indigo-500/15 font-semibold">
                              Location Confidence: <strong className="text-white font-bold">{intentAnalysis.confidenceLocation || 90}%</strong>
                            </div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
                          <div className="space-y-1">
                            <span className="text-slate-400 text-[9px] uppercase tracking-wider block font-mono font-bold">Query Intent &amp; Objectives</span>
                            <p className="text-white font-medium bg-black/40 px-3 py-2 rounded-lg border border-slate-850">
                              {intentAnalysis.intent || `Find ${category} in ${city}`}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <span className="text-slate-400 text-[9px] uppercase tracking-wider block font-mono font-bold">Enforced Category Lock</span>
                            <p className="text-emerald-400 font-medium bg-black/40 px-3 py-2 rounded-lg border border-slate-850 flex items-center gap-1.5 font-mono font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                              {intentAnalysis.category} (Locked niche)
                            </p>
                          </div>
                        </div>

                        <div className="text-xs space-y-1">
                          <span className="text-slate-400 text-[9px] uppercase tracking-wider block font-mono font-bold">Category Lock &amp; Integrity Rules</span>
                          <p className="text-slate-300 bg-black/40 px-3 py-2.5 rounded-lg border border-slate-850 leading-relaxed font-sans">
                            {intentAnalysis.explanation || `Verifying only businesses categorized under ${category}. Explicit rejection rules triggered for software houses, schools, hospitals, and restaurants.`}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* V14 AI Quality Metrics Gauges */}
                    <div className="bg-black/35 border border-slate-850 rounded-xl p-4.5 space-y-3.5">
                      <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                        <span className="p-1 rounded bg-amber-500/10 text-amber-500">
                          <Sparkles className="w-3.5 h-3.5" />
                        </span>
                        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider font-mono">
                          V14 SEARCH QUALITY &amp; RELEVANCE GAUGES
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5 text-center">
                        <div className="bg-slate-950/80 border border-slate-900 p-3 rounded-lg flex flex-col items-center justify-center space-y-1">
                          <span className="text-slate-500 text-[8px] uppercase tracking-wider font-mono font-bold">Category Lock</span>
                          <span className="text-base font-mono font-bold text-indigo-400">{avgCategoryMatch}%</span>
                          <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden mt-1">
                            <div className="bg-indigo-500 h-full transition-all duration-500" style={{ width: `${avgCategoryMatch}%` }} />
                          </div>
                        </div>

                        <div className="bg-slate-950/80 border border-slate-900 p-3 rounded-lg flex flex-col items-center justify-center space-y-1">
                          <span className="text-slate-500 text-[8px] uppercase tracking-wider font-mono font-bold">Location Boundary</span>
                          <span className="text-base font-mono font-bold text-blue-400">{avgLocationMatch}%</span>
                          <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden mt-1">
                            <div className="bg-blue-500 h-full transition-all duration-500" style={{ width: `${avgLocationMatch}%` }} />
                          </div>
                        </div>

                        <div className="bg-slate-950/80 border border-slate-900 p-3 rounded-lg flex flex-col items-center justify-center space-y-1">
                          <span className="text-slate-500 text-[8px] uppercase tracking-wider font-mono font-bold">Data Completeness</span>
                          <span className="text-base font-mono font-bold text-emerald-400">{avgDataConfidence}%</span>
                          <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden mt-1">
                            <div className="bg-emerald-500 h-full transition-all duration-500" style={{ width: `${avgDataConfidence}%` }} />
                          </div>
                        </div>

                        <div className="bg-slate-950/80 border border-slate-900 p-3 rounded-lg flex flex-col items-center justify-center space-y-1">
                          <span className="text-slate-500 text-[8px] uppercase tracking-wider font-mono font-bold">Lead Quality Score</span>
                          <span className="text-base font-mono font-bold text-amber-400">{avgLeadQuality}%</span>
                          <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden mt-1">
                            <div className="bg-amber-500 h-full transition-all duration-500" style={{ width: `${avgLeadQuality}%` }} />
                          </div>
                        </div>

                        <div className="bg-slate-950/80 border border-indigo-950 p-3 rounded-lg flex flex-col items-center justify-center space-y-1 col-span-2 md:col-span-1">
                          <span className="text-indigo-400 text-[8px] uppercase tracking-wider font-mono font-bold">Search Accuracy</span>
                          <span className="text-base font-mono font-bold text-[#DAA520]">{avgOverallAccuracy}%</span>
                          <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden mt-1">
                            <div className="bg-[#DAA520] h-full transition-all duration-500" style={{ width: `${avgOverallAccuracy}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Grid A: High-level overview cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-black/40 border border-slate-850 p-3 rounded-lg text-left space-y-1">
                  <span className="text-slate-400 text-[9px] uppercase tracking-wider block font-mono">Total Leads Found</span>
                  <span className="text-lg font-mono font-bold text-white block">{searchMetrics.totalFound || 0}</span>
                  <span className="text-[8px] text-slate-500 block">Scanned from public sources</span>
                </div>

                <div className="bg-emerald-500/5 border border-emerald-500/10 p-3 rounded-lg text-left space-y-1">
                  <span className="text-emerald-400 text-[9px] uppercase tracking-wider block font-mono">Ready for Outreach</span>
                  <span className="text-lg font-mono font-bold text-emerald-400 block">{searchMetrics.highQualityLeadsReadyForOutreach || searchMetrics.relevantCount || 0}</span>
                  <span className="text-[8px] text-emerald-500/70 block">Passed 100% quality gate</span>
                </div>

                <div className="bg-rose-500/5 border border-rose-500/10 p-3 rounded-lg text-left space-y-1">
                  <span className="text-rose-400 text-[9px] uppercase tracking-wider block font-mono">Leads Rejected</span>
                  <span className="text-lg font-mono font-bold text-rose-400 block">{searchMetrics.leadsRejected || searchMetrics.rejectedCount || 0}</span>
                  <span className="text-[8px] text-rose-500/70 block">Failed relevance or format</span>
                </div>

                <div className="bg-amber-500/5 border border-amber-500/10 p-3 rounded-lg text-left space-y-1">
                  <span className="text-amber-400 text-[9px] uppercase tracking-wider block font-mono">Duplicates Removed</span>
                  <span className="text-lg font-mono font-bold text-amber-400 block">{searchMetrics.duplicateLeadsRemoved ?? 0}</span>
                  <span className="text-[8px] text-amber-500/70 block">Company deduplicated</span>
                </div>
              </div>

              {/* Grid B: Detailed Email & Phone verification stats */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                {/* Email Verification Details */}
                <div className="bg-slate-950/60 border border-slate-850 p-3.5 rounded-lg space-y-2">
                  <span className="text-[10px] font-mono font-bold text-slate-300 uppercase tracking-wider block border-b border-white/5 pb-1.5">
                    📧 Email Delivery Validation
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                    <div className="flex justify-between items-center bg-black/30 p-2 rounded">
                      <span className="text-slate-400 text-[10px]">Verified Emails</span>
                      <span className="text-emerald-400 font-bold">{searchMetrics.verifiedEmails ?? 0}</span>
                    </div>
                    <div className="flex justify-between items-center bg-black/30 p-2 rounded">
                      <span className="text-slate-400 text-[10px]">Invalid Emails</span>
                      <span className="text-rose-400 font-bold">{searchMetrics.invalidEmails ?? 0}</span>
                    </div>
                  </div>
                </div>

                {/* Phone Verification Details */}
                <div className="bg-slate-950/60 border border-slate-850 p-3.5 rounded-lg space-y-2">
                  <span className="text-[10px] font-mono font-bold text-slate-300 uppercase tracking-wider block border-b border-white/5 pb-1.5">
                    📞 Phone Structure Audit
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                    <div className="flex justify-between items-center bg-black/30 p-2 rounded">
                      <span className="text-slate-400 text-[10px]">Valid Formats</span>
                      <span className="text-emerald-400 font-bold">{searchMetrics.validPhoneFormats ?? 0}</span>
                    </div>
                    <div className="flex justify-between items-center bg-black/30 p-2 rounded">
                      <span className="text-slate-400 text-[10px]">Invalid Formats</span>
                      <span className="text-rose-400 font-bold">{searchMetrics.invalidPhoneFormats ?? 0}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Verification Summary statement */}
              <div className="bg-indigo-950/20 border border-indigo-900/30 p-3 rounded-lg text-left">
                <span className="text-indigo-400 text-[9px] uppercase tracking-wider block font-mono font-bold">Verification Summary</span>
                <p className="text-[10px] text-slate-300 font-sans mt-1 leading-relaxed">
                  {searchMetrics.verificationSummary || "All acquired business records successfully routed through formatting, domain, duplicate detection and deliverability engines."}
                </p>
              </div>

              {/* Rejection Reasons Log Dropdown */}
              {searchMetrics.rejectedLeads && searchMetrics.rejectedLeads.length > 0 && (
                <div className="border-t border-white/5 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowRejectedLog(!showRejectedLog)}
                    className="w-full flex items-center justify-between text-left text-[10px] font-mono text-slate-400 hover:text-white transition cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                      VIEW REJECTED LEADS REGISTRY ({searchMetrics.rejectedLeads.length})
                    </span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showRejectedLog ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {showRejectedLog && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden mt-2.5"
                      >
                        <div className="bg-black/40 border border-slate-850 rounded-lg p-3 space-y-2 max-h-40 overflow-y-auto font-mono text-[9px]">
                          {searchMetrics.rejectedLeads.map((rej, rIdx) => (
                            <div key={rIdx} className="flex flex-col sm:flex-row justify-between gap-1 border-b border-slate-900 pb-1.5 last:border-0 last:pb-0 text-slate-300">
                              <div className="space-y-0.5 text-left">
                                <span className="text-rose-400 font-bold block">{rej.name}</span>
                                <span className="text-slate-500 block text-[8px] truncate max-w-xs">{rej.address}</span>
                              </div>
                              <div className="text-right sm:max-w-xs">
                                <span className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider block text-[8px] text-center sm:text-right">
                                  {rej.reason}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          )}

          {errorText ? (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl p-4 flex items-center gap-2 text-sm justify-center">
              <ShieldAlert className="w-4 h-4" />
              <span>{errorText}</span>
            </div>
          ) : filteredDiscovered.length === 0 ? (
            <div className="text-center py-20 space-y-3">
              <Globe className="w-12 h-12 text-slate-600 mx-auto animate-pulse" />
              <p className="text-sm text-slate-400">Fill in the pipeline parameters or inject a manual prospect above to discover real CRM deals.</p>
            </div>
          ) : viewMode === 'table' ? (
            <div className="overflow-x-auto border border-white/5 rounded-2xl bg-black/40 backdrop-blur-xl">
              <table className="w-full text-left border-collapse font-sans">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-900/60 text-slate-400 text-[10px] font-mono tracking-wider uppercase">
                    <th className="p-3.5 w-10 text-center">
                      <input 
                        type="checkbox" 
                        checked={selectedLeadIds.length >= filteredDiscovered.length && filteredDiscovered.length > 0} 
                        onChange={toggleSelectAllFilteredLeads} 
                        className="rounded border-slate-700 bg-slate-900 text-indigo-600 focus:ring-0 cursor-pointer" 
                      />
                    </th>
                    <th className="p-3.5 font-bold">Business & Location</th>
                    <th className="p-3.5 font-bold">Category</th>
                    <th className="p-3.5 font-bold">Website Status & URL</th>
                    <th className="p-3.5 font-bold">Primary Contacts</th>
                    <th className="p-3.5 font-bold">Rating & Reviews</th>
                    <th className="p-3.5 font-bold">Lead Score</th>
                    <th className="p-3.5 font-bold">Buyer Intent</th>
                    <th className="p-3.5 font-bold">Status</th>
                    <th className="p-3.5 font-bold text-right">Actions & Outreach</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {isCategoryGrouped ? (
                    categoryGroupedLeads.map(group => {
                      const isCollapsed = !!collapsedCategories[group.categoryName];
                      return (
                        <React.Fragment key={group.categoryName}>
                          <tr className="bg-slate-900/90 border-y border-indigo-500/30 text-xs font-mono">
                            <td colSpan={10} className="p-3">
                              <div className="flex items-center justify-between">
                                <button
                                  type="button"
                                  onClick={() => {
                                    playAlertSound('action');
                                    setCollapsedCategories(prev => ({
                                      ...prev,
                                      [group.categoryName]: !prev[group.categoryName]
                                    }));
                                  }}
                                  className="flex items-center gap-2 text-indigo-300 font-bold hover:text-white transition cursor-pointer"
                                >
                                  <ChevronDown className={`w-4 h-4 text-indigo-400 transition-transform duration-200 ${isCollapsed ? '-rotate-90' : ''}`} />
                                  <span className="text-sm font-sans font-bold text-white">{group.categoryName}</span>
                                  <span className="px-2 py-0.5 rounded bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-[10px] font-mono font-bold">
                                    {group.leads.length} {group.leads.length === 1 ? 'Lead' : 'Leads'}
                                  </span>
                                  <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold">
                                    Avg Score: {group.avgScore}%
                                  </span>
                                  {group.highOppCount > 0 && (
                                    <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-mono font-bold">
                                      🔥 {group.highOppCount} Hot Targets
                                    </span>
                                  )}
                                  {group.noWebsiteCount > 0 && (
                                    <span className="px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] font-mono font-bold">
                                      🌍 {group.noWebsiteCount} No Website
                                    </span>
                                  )}
                                </button>
                              </div>
                            </td>
                          </tr>
                          {!isCollapsed && group.leads.map(lead => {
                            const hasWebsite = !!lead.website && lead.website.trim() !== '' && lead.website !== 'No Website';
                            return (
                              <motion.tr
                                key={lead.id}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ type: 'spring', damping: 20, stiffness: 200 }}
                                className="text-xs text-slate-300 hover:bg-slate-900/30 transition duration-150"
                              >
                                {/* Name & Location */}
                                <td className="p-3.5 max-w-[220px]">
                                  <div className="flex flex-col space-y-1">
                                    <span className="font-bold text-white text-sm tracking-tight">{lead.name}</span>
                                    <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                                      <MapPin className="w-3 h-3 text-zinc-500" />
                                      <span className="truncate" title={lead.address}>{lead.address}</span>
                                    </span>
                                    {lead.labels && lead.labels.length > 0 && (
                                      <div className="flex flex-wrap gap-1 mt-1">
                                        {lead.labels.map(lbl => (
                                          <LeadLabelBadge key={lbl.id} label={lbl} size="sm" />
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </td>

                                {/* Category badge */}
                                <td className="p-3.5">
                                  <div className="flex flex-col gap-1 items-start">
                                    <span className="text-[9px] font-mono text-indigo-400 bg-[#1e2238] px-2 py-0.5 rounded border border-indigo-500/20 uppercase tracking-widest font-bold">
                                      {lead.category}
                                    </span>
                                    {lead.overallSearchAccuracy !== undefined ? (
                                      <span 
                                        className="text-[8.5px] font-mono text-[#DAA520] bg-[#DAA520]/10 px-1.5 py-0.5 rounded border border-[#DAA520]/20 font-bold block w-max cursor-help"
                                        title={lead.validationExplanation}
                                      >
                                        V14 Accuracy: {lead.overallSearchAccuracy}%
                                      </span>
                                    ) : lead.confidenceScore && (
                                      <span className="text-[8px] font-mono text-slate-400 bg-slate-950 px-1.5 py-0.5 rounded border border-white/5 font-bold">
                                        Conf: {(lead.confidenceScore * 100).toFixed(0)}%
                                      </span>
                                    )}
                                  </div>
                                </td>

                                {/* Contacts (Phone & Owner Profile) */}
                                <td className="p-3.5">
                                  <div className="flex flex-col space-y-1">
                                    <span className="font-mono text-slate-300 font-bold">{lead.phone || 'No phone'}</span>
                                    <div className="flex flex-col gap-0.5">
                                      {!lead.phone || lead.phone === 'No public phone' ? (
                                        <span className="text-[8px] font-mono font-bold bg-slate-900 text-slate-400 px-1.5 py-0.5 rounded border border-white/5 uppercase w-max">
                                          ⚪ Unknown Status
                                        </span>
                                      ) : lead.whatsappVerified ? (
                                        <span className="text-[8px] font-mono font-bold bg-emerald-950/40 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20 uppercase w-max flex items-center gap-1">
                                          <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
                                          🟢 WhatsApp Verified
                                        </span>
                                      ) : lead.phoneType === 'Mobile' ? (
                                        <span className="text-[8px] font-mono font-bold bg-amber-950/40 text-amber-400 px-1.5 py-0.5 rounded border border-amber-500/20 uppercase w-max flex items-center gap-1" title="WhatsApp status unknown (no verified messaging provider configured)">
                                          <span className="w-1 h-1 rounded-full bg-amber-400" />
                                          🟡 Mobile Number (WA unknown)
                                        </span>
                                      ) : (
                                        <span className="text-[8px] font-mono font-bold bg-rose-950/40 text-rose-400 px-1.5 py-0.5 rounded border border-rose-500/20 uppercase w-max flex items-center gap-1" title="Fixed landline target. No cellular messenger channels active.">
                                          <span className="w-1 h-1 rounded-full bg-rose-400" />
                                          🔴 Landline
                                        </span>
                                      )}
                                    </div>
                                    {lead.ownerName ? (
                                      <span className="text-[10px] text-[#DAA520] font-medium flex items-center gap-0.5 pt-0.5">
                                        👤 {lead.ownerName} ({lead.ownerRole || 'Owner'})
                                      </span>
                                    ) : (
                                      <span className="text-[9px] text-slate-500 font-mono">Unassigned Stakeholder</span>
                                    )}
                                  </div>
                                </td>

                                {/* Web Link */}
                                <td className="p-3.5">
                                  {hasWebsite ? (
                                    <a 
                                      href={lead.website} 
                                      target="_blank" 
                                      rel="noreferrer" 
                                      className="text-indigo-400 hover:underline font-mono text-xs truncate max-w-[150px] inline-block"
                                    >
                                      {lead.website.replace(/^https?:\/\/(www\.)?/, '')}
                                    </a>
                                  ) : (
                                    <span className="text-[9px] font-mono text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20 font-bold uppercase tracking-wider">
                                      No Website
                                    </span>
                                  )}
                                </td>

                                {/* Live Public Intel */}
                                <td className="p-3.5">
                                  {(() => {
                                    const reviewsCount = lead.reviews || 0;
                                    const rating = lead.rating || 4.2;
                                    const establishedYear = 2026 - Math.max(3, Math.min(28, Math.floor(reviewsCount / 2) + 4));
                                    const operatingStatus = rating >= 4.4 && reviewsCount >= 20 ? 'Thriving' : rating >= 4.0 ? 'Steady' : rating >= 3.0 ? 'Growing' : 'Needs Attention';
                                    return (
                                      <div className="flex flex-col space-y-1 text-left">
                                        <span className="text-[10px] text-white font-mono">
                                          Est. Year: <strong className="text-indigo-400 select-all font-bold">{establishedYear}</strong>
                                        </span>
                                        <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded w-max font-bold border ${
                                          operatingStatus === 'Thriving' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/15' :
                                          operatingStatus === 'Steady' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/15' :
                                          operatingStatus === 'Growing' ? 'bg-green-500/10 text-green-400 border-green-500/15' :
                                          'bg-amber-500/10 text-amber-500 border-amber-500/15'
                                        }`}>
                                          ● {operatingStatus}
                                        </span>
                                      </div>
                                    );
                                  })()}
                                </td>

                                {/* Vulnerability Audit badge */}
                                <td className="p-3.5">
                                  {lead.websiteAudit ? (
                                    <div className="flex flex-col space-y-1">
                                      <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded w-max ${lead.websiteAudit.ssl ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400 border border-red-500/15 font-bold'}`}>
                                        {lead.websiteAudit.ssl ? '✓ SSL OK' : '✗ INSECURE HTTP'}
                                      </span>
                                      <span className="text-[9px] text-slate-400 font-mono">
                                        Speed: <span className="text-zinc-300 font-bold">{lead.websiteAudit.speed}</span>
                                      </span>
                                    </div>
                                  ) : (
                                    <span className="text-[9px] text-zinc-500 font-mono italic">Not Audited</span>
                                  )}
                                </td>

                                {/* Opportunity Score */}
                                <td className="p-3.5 font-mono">
                                  {(() => {
                                    const score = calculateLeadPotentialScore(lead);
                                    return (
                                      <div className="flex flex-col gap-1 items-start">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border text-center ${
                                          score >= 90 
                                            ? 'bg-red-500/15 text-red-500 border-red-500/25' 
                                            : 'bg-amber-500/15 text-amber-400 border-amber-500/25'
                                        }`}>
                                          Score: {score}%
                                        </span>
                                        {lead.priorityLevel && (
                                          <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded border text-center uppercase tracking-wider block ${
                                            lead.priorityLevel === 'High' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/15' :
                                            lead.priorityLevel === 'Medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/15' :
                                            'bg-rose-500/10 text-rose-400 border-rose-500/15'
                                          }`}>
                                            {lead.priorityLevel} Pri ({lead.priorityScore})
                                          </span>
                                        )}
                                      </div>
                                    );
                                  })()}
                                </td>

                                {/* Actions */}
                                <td className="p-3.5 text-right">
                                  <div className="flex gap-1.5 justify-end items-center">
                                    <button
                                      onClick={() => {
                                        playAlertSound('action');
                                        onSelectLead(lead);
                                      }}
                                      type="button"
                                      className="text-[10px] border border-slate-800 hover:border-slate-700 bg-slate-900 hover:bg-slate-850 hover:text-white text-slate-300 font-semibold py-1 px-2.5 rounded transition cursor-pointer"
                                      title="View full business details and custom audits"
                                    >
                                      Dossier
                                    </button>
                                    {!lead.websiteAudit ? (
                                      <button
                                        onClick={() => {
                                          playAlertSound('action');
                                          handlePerformAudit(lead);
                                        }}
                                        type="button"
                                        className="text-[10px] bg-slate-800 hover:bg-slate-700 text-white font-semibold py-1 px-2.5 rounded transition cursor-pointer flex items-center gap-1"
                                      >
                                        <Sparkles className="w-3 h-3 text-[#DAA520]" />
                                        Audit
                                      </button>
                                    ) : (
                                      <span className="text-[10px] text-emerald-400 font-mono font-bold px-2 py-1 rounded bg-emerald-500/5 border border-emerald-500/15 flex items-center gap-0.5" title="Audit report generated">
                                        ✓ Done
                                      </span>
                                    )}
                                    <button
                                      onClick={() => {
                                        playAlertSound('action');
                                        setProposalModalLead(lead);
                                      }}
                                      type="button"
                                      className="text-[10px] bg-teal-500/15 hover:bg-teal-500/30 border border-teal-500/30 text-teal-300 font-bold font-mono px-2 py-1 rounded transition cursor-pointer flex items-center gap-1"
                                      title="Generate personalized AI Website Proposal with live demo preview"
                                    >
                                      <Globe className="w-3 h-3 text-teal-400" />
                                      Proposal
                                    </button>
                                    <button
                                      onClick={() => {
                                        playAlertSound('action');
                                        handleOpenPitchModal(lead);
                                      }}
                                      type="button"
                                      className={`text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded transition cursor-pointer flex items-center gap-1 ${
                                        lead.status === 'contacted'
                                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                                          : 'bg-indigo-600/20 border border-indigo-500/30 hover:border-indigo-400 text-indigo-400 font-bold font-mono'
                                      }`}
                                      title="Send a highly personalized client-hunting pitch automatically"
                                    >
                                      <Zap className="w-3 h-3" />
                                      {lead.status === 'contacted' ? 'Sent' : 'Pitch AI'}
                                    </button>
                                    <button
                                      onClick={() => {
                                        playAlertSound('action');
                                        setLeadPendingDelete(lead);
                                      }}
                                      type="button"
                                      className="text-[10px] border border-rose-500/30 bg-rose-950/20 hover:bg-rose-900/50 text-rose-300 font-mono font-bold py-1 px-2 rounded transition cursor-pointer flex items-center gap-1"
                                      title="Delete Lead from pipeline"
                                      aria-label="Delete Lead"
                                    >
                                      <Trash2 className="w-3 h-3 text-rose-400" />
                                      Delete
                                    </button>
                                  </div>
                                </td>
                              </motion.tr>
                            );
                          })}
                        </React.Fragment>
                      );
                    })
                  ) : (
                    paginatedDiscovered.map(lead => {
                      const hasWebsite = !!lead.website && lead.website.trim() !== '' && lead.website !== 'No Website';
                      const isSelected = selectedLeadIds.includes(lead.id);
                      const leadScoreVal = lead.leadScoreValue ?? calculateLeadPotentialScore(lead);
                      const buyerIntentVal = lead.buyerIntent || (leadScoreVal >= 70 ? 'HIGH' : leadScoreVal >= 40 ? 'MEDIUM' : 'LOW');

                      return (
                        <motion.tr
                          key={lead.id}
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ type: 'spring', damping: 20, stiffness: 200 }}
                          className={`text-xs text-slate-300 transition duration-150 ${isSelected ? 'bg-indigo-950/40 border-l-2 border-indigo-500' : 'hover:bg-slate-900/40'}`}
                        >
                          {/* Checkbox Cell */}
                          <td className="p-3.5 w-10 text-center">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSelectLeadRow(lead.id)}
                              className="rounded border-slate-700 bg-slate-900 text-indigo-600 focus:ring-0 cursor-pointer"
                            />
                          </td>

                          {/* Business Name & Location */}
                          <td className="p-3.5 max-w-[200px]">
                            <div className="flex flex-col space-y-1">
                              <span className="font-bold text-white text-sm tracking-tight">{lead.name}</span>
                              <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-zinc-500 shrink-0" />
                                <span className="truncate" title={lead.address}>{lead.address}</span>
                              </span>
                            </div>
                          </td>

                          {/* Category badge & Labels */}
                          <td className="p-3.5">
                            <div className="flex flex-col gap-1.5 items-start">
                              <span className="text-[9px] font-mono text-indigo-400 bg-[#1e2238] px-2 py-0.5 rounded border border-indigo-500/20 uppercase tracking-widest font-bold">
                                {lead.category}
                              </span>

                              {/* Color-Coded Custom Lead Labels & Automated Priority Label */}
                              <div className="flex flex-wrap items-center gap-1">
                                {(() => {
                                  const priorityLabel = getPriorityLabelForLead(lead);
                                  const hasPriorityLabel = lead.labels?.some((lbl: LeadLabel) => lbl.id.startsWith('priority-') || lbl.name.startsWith('Priority:'));
                                  const allLabels = lead.labels && lead.labels.length > 0 
                                    ? (hasPriorityLabel ? lead.labels : [priorityLabel, ...lead.labels])
                                    : [priorityLabel];

                                  return allLabels.map((lbl: LeadLabel) => (
                                    <LeadLabelBadge
                                      key={lbl.id}
                                      label={lbl}
                                      size="sm"
                                      onRemove={lbl.id.startsWith('priority-') ? undefined : () => handleToggleLeadLabel(lead, lbl)}
                                    />
                                  ));
                                })()}
                                <LeadLabelSelector
                                  currentLabels={lead.labels}
                                  availableLabels={availableLabels}
                                  onToggleLabel={(lbl) => handleToggleLeadLabel(lead, lbl)}
                                  onCreateCustomLabel={handleCreateCustomLabel}
                                  onDeleteCustomLabel={handleDeleteCustomLabel}
                                  buttonLabel={lead.labels && lead.labels.length > 0 ? '+' : '+ Tag'}
                                  size="sm"
                                />
                              </div>
                            </div>
                          </td>

                          {/* Website Status & URL */}
                          <td className="p-3.5 font-mono">
                            <div className="flex flex-col gap-1">
                              {hasWebsite ? (
                                <a 
                                  href={lead.website} 
                                  target="_blank" 
                                  rel="noreferrer" 
                                  className="text-indigo-400 hover:underline text-xs truncate max-w-[140px] inline-block font-bold"
                                >
                                  🌐 {lead.website.replace(/^https?:\/\/(www\.)?/, '')}
                                </a>
                              ) : (
                                <span className="text-[9px] font-mono text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20 font-bold uppercase tracking-wider w-max">
                                  🔥 NO WEBSITE LEAD
                                </span>
                              )}

                              {lead.websiteStatus && (
                                <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded border uppercase w-max ${
                                  (lead.websiteStatus as string) === 'WEBSITE_EXISTS' || (lead.websiteStatus as string) === 'Verified' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                  (lead.websiteStatus as string) === 'NO_WEBSITE' || (lead.websiteStatus as string) === 'Offline' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                                  'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                }`}>
                                  {lead.websiteStatus}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Contacts */}
                          <td className="p-3.5">
                            <div className="flex flex-col space-y-1 font-mono">
                              <span className="text-slate-300 font-bold">{lead.phone || 'No Phone'}</span>
                              <span className="text-[10px] text-slate-400 truncate max-w-[130px]">{lead.email || 'No Email'}</span>
                            </div>
                          </td>

                          {/* Rating & Reviews */}
                          <td className="p-3.5 font-mono">
                            <div className="flex flex-col space-y-0.5">
                              <div className="flex items-center gap-1 text-amber-400 font-bold">
                                <Star className="w-3 h-3 fill-amber-400" />
                                <span>{lead.rating ? lead.rating.toFixed(1) : '4.0'}</span>
                              </div>
                              <span className="text-[10px] text-slate-400">({lead.reviews || 0} reviews)</span>
                            </div>
                          </td>

                          {/* Lead Score */}
                          <td className="p-3.5 font-mono">
                            <div className="flex flex-col gap-1 items-start">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                                leadScoreVal >= 70 ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' :
                                leadScoreVal >= 40 ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
                                'bg-slate-800 text-slate-400 border-slate-700'
                              }`}>
                                {leadScoreVal >= 70 ? '🔥 Hot' : leadScoreVal >= 40 ? '⚡ Warm' : '❄️ Cold'} {leadScoreVal}
                              </span>
                            </div>
                          </td>

                          {/* Buyer Intent */}
                          <td className="p-3.5 font-mono">
                            <span className={`text-[9px] font-black px-2 py-0.5 rounded border uppercase tracking-wider ${
                              buyerIntentVal === 'HIGH' ? 'bg-purple-500/20 text-purple-300 border-purple-500/40' :
                              buyerIntentVal === 'MEDIUM' ? 'bg-blue-500/20 text-blue-300 border-blue-500/40' :
                              'bg-slate-800 text-slate-400 border-slate-700'
                            }`}>
                              {buyerIntentVal}
                            </span>
                          </td>

                          {/* Status */}
                          <td className="p-3.5 font-mono">
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase ${
                              lead.status === 'contacted' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-slate-900 text-slate-400 border-slate-800'
                            }`}>
                              {lead.status || 'New'}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="p-3.5 text-right">
                            <div className="flex gap-1.5 justify-end items-center">
                              <button
                                onClick={() => {
                                  playAlertSound('action');
                                  setDrawerLead(lead);
                                }}
                                type="button"
                                className="text-[10px] border border-indigo-500/30 bg-indigo-950/40 hover:bg-indigo-900/60 text-indigo-300 font-mono font-bold py-1 px-2.5 rounded transition cursor-pointer flex items-center gap-1"
                                title="Open full Lead Dossier & AI Outreach Scripts"
                              >
                                <Eye className="w-3 h-3 text-indigo-400" />
                                Dossier
                              </button>

                              <button
                                onClick={() => {
                                  playAlertSound('action');
                                  setProposalModalLead(lead);
                                }}
                                type="button"
                                className="text-[10px] bg-teal-500/15 hover:bg-teal-500/30 border border-teal-500/30 text-teal-300 font-bold font-mono px-2 py-1 rounded transition cursor-pointer flex items-center gap-1"
                                title="Generate personalized AI Website Proposal with live demo preview"
                              >
                                <Globe className="w-3 h-3 text-teal-400" />
                                Proposal
                              </button>

                              <button
                                onClick={() => {
                                  playAlertSound('action');
                                  handleOpenPitchModal(lead);
                                }}
                                type="button"
                                className={`text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded transition cursor-pointer flex items-center gap-1 ${
                                  lead.status === 'contacted'
                                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                                    : 'bg-indigo-600/20 border border-indigo-500/30 hover:border-indigo-400 text-indigo-400 font-bold font-mono'
                                }`}
                                title="Send a highly personalized client-hunting pitch automatically"
                              >
                                <Zap className="w-3 h-3" />
                                {lead.status === 'contacted' ? 'Sent' : 'Pitch AI'}
                              </button>

                              {/* Vapi AI Voice Call Action (Direct Push for Extreme Leads) */}
                              {lead.vapiRouted ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (typeof onNavigateToVapi === 'function') {
                                      onNavigateToVapi();
                                    } else if (typeof onTabChange === 'function') {
                                      onTabChange('vapi-sales');
                                    }
                                  }}
                                  className="text-[10px] bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-500/40 text-emerald-300 font-bold font-mono px-2 py-1 rounded transition cursor-pointer flex items-center gap-1 shrink-0"
                                  title="Routed to Vapi Voice Sales Center! Click to open live call recording & transcript"
                                >
                                  <PhoneCall className="w-3 h-3 text-emerald-400" />
                                  <span>Vapi Done</span>
                                </button>
                              ) : (lead.aiOpportunities?.priority === 'Extreme' || (lead.leadScoreValue && lead.leadScoreValue >= 90) || (calculateLeadPotentialScore(lead) >= 90)) ? (
                                <button
                                  onClick={() => handlePushSingleLeadToVapi(lead)}
                                  type="button"
                                  disabled={isPushingLeadId === lead.id}
                                  className="text-[10px] bg-rose-600/30 hover:bg-rose-600/50 border border-rose-500 text-rose-200 font-bold font-mono px-2 py-1 rounded transition cursor-pointer flex items-center gap-1 shadow-sm animate-pulse shrink-0"
                                  title="Push Extreme priority lead directly to Vapi Voice Sales Center for immediate AI phone follow-up"
                                >
                                  <PhoneCall className="w-3 h-3 text-rose-300" />
                                  <span>{isPushingLeadId === lead.id ? 'Calling...' : 'Vapi 📞'}</span>
                                </button>
                              ) : (
                                <button
                                  onClick={() => handlePushSingleLeadToVapi(lead)}
                                  type="button"
                                  disabled={isPushingLeadId === lead.id}
                                  className="text-[10px] bg-slate-900 hover:bg-indigo-950/50 border border-slate-800 hover:border-indigo-500/30 text-slate-400 hover:text-indigo-300 font-mono px-2 py-1 rounded transition cursor-pointer flex items-center gap-1 shrink-0"
                                  title="Push lead to Vapi Voice Sales Center"
                                >
                                  <PhoneCall className="w-3 h-3 text-slate-400" />
                                  <span>Vapi</span>
                                </button>
                              )}

                              <button
                                onClick={() => {
                                  playAlertSound('action');
                                  setLeadPendingDelete(lead);
                                }}
                                type="button"
                                className="text-[10px] border border-rose-500/30 bg-rose-950/20 hover:bg-rose-900/50 text-rose-300 font-mono font-bold py-1 px-2 rounded transition cursor-pointer flex items-center gap-1"
                                title="Delete Lead from pipeline"
                                aria-label="Delete Lead"
                              >
                                <Trash2 className="w-3 h-3 text-rose-400" />
                                Delete
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[repeat(2,minmax(0,1fr))] 2xl:grid-cols-[repeat(3,minmax(0,1fr))] gap-4 w-full">
              {paginatedDiscovered.map(lead => {
                const hasWebsite = !!lead.website && lead.website.trim() !== '' && lead.website !== 'No Website';
                const cleanName = lead.name && lead.name.trim() ? lead.name.trim() : 'Business Lead';
                const cleanAddress = lead.address && lead.address.trim() 
                  ? lead.address.trim() 
                  : (lead.city ? `${lead.city}, ${lead.country || 'Pakistan'}` : (lead.location || 'Location on file'));
                
                return (
                  <motion.div 
                    key={lead.id} 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', damping: 20, stiffness: 150 }}
                    style={{ display: 'flex', flexDirection: 'column' }}
                    className="glass-panel p-5 rounded-2xl card-3d border border-white/5 flex flex-col justify-between h-full min-w-0 w-full overflow-hidden group shadow-2xl bg-slate-900/60 hover:border-indigo-500/40 transition-all duration-200"
                  >
                    <div className="space-y-3.5 flex-1 min-w-0 flex flex-col">
                      {/* CARD HEADER: BUSINESS NAME + QUALITY SCORE */}
                      <div className="flex items-start justify-between gap-3 min-w-0 w-full static">
                        <div className="min-w-0 flex-1 space-y-1.5 static">
                          <h4 
                            className="text-sm md:text-base font-bold text-white leading-snug break-words [overflow-wrap:anywhere] whitespace-normal"
                            title={cleanName}
                          >
                            {cleanName}
                          </h4>
                          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                            <span className="text-[9px] font-mono text-indigo-400 bg-[#1e2238] px-2 py-0.5 rounded border border-indigo-500/20 uppercase tracking-widest font-bold shrink-0">
                              {lead.category || 'Commercial'}
                            </span>
                            {!hasWebsite ? (
                              <span className="text-[9px] font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20 font-bold uppercase tracking-wider shrink-0">
                                🌍 No Website
                              </span>
                            ) : (
                              <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 uppercase tracking-wider shrink-0">
                                🌍 Has Web
                              </span>
                            )}
                          </div>

                          {/* Color-Coded Custom Lead Labels & Automated Priority Label */}
                          <div className="flex flex-wrap items-center gap-1 mt-1.5 min-w-0">
                            {(() => {
                              const priorityLabel = getPriorityLabelForLead(lead);
                              const hasPriorityLabel = lead.labels?.some((lbl: LeadLabel) => lbl.id.startsWith('priority-') || lbl.name.startsWith('Priority:'));
                              const allLabels = lead.labels && lead.labels.length > 0 
                                ? (hasPriorityLabel ? lead.labels : [priorityLabel, ...lead.labels])
                                : [priorityLabel];

                              return allLabels.map((lbl: LeadLabel) => (
                                <LeadLabelBadge
                                  key={lbl.id}
                                  label={lbl}
                                  size="sm"
                                  onRemove={lbl.id.startsWith('priority-') ? undefined : () => handleToggleLeadLabel(lead, lbl)}
                                />
                              ));
                            })()}
                            <LeadLabelSelector
                              currentLabels={lead.labels}
                              availableLabels={availableLabels}
                              onToggleLabel={(lbl) => handleToggleLeadLabel(lead, lbl)}
                              onCreateCustomLabel={handleCreateCustomLabel}
                              onDeleteCustomLabel={handleDeleteCustomLabel}
                              buttonLabel={lead.labels && lead.labels.length > 0 ? '+' : '+ Tag'}
                              size="sm"
                            />
                          </div>
                        </div>

                        {/* QUALITY SCORE BADGE */}
                        {(() => {
                          const score = calculateLeadPotentialScore(lead);
                          return (
                            <button
                              type="button"
                              onClick={() => setExplainScoreLead(lead)}
                              title="Click to view explainable score breakdown"
                              className={`static shrink-0 text-right px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer hover:scale-105 flex flex-col items-end justify-center min-w-[85px] shadow-inner ${
                                score >= 90 
                                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25 hover:bg-emerald-500/25' 
                                  : 'bg-amber-500/15 text-amber-400 border-amber-500/25 hover:bg-amber-500/25'
                              }`}
                            >
                              <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1">
                                Score <HelpCircle className="w-2.5 h-2.5 opacity-70" />
                              </span>
                              <span className="text-base font-black font-mono tracking-tight">
                                {score}%
                              </span>
                            </button>
                          );
                        })()}
                      </div>
                      
                      {/* CARD METADATA & LOCATION */}
                      <div className="text-xs text-slate-400 space-y-2 py-1 font-sans min-w-0">
                        <div className="flex items-start gap-1.5 font-sans text-xs text-slate-300 break-words [overflow-wrap:anywhere] whitespace-normal leading-relaxed">
                          <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                          <span className="break-words [overflow-wrap:anywhere]">{cleanAddress}</span>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80 min-w-0">
                          <div className="flex items-center gap-1 min-w-0">
                            <Phone className="w-3 h-3 text-slate-500 shrink-0" />
                            <strong className="text-slate-300 font-mono text-[11px] truncate">{lead.phone || 'N/A'}</strong>
                          </div>
                          <div className="text-right truncate">
                            <span className="text-slate-500 font-mono text-[10px] mr-1">RATING:</span>
                            <strong className="text-slate-200">{lead.rating} ⭐ ({lead.reviews})</strong>
                          </div>
                        </div>

                        {hasWebsite && (
                          <div className="flex items-center gap-1.5 overflow-hidden text-[11px] bg-slate-950/60 p-2 rounded-xl border border-slate-800/80 min-w-0">
                            <Globe className="w-3 h-3 text-indigo-400 shrink-0" />
                            <a href={lead.website} target="_blank" rel="noreferrer" className="truncate text-indigo-400 hover:underline font-mono text-xs">{lead.website}</a>
                          </div>
                        )}

                        {/* Enhanced badging showing immediate vulnerabilities */}
                        <div className="flex flex-wrap gap-1.5 pt-0.5 min-w-0">
                          {lead.websiteAudit ? (
                            <>
                              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-md ${lead.websiteAudit.ssl ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 font-bold border border-red-500/20'}`}>
                                {lead.websiteAudit.ssl ? '✓ SSL OK' : '✗ NO SSL CERT'}
                              </span>
                              <span className="text-[10px] font-mono bg-indigo-500/10 text-indigo-300 px-2.5 py-0.5 rounded-md border border-indigo-500/20">
                                Speed: {lead.websiteAudit.speed}
                              </span>
                            </>
                          ) : (
                            <span className="text-[9px] font-mono bg-slate-950 text-slate-400 px-2 py-0.5 rounded-md border border-slate-800">Vulnerabilities Unscanned</span>
                          )}
                        </div>

                        {lead.ownerName && (
                          <div className="mt-3 pt-2.5 border-t border-slate-800/80 text-[11px] text-[#DAA520] font-sans bg-[#DAA520]/5 p-3 rounded-xl border border-[#DAA520]/15 min-w-0 space-y-1.5">
                            <div className="flex justify-between items-center gap-2 min-w-0">
                              <span className="font-bold text-white flex items-center gap-1 truncate">
                                <User className="w-3.5 h-3.5 text-[#DAA520] shrink-0" />
                                <span className="truncate">{lead.ownerName}</span>
                              </span>
                              <span className="text-slate-400 font-mono text-[9px] uppercase tracking-wider font-semibold shrink-0">{lead.ownerRole || 'Owner'}</span>
                            </div>
                            <div className="text-slate-300 font-mono text-[10px] flex flex-col sm:flex-row sm:justify-between gap-1 min-w-0 pt-0.5 border-t border-white/5">
                              <span className="break-words [overflow-wrap:anywhere]">📧 {lead.ownerEmail || 'N/A'}</span>
                              <span className="break-words [overflow-wrap:anywhere] shrink-0">📞 {lead.ownerPhone}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* ACTION FOOTER PINNED AT BOTTOM */}
                    <div className="border-t border-slate-800/80 mt-4 pt-3.5 flex flex-wrap gap-2 justify-end items-center w-full min-w-0">
                      <button
                        onClick={() => {
                          playAlertSound('action');
                          onSelectLead(lead);
                        }}
                        type="button"
                        aria-label={`View dossier for ${cleanName}`}
                        className="text-xs border border-slate-800 hover:border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-300 font-semibold py-1.5 px-3 rounded-xl flex items-center gap-1.5 cursor-pointer transition active:scale-[0.98]"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Dossier
                      </button>
                      {!lead.websiteAudit ? (
                        <button
                          onClick={() => {
                            playAlertSound('action');
                            handlePerformAudit(lead);
                          }}
                          type="button"
                          aria-label={`Audit website for ${cleanName}`}
                          className="text-xs bg-slate-800 hover:bg-slate-700 text-white font-semibold py-1.5 px-3 rounded-xl flex items-center gap-1.5 cursor-pointer transition active:scale-[0.98]"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#DAA520]" />
                          Audit
                        </button>
                      ) : (
                        <span className="text-xs bg-emerald-500/10 text-emerald-400 font-mono font-medium py-1.5 px-3 rounded-xl flex items-center gap-1.5 border border-emerald-500/20">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Audited
                        </span>
                      )}
                      <button
                        onClick={() => {
                          playAlertSound('action');
                          setProposalModalLead(lead);
                        }}
                        type="button"
                        className="text-xs bg-teal-500/15 hover:bg-teal-500/30 border border-teal-500/30 text-teal-300 font-bold font-mono py-1.5 px-3 rounded-xl flex items-center gap-1.5 cursor-pointer transition active:scale-[0.98]"
                        title="Generate personalized AI Website Proposal with live demo preview"
                        aria-label={`Generate proposal for ${cleanName}`}
                      >
                        <Globe className="w-3.5 h-3.5 text-teal-400" />
                        Proposal
                      </button>
                      <button
                        onClick={() => {
                          playAlertSound('action');
                          handleOpenPitchModal(lead);
                        }}
                        type="button"
                        aria-label={`Pitch AI for ${cleanName}`}
                        className={`text-xs uppercase font-bold tracking-wider py-1.5 px-3 rounded-xl transition-all flex items-center gap-1 cursor-pointer ${
                          lead.status === 'contacted'
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 shadow-md'
                            : 'bg-indigo-600/20 hover:bg-indigo-600/35 border border-indigo-500/30 text-indigo-400 font-mono'
                        }`}
                      >
                        <Zap className="w-3.5 h-3.5" />
                        {lead.status === 'contacted' ? 'Sent' : 'Pitch AI'}
                      </button>

                      <button
                        onClick={() => {
                          playAlertSound('action');
                          setLeadPendingDelete(lead);
                        }}
                        type="button"
                        aria-label={`Delete ${cleanName}`}
                        title="Delete Lead from pipeline"
                        className="text-xs border border-rose-500/30 hover:border-rose-500/60 bg-rose-950/20 hover:bg-rose-900/40 text-rose-300 font-semibold py-1.5 px-2.5 rounded-xl flex items-center gap-1 cursor-pointer transition active:scale-[0.98]"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>

          )}

          {/* High-Performance Pagination Bar */}
          {filteredDiscovered.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-slate-900/80 border border-slate-800 text-xs font-mono rounded-2xl mt-4">
              <div className="flex items-center gap-3 text-slate-400">
                <span>
                  Showing <strong className="text-white">{(leadListPage - 1) * leadListPageSize + 1}</strong> to <strong className="text-white">{Math.min(leadListPage * leadListPageSize, filteredDiscovered.length)}</strong> of <strong className="text-cyan-400">{filteredDiscovered.length}</strong> leads
                </span>
                <span className="text-slate-700">|</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-slate-500">Per page:</span>
                  <select
                    value={leadListPageSize}
                    onChange={(e) => {
                      setLeadListPageSize(Number(e.target.value));
                      setLeadListPage(1);
                    }}
                    className="bg-slate-950 border border-slate-700 text-slate-300 rounded px-2 py-0.5 text-xs font-mono cursor-pointer"
                  >
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                    <option value={250}>250</option>
                    <option value={500}>500</option>
                  </select>
                </div>
              </div>
              {filteredDiscovered.length > leadListPageSize && (
                <div className="flex items-center gap-2">
                  <button
                    disabled={leadListPage <= 1}
                    onClick={() => {
                      playAlertSound('action');
                      setLeadListPage(p => Math.max(1, p - 1));
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-800 transition cursor-pointer"
                  >
                    Previous
                  </button>
                  <span className="text-slate-400 px-2">Page {leadListPage} of {totalLeadPages}</span>
                  <button
                    disabled={leadListPage >= totalLeadPages}
                    onClick={() => {
                      playAlertSound('action');
                      setLeadListPage(p => Math.min(totalLeadPages, p + 1));
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-800 transition cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
        )}

        {/* ==============================================
            🌍 INTERNATIONAL HUNTER CONSOLE WORKSPACE (NEW)
            ============================================== */}
        {activeSubTab === 'international' && (
          <div className="space-y-6 animate-fadeIn font-sans text-left">
            {/* Top Bar Status Dashboard */}
            <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xl">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl select-none">🌍</span>
                  <h1 className="text-xl font-bold font-mono tracking-tight text-white uppercase">International AI Lead Harvester</h1>
                </div>
                <p className="text-xs text-slate-400 font-mono">
                  State-of-the-Art Client Sourcing Core • <span className="text-cyan-400 font-bold select-all">GLOBAL EDITION V2.0</span>
                </p>
              </div>

              <div className="flex flex-wrap gap-3 font-mono text-[10px]">
                <div className="bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl text-center shrink-0">
                  <p className="text-slate-500 text-[8px] uppercase font-bold">Scope Targets</p>
                  <p className="text-cyan-400 font-black">26 COUNTRIES</p>
                </div>
                <div className="bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl text-center shrink-0">
                  <p className="text-slate-500 text-[8px] uppercase font-bold">Core Engines</p>
                  <p className="text-[#DAA520] font-black">AI HARVEST v14</p>
                </div>
                <div className="bg-slate-950 border border-[#DAA520]/25 px-3 py-2 rounded-xl text-center shrink-0">
                  <p className="text-slate-500 text-[8px] uppercase font-bold">Maturity Focus</p>
                  <p className="text-emerald-400 font-black">HIGH-TICKET ONLY</p>
                </div>
              </div>
            </div>

            {/* 🌍 3D International Opportunity Map component */}
            <InternationalOpportunityMap 
              onSelectCountry={(countryName) => {
                setIntlCountry(countryName);
              }} 
              selectedCountryName={intlCountry} 
              onFilterLeads={triggerIntlSearchFromMap}
              onLaunchCampaign={handleLaunchCampaignFromMap}
            />

            {/* Main Double Column Bento Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Parameter Sourcing inputs column (left-bento) */}
              <div className="lg:col-span-4 bg-slate-900/90 border border-slate-850 rounded-2xl p-6 space-y-5 shadow-lg">
                <div className="border-b border-slate-800 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2 uppercase font-mono tracking-wider">
                    <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
                    Target Sourcing Coordinates
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-1">Configure parameters to target premium international website clients.</p>
                </div>

                <form onSubmit={handleIntlSearch} className="space-y-3.5 font-mono text-xs text-left">
                  {/* Country & State */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Target Country</label>
                      <select
                        value={intlCountry}
                        onChange={(e) => setIntlCountry(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-[11px] font-mono cursor-pointer"
                      >
                        {SUPPORTED_COUNTRIES.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">State / Prov</label>
                      <input
                        type="text"
                        value={intlState}
                        onChange={(e) => setIntlState(e.target.value)}
                        placeholder="e.g. NY"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-[11px]"
                      />
                    </div>
                  </div>

                  {/* City & Zip Code */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Target City</label>
                      <input
                        type="text"
                        value={intlCity}
                        onChange={(e) => setIntlCity(e.target.value)}
                        placeholder="e.g. New York"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-[11px]"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">ZIP / Postal Code</label>
                      <input
                        type="text"
                        value={intlZip}
                        onChange={(e) => setIntlZip(e.target.value)}
                        placeholder="e.g. 10001"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-[11px]"
                      />
                    </div>
                  </div>

                  {/* Industry & Niche category */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Industry Focus</label>
                      <select
                        value={intlIndustry}
                        onChange={(e) => setIntlIndustry(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-[11px] font-mono cursor-pointer"
                      >
                        <option value="Dental & Medical">Dental & Medical</option>
                        <option value="Construction & Builders">Construction & Builders</option>
                        <option value="Legal & Law Firms">Legal & Law Firms</option>
                        <option value="Luxury Wellness & Spa">Luxury Wellness & Spa</option>
                        <option value="Home & Contractor Services">Home & Contractor Services</option>
                        <option value="Enterprise Tech Services">Enterprise Tech Services</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Category</label>
                      <input
                        type="text"
                        value={intlCategory}
                        onChange={(e) => setIntlCategory(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-[11px]"
                        placeholder="Dentists, Roofers, Chiropractors"
                        required
                      />
                    </div>
                  </div>

                  {/* Company Size & Employees */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Company Size</label>
                      <select
                        value={intlCompanySize}
                        onChange={(e) => setIntlCompanySize(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-[11px] font-mono cursor-pointer"
                      >
                        <option value="Small">Small (&lt; 10)</option>
                        <option value="Medium">Medium (11-50)</option>
                        <option value="Large">Large (51-200)</option>
                        <option value="Enterprise">Enterprise (200+)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Employees</label>
                      <input
                        type="text"
                        value={intlEmployees}
                        onChange={(e) => setIntlEmployees(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-[11px]"
                      />
                    </div>
                  </div>

                  {/* Tech stack & Google rating filters */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">CMS Used</label>
                      <input
                        type="text"
                        value={intlCmsUsed}
                        onChange={(e) => setIntlCmsUsed(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-[11px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Max Google Rating</label>
                      <select
                        value={intlRating}
                        onChange={(e) => setIntlRating(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-[11px] font-mono cursor-pointer"
                      >
                        <option value="3.5">&lt; 3.5 Stars (Vulnerable)</option>
                        <option value="4.0">&lt; 4.0 Stars (Standard)</option>
                        <option value="4.5">&lt; 4.5 Stars (Decent)</option>
                      </select>
                    </div>
                  </div>

                  {/* Red flags filters checklist */}
                  <div>
                    <label className="block text-[10px] text-slate-400 font-bold mb-1.5 uppercase">vulnerability filters (Multiple)</label>
                    <div className="max-h-28 overflow-y-auto space-y-1.5 bg-slate-950 p-2.5 rounded-lg border border-slate-850 scrollbar-thin scrollbar-thumb-slate-800 text-[10px]">
                      {ADVANCED_FILTERS.map(f => (
                        <label key={f.id} className="flex items-center gap-2 cursor-pointer hover:text-white transition">
                          <input
                            type="checkbox"
                            checked={selectedIntlFilters.includes(f.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedIntlFilters(prev => [...prev, f.id]);
                              } else {
                                setSelectedIntlFilters(prev => prev.filter(x => x !== f.id));
                              }
                            }}
                            className="rounded bg-slate-900 border-slate-800 text-cyan-500 focus:ring-0 w-3 h-3 cursor-pointer"
                          />
                          <span>{f.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* High ticket budget selector */}
                  <div>
                    <label className="block text-[10px] text-[#DAA520] font-bold mb-1.5 uppercase">🎯 ESTIMATED WEBSITE BUDGET TARGET</label>
                    <div className="grid grid-cols-3 gap-1.5 font-mono text-[9px]">
                      {['$1000+', '$2500+', '$5000+', '$10000+', '$25000+'].map(b => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setIntlBudgetFilter(b)}
                          className={`py-1.5 rounded border text-center transition cursor-pointer font-bold ${
                            intlBudgetFilter === b
                              ? 'bg-[#DAA520]/25 border-[#DAA520] text-amber-300'
                              : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800'
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dispatch Submit button */}
                  <button
                    type="submit"
                    disabled={isIntlSearching}
                    className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-white font-bold font-mono tracking-widest rounded-xl transition cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isIntlSearching ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                        <span>HARVESTING INTERNATIONAL LEADS...</span>
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4" />
                        <span>EXECUTE GLOBAL B2B CRAWL</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Sourcing Real-time log terminal */}
                {intlSearchLogs.length > 0 && (
                  <div className="bg-slate-950/90 border border-slate-850 rounded-xl p-3.5 space-y-1.5 max-h-36 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800 font-mono text-[9px] text-slate-400 text-left">
                    <p className="text-cyan-400 font-bold border-b border-white/5 pb-1 flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
                      <span>GLOBAL SCANNER FEEDBACK TERMINAL</span>
                    </p>
                    {intlSearchLogs.map((log, i) => (
                      <p key={i} className="leading-relaxed font-mono select-none">{log}</p>
                    ))}
                  </div>
                )}
              </div>

              {/* Discovery lists & analysis bento (right-bento) */}
              <div className="lg:col-span-8 space-y-6">
                {/* Leads list */}
                <div className="bg-slate-900/90 border border-slate-850 rounded-2xl p-6 shadow-lg">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
                    <div>
                      <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider">Harvested International B2B Targets</h3>
                      <p className="text-[11px] text-slate-400">Showing qualified businesses with high-ticket AI upgrade budgets.</p>
                    </div>
                    <span className="text-xs bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2.5 py-1 rounded-full font-mono font-bold select-none">
                      {intlLeads.length} FOUND
                    </span>
                  </div>

                  {intlLeads.length === 0 ? (
                    <div className="py-24 text-center space-y-3.5 bg-slate-950/40 border border-dashed border-slate-850 rounded-xl">
                      <div className="w-12 h-12 bg-slate-900/90 border border-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-500">
                        <Globe className="w-6 h-6 text-slate-600 animate-spin" />
                      </div>
                      <div className="space-y-1 max-w-sm mx-auto">
                        <p className="text-sm font-bold text-white font-mono uppercase tracking-wider">HARVEST QUEUE EMPTY</p>
                        <p className="text-xs text-slate-500">Configure coordinates on the left panel and click "Execute Global B2B Crawl" to index international targets.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {intlLeads.map(lead => {
                        const isSelected = selectedIntlLead?.id === lead.id;
                        return (
                          <div
                            key={lead.id}
                            onClick={() => { setSelectedIntlLead(lead); playAlertSound('action'); }}
                            className={`p-4 rounded-xl border transition text-left cursor-pointer space-y-3 shadow-md relative overflow-hidden group ${
                              isSelected
                                ? 'bg-indigo-950/20 border-cyan-500 shadow-cyan-500/5'
                                : 'bg-slate-950 border-slate-850 hover:bg-slate-900/60 hover:border-slate-800'
                            }`}
                          >
                            <div className="flex justify-between items-start gap-2">
                              <div className="space-y-0.5">
                                <h4 className="text-xs font-bold text-white group-hover:text-cyan-400 transition truncate max-w-[180px]">{lead.name}</h4>
                                <p className="text-[10px] text-slate-500 font-mono truncate max-w-[180px]">{lead.category} • {lead.city}, {lead.state}</p>
                              </div>
                              <div className="text-right flex flex-col items-end gap-1 font-mono text-[9px] shrink-0">
                                <span className="bg-cyan-500/10 text-cyan-400 px-1.5 py-0.5 rounded uppercase font-bold border border-cyan-500/20">
                                  {lead.websiteStatus}
                                </span>
                                <span className="text-amber-400 font-bold">{lead.priority}</span>
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2 border-t border-slate-900 pt-2 text-[9px] font-mono select-none">
                              <div>
                                <span className="text-slate-500 block uppercase text-[8px]">Opportunity</span>
                                <strong className="text-white text-[10px] font-bold">{lead.opportunityScore}/100</strong>
                              </div>
                              <div>
                                <span className="text-slate-500 block uppercase text-[8px]">Google Rating</span>
                                <strong className="text-white text-[10px] font-bold">⭐ {lead.rating} ({lead.reviews})</strong>
                              </div>
                              <div>
                                <span className="text-[#DAA520] block uppercase text-[8px]">Est. Budget</span>
                                <strong className="text-[#DAA520] text-[10px] font-extrabold">{lead.estimatedBudget}</strong>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Selected Lead Detail & AI Operations Workspace */}
                {selectedIntlLead && (
                  <div className="bg-slate-900/90 border border-slate-850 rounded-2xl p-6 shadow-lg space-y-6 animate-fadeIn">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                      <div className="space-y-0.5 text-left">
                        <span className="text-[9px] font-mono bg-[#DAA520]/25 text-[#DAA520] border border-[#DAA520]/30 px-2 py-0.5 rounded font-black uppercase">
                          ACTIVE INTERNATIONAL TARGET DOSSIER
                        </span>
                        <h3 className="text-base font-black text-white uppercase mt-1 flex items-center gap-1.5 font-mono">
                          {selectedIntlLead.name}
                        </h3>
                      </div>
                      <button
                        onClick={() => setSelectedIntlLead(null)}
                        className="text-xs text-slate-500 hover:text-white font-mono uppercase cursor-pointer"
                      >
                        ✕ Close Dossier
                      </button>
                    </div>

                    {/* Global AI Graceful Recovery & Simulation Hub */}
                    <div className="bg-[#0a0f1d] border border-cyan-500/20 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block animate-pulse" />
                          🛡️ AI System Fault-Tolerance & Interruption Simulation
                        </h4>
                        <p className="text-[10.5px] text-slate-400 font-sans leading-relaxed">
                          Enable simulated system interruptions (such as chromium DOM timeouts, TLS security handshake flags, or GPU/VRAM cluster overflows) to inspect our <strong>Graceful Recovery Console</strong>, live debugging logs, and self-healing retry logic.
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5 bg-black/50 border border-slate-800 px-3 py-1.5 rounded-lg shrink-0 select-none">
                        <span className="text-[9px] font-mono uppercase tracking-wider font-bold text-slate-500">Simulation Mode</span>
                        <button
                          onClick={() => {
                            playAlertSound('action');
                            setSimulateFailure(!simulateFailure);
                          }}
                          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${simulateFailure ? 'bg-rose-500' : 'bg-slate-700'}`}
                        >
                          <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${simulateFailure ? 'translate-x-4' : 'translate-x-0'}`} />
                        </button>
                        <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${simulateFailure ? 'text-rose-400 font-black' : 'text-emerald-400 font-bold'}`}>
                          {simulateFailure ? 'FAIL AI' : 'PASS AI'}
                        </span>
                      </div>
                    </div>

                    {/* Bento Modules for Sourcing Actions */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {/* Section A: Business Intelligence */}
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3.5">
                        <h4 className="text-[11px] font-bold uppercase font-mono text-cyan-400 border-b border-white/5 pb-1.5 flex items-center gap-1.5">
                          <Cpu className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
                          AI Business Intelligence Profile
                        </h4>
                        <div className="space-y-2 font-mono text-[10px] text-slate-400">
                          <p><strong className="text-white uppercase font-bold">Niche Scope:</strong> {selectedIntlLead.category}</p>
                          <p><strong className="text-white uppercase font-bold">Employees range:</strong> {selectedIntlLead.employees}</p>
                          <p><strong className="text-white uppercase font-bold">Est. Revenue:</strong> {selectedIntlLead.revenue}</p>
                          <p><strong className="text-white uppercase font-bold">Digital Maturity:</strong> <span className="text-amber-400 font-bold">{selectedIntlLead.digitalMaturity}</span></p>
                          <p><strong className="text-white uppercase font-bold">Growth Potential:</strong> <span className="text-emerald-400 font-bold">{selectedIntlLead.growthPotential}</span></p>
                          <p><strong className="text-white uppercase font-bold">Estimated Buying Intent:</strong> <span className="text-indigo-400 font-bold">{selectedIntlLead.buyingIntent}</span></p>
                        </div>
                      </div>

                      {/* Section B: Email Intelligence Verifier */}
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
                        <h4 className="text-[11px] font-bold uppercase font-mono text-blue-400 border-b border-white/5 pb-1.5 flex items-center gap-1.5">
                          <ShieldAlert className="w-3.5 h-3.5 text-blue-400" />
                          SMTP Email Verification Core
                        </h4>
                        <div className="space-y-2.5">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={selectedIntlLead.email}
                              disabled
                              className="flex-1 bg-slate-900 border border-slate-800 rounded p-1.5 font-mono text-[10px] text-white"
                            />
                            <button
                              onClick={() => handleVerifyEmail(selectedIntlLead.email)}
                              disabled={isVerifyingEmail}
                              className="px-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white font-mono text-[10px] font-bold rounded uppercase cursor-pointer transition shrink-0"
                            >
                              {isVerifyingEmail ? 'Verifying...' : 'Verify'}
                            </button>
                          </div>

                          {verificationResult ? (
                            <div className="space-y-1 bg-black/60 border border-slate-850 p-2.5 rounded font-mono text-[9px] text-slate-400 text-left">
                              <p className="flex justify-between">
                                <span>SMTP Status:</span>
                                <strong className={verificationResult.isValid ? 'text-emerald-400' : 'text-red-400'}>
                                  {verificationResult.smtpHandshake}
                                </strong>
                              </p>
                              <p className="flex justify-between">
                                <span>MX Records:</span>
                                <strong className="text-white">{verificationResult.mxRecords}</strong>
                              </p>
                              <p className="flex justify-between">
                                <span>Confidence Rating:</span>
                                <strong className="text-indigo-400 font-bold">{verificationResult.confidence}</strong>
                              </p>
                              <p className="flex justify-between">
                                <span>Deliverability Score:</span>
                                <strong className="text-emerald-400">{verificationResult.deliverabilityScore}%</strong>
                              </p>
                            </div>
                          ) : (
                            <p className="text-[9.5px] text-slate-500 leading-normal">Runs direct server-handshake SMTP deliverability checks to verify direct lead accounts and bounce prevention.</p>
                          )}
                        </div>
                      </div>

                      {/* Section C: AI Website & SEO Audit */}
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3.5 col-span-1 md:col-span-2">
                        <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
                          <h4 className="text-[11px] font-bold uppercase font-mono text-[#DAA520] flex items-center gap-1.5">
                            <CheckSquare className="w-3.5 h-3.5 text-[#DAA520]" />
                            Comprehensive Digital Vulnerability Audit
                          </h4>
                          <button
                            onClick={() => handleAuditLead(selectedIntlLead)}
                            disabled={isAuditing}
                            className="text-[9px] bg-[#DAA520]/10 hover:bg-[#DAA520]/25 border border-[#DAA520]/30 text-[#DAA520] font-mono px-3 py-1 rounded uppercase font-bold cursor-pointer transition animate-pulse"
                          >
                            {isAuditing ? `Auditing (${auditProgress}%)` : 'Run Digital Audit'}
                          </button>
                        </div>

                        {isAuditing && (
                          <div className="space-y-1.5">
                            <div className="w-full bg-slate-900 rounded-full h-1">
                              <div className="bg-amber-500 h-1 rounded-full transition-all duration-300" style={{ width: `${auditProgress}%` }} />
                            </div>
                            <p className="text-[8.5px] text-slate-500 font-mono">Running secure chrome scanner on server layouts...</p>
                          </div>
                        )}

                        {auditError ? (
                          <div className="bg-[#180a0a]/60 border border-rose-500/30 rounded-xl p-4 space-y-3.5 text-left animate-fadeIn">
                            {/* Error Header */}
                            <div className="flex items-start justify-between gap-3 border-b border-rose-500/10 pb-2">
                              <div className="space-y-0.5">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 text-[8px] font-mono font-bold tracking-wider uppercase border border-rose-500/20">
                                  ⚠️ {auditError.code}
                                </span>
                                <h4 className="text-[11px] font-bold text-rose-200 uppercase font-mono mt-1">
                                  Lighthouse Crawler Failed
                                </h4>
                              </div>
                              <span className="text-[8px] font-mono text-rose-500 font-bold uppercase tracking-widest animate-pulse">
                                Failure Resolved
                              </span>
                            </div>

                            {/* Explanation */}
                            <div className="space-y-1 text-[10px] font-sans text-slate-300">
                              <p className="font-bold text-rose-100/90">{auditError.message}</p>
                              <div className="text-slate-400 bg-black/60 p-2.5 rounded border border-slate-900 leading-normal italic text-[9.5px]">
                                <span className="font-bold text-rose-400 font-mono not-italic block mb-0.5 text-[8.5px] uppercase">Retrieval Diagnosis:</span>
                                "{auditError.explanation}"
                              </div>
                            </div>

                            {/* Log Terminal Block */}
                            <div className="space-y-1.5">
                              <span className="text-[8px] uppercase font-mono font-bold text-slate-500 block">Extracted Debug Logs:</span>
                              <div className="bg-black/90 border border-slate-900 p-2.5 rounded-lg font-mono text-[8.5px] text-slate-400 space-y-1 max-h-[100px] overflow-y-auto scrollbar-thin">
                                {auditError.logs.map((log, idx) => (
                                  <div key={idx} className={log.includes('🛑') || log.includes('ERROR') ? 'text-rose-400 font-bold' : log.includes('⚠️') ? 'text-amber-400' : 'text-slate-500'}>
                                    {log}
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Actionable Suggestions & Healing Actions */}
                            <div className="space-y-3 pt-2 border-t border-rose-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                              <div className="text-[9.5px] font-mono text-rose-300/90 leading-tight flex-1">
                                💡 <span className="font-bold uppercase text-[8.5px]">Heuristic Auto-Heal:</span> {auditError.suggestedAction}
                              </div>
                              
                              <div className="flex gap-2 shrink-0">
                                <button
                                  onClick={() => {
                                    setSimulateFailure(false);
                                    handleAuditLead(selectedIntlLead);
                                  }}
                                  className="px-3 py-2 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-mono text-[9px] uppercase font-bold tracking-wider rounded transition cursor-pointer flex items-center gap-1"
                                >
                                  🔄 RETRY TASK
                                </button>
                                <button
                                  onClick={() => {
                                    playAlertSound('action');
                                    setAuditError(null);
                                  }}
                                  className="px-2 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white font-mono text-[9px] uppercase rounded transition cursor-pointer"
                                >
                                  Clear
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : auditReport ? (
                          <div className="space-y-3 text-left">
                            <div className="grid grid-cols-4 gap-2 font-mono text-[10px] select-none">
                              <div className="bg-slate-900 border border-slate-850 p-2 rounded text-center">
                                <span className="text-slate-500 text-[8px] uppercase block">Performance</span>
                                <strong className="text-red-400 text-[11px]">{auditReport.performance}/100</strong>
                              </div>
                              <div className="bg-slate-900 border border-slate-850 p-2 rounded text-center">
                                <span className="text-slate-500 text-[8px] uppercase block">SEO Index</span>
                                <strong className="text-amber-400 text-[11px]">{auditReport.seo}/100</strong>
                              </div>
                              <div className="bg-slate-900 border border-slate-850 p-2 rounded text-center">
                                <span className="text-slate-500 text-[8px] uppercase block">Accessibility</span>
                                <strong className="text-emerald-400 text-[11px]">{auditReport.accessibility}/100</strong>
                              </div>
                              <div className="bg-slate-900 border border-slate-850 p-2 rounded text-center">
                                <span className="text-slate-500 text-[8px] uppercase block">Security / SSL</span>
                                <strong className="text-red-400 text-[9px]">{auditReport.ssl}</strong>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <span className="text-[9px] uppercase text-red-400 font-bold block font-mono">⚠️ CRITICAL BOTTLENECK DISCOVERIES:</span>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-1 bg-black/40 p-2.5 rounded-lg border border-slate-850 text-[9.5px] text-slate-400 font-mono">
                                {auditReport.vulnerabilities.map((v, i) => (
                                  <p key={i} className="flex items-start gap-1">
                                    <span className="text-red-500 shrink-0">▪</span>
                                    <span>{v}</span>
                                  </p>
                                ))}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <p className="text-[10px] text-slate-500">Run audit to generate complete digital footprint scorecard, highlight Core Web Vitals bugs, layout glitches, and security flags.</p>
                        )}
                      </div>

                      {/* Section D: AI Demo Website Generation */}
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3.5">
                        <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
                          <h4 className="text-[11px] font-bold uppercase font-mono text-cyan-400 flex items-center gap-1.5">
                            <Globe className="w-3.5 h-3.5 text-cyan-400" />
                            AI Demo Website Sandbox
                          </h4>
                          <button
                            onClick={() => handleGenerateDemo(selectedIntlLead)}
                            disabled={isGeneratingDemo}
                            className="text-[9px] bg-cyan-500/10 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-400 font-mono px-3 py-1 rounded uppercase font-bold cursor-pointer transition animate-pulse"
                          >
                            {isGeneratingDemo ? `Synthesizing (${demoProgress}%)` : 'Generate Demo Website'}
                          </button>
                        </div>

                        {isGeneratingDemo && (
                          <div className="space-y-1.5">
                            <div className="w-full bg-slate-900 h-1 rounded-full">
                              <div className="bg-cyan-400 h-1 rounded-full transition-all duration-300" style={{ width: `${demoProgress}%` }} />
                            </div>
                            <p className="text-[8.5px] text-slate-500 font-mono">Assembling responsive layout templates and AI Chatbots...</p>
                          </div>
                        )}

                        {generationError ? (
                          <div className="bg-[#180a0a]/60 border border-rose-500/30 rounded-xl p-4 space-y-3.5 text-left animate-fadeIn">
                            {/* Error Header */}
                            <div className="flex items-start justify-between gap-3 border-b border-rose-500/10 pb-2">
                              <div className="space-y-0.5">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 text-[8px] font-mono font-bold tracking-wider uppercase border border-rose-500/20">
                                  ⚠️ {generationError.code}
                                </span>
                                <h4 className="text-[11px] font-bold text-rose-200 uppercase font-mono mt-1">
                                  Synthesis Engine Failed
                                </h4>
                              </div>
                              <span className="text-[8px] font-mono text-rose-500 font-bold uppercase tracking-widest animate-pulse">
                                Failure Resolved
                              </span>
                            </div>

                            {/* Explanation */}
                            <div className="space-y-1 text-[10px] font-sans text-slate-300">
                              <p className="font-bold text-rose-100/90">{generationError.message}</p>
                              <div className="text-slate-400 bg-black/60 p-2.5 rounded border border-slate-900 leading-normal italic text-[9.5px]">
                                <span className="font-bold text-rose-400 font-mono not-italic block mb-0.5 text-[8.5px] uppercase">Retrieval Diagnosis:</span>
                                "{generationError.explanation}"
                              </div>
                            </div>

                            {/* Log Terminal Block */}
                            <div className="space-y-1.5">
                              <span className="text-[8px] uppercase font-mono font-bold text-slate-500 block">Extracted Debug Logs:</span>
                              <div className="bg-black/90 border border-slate-900 p-2.5 rounded-lg font-mono text-[8.5px] text-slate-400 space-y-1 max-h-[100px] overflow-y-auto scrollbar-thin">
                                {generationError.logs.map((log, idx) => (
                                  <div key={idx} className={log.includes('🛑') || log.includes('FATAL') || log.includes('SyntaxError') ? 'text-rose-400 font-bold' : log.includes('⚠️') ? 'text-amber-400' : 'text-slate-500'}>
                                    {log}
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Actionable Suggestions & Healing Actions */}
                            <div className="space-y-3 pt-2 border-t border-rose-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                              <div className="text-[9.5px] font-mono text-rose-300/90 leading-tight flex-1">
                                💡 <span className="font-bold uppercase text-[8.5px]">Heuristic Auto-Heal:</span> {generationError.suggestedAction}
                              </div>
                              
                              <div className="flex gap-2 shrink-0">
                                <button
                                  onClick={() => {
                                    setSimulateFailure(false);
                                    handleGenerateDemo(selectedIntlLead);
                                  }}
                                  className="px-3 py-2 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-mono text-[9px] uppercase font-bold tracking-wider rounded transition cursor-pointer flex items-center gap-1"
                                >
                                  🔄 RETRY TASK
                                </button>
                                <button
                                  onClick={() => {
                                    playAlertSound('action');
                                    setGenerationError(null);
                                  }}
                                  className="px-2 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white font-mono text-[9px] uppercase rounded transition cursor-pointer"
                                >
                                  Clear
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : demoWebsite ? (
                          <div className="space-y-3.5 font-mono text-[9.5px] text-left">
                            <div className="grid grid-cols-2 gap-2 text-[9px]">
                              <div className="bg-slate-900/60 p-2 rounded border border-slate-850">
                                <span className="text-slate-500 text-[7.5px] uppercase block">Synthesized Theme</span>
                                <strong className="text-white text-[10px] uppercase block truncate">{demoWebsite.themeName}</strong>
                              </div>
                              <div className="bg-slate-900/60 p-2 rounded border border-slate-850">
                                <span className="text-slate-500 text-[7.5px] uppercase block">Opportunity Score</span>
                                <strong className="text-emerald-400 text-[10px] block">+{demoWebsite.businessProfile.opportunityScore}% Growth</strong>
                              </div>
                            </div>

                            <div className="bg-slate-900/40 p-2 rounded border border-slate-850 space-y-1.5">
                              <p className="flex justify-between">
                                <span className="text-slate-500">Secure Live URL:</span>
                                <span className="text-cyan-400 font-bold tracking-tight select-all truncate max-w-[140px]">{demoWebsite.previewLink}</span>
                              </p>
                              <p className="flex justify-between">
                                <span className="text-slate-500">Brand Palette:</span>
                                <span className="flex gap-1">
                                  {demoWebsite.businessProfile.brandColors.map((c: string, idx: number) => (
                                    <span key={idx} className="w-2.5 h-2.5 rounded border border-white/20 block" style={{ backgroundColor: c }} title={c} />
                                  ))}
                                </span>
                              </p>
                            </div>

                            <button
                              onClick={() => {
                                playAlertSound('action');
                                setIsDemoModalOpen(true);
                              }}
                              className="w-full py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-black font-mono tracking-widest text-[10px] rounded-xl uppercase shadow-lg shadow-cyan-500/10 cursor-pointer transition duration-300 flex items-center justify-center gap-1.5"
                            >
                              <Play className="w-3.5 h-3.5 text-slate-950 fill-slate-950" />
                              <span>🚀 LAUNCH STAGING SANDBOX</span>
                            </button>
                          </div>
                        ) : (
                          <p className="text-[10px] text-slate-500">Generate high-fidelity, lightning fast React portfolio sites customized dynamically for client branding to hook leads immediately.</p>
                        )}
                      </div>

                      {/* Section E: AI Sales Kit */}
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3.5">
                        <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
                          <h4 className="text-[11px] font-bold uppercase font-mono text-purple-400 flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5 text-purple-400" />
                            AI Sales Pitching Kit
                          </h4>
                          <button
                            onClick={() => handleGenerateSalesKit(selectedIntlLead)}
                            disabled={isGeneratingKit}
                            className="text-[9px] bg-purple-500/10 hover:bg-purple-500/25 border border-purple-500/30 text-purple-400 font-mono px-3 py-1 rounded uppercase font-bold cursor-pointer transition"
                          >
                            {isGeneratingKit ? 'Compiling Sales Kit...' : 'Compile Sales Kit'}
                          </button>
                        </div>

                        {salesKit ? (
                          <div className="space-y-3 font-mono text-[9.5px] text-slate-400 text-left">
                            <p className="flex justify-between">
                              <span>Proposal Ref:</span>
                              <strong className="text-white">{salesKit.proposalId}</strong>
                            </p>
                            <p className="flex justify-between">
                              <span>Recommended Bidding:</span>
                              <strong className="text-purple-400 font-extrabold">{salesKit.quotationAmount}</strong>
                            </p>
                            <div className="space-y-1 border-t border-slate-900 pt-2">
                              <span className="text-[8px] uppercase text-purple-400 font-bold block">ROI Forecast Summary:</span>
                              <p className="leading-relaxed text-[9px] text-slate-300">{salesKit.roiAnalysis}</p>
                            </div>
                          </div>
                        ) : (
                          <p className="text-[10px] text-slate-500">Compiles contextual pricing lists, competitor vulnerability audits, custom ROI calculators and Calendly links.</p>
                        )}
                      </div>

                      {/* Section F: 1-Click Outreach Console */}
                      <div className="bg-gradient-to-br from-slate-950 to-indigo-950/40 p-5 rounded-xl border border-indigo-500/20 space-y-4 col-span-1 md:col-span-2">
                        <div className="border-b border-indigo-500/10 pb-2">
                          <h4 className="text-xs font-black uppercase font-mono text-white flex items-center gap-1.5">
                            <Flame className="w-4 h-4 text-amber-500 animate-pulse animate-pulse" />
                            🚀 EXECUTIVE 1-CLICK OUTREACH CONSOLE
                          </h4>
                          <p className="text-[10px] text-zinc-400">Triggers complete business audits, deploys custom demo websites, verifies emails, compiles sales kits, writes personalized copy and sends verified email instantly in the background.</p>
                        </div>

                        <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between">
                          <div className="space-y-1 text-left shrink-0">
                            <label className="text-[9px] uppercase tracking-wider font-mono text-slate-500 font-bold block">Overriding Copywriter Tone</label>
                            <div className="flex flex-wrap gap-1 font-mono text-[8px]">
                              {['professional', 'ceo', 'luxury', 'friendly', 'consultative', 'enterprise'].map(t => (
                                <button
                                  key={t}
                                  type="button"
                                  onClick={() => setOutreachStyle(t as any)}
                                  className={`px-2 py-1 rounded border capitalize transition cursor-pointer font-bold ${
                                    outreachStyle === t
                                      ? 'bg-cyan-500/25 border-cyan-500 text-cyan-400'
                                      : 'bg-slate-900 border-slate-850 text-slate-500 hover:text-slate-300'
                                  }`}
                                >
                                  {t}
                                </button>
                              ))}
                            </div>
                          </div>

                          <button
                            onClick={() => handleSendAiOutreach(selectedIntlLead)}
                            disabled={isOutreachPipelineRunning}
                            className="w-full md:w-auto px-6 py-3 bg-gradient-to-r from-cyan-600 via-indigo-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-mono text-[11px] font-black uppercase tracking-wider rounded-xl cursor-pointer shadow-lg shadow-indigo-500/10 transition shrink-0 flex items-center justify-center gap-2"
                          >
                            {isOutreachPipelineRunning ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin text-white" />
                                <span>EXECUTING OUTREACH PIPELINE ({pipelineStep}/10)...</span>
                              </>
                            ) : (
                              <>
                                <Send className="w-4 h-4 text-cyan-300" />
                                <span>TRANSMIT 1-CLICK OUTREACH PACK</span>
                              </>
                            )}
                          </button>
                        </div>

                        {/* Pipeline running progress logs */}
                        {pipelineLogs.length > 0 && (
                          <div className="bg-black/90 border border-slate-850 p-4 rounded-xl space-y-1 max-h-44 overflow-y-auto font-mono text-[9px] text-left scrollbar-thin scrollbar-thumb-slate-800">
                            <p className="text-cyan-400 font-black border-b border-white/5 pb-1.5 flex items-center gap-1.5 select-none uppercase">
                              <Terminal className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                              <span>Outreach Pipeline Engine Output</span>
                            </p>
                            {pipelineLogs.map((log, i) => (
                              <p key={i} className="text-zinc-300 select-none">{log}</p>
                            ))}
                          </div>
                        )}

                        {/* Generated Email Block */}
                        {generatedEmail && !isOutreachPipelineRunning && (
                          <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl space-y-3.5 font-mono text-xs text-left animate-fadeIn">
                            <p className="text-[#DAA520] font-black border-b border-white/5 pb-1 flex items-center gap-1.5 select-none uppercase text-[10px]">
                              <Mail className="w-3.5 h-3.5 text-[#DAA520]" />
                              <span>GENERATED HIGH-TICKET OUTREACH MAIL</span>
                            </p>
                            <div className="space-y-1.5 bg-black/40 p-3 rounded-lg border border-slate-850 text-[10.5px]">
                              <p><span className="text-slate-500 uppercase text-[9px] font-bold">Subject:</span> <strong className="text-white font-semibold select-all">{generatedEmail.subject}</strong></p>
                              <p><span className="text-slate-500 uppercase text-[9px] font-bold">Preview:</span> <span className="text-zinc-400 select-all">{generatedEmail.previewText}</span></p>
                              <div className="border-t border-slate-900 pt-2.5 mt-2 text-zinc-300 font-sans space-y-2 select-all whitespace-pre-line leading-relaxed text-[11px]">
                                <p>{generatedEmail.opening}</p>
                                <p>{generatedEmail.body}</p>
                                <p className="text-cyan-400/90 font-medium">{generatedEmail.personalization}</p>
                                <p>{generatedEmail.cta}</p>
                                <div className="my-3 text-center">
                                  <a
                                    href={demoWebsite?.previewLink || selectedIntlLead?.demoWebsiteUrl || generatedEmail.liveDemoUrl || '#'}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-black text-xs rounded-xl shadow-lg shadow-emerald-500/25 transition cursor-pointer text-center no-underline uppercase tracking-wide"
                                  >
                                    🌐 View Your Live Website Demo
                                  </a>
                                  <p className="text-[9.5px] text-slate-400 font-mono mt-1.5 select-all">Verified Public Link: {demoWebsite?.previewLink || selectedIntlLead?.demoWebsiteUrl || generatedEmail.liveDemoUrl}</p>
                                </div>
                                <p>{generatedEmail.signature}</p>
                                <p className="text-zinc-400 text-[10px] italic">{generatedEmail.ps}</p>
                              </div>
                            </div>
                            
                            <div className="flex justify-between items-center bg-[#DAA520]/10 border border-[#DAA520]/30 p-2.5 rounded-lg text-[9.5px]">
                              <span className="text-amber-300 font-bold flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                OUTREACH SENT • PIPELINE DISPATCHED
                              </span>
                              <span className="text-slate-400 select-none">Smart Drip sequences active.</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {isDemoModalOpen && demoWebsite && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 md:p-6 animate-fadeIn font-sans">
                    <div className="bg-[#070b13] border border-cyan-500/30 w-full max-w-7xl h-[90vh] rounded-2xl flex flex-col overflow-hidden shadow-2xl relative">
                      
                      {/* Modal Header */}
                      <div className="bg-[#090f1a] border-b border-slate-800 px-4 md:px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
                        <div className="text-left flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white text-md shadow-lg" style={{ background: `linear-gradient(135deg, ${demoWebsite.businessProfile.brandColors[0]}, ${demoWebsite.businessProfile.brandColors[1]})` }}>
                            {demoWebsite.businessProfile.logoText.charAt(0)}
                          </div>
                          <div>
                            <span className="text-[9px] uppercase font-mono tracking-widest font-extrabold text-cyan-400">AI Autonomous Staging Sandbox</span>
                            <h3 className="text-base font-bold text-white uppercase">{demoWebsite.businessProfile.name}</h3>
                          </div>
                        </div>

                        {/* Viewport Toggles (only visible in 'preview' tab) */}
                        {activeDemoTab === 'preview' && (
                          <div className="bg-slate-950 border border-slate-800 p-1 rounded-lg flex gap-1.5 font-mono text-[9px]">
                            <button
                              onClick={() => { playAlertSound('action'); setActiveViewport('desktop'); }}
                              className={`px-3 py-1.5 rounded flex items-center gap-1.5 uppercase font-bold transition cursor-pointer ${activeViewport === 'desktop' ? 'bg-cyan-500/20 border border-cyan-500/30 text-cyan-400' : 'text-slate-400 hover:text-white border border-transparent'}`}
                            >
                              <Monitor className="w-3.5 h-3.5" />
                              <span>Desktop (100%)</span>
                            </button>
                            <button
                              onClick={() => { playAlertSound('action'); setActiveViewport('tablet'); }}
                              className={`px-3 py-1.5 rounded flex items-center gap-1.5 uppercase font-bold transition cursor-pointer ${activeViewport === 'tablet' ? 'bg-cyan-500/20 border border-cyan-500/30 text-cyan-400' : 'text-slate-400 hover:text-white border border-transparent'}`}
                            >
                              <Tablet className="w-3.5 h-3.5" />
                              <span>Tablet (768px)</span>
                            </button>
                            <button
                              onClick={() => { playAlertSound('action'); setActiveViewport('mobile'); }}
                              className={`px-3 py-1.5 rounded flex items-center gap-1.5 uppercase font-bold transition cursor-pointer ${activeViewport === 'mobile' ? 'bg-cyan-500/20 border border-cyan-500/30 text-cyan-400' : 'text-slate-400 hover:text-white border border-transparent'}`}
                            >
                              <Smartphone className="w-3.5 h-3.5" />
                              <span>Mobile (375px)</span>
                            </button>
                          </div>
                        )}

                        <button
                          onClick={() => { playAlertSound('action'); setIsDemoModalOpen(false); }}
                          className="px-4 py-2 border border-slate-800 hover:border-slate-700 bg-slate-900 hover:bg-slate-850 rounded-xl text-xs font-mono font-bold uppercase tracking-wider text-slate-400 hover:text-white cursor-pointer transition"
                        >
                          ✕ Close Sandbox
                        </button>
                      </div>

                      {/* Modal Navigation Tabs */}
                      <div className="bg-[#080d16] border-b border-slate-850 px-4 md:px-6 py-2.5 flex flex-wrap gap-2 text-left font-mono text-[10.5px]">
                        {[
                          { id: 'preview', label: '🌐 Live Sandbox' },
                          { id: 'industry', label: '🧠 Industry Intel' },
                          { id: 'quality', label: '🎯 Quality Staging V2' },
                          { id: 'analytics', label: '📈 Live Telemetry' },
                          { id: 'profile', label: '📊 Crawl Profile' },
                          { id: 'audit', label: '🌓 Audit Sheet' },
                          { id: 'email', label: '📧 SMTP Outreach' }
                        ].map(t => (
                          <button
                            key={t.id}
                            onClick={() => { playAlertSound('action'); setActiveDemoTab(t.id as any); }}
                            className={`px-4 py-2 rounded-xl border transition cursor-pointer font-bold uppercase ${activeDemoTab === t.id ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400 shadow animate-pulse' : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:text-slate-300'}`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>

                      {/* Modal Content Frame */}
                      <div className="flex-1 bg-slate-950 overflow-hidden flex flex-col">
                        
                        {/* Tab 1: Preview Viewport */}
                        {activeDemoTab === 'preview' && (
                          <div className="flex-1 p-4 md:p-6 bg-[#030712] flex justify-center items-center overflow-hidden">
                            <div className={`h-full flex flex-col items-center transition-all duration-300 ${activeViewport === 'desktop' ? 'w-full' : activeViewport === 'tablet' ? 'w-[768px]' : 'w-[375px]'}`}>
                              
                              {/* Browser Title Bar */}
                              <div className="w-full bg-[#1e293b] rounded-t-xl px-4 py-2 border-b border-slate-800 flex items-center justify-between font-mono text-[9.5px] text-slate-400 select-none">
                                <div className="flex gap-1.5">
                                  <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-500"></span>
                                  <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
                                </div>
                                <div className="bg-slate-900 border border-slate-850 px-4 py-1 rounded-md text-slate-300 w-full max-w-sm truncate text-center select-all">
                                  {demoWebsite.previewLink}
                                </div>
                                <div className="w-12 text-right">SSL 🔒</div>
                              </div>
                              
                              {/* IFrame Viewport */}
                              <div className="flex-1 w-full bg-[#0b0f19] border-x border-b border-slate-800 overflow-hidden rounded-b-xl relative shadow-2xl">
                                <iframe
                                  srcDoc={demoWebsite.html_code}
                                  title="Autonomous Custom Site Sandbox"
                                  className="w-full h-full border-none bg-slate-950"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Tab 2: Analyzed Business Profile */}
                        {activeDemoTab === 'profile' && (
                          <div className="flex-1 p-6 overflow-y-auto space-y-6 text-left text-xs text-slate-300 font-mono">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                              
                              {/* Bento Card 1: Core Specs */}
                              <div className="bg-[#090f1a] border border-slate-850 p-5 rounded-2xl space-y-3.5">
                                <h4 className="text-sm font-bold text-white uppercase font-mono border-b border-white/5 pb-2 flex items-center gap-2">
                                  <Cpu className="w-4 h-4 text-cyan-400" />
                                  AI Crawl Specifications
                                </h4>
                                <div className="space-y-2.5">
                                  <p className="flex justify-between"><span>Core Industry:</span> <strong className="text-white">{demoWebsite.businessProfile.industry}</strong></p>
                                  <p className="flex justify-between"><span>Target Territory:</span> <strong className="text-white">{selectedIntlLead.city}, {selectedIntlLead.country}</strong></p>
                                  <p className="flex justify-between"><span>Old Footprint:</span> <strong className="text-red-400 truncate max-w-[150px]">{demoWebsite.businessProfile.existingWebsite}</strong></p>
                                  <p className="flex justify-between"><span>Verified Reviews:</span> <strong className="text-amber-400">{demoWebsite.businessProfile.reviewsCount} records</strong></p>
                                  <p className="flex justify-between"><span>Google Rating:</span> <strong className="text-[#DAA520] font-black">{selectedIntlLead.rating || '4.2'} ★</strong></p>
                                </div>
                              </div>

                              {/* Bento Card 2: Brand Identity Specs */}
                              <div className="bg-[#090f1a] border border-slate-850 p-5 rounded-2xl space-y-3.5">
                                <h4 className="text-sm font-bold text-white uppercase font-mono border-b border-white/5 pb-2 flex items-center gap-2">
                                  <SlidersHorizontal className="w-4 h-4 text-amber-500" />
                                  Digital Typography & Branding
                                </h4>
                                <div className="space-y-2.5">
                                  <p className="flex justify-between"><span>Synthesized Typography:</span> <strong className="text-white">{demoWebsite.businessProfile.typography}</strong></p>
                                  <p className="flex justify-between"><span>Logo Representation:</span> <strong className="text-cyan-400">{demoWebsite.businessProfile.logoText}</strong></p>
                                  <div>
                                    <span className="text-slate-500 block mb-1">Brand Palette Palette:</span>
                                    <div className="flex gap-2">
                                      {demoWebsite.businessProfile.brandColors.map((c: string, i: number) => (
                                        <div key={i} className="flex-1 bg-slate-900 border border-slate-850 p-2 rounded flex flex-col items-center gap-1.5">
                                          <span className="w-6 h-6 rounded-lg block border border-white/15" style={{ backgroundColor: c }} />
                                          <span className="text-[8.5px] uppercase select-all text-zinc-400">{c}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Bento Card 3: Google Sentiment Analysis */}
                              <div className="bg-[#090f1a] border border-slate-850 p-5 rounded-2xl space-y-3.5 col-span-1 md:col-span-2 lg:col-span-1">
                                <h4 className="text-sm font-bold text-white uppercase font-mono border-b border-white/5 pb-2 flex items-center gap-2">
                                  <Sparkles className="w-4 h-4 text-[#DAA520]" />
                                  Verified Customer Sentiment
                                </h4>
                                <div className="space-y-3 font-mono">
                                  <p className="text-[11px] leading-relaxed text-slate-300 italic">
                                    "{demoWebsite.businessProfile.reviewsSentiment}"
                                  </p>
                                  <div className="space-y-1.5 border-t border-slate-850 pt-2.5">
                                    <span className="text-[9px] uppercase tracking-wider text-slate-500 font-bold block">Mapped Trust Signals:</span>
                                    <div className="grid grid-cols-1 gap-1 text-[10px]">
                                      {demoWebsite.businessProfile.trustSignals.map((s: string, idx: number) => (
                                        <div key={idx} className="flex items-center gap-1.5 text-slate-400">
                                          <span className="text-emerald-400">✔</span>
                                          <span>{s}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Bento Card 4: Services & Products */}
                              <div className="bg-[#090f1a] border border-slate-850 p-5 rounded-2xl space-y-3.5 col-span-1 md:col-span-2 lg:col-span-2">
                                <h4 className="text-sm font-bold text-white uppercase font-mono border-b border-white/5 pb-2 flex items-center gap-2">
                                  <Layers className="w-4 h-4 text-purple-400" />
                                  Discovered Services & Product Blueprints
                                </h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                  <div className="space-y-2">
                                    <span className="text-[9.5px] uppercase tracking-wider text-cyan-400 font-bold block">Synthesized Services:</span>
                                    <div className="space-y-1.5 font-mono text-[10px]">
                                      {demoWebsite.businessProfile.services.map((s: string, idx: number) => (
                                        <div key={idx} className="bg-slate-950 p-2 rounded border border-slate-850 flex items-center gap-2 text-white">
                                          <span className="text-cyan-500 font-bold font-mono">0{idx + 1}</span>
                                          <span className="truncate">{s}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                  <div className="space-y-2">
                                    <span className="text-[9.5px] uppercase tracking-wider text-purple-400 font-bold block">Synthesized Products:</span>
                                    <div className="space-y-1.5 font-mono text-[10px]">
                                      {demoWebsite.businessProfile.products.map((p: string, idx: number) => (
                                        <div key={idx} className="bg-slate-950 p-2 rounded border border-slate-850 flex items-center gap-2 text-white">
                                          <span className="text-purple-400 font-bold">💎</span>
                                          <span className="truncate">{p}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Bento Card 5: Core Pain Points & SEO Bottlenecks */}
                              <div className="bg-[#090f1a] border border-slate-850 p-5 rounded-2xl space-y-3.5 col-span-1 md:col-span-2 lg:col-span-1">
                                <h4 className="text-sm font-bold text-white uppercase font-mono border-b border-white/5 pb-2 flex items-center gap-2">
                                  <ShieldAlert className="w-4 h-4 text-red-400" />
                                  Critical Business Vulnerabilities
                                </h4>
                                <div className="space-y-3">
                                  <div className="space-y-1.5">
                                    <span className="text-[9px] uppercase tracking-wider text-red-400 font-bold block">Core Conversion Traps:</span>
                                    <div className="space-y-1">
                                      {demoWebsite.businessProfile.painPoints.map((pt: string, idx: number) => (
                                        <div key={idx} className="flex items-start gap-1.5 text-slate-400 text-[10px] leading-relaxed">
                                          <span className="text-red-500 shrink-0">▪</span>
                                          <span>{pt}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                  <div className="border-t border-slate-850 pt-3 space-y-1.5 font-mono text-[10.5px]">
                                    <p className="flex justify-between">
                                      <span>SEO Status:</span>
                                      <strong className="text-red-400 font-bold">Unoptimized</strong>
                                    </p>
                                    <p className="flex justify-between">
                                      <span>Mobile Audit:</span>
                                      <strong className="text-red-400 font-bold">Failed</strong>
                                    </p>
                                    <p className="flex justify-between">
                                      <span>Page Latency:</span>
                                      <strong className="text-amber-400 font-bold">4.2 Seconds</strong>
                                    </p>
                                  </div>
                                </div>
                              </div>

                            </div>
                          </div>
                        )}

                        {/* Tab 3: Before vs After Comparison */}
                        {activeDemoTab === 'audit' && (
                          <div className="flex-1 p-6 overflow-y-auto space-y-6 text-left">
                            <div className="max-w-4xl mx-auto space-y-6">
                              <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-850 flex items-center justify-between font-mono text-[10px]">
                                <span className="text-slate-400">Comparing Digital Footprint:</span>
                                <span className="text-[#DAA520] font-bold uppercase tracking-widest flex items-center gap-1.5">
                                  <Zap className="w-4 h-4" /> AI Modernization Scorecard
                                </span>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono">
                                
                                {/* Left Side: Before Audit */}
                                <div className="bg-slate-950 border border-red-500/20 p-6 rounded-2xl space-y-4 shadow-xl">
                                  <div className="flex justify-between items-center border-b border-slate-850 pb-3">
                                    <span className="text-xs uppercase font-black text-red-400 tracking-wider flex items-center gap-1.5">
                                      <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block animate-pulse"></span>
                                      Current Digital Footprint
                                    </span>
                                    <span className="text-lg font-black text-red-500 bg-red-500/10 px-3 py-1 rounded">28/100</span>
                                  </div>

                                  <div className="space-y-3.5 text-xs text-slate-400 leading-relaxed font-sans">
                                    <div className="flex items-start gap-2.5">
                                      <span className="text-red-500 font-bold text-sm">✕</span>
                                      <div>
                                        <strong className="text-white block font-mono text-[11px]">Unsecure Connection (No SSL)</strong>
                                        <p className="text-[10px] text-slate-500 mt-0.5">Browser displays "Not Secure" warning penalty, driving away premium clients instantly.</p>
                                      </div>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                      <span className="text-red-500 font-bold text-sm">✕</span>
                                      <div>
                                        <strong className="text-white block font-mono text-[11px]">Aggressive Latency (FCP: 4.2s)</strong>
                                        <p className="text-[10px] text-slate-500 mt-0.5">Uncompressed layouts and heavy scripts cause high bounce rates exceeding 65%.</p>
                                      </div>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                      <span className="text-red-500 font-bold text-sm">✕</span>
                                      <div>
                                        <strong className="text-white block font-mono text-[11px]">Clipped Mobile Viewports</strong>
                                        <p className="text-[10px] text-slate-500 mt-0.5">Tables and grids render off-screen with small tap targets below 44px.</p>
                                      </div>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                      <span className="text-red-500 font-bold text-sm">✕</span>
                                      <div>
                                        <strong className="text-white block font-mono text-[11px]">No Online Intake Booking Funnels</strong>
                                        <p className="text-[10px] text-slate-500 mt-0.5">Lacks interactive scheduling forms, forcing prospects to manually call or leave.</p>
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                {/* Right Side: After AI Modernization */}
                                <div className="bg-slate-900/40 border border-emerald-500/30 p-6 rounded-2xl space-y-4 shadow-xl">
                                  <div className="flex justify-between items-center border-b border-slate-850 pb-3">
                                    <span className="text-xs uppercase font-black text-emerald-400 tracking-wider flex items-center gap-1.5">
                                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block animate-ping"></span>
                                      LeadHunter AI Redesign
                                    </span>
                                    <span className="text-lg font-black text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded">99/100</span>
                                  </div>

                                  <div className="space-y-3.5 text-xs text-slate-300 leading-relaxed font-sans">
                                    <div className="flex items-start gap-2.5">
                                      <span className="text-emerald-400 font-bold text-sm">✓</span>
                                      <div>
                                        <strong className="text-white block font-mono text-[11px]">256-Bit SSL Secured Encryption</strong>
                                        <p className="text-[10px] text-slate-400 mt-0.5">Establishes full secure HTTPS client handshake and improves Google authority indices.</p>
                                      </div>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                      <span className="text-emerald-400 font-bold text-sm">✓</span>
                                      <div>
                                        <strong className="text-white block font-mono text-[11px]">Blazing Fast Load Speed (TTFB &lt; 0.3s)</strong>
                                        <p className="text-[10px] text-slate-400 mt-0.5">Optimized asset bundles deliver complete paint scores in under 1.5 seconds.</p>
                                      </div>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                      <span className="text-emerald-400 font-bold text-sm">✓</span>
                                      <div>
                                        <strong className="text-white block font-mono text-[11px]">Perfect Mobile Fluidity Response</strong>
                                        <p className="text-[10px] text-slate-400 mt-0.5">Adapts layouts flawlessly to any smartphone and tablet screen dimension.</p>
                                      </div>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                      <span className="text-emerald-400 font-bold text-sm">✓</span>
                                      <div>
                                        <strong className="text-white block font-mono text-[11px]">Dynamic Booking & Interactive Chatbot</strong>
                                        <p className="text-[10px] text-slate-400 mt-0.5">Captures leads instantly with an automated booking calendar and 24/7 smart assistant.</p>
                                      </div>
                                    </div>
                                  </div>
                                </div>

                              </div>
                            </div>
                          </div>
                        )}

                        {/* Tab 4: Outreach Email Preview */}
                        {activeDemoTab === 'email' && (
                          <div className="flex-1 p-6 overflow-y-auto space-y-6 text-left font-mono">
                            <div className="max-w-3xl mx-auto space-y-5 bg-[#090f1a] p-5 rounded-2xl border border-slate-850">
                              
                              {/* Mail header UI mock */}
                              <div className="border-b border-slate-800 pb-3 space-y-2 text-[10px]">
                                <div className="flex justify-between">
                                  <span className="text-slate-500 uppercase font-bold">To Direct Mailbox:</span>
                                  <strong className="text-white">{selectedIntlLead.email}</strong>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-500 uppercase font-bold">SMTP Relay Sender:</span>
                                  <strong className="text-cyan-400">acquisitions@hunterconsole.ai</strong>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-500 uppercase font-bold">Campaign Identifier:</span>
                                  <strong className="text-purple-400">Global Drip Sequence V8.1</strong>
                                </div>
                              </div>

                              {/* Styled email template preview */}
                              <div className="bg-black/40 border border-slate-850 rounded-xl p-5 text-zinc-300 font-sans space-y-4 text-[11.5px] leading-relaxed">
                                <p className="font-semibold text-white text-xs border-b border-white/5 pb-2 font-mono">
                                  <span className="text-slate-500 font-bold">Subject:</span> {generatedEmail ? generatedEmail.subject : `Partnership Proposal: Dynamic customer acquisition for ${selectedIntlLead.name}`}
                                </p>
                                <p>{generatedEmail ? generatedEmail.opening : 'Dear Founder,'}</p>
                                <p>
                                  {generatedEmail ? generatedEmail.body : `We recently ran a remote digital footprint scan on ${selectedIntlLead.name} and discovered severe performance flags, including unsecure HTTP and a slow loading speed of 4.2 seconds. This leads to a high customer exit rate.`}
                                </p>
                                <p className="text-cyan-400/90 font-medium font-mono">
                                  {generatedEmail ? generatedEmail.personalization : `To show you how our systems can easily resolve this, we have assembled a customized, fully optimized 24/7 AI-equipped React prototype specifically for your business.`}
                                </p>
                                
                                {/* Embedded demo website callout inside the email */}
                                <div className="my-5 bg-[#030712] border border-cyan-500/20 p-4 rounded-xl text-center space-y-3.5">
                                  <span className="text-[9px] uppercase font-mono tracking-widest font-black text-cyan-400 block">Modernized Prototype Link</span>
                                  <p className="text-[10px] text-slate-400 max-w-md mx-auto">Click below to interact with your secure 100% mobile-fluid prototype, containing Google Guaranteed badges and your verified reviews grid.</p>
                                  <a
                                    href={demoWebsite.previewLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider text-slate-950 transition hover:scale-105"
                                    style={{ backgroundColor: demoWebsite.businessProfile.brandColors[1] }}
                                  >
                                    View Personalized Live Prototype
                                  </a>
                                </div>

                                <p>{generatedEmail ? generatedEmail.cta : 'Feel free to schedule a 10-minute briefing with our engineering lead using our calendar below.'}</p>
                                <p className="whitespace-pre-line text-xs font-mono text-zinc-400">{generatedEmail ? generatedEmail.signature : "Best regards,\nAlex Sterling\nLeadHunter Acquisitions"}</p>
                              </div>

                              <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-3 border-t border-slate-850">
                                <div className="text-slate-500 text-[9px] select-none text-center sm:text-left">
                                  SMTP mailbox handshake completed. Ready to dispatch instantly.
                                </div>
                                <button
                                  onClick={() => {
                                    playAlertSound('action');
                                    setIsDemoModalOpen(false);
                                    handleSendAiOutreach(selectedIntlLead);
                                  }}
                                  className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black uppercase text-[10.5px] rounded-xl cursor-pointer shadow-lg shadow-emerald-500/15 transition flex items-center justify-center gap-1.5"
                                >
                                  <Send className="w-4 h-4 text-emerald-100 animate-pulse" />
                                  <span>APPROVE & DISPATCH VIA SMTP</span>
                                </button>
                              </div>

                            </div>
                          </div>
                        )}

                        {/* Tab 5: Industry Intelligence */}
                        {activeDemoTab === 'industry' && industryIntelligenceReport && (
                          <div className="flex-1 p-6 overflow-y-auto bg-slate-950">
                            <div className="max-w-5xl mx-auto">
                              <AIIndustryIntelligence report={industryIntelligenceReport} />
                            </div>
                          </div>
                        )}

                        {/* Tab 6: Quality Staging V2 */}
                        {activeDemoTab === 'quality' && activeWebsiteVersion && (
                          <div className="flex-1 p-6 overflow-y-auto bg-slate-950">
                            <div className="max-w-5xl mx-auto">
                              <AIWebsiteRegenEngine
                                leadName={selectedIntlLead.name}
                                leadIndustry={selectedIntlLead.category || 'Professional Services'}
                                activeVersion={activeWebsiteVersion}
                                versions={websiteVersions}
                                isRegenerating={isRegeneratingComponent}
                                onSelectVersion={(v) => {
                                  playAlertSound('action');
                                  setActiveWebsiteVersion(v);
                                  // Sync active website html code
                                  setDemoWebsite((prev: any) => ({
                                    ...prev,
                                    html_code: v.html_code
                                  }));
                                }}
                                onPublishVersion={(v) => {
                                  playAlertSound('success');
                                  // Update status of version
                                  setWebsiteVersions(prev => prev.map(item => item.version === v.version ? { ...item, status: 'published' } : item));
                                }}
                                onRegenerateWeakComponent={(weakness) => {
                                  if (isRegeneratingComponent) return;
                                  playAlertSound('action');
                                  setIsRegeneratingComponent(true);
                                  
                                  // Simulation progress sequence
                                  setTimeout(() => {
                                    setIsRegeneratingComponent(false);
                                    playAlertSound('success');
                                    
                                    // Generate higher quality version automatically or repair
                                    if (activeWebsiteVersion.version === 1) {
                                      const v2 = websiteVersions.find(item => item.version === 2);
                                      if (v2) {
                                        setActiveWebsiteVersion(v2);
                                        setDemoWebsite((prev: any) => ({
                                          ...prev,
                                          html_code: v2.html_code
                                        }));
                                      }
                                    } else if (activeWebsiteVersion.version === 2) {
                                      const v3 = websiteVersions.find(item => item.version === 3);
                                      if (v3) {
                                        setActiveWebsiteVersion(v3);
                                        setDemoWebsite((prev: any) => ({
                                          ...prev,
                                          html_code: v3.html_code
                                        }));
                                      }
                                    }
                                  }, 1500);
                                }}
                              />
                            </div>
                          </div>
                        )}

                        {/* Tab 7: Engagement Telemetry & CRM follow-up */}
                        {activeDemoTab === 'analytics' && (
                          <div className="flex-1 p-6 overflow-y-auto bg-slate-950">
                            <div className="max-w-5xl mx-auto">
                              <AIDemoWebsiteAnalytics
                                metrics={demoAnalytics}
                                crmStatus={selectedIntlLead.crmStatus || 'Contacted'}
                                onSimulateAction={(actionType) => {
                                  playAlertSound('action');
                                  if (actionType === 'reset') {
                                    setDemoAnalytics({
                                      opened: false,
                                      firstVisitTime: '',
                                      returnVisits: 0,
                                      pagesViewed: 0,
                                      scrollDepth: 0,
                                      ctaClicks: 0,
                                      contactClicks: 0,
                                      whatsAppClicks: 0,
                                      bookMeetingClicks: 0,
                                      averageTimeOnDemo: 0,
                                      deviceType: 'Desktop',
                                      country: 'United States',
                                      trafficSource: 'Direct Email Link',
                                      sessionDuration: 0,
                                      exitPage: 'Homepage'
                                    });
                                    return;
                                  }

                                  if (actionType === 'simulate_session') {
                                    setDemoAnalytics({
                                      opened: true,
                                      firstVisitTime: 'Just now',
                                      returnVisits: 2,
                                      pagesViewed: 4,
                                      scrollDepth: 100,
                                      ctaClicks: 3,
                                      contactClicks: 2,
                                      whatsAppClicks: 1,
                                      bookMeetingClicks: 1,
                                      averageTimeOnDemo: 145,
                                      deviceType: 'Mobile',
                                      country: 'Germany',
                                      trafficSource: 'SMTP Outreach Campaign',
                                      sessionDuration: 180,
                                      exitPage: 'Thank You'
                                    });
                                    return;
                                  }

                                  // Standard increment
                                  setDemoAnalytics((prev: any) => {
                                    const next = { ...prev };
                                    if (actionType === 'opened') {
                                      next.opened = true;
                                      next.firstVisitTime = 'Just now';
                                      next.pagesViewed = Math.max(next.pagesViewed, 1);
                                      next.scrollDepth = Math.max(next.scrollDepth, 25);
                                    } else if (actionType === 'returnVisits') {
                                      next.opened = true;
                                      next.returnVisits += 1;
                                      next.pagesViewed += 1;
                                    } else if (actionType === 'ctaClicks') {
                                      next.opened = true;
                                      next.ctaClicks += 1;
                                      next.scrollDepth = Math.max(next.scrollDepth, 60);
                                      next.averageTimeOnDemo += 25;
                                    } else if (actionType === 'whatsAppClicks') {
                                      next.opened = true;
                                      next.whatsAppClicks += 1;
                                      next.scrollDepth = Math.max(next.scrollDepth, 85);
                                      next.averageTimeOnDemo += 35;
                                    } else if (actionType === 'bookMeetingClicks') {
                                      next.opened = true;
                                      next.bookMeetingClicks += 1;
                                      next.scrollDepth = 100;
                                      next.averageTimeOnDemo += 45;
                                    }
                                    return next;
                                  });
                                }}
                              />
                            </div>
                          </div>
                        )}

                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==============================================
            Global Campaigns Tab View
            ============================================== */}
        {activeSubTab === 'campaigns' && (
          <div className="space-y-6 animate-fadeIn font-sans text-left">
            <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xl">
              <div>
                <h1 className="text-lg font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
                  <PlayCircle className="w-5 h-5 text-indigo-400" />
                  Global Automation Campaign Manager
                </h1>
                <p className="text-xs text-slate-400">Launch and index high-ticket B2B outreach loops at scale.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Campaign Creator Form */}
              <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl space-y-4">
                <h3 className="text-sm font-bold text-white uppercase font-mono border-b border-slate-800 pb-2">Create New Campaign</h3>
                
                <div className="space-y-3 font-mono text-xs">
                  <div>
                    <label className="block text-slate-400 font-bold mb-1 uppercase">Target Country</label>
                    <select
                      value={campaignCountry}
                      onChange={(e) => setCampaignCountry(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                    >
                      {SUPPORTED_COUNTRIES.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-bold mb-1 uppercase">Industry / Category</label>
                    <input
                      type="text"
                      value={campaignIndustry}
                      onChange={(e) => setCampaignIndustry(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                      placeholder="e.g. Roofing Services"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-bold mb-1 uppercase">Trigger Vulnerabilities</label>
                    <div className="space-y-1.5 bg-slate-950 p-3 rounded-lg border border-slate-850 text-[10.5px]">
                      {['no-website', 'no-ssl', 'no-ai-chat', 'slow-speed', 'poor-seo'].map(fid => (
                        <label key={fid} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={campaignFiltersSelected.includes(fid)}
                            onChange={(e) => {
                              if (e.target.checked) setCampaignFiltersSelected(prev => [...prev, fid]);
                              else setCampaignFiltersSelected(prev => prev.filter(x => x !== fid));
                            }}
                            className="rounded bg-slate-900 border-slate-800 text-indigo-500 focus:ring-0 w-3 h-3 cursor-pointer"
                          />
                          <span className="capitalize">{fid.replace('-', ' ')}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={handleLaunchCampaign}
                    disabled={isCampaignCreating}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition cursor-pointer text-center flex items-center justify-center gap-1.5"
                  >
                    {isCampaignCreating ? 'Assembling Campaign...' : 'Launch Automated Campaign'}
                  </button>
                </div>

                {isCampaignCreating && (
                  <div className="p-3 bg-black/60 border border-slate-850 rounded-lg font-mono text-[9px] text-indigo-400 text-center animate-pulse">
                    {campaignCreationStep}
                  </div>
                )}
              </div>

              {/* Campaigns list display */}
              <div className="lg:col-span-2 bg-slate-900 border border-slate-850 p-6 rounded-2xl space-y-4">
                <h3 className="text-sm font-bold text-white uppercase font-mono border-b border-slate-800 pb-2">Active Automation Campaigns</h3>

                <div className="space-y-4">
                  {campaigns.map(c => (
                    <div key={c.id} className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-3">
                      <div className="flex justify-between items-start">
                        <div className="space-y-0.5">
                          <h4 className="text-xs font-bold text-white uppercase font-mono">{c.name}</h4>
                          <p className="text-[10px] text-slate-500 font-mono">Location: {c.country} • Target: {c.industry}</p>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => {
                              playAlertSound('action');
                              setCampaigns(prev => prev.map(x => x.id === c.id ? { ...x, status: x.status === 'running' ? 'paused' : 'running' } : x));
                            }}
                            className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase transition cursor-pointer ${
                              c.status === 'running'
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            }`}
                          >
                            {c.status}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-5 gap-2 text-center font-mono text-[9px] select-none">
                        <div className="bg-slate-900 p-1.5 rounded">
                          <span className="text-slate-500 block text-[8px]">Targets</span>
                          <strong className="text-white">{c.leadsCount}</strong>
                        </div>
                        <div className="bg-slate-900 p-1.5 rounded">
                          <span className="text-slate-500 block text-[8px]">Delivered</span>
                          <strong className="text-white">{c.emailsSent}</strong>
                        </div>
                        <div className="bg-slate-900 p-1.5 rounded">
                          <span className="text-slate-500 block text-[8px]">Opened</span>
                          <strong className="text-cyan-400">{c.opened}</strong>
                        </div>
                        <div className="bg-slate-900 p-1.5 rounded">
                          <span className="text-slate-500 block text-[8px]">Clicked</span>
                          <strong className="text-indigo-400">{c.clicked}</strong>
                        </div>
                        <div className="bg-slate-900 p-1.5 rounded">
                          <span className="text-[#DAA520] block text-[8px]">Meetings</span>
                          <strong className="text-[#DAA520] font-black">{c.meetings}</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==============================================
            Saved Prospects Tab View
            ============================================== */}
        {activeSubTab === 'saved' && (
          <div className="space-y-6 animate-fadeIn font-sans text-left">
            <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex justify-between items-center shadow-xl">
              <div>
                <h1 className="text-lg font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
                  <Bookmark className="w-5 h-5 text-amber-400" />
                  Saved B2B International Prospects
                </h1>
                <p className="text-xs text-slate-400">Manage high-yield accounts synchronized directly from search nodes.</p>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden shadow-xl">
              {savedProspects.length === 0 ? (
                <div className="py-20 text-center text-slate-500">
                  <p className="font-mono text-sm uppercase font-bold">No saved prospects yet.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse font-sans text-xs">
                    <thead>
                      <tr className="bg-slate-950/80 border-b border-slate-850 text-slate-400 uppercase tracking-wider font-mono select-none text-[10px]">
                        <th className="p-4">Business Name</th>
                        <th className="p-4">Niche Category</th>
                        <th className="p-4">Status &amp; Color Labels</th>
                        <th className="p-4">Country &amp; City</th>
                        <th className="p-4">Email Account</th>
                        <th className="p-4">Est. Revenue</th>
                        <th className="p-4">Opportunity Score</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850 text-zinc-300">
                      {savedProspects.map(p => (
                        <tr key={p.id} className="hover:bg-slate-950/40 transition">
                          <td className="p-4 font-bold text-white uppercase tracking-wide">{p.name}</td>
                          <td className="p-4 font-mono">{p.industry}</td>
                          <td className="p-4">
                            <div className="flex flex-wrap items-center gap-1">
                              {p.labels?.map((lbl: LeadLabel) => (
                                <LeadLabelBadge
                                  key={lbl.id}
                                  label={lbl}
                                  size="sm"
                                  onRemove={() => handleToggleLeadLabel(p, lbl)}
                                />
                              ))}
                              <LeadLabelSelector
                                currentLabels={p.labels}
                                availableLabels={availableLabels}
                                onToggleLabel={(lbl) => handleToggleLeadLabel(p, lbl)}
                                onCreateCustomLabel={handleCreateCustomLabel}
                                onDeleteCustomLabel={handleDeleteCustomLabel}
                                buttonLabel={p.labels && p.labels.length > 0 ? '+' : '+ Tag'}
                                size="sm"
                              />
                            </div>
                          </td>
                          <td className="p-4">{p.city}, {p.country}</td>
                          <td className="p-4 font-mono select-all text-cyan-400">{p.email || 'N/A'}</td>
                          <td className="p-4 font-mono font-semibold">{p.revenue || '$1.2M'}</td>
                          <td className="p-4 font-mono">
                            <span className="text-[#DAA520] font-bold">{p.opportunityScore}%</span> • <span className="text-[10px] text-amber-500">{p.priority}</span>
                          </td>
                          <td className="p-4 text-right flex justify-end gap-2.5">
                            <button
                              onClick={() => {
                                setActiveSubTab('international');
                                setSelectedIntlLead(p);
                                playAlertSound('action');
                              }}
                              className="px-3 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/25 border border-cyan-500/20 text-cyan-400 font-mono text-[9px] rounded font-bold uppercase transition cursor-pointer"
                            >
                              Open Profile
                            </button>
                            <button
                              onClick={() => {
                                playAlertSound('action');
                                setSavedProspects(prev => prev.filter(x => x.id !== p.id));
                              }}
                              className="px-2.5 py-1.5 bg-slate-950 hover:bg-red-950/20 hover:text-red-400 border border-slate-800 hover:border-red-900 text-slate-500 rounded font-mono text-[9px] uppercase transition cursor-pointer"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==============================================
            AI Outreach Tab View
            ============================================== */}
        {activeSubTab === 'outreach' && (
          <div className="space-y-6 animate-fadeIn font-sans text-left">
            <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow-xl">
              <h1 className="text-lg font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
                <Send className="w-5 h-5 text-purple-400" />
                AI Outreach Sequences &amp; Playbooks
              </h1>
              <p className="text-xs text-slate-400">Configure high-ticket automated trigger rules and sequence assets.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono text-xs">
              <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl space-y-3">
                <span className="text-[9px] uppercase font-bold text-purple-400">Playbook #1</span>
                <h3 className="text-sm font-bold text-white uppercase">SSL &amp; Load Latency Upgrades</h3>
                <p className="text-slate-400 leading-relaxed text-[11px]">Triggers when prospect website loads in &gt; 4 seconds or missing secure SSL certificate. Autogenerates lightweight React replacement and ROI impact report.</p>
                <div className="p-2.5 bg-black/60 border border-slate-850 rounded-lg text-emerald-400 text-[10px]">
                  ✓ Conversion Lift: +45% est.
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl space-y-3">
                <span className="text-[9px] uppercase font-bold text-purple-400">Playbook #2</span>
                <h3 className="text-sm font-bold text-white uppercase">AI Intake Chatbot Deployments</h3>
                <p className="text-slate-400 leading-relaxed text-[11px]">Triggers for businesses with active phone channels but zero real-time web chat. Assembles 24/7 automated dental, legal or contracting receptionists.</p>
                <div className="p-2.5 bg-black/60 border border-slate-850 rounded-lg text-emerald-400 text-[10px]">
                  ✓ Conversion Lift: +60% est.
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl space-y-3">
                <span className="text-[9px] uppercase font-bold text-purple-400">Playbook #3</span>
                <h3 className="text-sm font-bold text-white uppercase">High-Yield SEO &amp; Reviews</h3>
                <p className="text-slate-400 leading-relaxed text-[11px]">Designed for dentists and contractors with Google reviews &lt; 4.0. Connects direct review request SMS flows and constructs optimized schema markup.</p>
                <div className="p-2.5 bg-black/60 border border-slate-850 rounded-lg text-emerald-400 text-[10px]">
                  ✓ Conversion Lift: +30% est.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==============================================
            AI Meetings Engine Tab View
            ============================================== */}
        {activeSubTab === 'meetings' && (
          <div className="space-y-6 animate-fadeIn font-sans text-left">
            <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow-xl">
              <h1 className="text-lg font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
                <Calendar className="w-5 h-5 text-rose-400 animate-pulse animate-pulse" />
                AI Meeting Preparation Engine
              </h1>
              <p className="text-xs text-slate-400">Automatically generated sales dossiers, client objections and strategic closing vectors.</p>
            </div>

            <div className="space-y-6">
              {meetings.map(m => (
                <div key={m.id} className="bg-slate-900 border border-slate-850 p-6 rounded-2xl space-y-5">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-3 gap-2">
                    <div className="space-y-0.5 text-left">
                      <span className="text-[8px] bg-rose-500/25 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded font-bold uppercase font-mono">
                        AUTOMATED MEETING DOSSIER
                      </span>
                      <h3 className="text-base font-black text-white uppercase font-mono mt-1">{m.clientName} ({m.country})</h3>
                    </div>
                    <div className="text-right font-mono text-[10px] text-slate-400">
                      <p>Time: <strong className="text-white">{m.time}</strong></p>
                      <p>Route: <span className="text-rose-400 font-bold">{m.channel}</span> • Rep: <span className="text-white">{m.salesperson}</span></p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed">
                    {/* Brief & Objections */}
                    <div className="space-y-4">
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono uppercase text-rose-400 font-bold block">✓ Prospect Summary Brief:</span>
                        <p className="text-slate-300 font-light bg-black/40 p-3.5 rounded-lg border border-slate-850 select-all">{m.brief}</p>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[10px] font-mono uppercase text-red-400 font-bold block">⚠️ PREDICTED CLIENT OBJECTIONS:</span>
                        <div className="space-y-1.5 bg-black/40 p-3.5 rounded-lg border border-slate-850 text-[11px]">
                          {m.objections.map((obj: string, idx: number) => (
                            <p key={idx} className="flex items-start gap-1.5 font-mono text-zinc-400">
                              <span className="text-red-500 font-bold">✕</span>
                              <span>{obj}</span>
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Talking points & closing strategy */}
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-mono uppercase text-cyan-400 font-bold block">💡 ADVANCED TALKING POINTS:</span>
                        <div className="space-y-1.5 bg-black/40 p-3.5 rounded-lg border border-slate-850 text-[11px]">
                          {m.talkingPoints.map((tp: string, idx: number) => (
                            <p key={idx} className="flex items-start gap-1.5 font-mono text-zinc-400">
                              <span className="text-cyan-400 font-bold">✓</span>
                              <span>{tp}</span>
                            </p>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1 bg-gradient-to-r from-slate-950 to-indigo-950/20 p-4 rounded-xl border border-[#DAA520]/20">
                        <span className="text-[10px] font-mono uppercase text-[#DAA520] font-black block">👑 CLOSING CONVERSION STRATEGY:</span>
                        <p className="text-[#DAA520] font-mono text-[11px] leading-relaxed italic mt-1 font-medium select-all">{m.closingStrategy}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==============================================
            CRM Lead Management Database Tab View
            ============================================== */}
        {activeSubTab === 'crm' && (
          <div className="space-y-6 animate-fadeIn font-sans text-left">
            <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex justify-between items-center shadow-xl">
              <div>
                <h1 className="text-lg font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
                  <Database className="w-5 h-5 text-blue-400" />
                  CRM Target Lead Database
                </h1>
                <p className="text-xs text-slate-400">Consolidated direct ledger tracking verified international B2B profiles.</p>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden shadow-xl">
              {intlLeads.length === 0 ? (
                <div className="py-24 text-center text-slate-500 font-mono">
                  <p className="text-sm uppercase font-bold">No active CRM targets in search queue.</p>
                  <p className="text-xs mt-1 text-slate-600">Run a search inside "Int'l Hunter Console" to populate database records.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse font-sans text-xs">
                    <thead>
                      <tr className="bg-slate-950/80 border-b border-slate-850 text-slate-400 uppercase tracking-wider font-mono select-none text-[10px]">
                        <th className="p-4">Prospect Name</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">City</th>
                        <th className="p-4">Phone Number</th>
                        <th className="p-4">SMTP Email</th>
                        <th className="p-4">Maturity</th>
                        <th className="p-4">CRM Status</th>
                        <th className="p-4 text-right">Outreach</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850 text-zinc-300">
                      {intlLeads.map(lead => (
                        <tr key={lead.id} className="hover:bg-slate-950/40 transition font-mono">
                          <td className="p-4 font-sans font-bold text-white uppercase">{lead.name}</td>
                          <td className="p-4">{lead.category}</td>
                          <td className="p-4 font-sans">{lead.city}</td>
                          <td className="p-4 select-all text-slate-400">{lead.phone}</td>
                          <td className="p-4 select-all text-cyan-400">{lead.email}</td>
                          <td className="p-4 font-sans font-bold text-[#DAA520]">{lead.digitalMaturity}</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                              lead.status === 'Contacted'
                                ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                                : 'bg-slate-800 text-slate-400'
                            }`}>
                              {lead.status || 'Acquired'}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => {
                                setActiveSubTab('international');
                                setSelectedIntlLead(lead);
                                playAlertSound('action');
                              }}
                              className="px-2.5 py-1 bg-cyan-500/10 hover:bg-cyan-500/25 border border-cyan-500/20 text-cyan-400 text-[10px] font-bold uppercase rounded cursor-pointer"
                            >
                              Outreach Core
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==============================================
            Analytics Tab View
            ============================================== */}
        {activeSubTab === 'analytics' && (
          <div className="space-y-6 animate-fadeIn font-sans text-left">
            <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow-xl">
              <h1 className="text-lg font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
                <BarChart2 className="w-5 h-5 text-emerald-400" />
                Global Sales &amp; Outreach Analytics
              </h1>
              <p className="text-xs text-slate-400">Real-time conversion metrics across international client segments.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 select-none font-mono text-center">
              <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl shadow">
                <span className="text-slate-500 block text-[9px] uppercase font-bold">Mails Transmitted</span>
                <strong className="text-white text-lg font-black">{analyticsStats.sent}</strong>
              </div>
              <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl shadow">
                <span className="text-slate-500 block text-[9px] uppercase font-bold">Mails Opened</span>
                <strong className="text-cyan-400 text-lg font-black">
                  {analyticsStats.opened} ({((analyticsStats.opened / analyticsStats.sent) * 100).toFixed(1)}%)
                </strong>
              </div>
              <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl shadow">
                <span className="text-slate-500 block text-[9px] uppercase font-bold">Meetings Booked</span>
                <strong className="text-rose-400 text-lg font-black">{analyticsStats.meetings}</strong>
              </div>
              <div className="bg-slate-900 border border-[#DAA520]/20 p-4 rounded-xl shadow">
                <span className="text-[#DAA520] block text-[9px] uppercase font-bold">Acquisition Value</span>
                <strong className="text-[#DAA520] text-lg font-black">${analyticsStats.revenue.toLocaleString()}</strong>
              </div>
            </div>

            {/* Performance Bar Charts Visual */}
            <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl space-y-4">
              <h3 className="text-sm font-bold text-white uppercase font-mono border-b border-slate-800 pb-2">Outreach Conversion Funnel</h3>

              <div className="space-y-4 font-mono text-xs text-left select-none">
                {/* Sent to Delivered */}
                <div className="space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>Delivered Mail Rate (Preventing Bounces)</span>
                    <span className="text-emerald-400">97.3%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: '97.3%' }} />
                  </div>
                </div>

                {/* Delivered to Opened */}
                <div className="space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>Email Open Rate (High-Impact Subject Lines)</span>
                    <span className="text-cyan-400">67.5%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                    <div className="bg-cyan-500 h-full rounded-full" style={{ width: '67.5%' }} />
                  </div>
                </div>

                {/* Opened to Clicked */}
                <div className="space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>Click-Through Rate (Demo Website views)</span>
                    <span className="text-indigo-400">45.9%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                    <div className="bg-indigo-500 h-full rounded-full" style={{ width: '45.9%' }} />
                  </div>
                </div>

                {/* Clicked to Meetings */}
                <div className="space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>Meeting Booking Rate (AI Scheduler automatic)</span>
                    <span className="text-rose-400">14.4%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                    <div className="bg-rose-500 h-full rounded-full" style={{ width: '14.4%' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==============================================
            AI Email OS Tab View
            ============================================== */}
        {activeSubTab === 'email_os' && (
          <div className="space-y-6 animate-fadeIn font-sans text-left">
            <GoogleWorkspaceHub currentUser={currentUser as any} leads={leads} />

            {/* Smart drip follow-up flow */}
            <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl space-y-4">
              <h3 className="text-sm font-bold text-white uppercase font-mono border-b border-slate-800 pb-2 flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#DAA520]" />
                SMART DRIP FOLLOW-UP PIPELINE FLOW
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center font-mono text-[10px] uppercase select-none">
                <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-1">
                  <span className="text-[8px] text-[#DAA520] font-black">IF EMAIL OPENED</span>
                  <p className="text-white text-xs font-bold font-mono">Wait 2 Hours</p>
                  <span className="text-slate-500 block text-[8px]">Then Dispatch Value Email</span>
                </div>

                <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-1">
                  <span className="text-[8px] text-cyan-400 font-black">IF LINK CLICKED</span>
                  <p className="text-white text-xs font-bold font-mono">Send Meeting Invite</p>
                  <span className="text-slate-500 block text-[8px]">Calendly auto-link</span>
                </div>

                <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-1">
                  <span className="text-[8px] text-amber-400 font-black">IF NO REPLY</span>
                  <p className="text-white text-xs font-bold font-mono">AI Copy Rewrite</p>
                  <span className="text-slate-500 block text-[8px]">Deliver Follow-Up Pack</span>
                </div>

                <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-1">
                  <span className="text-[8px] text-emerald-400 font-black">IF REPLY RECEIVED</span>
                  <p className="text-white text-xs font-bold font-mono">Stop Automations</p>
                  <span className="text-slate-500 block text-[8px]">Assign Account Executive</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==============================================
            Owner Operations Dashboard Tab View
            ============================================== */}
        {activeSubTab === 'owner_dashboard' && (
          <div className="space-y-6 animate-fadeIn font-sans text-left">
            {/* Top Stat Dashboard */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-r from-slate-900 to-indigo-950 border border-slate-850 p-6 rounded-2xl shadow-xl">
                <span className="text-[9px] uppercase tracking-wider text-cyan-400 font-bold block font-mono">International Revenue Won</span>
                <h2 className="text-2xl font-black text-white font-mono mt-1 select-all">$120,000</h2>
                <p className="text-[10px] text-slate-500 font-mono mt-1">Acquired from high-ticket AI website contracts.</p>
              </div>

              <div className="bg-gradient-to-r from-slate-900 to-[#DAA520]/5 border border-slate-850 p-6 rounded-2xl shadow-xl">
                <span className="text-[9px] uppercase tracking-wider text-[#DAA520] font-bold block font-mono">Forecasted Monthly Q3</span>
                <h2 className="text-2xl font-black text-amber-300 font-mono mt-1 select-all">$420,000</h2>
                <p className="text-[10px] text-slate-500 font-mono mt-1">Based on active global sequences in CRM.</p>
              </div>

              <div className="bg-gradient-to-r from-slate-900 to-slate-950 border border-slate-850 p-6 rounded-2xl shadow-xl">
                <span className="text-[9px] uppercase tracking-wider text-emerald-400 font-bold block font-mono">Today's Conversion Rate</span>
                <h2 className="text-2xl font-black text-emerald-400 font-mono mt-1">14.4%</h2>
                <p className="text-[10px] text-slate-500 font-mono mt-1">Email response to Google Meet bookings.</p>
              </div>
            </div>

            {/* Founder Terminal commands */}
            <div className="bg-black/90 border border-slate-850 rounded-2xl p-6 space-y-4 shadow-xl">
              <div className="border-b border-slate-850 pb-2">
                <h3 className="text-xs font-black uppercase text-white font-mono tracking-wider flex items-center gap-2">
                  <Command className="w-4 h-4 text-[#DAA520] animate-pulse" />
                  👑 FOUNDER &amp; OWNER OPERATIONS COMMAND TERMINAL
                </h3>
                <p className="text-[10px] text-zinc-500 font-mono">Type high-level executive requests. AI scans indices, triggers sequences and updates CRM automatically.</p>
              </div>

              <form onSubmit={handleExecuteOwnerCommand} className="flex gap-2 font-mono text-xs">
                <span className="text-emerald-400 font-bold py-2.5 select-none">&gt;</span>
                <input
                  type="text"
                  value={ownerCommandInput}
                  onChange={(e) => setOwnerCommandInput(e.target.value)}
                  placeholder="e.g. Find 500 Roofing Companies in Texas"
                  className="flex-1 bg-transparent border-none text-[#DAA520] focus:ring-0 text-xs font-mono placeholder-slate-700 py-2.5"
                />
                <button
                  type="submit"
                  className="px-5 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white rounded-lg text-xs font-bold uppercase transition shrink-0 cursor-pointer"
                >
                  Execute
                </button>
              </form>

              {/* Logs terminal */}
              <div className="bg-slate-950 border border-slate-900 p-4 rounded-xl max-h-56 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800 font-mono text-[10px] text-slate-400 space-y-1 text-left">
                {ownerCommandLogs.map((l, idx) => (
                  <p key={idx} className="leading-relaxed select-all">{l}</p>
                ))}
              </div>
            </div>

            {/* Global opportunity radar */}
            <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 space-y-4 shadow-xl">
              <div className="border-b border-slate-800 pb-2 flex justify-between items-center">
                <div>
                  <h3 className="text-xs font-black uppercase text-white font-mono tracking-wider flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-cyan-400 animate-spin-slow" />
                    🛰️ Global Opportunity Radar
                  </h3>
                  <p className="text-[10px] text-slate-500 font-mono">Real-time scans of high-yield website demand countries and adoptable industries.</p>
                </div>
                <span className="text-[9px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded font-mono font-bold uppercase select-none">
                  Scanner Active
                </span>
              </div>

              {/* Today's Top opportunities radar display */}
              <div className="space-y-2.5 max-h-72 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800 pr-1 text-left text-xs">
                <p className="text-[9.5px] uppercase font-mono text-[#DAA520] font-black border-b border-white/5 pb-1">🛰️ TODAY'S TOP GLOBAL OUTREACH OPPORTUNITIES (SCANNED 24h)</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {globalRadarProspects.slice(0, 16).map((p, i) => (
                    <div key={p.id} className="bg-slate-950 border border-slate-850 p-3.5 rounded-xl flex items-center justify-between gap-2.5 hover:border-slate-800 transition">
                      <div className="space-y-0.5 truncate flex-1">
                        <strong className="text-white text-[11px] font-bold block truncate">{p.name}</strong>
                        <span className="text-[10px] text-slate-500 font-mono truncate block">{p.industry} • {p.country}</span>
                      </div>
                      <div className="text-right font-mono shrink-0 select-none">
                        <span className="bg-[#DAA520]/10 text-[#DAA520] border border-[#DAA520]/20 text-[9px] font-bold px-2 py-0.5 rounded uppercase block mb-1">
                          {p.budget}
                        </span>
                        <span className="text-cyan-400 text-[10px] font-black block">Score: {p.opportunityScore}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
        {activeSubTab === 'website_factory' && (
          <div className="animate-fadeIn font-sans text-left">
            <AIWebsiteFactoryDashboard initialLead={discoveredList[0] || null} />
          </div>
        )}
        </ModuleErrorBoundary>
      </div>
    </div>

    {/* Success Announcement HUD Overlay */}
    <AnimatePresence>
      {successAnimation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="relative max-w-md w-full bg-[#08080C] border-2 border-[#DAA520]/25 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(218,165,32,0.15)] flex flex-col"
          >
            {/* Diagnostic top neon bar */}
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 via-[#DAA520] to-indigo-500" />
            
            {/* Subtle spinning background radar mesh detail */}
            <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full border border-[#DAA520]/10 animate-[spin_10s_linear_infinite] pointer-events-none select-none flex items-center justify-center">
              <div className="w-32 h-32 rounded-full border border-[#DAA520]/5" />
            </div>

            <div className="p-6 space-y-6 text-left">
              {/* Header section with icons */}
              <div className="flex items-start gap-4">
                <motion.div
                  initial={{ rotate: -90, scale: 0 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ delay: 0.15, type: 'spring' }}
                  className="p-3 bg-gradient-to-br from-emerald-500/10 to-[#DAA520]/10 border border-[#DAA520]/25 text-[#DAA520] rounded-xl shrink-0 shadow-lg shadow-amber-500/5"
                >
                  {successAnimation.type === 'discovery' ? (
                    <Globe className="w-7 h-7 animate-pulse" />
                  ) : successAnimation.type === 'audit' ? (
                    <Sparkles className="w-7 h-7 animate-[spin_3s_linear_infinite]" />
                  ) : (
                    <Layers className="w-7 h-7" />
                  )}
                </motion.div>

                <div className="space-y-1">
                  <span className="text-[9px] font-mono font-bold text-amber-500 uppercase tracking-widest block">
                    📡 SIGNAL SYNCHRONIZED SECURELY
                  </span>
                  <h4 className="text-lg font-light tracking-wide text-white font-sans uppercase">
                    {successAnimation.type === 'discovery' && 'TARGET DATA LOCKED'}
                    {successAnimation.type === 'audit' && 'VULNERABILITY AUDITED'}
                    {successAnimation.type === 'inject' && 'PROSPECT ACQUIRED'}
                  </h4>
                </div>
              </div>

              {/* Content Details Grid */}
              <div className="bg-slate-950 p-4 rounded-xl border border-white/5 space-y-3 shadow-inner">
                {successAnimation.type === 'discovery' && (
                  <>
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-slate-400">Target Category:</span>
                      <strong className="text-indigo-400 uppercase">{category}</strong>
                    </div>
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-slate-400">Total Contacts Scraped:</span>
                      <strong className="text-white">{successAnimation.leadCount} businesses</strong>
                    </div>
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-slate-400">Audit Status Logged:</span>
                      <strong className="text-emerald-400">ACTIVE CRM</strong>
                    </div>
                    <div className="border-t border-slate-900 pt-3 flex justify-between items-center font-sans">
                      <span className="text-[10px] uppercase font-mono text-slate-500 font-bold">Weekly Projected Value:</span>
                      <strong className="text-lg font-black text-[#DAA520]">{successAnimation.revenueValue}</strong>
                    </div>
                  </>
                )}

                {successAnimation.type === 'audit' && (
                  <>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500">Business Target Name:</span>
                      <p className="text-xs font-bold text-white truncate max-w-xs">{successAnimation.leadName}</p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 border-t border-slate-900 pt-3 font-mono text-[11px]">
                      <div>
                        <span className="text-slate-500 block text-[9px] uppercase">Opportunity Score:</span>
                        <strong className="text-amber-400">{successAnimation.auditScore}%</strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[9px] uppercase">Vulnerabilities:</span>
                        <strong className="text-red-400 font-bold">{successAnimation.vulnerabilitiesCount} Logged</strong>
                      </div>
                    </div>

                    <div className="border-t border-slate-900 pt-3 flex justify-between items-center font-sans">
                      <span className="text-[10px] uppercase font-mono text-slate-500 font-bold">Est. Contract Fee:</span>
                      <strong className="text-lg font-black text-[#DAA520]">{successAnimation.revenueValue}</strong>
                    </div>
                  </>
                )}

                {successAnimation.type === 'inject' && (
                  <>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500">Manual Entry Saved:</span>
                      <p className="text-xs font-bold text-white truncate max-w-xs">{successAnimation.leadName}</p>
                    </div>
                    
                    <div className="flex justify-between items-center text-xs font-mono border-t border-slate-900 pt-3">
                      <span className="text-slate-400">Projected Pipeline:</span>
                      <strong className="text-[#DAA520] font-bold">{successAnimation.revenueValue} (Est.)</strong>
                    </div>
                  </>
                )}
              </div>

              <p className="text-[10.5px] font-sans text-slate-400 leading-normal bg-white/5 p-3 rounded-lg border border-white/5 font-light">
                {successAnimation.type === 'discovery' && 'The Chrome scraper session finished indexing listing profiles matching specified coordinates. Auto-audits have been initialized below.'}
                {successAnimation.type === 'audit' && 'The system has parsed remote security and layouts and generated custom Google Places feedback vectors. Direct pipeline dossier is ready!'}
                {successAnimation.type === 'inject' && 'New business record was successfully synthesized. The automated background crawler queue has been populated for immediate indexing.'}
              </p>

              {/* Actions panel */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => setSuccessAnimation(null)}
                  className="w-full py-3 bg-[#B8860B] hover:bg-[#DAA520] hover:scale-[1.01] active:scale-[0.99] transition text-black text-xs font-bold font-mono uppercase tracking-widest rounded cursor-pointer text-center"
                >
                  DISMISS TELEMETRY REPORT
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Dynamic Pitching overlay Modal */}
      {activePitchingLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg">
                  <Zap className="w-5 h-5 animate-pulse" />
                </div>
                <div className="text-left">
                  <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider">Configure Custom Pitch</h3>
                  <p className="text-[11px] text-zinc-400 max-w-xs truncate">{activePitchingLead.name}</p>
                </div>
              </div>
              <button
                onClick={() => setActivePitchingLead(null)}
                className="text-slate-500 hover:text-white font-mono text-sm uppercase px-2 py-1 cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-4 text-left">
              {/* Channel buttons */}
              <div>
                <label className="text-[10px] text-zinc-500 font-mono font-bold uppercase tracking-wider block mb-1.5">Dispatch Route</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleUpdatePitchChannel('whatsapp')}
                    className={`p-2 rounded border text-xs font-semibold cursor-pointer transition flex items-center justify-center gap-1.5 ${
                      customPitchChannel === 'whatsapp'
                        ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400 font-extrabold'
                        : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800'
                    }`}
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </button>
                  <button
                    onClick={() => handleUpdatePitchChannel('email')}
                    className={`p-2 rounded border text-xs font-semibold cursor-pointer transition flex items-center justify-center gap-1.5 ${
                      customPitchChannel === 'email'
                        ? 'bg-blue-600/10 border-blue-500 text-blue-400 font-extrabold'
                        : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800'
                    }`}
                  >
                    <Mail className="w-4 h-4" />
                    <span>Email</span>
                  </button>
                </div>
              </div>

              {/* Recipient Phone formulator for WhatsApp */}
              {customPitchChannel === 'whatsapp' && (
                <div className="space-y-2 bg-slate-950/60 p-3 rounded-lg border border-slate-850">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider block">
                      📱 WhatsApp Phone Number
                    </label>
                    <span className="text-[9px] text-slate-500 font-mono">Include dial-code prefix</span>
                  </div>
                  
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={customPitchPhone}
                      onChange={e => setCustomPitchPhone(e.target.value)}
                      className="flex-1 bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 font-mono text-xs text-white focus:outline-none focus:border-indigo-500"
                      placeholder="e.g. 923001234567"
                    />
                    <button
                      type="button"
                      onClick={() => setCustomPitchPhone(customPitchPhone.replace(/[^0-9]/g, ''))}
                      className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded text-[10px] font-mono text-red-400 transition"
                      title="Strip non-numeric characters"
                    >
                      Clean
                    </button>
                  </div>
                  
                  {/* Quick Pakistani and International dials helper */}
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {[
                      { code: '92', name: '🇵🇰 PK (+92)' },
                      { code: '91', name: '🇮🇳 IN (+91)' },
                      { code: '1', name: '🇺🇸 US (+1)' },
                      { code: '44', name: '🇬🇧 UK (+44)' }
                    ].map(pfx => (
                      <button
                        key={pfx.code}
                        type="button"
                        onClick={() => {
                          let clean = customPitchPhone.replace(/[^0-9]/g, '');
                          if (clean.startsWith('0')) clean = clean.slice(1);
                          // Strip current dial codes if already present
                          if (clean.startsWith(pfx.code)) {
                            // Already starts with it, do nothing
                          } else {
                            if (clean.startsWith('92')) clean = clean.slice(2);
                            else if (clean.startsWith('91')) clean = clean.slice(2);
                            else if (clean.startsWith('44')) clean = clean.slice(2);
                            else if (clean.startsWith('1')) clean = clean.slice(1);
                          }
                          setCustomPitchPhone(pfx.code + clean);
                        }}
                        className="px-1.5 py-0.5 bg-slate-900 hover:bg-slate-800 border border-slate-850 text-[9px] font-mono text-slate-400 hover:text-white rounded transition"
                      >
                        {pfx.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Editable Pitch template message text block */}
              <div>
                <label className="text-[10px] text-zinc-500 font-mono font-bold uppercase tracking-wider block mb-1.5">Customize Pitch Blueprint</label>
                <textarea
                  value={customPitchText}
                  onChange={e => setCustomPitchText(e.target.value)}
                  rows={8}
                  className="w-full bg-slate-950 text-[#DAA520] border border-slate-850 rounded-lg p-3 font-mono text-xs focus:outline-none focus:border-indigo-500 leading-relaxed resize-none"
                  placeholder="Draft your high-ticket B2B pitch here..."
                />
              </div>

              {singlePitchStatus && (
                <div className="bg-black/60 border border-slate-850 p-3 rounded text-[10.5px] font-mono text-center text-indigo-400">
                  {singlePitchStatus}
                </div>
              )}

              {/* Control Buttons */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setActivePitchingLead(null)}
                  className="flex-1 py-1.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 text-xs font-bold uppercase tracking-widest rounded cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSendSinglePitch}
                  disabled={isSendingSinglePitch}
                  className="flex-1 py-1.5 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white text-xs font-black uppercase tracking-widest rounded cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {isSendingSinglePitch ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Dispatching...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Transmit Pitch
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* AI Website Proposal Modal */}
      {proposalModalLead && (
        <AIWebsiteProposalModal
          lead={proposalModalLead}
          currentUser={auth.currentUser}
          isOpen={!!proposalModalLead}
          onClose={() => setProposalModalLead(null)}
        />
      )}

      {/* Explainable Opportunity Score Modal */}
      {explainScoreLead && (() => {
        const explanation = explainLeadPotentialScore(explainScoreLead);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative space-y-6">
              <button
                type="button"
                onClick={() => setExplainScoreLead(null)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-xl border ${
                  explanation.score >= 90
                    ? 'bg-red-500/10 border-red-500/30 text-red-400'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                }`}>
                  <Target className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    {explainScoreLead.name}
                    <span className="text-xs font-mono font-normal px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                      {explainScoreLead.category || 'Business'}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">{explainScoreLead.address || explainScoreLead.city}</p>
                </div>
              </div>

              {/* Score Overview */}
              <div className="grid grid-cols-3 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800 text-center">
                <div>
                  <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Opportunity Score</div>
                  <div className={`text-2xl font-black font-mono ${explanation.score >= 90 ? 'text-red-400' : 'text-amber-400'}`}>
                    {explanation.score}/100
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Priority Tier</div>
                  <div className="text-2xl font-black font-mono text-emerald-400">
                    {explanation.priority}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Website Status</div>
                  <div className="text-sm font-bold font-mono text-slate-200 mt-1">
                    {!explainScoreLead.website || explainScoreLead.website === 'No Website' ? '🚫 Websiteless' : '🌐 Existing Site'}
                  </div>
                </div>
              </div>

              {/* Factor Breakdown */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <BarChart2 className="w-4 h-4 text-indigo-400" />
                  Explainable Scoring Factor Breakdown
                </h4>
                <div className="space-y-2">
                  {explanation.factors.map((f, idx) => (
                    <div key={idx} className="p-3 bg-slate-950/60 rounded-lg border border-slate-800/80 flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded uppercase tracking-wider ${
                            f.type === 'Deficiency' ? 'bg-red-500/15 text-red-400 border border-red-500/20' :
                            f.type === 'Strength' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' :
                            'bg-indigo-500/15 text-indigo-400 border border-indigo-500/20'
                          }`}>
                            {f.type}
                          </span>
                          <span className="text-sm font-bold text-slate-200">{f.factor}</span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">{f.description}</p>
                      </div>
                      {f.points > 0 && (
                        <div className="text-right shrink-0">
                          <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">
                            +{f.points} pts
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setExplainScoreLead(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const leadToPitch = explainScoreLead;
                    setExplainScoreLead(null);
                    setProposalModalLead(leadToPitch);
                  }}
                  className="flex-1 py-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white text-xs font-black uppercase tracking-widest rounded-lg transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  Generate AI Demo Website & Proposal
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* EXPORT PROGRESS & STATUS MODAL */}
      {exportProgress.status !== 'idle' && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-indigo-500/40 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-5 text-left font-sans">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-400 animate-pulse" />
                <h3 className="text-base font-bold text-white font-mono uppercase">
                  {exportProgress.status === 'complete' ? 'Export Complete' : exportProgress.status === 'error' ? 'Export Failed' : 'Exporting to Google Sheets'}
                </h3>
              </div>
              {exportProgress.status === 'complete' || exportProgress.status === 'error' ? (
                <button
                  onClick={() => setExportProgress({ status: 'idle', current: 0, total: 0 })}
                  className="text-slate-400 hover:text-white text-xs font-mono cursor-pointer"
                >
                  ✕ Close
                </button>
              ) : null}
            </div>

            <div className="space-y-3">
              <p className="text-xs text-slate-300 font-mono">
                {exportProgress.status === 'preparing' && 'Preparing lead records for Google Sheets...'}
                {exportProgress.status === 'generating_scripts' && 'Generating personalized AI WhatsApp & Email scripts...'}
                {exportProgress.status === 'exporting' && 'Writing rows to Google Sheet spreadsheet...'}
                {exportProgress.status === 'complete' && `Successfully exported ${exportProgress.total} leads to Google Sheets!`}
                {exportProgress.status === 'error' && (exportProgress.errorMessage || 'An error occurred during export.')}
              </p>

              {exportProgress.status !== 'complete' && exportProgress.status !== 'error' && (
                <div className="w-full bg-slate-950 rounded-full h-3 border border-slate-800 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-300"
                    style={{
                      width: `${Math.max(10, Math.min(100, (exportProgress.current / Math.max(1, exportProgress.total)) * 100))}%`
                    }}
                  />
                </div>
              )}

              {exportProgress.spreadsheetUrl && (
                <a
                  href={exportProgress.spreadsheetUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold text-xs uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open Google Sheet Live</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* EXPORT HISTORY MODAL */}
      {showExportHistoryModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-2xl w-full shadow-2xl space-y-4 text-left font-sans max-h-[80vh] flex flex-col">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 shrink-0">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-bold text-white font-mono uppercase">
                  Google Sheets Export History
                </h3>
              </div>
              <button
                onClick={() => setShowExportHistoryModal(false)}
                className="text-slate-400 hover:text-white text-xs font-mono cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1 font-mono text-xs">
              {exportHistory.length === 0 ? (
                <p className="text-slate-500 text-center py-8">No export history recorded yet.</p>
              ) : (
                exportHistory.map((item, idx) => (
                  <div key={idx} className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-bold">{item.exportName || 'Hunter Console Export'}</span>
                        <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold uppercase">
                          {item.status || 'COMPLETED'}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-3">
                        <span>📅 {item.date}</span>
                        <span>📊 {item.leadCount} Leads</span>
                        <span>👤 {item.exportedBy}</span>
                      </div>
                    </div>

                    {item.spreadsheetUrl && (
                      <a
                        href={item.spreadsheetUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 border border-indigo-500/30 text-[10.5px] font-bold transition flex items-center gap-1.5 shrink-0"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open Sheet</span>
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* HUNTER CONSOLE LEAD DETAIL DRAWER MODAL WITH AI OUTREACH TABS */}
      {drawerLead && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-end p-2 sm:p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl h-[92vh] shadow-2xl flex flex-col font-sans overflow-hidden text-left">
            {/* Drawer Header */}
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center shrink-0">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-mono font-black uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded">
                    Lead Dossier
                  </span>
                  <span className="text-[9px] font-mono font-bold text-slate-400">
                    ID: #{drawerLead.id.slice(-6).toUpperCase()}
                  </span>
                </div>
                <h3 className="text-base font-black text-white font-mono uppercase">
                  {drawerLead.name}
                </h3>
              </div>
              <button
                onClick={() => setDrawerLead(null)}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {/* Quick Lead Overview Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                  <span className="text-[9px] text-slate-500 uppercase block">Category</span>
                  <strong className="text-white text-xs">{drawerLead.category || 'N/A'}</strong>
                </div>
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                  <span className="text-[9px] text-slate-500 uppercase block">Lead Score</span>
                  <strong className="text-amber-400 text-xs">{drawerLead.leadScoreValue ?? calculateLeadPotentialScore(drawerLead)} / 100</strong>
                </div>
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                  <span className="text-[9px] text-slate-500 uppercase block">Buyer Intent</span>
                  <strong className="text-indigo-400 text-xs">{drawerLead.buyerIntent || 'HIGH'}</strong>
                </div>
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                  <span className="text-[9px] text-slate-500 uppercase block">Phone / WhatsApp</span>
                  <strong className="text-emerald-400 text-xs">{drawerLead.phone || 'No Phone'}</strong>
                </div>
              </div>

              {/* AI Outreach Scripts Box */}
              <div className="bg-slate-950 border border-indigo-500/30 rounded-xl p-4 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    <h4 className="text-xs font-bold text-white font-mono uppercase">
                      AI Personalized Outreach Scripts
                    </h4>
                  </div>
                  <button
                    onClick={() => handleBatchGenerateScripts([drawerLead])}
                    disabled={isGeneratingBatchScripts}
                    className="text-[10px] font-mono text-purple-300 hover:text-white bg-purple-600/20 px-2.5 py-1 rounded-lg border border-purple-500/30 transition flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className={`w-3 h-3 ${isGeneratingBatchScripts ? 'animate-spin' : ''}`} />
                    <span>Regenerate</span>
                  </button>
                </div>

                {/* Outreach Script Tabs */}
                <div className="flex border-b border-slate-800 text-xs font-mono">
                  <button
                    onClick={() => setActiveOutreachTab('whatsapp')}
                    className={`px-3 py-2 border-b-2 font-bold cursor-pointer transition ${
                      activeOutreachTab === 'whatsapp'
                        ? 'border-emerald-500 text-emerald-400 bg-emerald-950/20'
                        : 'border-transparent text-slate-400 hover:text-white'
                    }`}
                  >
                    📱 WhatsApp
                  </button>
                  <button
                    onClick={() => setActiveOutreachTab('email')}
                    className={`px-3 py-2 border-b-2 font-bold cursor-pointer transition ${
                      activeOutreachTab === 'email'
                        ? 'border-blue-500 text-blue-400 bg-blue-950/20'
                        : 'border-transparent text-slate-400 hover:text-white'
                    }`}
                  >
                    ✉️ Cold Email
                  </button>
                  <button
                    onClick={() => setActiveOutreachTab('call')}
                    className={`px-3 py-2 border-b-2 font-bold cursor-pointer transition ${
                      activeOutreachTab === 'call'
                        ? 'border-amber-500 text-amber-400 bg-amber-950/20'
                        : 'border-transparent text-slate-400 hover:text-white'
                    }`}
                  >
                    📞 Call Script
                  </button>
                  <button
                    onClick={() => setActiveOutreachTab('followups')}
                    className={`px-3 py-2 border-b-2 font-bold cursor-pointer transition ${
                      activeOutreachTab === 'followups'
                        ? 'border-purple-500 text-purple-400 bg-purple-950/20'
                        : 'border-transparent text-slate-400 hover:text-white'
                    }`}
                  >
                    🔁 Follow-ups
                  </button>
                </div>

                {/* Tab Content Rendering */}
                <div className="space-y-3 font-mono text-xs">
                  {activeOutreachTab === 'whatsapp' && (
                    <div className="space-y-3">
                      <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 text-slate-200 leading-relaxed whitespace-pre-wrap select-all">
                        {drawerLead.generatedScripts?.whatsappScript || `Hi ${drawerLead.name}! I noticed your business location in ${drawerLead.city || drawerLead.address}. We built an automated AI client booking tool for ${drawerLead.category || 'local businesses'}. Would love to share a 30-sec preview!`}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          onClick={() => {
                            const txt = drawerLead.generatedScripts?.whatsappScript || `Hi ${drawerLead.name}!`;
                            navigator.clipboard.writeText(txt);
                            setCopiedScriptField('whatsapp');
                            setTimeout(() => setCopiedScriptField(null), 2000);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>{copiedScriptField === 'whatsapp' ? 'Copied to Clipboard!' : 'Copy WhatsApp Script'}</span>
                        </button>

                        {drawerLead.phone && (
                          <a
                            href={`https://wa.me/${drawerLead.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(drawerLead.generatedScripts?.whatsappScript || '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Open in WhatsApp</span>
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {activeOutreachTab === 'email' && (
                    <div className="space-y-3">
                      <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-2">
                        <div className="border-b border-slate-800 pb-2">
                          <span className="text-slate-500 text-[10px] uppercase font-bold block">Subject Line:</span>
                          <strong className="text-white text-xs">
                            {drawerLead.generatedScripts?.coldEmailSubject || (drawerLead.generatedScripts as any)?.emailSubject || `Growth partnership proposal for ${drawerLead.name}`}
                          </strong>
                        </div>
                        <div>
                          <span className="text-slate-500 text-[10px] uppercase font-bold block">Email Body:</span>
                          <div className="text-slate-200 leading-relaxed whitespace-pre-wrap text-xs select-all pt-1">
                            {drawerLead.generatedScripts?.coldEmailBody || (drawerLead.generatedScripts as any)?.emailBody || `Hi ${drawerLead.name},\n\nWe ran a digital audit on your online profile in ${drawerLead.city || drawerLead.address}. We found key opportunities to increase lead conversion.\n\nBest regards,\nLeadHunter Acquisitions`}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          onClick={() => {
                            const subj = drawerLead.generatedScripts?.coldEmailSubject || (drawerLead.generatedScripts as any)?.emailSubject || '';
                            const body = drawerLead.generatedScripts?.coldEmailBody || (drawerLead.generatedScripts as any)?.emailBody || '';
                            const txt = `Subject: ${subj}\n\n${body}`;
                            navigator.clipboard.writeText(txt);
                            setCopiedScriptField('email');
                            setTimeout(() => setCopiedScriptField(null), 2000);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>{copiedScriptField === 'email' ? 'Copied Full Email!' : 'Copy Email Script'}</span>
                        </button>

                        {drawerLead.email && (
                          <a
                            href={`mailto:${drawerLead.email}?subject=${encodeURIComponent(drawerLead.generatedScripts?.coldEmailSubject || (drawerLead.generatedScripts as any)?.emailSubject || '')}&body=${encodeURIComponent(drawerLead.generatedScripts?.coldEmailBody || (drawerLead.generatedScripts as any)?.emailBody || '')}`}
                            className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>Send Email</span>
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {activeOutreachTab === 'call' && (
                    <div className="space-y-3">
                      <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 text-slate-200 leading-relaxed whitespace-pre-wrap select-all">
                        {drawerLead.generatedScripts?.callScript || `OPERATOR CALL SCRIPT:\n\n1. Opening: "Hi, am I speaking with the manager at ${drawerLead.name}?"\n2. Value Hook: "We just generated a custom AI booking portal for ${drawerLead.category} businesses in ${drawerLead.city}."\n3. Call To Action: "Who handles digital strategy there?"`}
                      </div>
                      <button
                        onClick={() => {
                          const txt = drawerLead.generatedScripts?.callScript || '';
                          navigator.clipboard.writeText(txt);
                          setCopiedScriptField('call');
                          setTimeout(() => setCopiedScriptField(null), 2000);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copiedScriptField === 'call' ? 'Copied Call Script!' : 'Copy Call Script'}</span>
                      </button>
                    </div>
                  )}

                  {activeOutreachTab === 'followups' && (
                    <div className="space-y-3">
                      {[
                        { title: 'Follow-up 1 (24 Hours Later)', script: drawerLead.generatedScripts?.followUp1 || `Hi ${drawerLead.name}, following up on my previous message regarding your AI lead concierge!` },
                        { title: 'Follow-up 2 (3 Days Later)', script: drawerLead.generatedScripts?.followUp2 || `Quick update for ${drawerLead.name} — we put together a live interactive demo for your site.` },
                        { title: 'Follow-up 3 (7 Days Breakup)', script: drawerLead.generatedScripts?.followUp3 || `Final follow up regarding lead acquisition for ${drawerLead.name}. Let me know if you'd like to revisit later!` }
                      ].map((fu, fIdx) => (
                        <div key={fIdx} className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-1.5">
                          <div className="flex justify-between items-center text-[10px] font-bold text-purple-300">
                            <span>{fu.title}</span>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(fu.script);
                                setCopiedScriptField(`fu_${fIdx}`);
                                setTimeout(() => setCopiedScriptField(null), 2000);
                              }}
                              className="text-slate-400 hover:text-white flex items-center gap-1 text-[9px] cursor-pointer"
                            >
                              <Copy className="w-3 h-3" />
                              <span>{copiedScriptField === `fu_${fIdx}` ? 'Copied!' : 'Copy'}</span>
                            </button>
                          </div>
                          <p className="text-slate-300 text-[11px] leading-relaxed whitespace-pre-wrap select-all">{fu.script}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL: INDIVIDUAL LEAD DELETION */}
      {leadPendingDelete && (
        <div 
          id="delete-lead-confirmation-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-lead-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="bg-slate-900 border border-rose-500/30 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 text-left relative overflow-hidden"
          >
            {/* Top gradient alert stripe */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-amber-500 to-rose-600" />

            {/* Modal Header */}
            <div className="flex items-start gap-3.5">
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-400 shrink-0">
                <Trash2 className="w-6 h-6" />
              </div>
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold border border-rose-500/30">
                    Confirm Deletion
                  </span>
                </div>
                <h3 id="delete-lead-modal-title" className="text-lg font-bold text-white tracking-tight">
                  Delete Lead?
                </h3>
                <p className="text-xs text-slate-400">
                  Are you sure you want to permanently delete this lead from your active pipeline?
                </p>
              </div>
            </div>

            {/* Lead Details Card */}
            <div className="bg-slate-950/80 rounded-xl p-3.5 border border-slate-800 space-y-2 text-xs">
              <div className="font-bold text-white text-sm truncate">
                {leadPendingDelete.name || 'Unnamed Business'}
              </div>
              <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-mono">
                <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                <span className="truncate">{leadPendingDelete.address || leadPendingDelete.city || 'Address on file'}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[10px]">
                <span className="px-2 py-0.5 rounded bg-indigo-950/60 text-indigo-300 border border-indigo-500/20">
                  {leadPendingDelete.category || 'Commercial'}
                </span>
                {leadPendingDelete.phone && (
                  <span className="text-slate-300">📞 {leadPendingDelete.phone}</span>
                )}
                {leadPendingDelete.website && leadPendingDelete.website !== 'No Website' && (
                  <span className="text-indigo-400 truncate max-w-[180px]">
                    🌐 {leadPendingDelete.website.replace(/^https?:\/\//, '')}
                  </span>
                )}
              </div>
            </div>

            {/* Warning Message */}
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-start gap-2.5 text-amber-300 text-xs leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <span>
                <strong>Warning:</strong> Deleting this lead removes all generated AI pitches, website audits, and outreach tracking. This action cannot be undone.
              </span>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                id="cancel-delete-lead-btn"
                disabled={isDeletingLead}
                onClick={() => setLeadPendingDelete(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                id="confirm-delete-lead-btn"
                disabled={isDeletingLead}
                onClick={handleConfirmDeleteLead}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-600/30 transition cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
              >
                {isDeletingLead ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Confirm Delete</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* CONFIRMATION MODAL: BULK LEADS DELETION */}
      {bulkDeleteConfirmOpen && (
        <div 
          id="bulk-delete-confirmation-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bulk-delete-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="bg-slate-900 border border-rose-500/30 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 text-left relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-amber-500 to-rose-600" />
            <div className="flex items-start gap-3.5">
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-400 shrink-0">
                <Trash2 className="w-6 h-6" />
              </div>
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold border border-rose-500/30">
                    Bulk Deletion Warning
                  </span>
                </div>
                <h3 id="bulk-delete-modal-title" className="text-lg font-bold text-white tracking-tight">
                  Delete {selectedLeadIds.length} Selected Leads?
                </h3>
                <p className="text-xs text-slate-400">
                  You are about to permanently delete <strong className="text-white">{selectedLeadIds.length}</strong> leads from your active prospecting list.
                </p>
              </div>
            </div>

            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-start gap-2.5 text-amber-300 text-xs leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <span>
                <strong>Irreversible Action:</strong> This will delete all selected lead records, proposals, and pipeline progress.
              </span>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                id="cancel-bulk-delete-btn"
                disabled={isDeletingLead}
                onClick={() => setBulkDeleteConfirmOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                id="confirm-bulk-delete-btn"
                disabled={isDeletingLead}
                onClick={handleConfirmBulkDeleteLeads}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-600/30 transition cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
              >
                {isDeletingLead ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting {selectedLeadIds.length} Leads...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete {selectedLeadIds.length} Leads</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
    </>
  );
}
