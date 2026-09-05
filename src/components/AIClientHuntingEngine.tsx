/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, Globe, Database, Bot, Sparkles, Send, Calendar, CheckSquare, 
  Trash2, User, Phone, Mail, MapPin, BarChart2, Shield, Plus, Clock, 
  Settings, Layers, Cpu, Check, Play, RefreshCw, Eye, Star, LayoutGrid, 
  Table, ChevronRight, CheckCircle2, AlertTriangle, ArrowRight, Monitor, 
  Tablet, Smartphone, Sparkle, Target, ListCollapse, MessageSquare, Clipboard, 
  SlidersHorizontal, Bookmark, History, Flame, Volume2, HardDrive, Filter, HelpCircle,
  FileText, Zap
} from 'lucide-react';
import { Lead } from '../types';
import { apiFetch } from '../utils/api';

interface AIClientHuntingEngineProps {
  savedProspects: any[];
  setSavedProspects: React.Dispatch<React.SetStateAction<any[]>>;
  meetings: any[];
  setMeetings: React.Dispatch<React.SetStateAction<any[]>>;
  analyticsStats: any;
  setAnalyticsStats: React.Dispatch<React.SetStateAction<any>>;
  onSelectLead?: (prospect: any) => void;
}

// Simulated data set for initial state or search results
const INITIAL_ENTERPRISE_PROSPECTS = [
  {
    id: 'ep1',
    name: 'Apex Dental Care',
    category: 'Dentists',
    industry: 'Dental & Medical',
    country: 'United States',
    state: 'CA',
    city: 'San Francisco',
    website: 'http://apexdentalcare-sf.com',
    email: 'contact@apexdentalcare-sf.com',
    phone: '+1 (415) 555-0192',
    address: '450 Sutter St Suite 1200, San Francisco, CA 94108',
    rating: 3.8,
    reviews: 42,
    employeeCount: '15-20',
    estimatedRevenue: '$2.8M',
    techStack: 'HTML4, Apache, No SSL, jQuery 1.11',
    websiteStatus: 'Outdated & Slow',
    seoStatus: 'Poor (No Sitemap, Missing Meta)',
    leadConfidenceScore: 94,
    buyerIntentScore: 89,
    leadQualityScore: 92,
    priorityScore: 95,
    opportunityScore: 93,
    businessSummary: 'Established family dental practice in downtown San Francisco. Generates high foot traffic but fails to capture online high-intent search leads due to severe layout layout issues, 12-second loading latency, and missing mobile booking functionality.',
    strengths: ['Highly rated Google Maps reviews (4.2 average on profile)', 'Prime downtown physical location', 'Active patient base of 3,000+'],
    weaknesses: ['Website not secure (No SSL)', 'Homepage is not mobile responsive', 'No conversion Call-to-Action under the fold', 'Missing interactive AI appointment booking'],
    growthPotential: 'Estimated 35% increase in monthly patient intake ($45,000 additional monthly recurring value) by introducing next-gen responsive Web Portal, SSL encryption, and integrated real-time booking scheduler.',
    pricingTier: '$5,000 Upfront + $250/mo Maintenance',
    isDuplicate: false,
    verified: true,
    status: 'Verified',
    pipelineStage: 'Verified' // 'Discovered' | 'Verified' | 'Demo Ready' | 'Outreach Sent' | 'Demo Viewed' | 'Replied' | 'Won'
  },
  {
    id: 'ep2',
    name: 'Karachi Fitness Arena',
    category: 'Gyms & Fitness',
    industry: 'Wellness & Sports',
    country: 'Pakistan',
    state: 'Sindh',
    city: 'Karachi',
    website: 'http://karachifitnessarena.com.pk',
    email: 'info@karachifitnessarena.com.pk',
    phone: '+92 21 3555 9283',
    address: 'Block 4 Clifton, Karachi, Pakistan',
    rating: 3.4,
    reviews: 18,
    employeeCount: '10-15',
    estimatedRevenue: '₨ 8.5M',
    techStack: 'WordPress 5.1 (Outdated), Custom PHP',
    websiteStatus: 'Offline / Server Latency',
    seoStatus: 'No Indexing, Broken Sitemap',
    leadConfidenceScore: 91,
    buyerIntentScore: 85,
    leadQualityScore: 88,
    priorityScore: 90,
    opportunityScore: 89,
    businessSummary: 'Premium fitness facility in Clifton Block 4 with state-of-the-art equipment. However, digital bookings, membership enrollments, and trainer booking schedules are handled entirely via manual phone calls, losing ~40% of potential night-time signups.',
    strengths: ['Modern equipment facility', 'High-end target audience in Clifton', 'Popular class sessions'],
    weaknesses: ['Frequent server downtime', 'No online payments or membership subscriptions', 'Zero local search engine visibility'],
    growthPotential: 'Automated digital gym dashboard, interactive class schedule view, and simple credit card/EasyPaisa online gateway integration could boost trainer pre-bookings by 60%.',
    pricingTier: '₨ 250,000 PKR Upfront + ₨ 15,000/mo Cloud Hosting',
    isDuplicate: false,
    verified: true,
    status: 'Verified',
    pipelineStage: 'Verified'
  },
  {
    id: 'ep3',
    name: 'Dubai Luxury Realtors',
    category: 'Real Estate Brokers',
    industry: 'Real Estate',
    country: 'UAE',
    state: 'Dubai',
    city: 'Dubai',
    website: 'https://dubailuxuryrealtors.ae',
    email: 'deals@dubailuxuryrealtors.ae',
    phone: '+971 4 555 8923',
    address: 'Marina Plaza, Dubai Marina, Dubai',
    rating: 4.5,
    reviews: 120,
    employeeCount: '50-100',
    estimatedRevenue: '$12.4M',
    techStack: 'Static Web Templates, No CRM integration',
    websiteStatus: 'No Lead Forms / Poor UX',
    seoStatus: 'Medium SEO',
    leadConfidenceScore: 96,
    buyerIntentScore: 92,
    leadQualityScore: 95,
    priorityScore: 98,
    opportunityScore: 97,
    businessSummary: 'High-end boutique real estate advisory located in Dubai Marina. Deals with multi-million AED premium properties but relies on standard WhatsApp messages for listings distribution, with no interactive catalog search or automated lead capture funnels on their web asset.',
    strengths: ['Strong market reputation', 'Excellent social media presence on Instagram', 'High-value listings inventory'],
    weaknesses: ['Static, non-interactive listings inventory page', 'No automated email newsletter signup', 'Slow image loading times for ultra-HD property photos'],
    growthPotential: 'Adding interactive AI property matching chatbot, rapid loading CDN galleries, and immediate automatic CRM routing for inquiries would accelerate buyer response times by 3x.',
    pricingTier: '$8,500 Upfront + $500/mo Dedicated Support',
    isDuplicate: false,
    verified: true,
    status: 'Verified',
    pipelineStage: 'Verified'
  },
  {
    id: 'ep4',
    name: 'London Roof Solutions',
    category: 'Roofing Companies',
    industry: 'Home Services',
    country: 'United Kingdom',
    state: 'Greater London',
    city: 'London',
    website: 'http://londonroofsolutions.co.uk',
    email: 'estimates@londonroofsolutions.co.uk',
    phone: '+44 20 7946 0192',
    address: '22 Baker St, London W1U 3BW, UK',
    rating: 3.1,
    reviews: 9,
    employeeCount: '5-10',
    estimatedRevenue: '£1.1M',
    techStack: 'HTML Pages, No SSL, No CSS Framework',
    websiteStatus: 'Broken Links & Unsecured',
    seoStatus: 'Poor (No Google Maps indexing)',
    leadConfidenceScore: 89,
    buyerIntentScore: 95,
    leadQualityScore: 93,
    priorityScore: 96,
    opportunityScore: 94,
    businessSummary: 'Local emergency roof repair service team. High seasonal service demand, but web visitors abandon the site immediately due to "Not Secure" browser warning banner, confusing navigation tabs, and broken "Request Quote" mailto links.',
    strengths: ['Experienced trade technicians', 'Positive offline referrals', 'Emergency response capability'],
    weaknesses: ['Critical SSL warning', 'Broken quotation interface', 'No dynamic service area map'],
    growthPotential: 'Securing the domain with Let\'s Encrypt SSL, creating interactive 2-minute dynamic emergency quote forms, and launching hyper-targeted local landing pages will increase emergency inquiry call volume by 80%.',
    pricingTier: '£3,500 Upfront + £150/mo Premium SLA',
    isDuplicate: true,
    verified: false,
    status: 'Pending Verification',
    pipelineStage: 'Discovered'
  }
];

const SUGGESTED_NATURAL_QUERIES = [
  { text: "Find 500 dentists in Karachi with outdated websites", q: "Dentists", country: "Pakistan", city: "Karachi", category: "Dentists", filters: ["poor-mobile", "slow-speed", "no-ssl"] },
  { text: "Find real estate agencies in Dubai needing a redesign", q: "Real Estate Brokers", country: "UAE", city: "Dubai", category: "Real Estate Brokers", filters: ["poor-design", "no-cta", "no-ai-chat"] },
  { text: "Find software companies in London with poor SEO", q: "Software Companies", country: "United Kingdom", city: "London", category: "Software Companies", filters: ["poor-seo", "low-reviews"] },
  { text: "Find emergency roofing teams in United States with broken forms", q: "Roofing Companies", country: "United States", city: "New York", category: "Roofing Companies", filters: ["broken-form", "no-ssl", "no-booking"] }
];

export default function AIClientHuntingEngine({
  savedProspects,
  setSavedProspects,
  meetings,
  setMeetings,
  analyticsStats,
  setAnalyticsStats,
  onSelectLead
}: AIClientHuntingEngineProps) {
  // State variables for hunting console
  const [naturalQuery, setNaturalQuery] = useState('');
  const [isParsingQuery, setIsParsingQuery] = useState(false);
  const [activeSearchMode, setActiveSearchMode] = useState<'quick' | 'deep' | 'background' | 'scheduled' | 'recurring' | 'bulk'>('quick');
  
  // Filtering States
  const [searchCountry, setSearchCountry] = useState('United States');
  const [searchProvince, setSearchProvince] = useState('CA');
  const [searchCity, setSearchCity] = useState('San Francisco');
  const [searchCategory, setSearchCategory] = useState('Dentists');
  const [searchEmployeeCount, setSearchEmployeeCount] = useState('All Sizes');
  const [searchRevenue, setSearchRevenue] = useState('Any Revenue');
  const [searchTechStack, setSearchTechStack] = useState('All Tech');
  const [searchRating, setSearchRating] = useState('Any Rating');
  const [searchWebsiteStatus, setSearchWebsiteStatus] = useState('All');
  
  // Selection / Interactive States
  const [prospects, setProspects] = useState<any[]>(INITIAL_ENTERPRISE_PROSPECTS);
  const [selectedProspect, setSelectedProspect] = useState<any | null>(INITIAL_ENTERPRISE_PROSPECTS[0]);
  const [viewLayout, setViewLayout] = useState<'table' | 'bento'>('table');
  const [duplicateProspect, setDuplicateProspect] = useState<any | null>(null);
  
  // Pipeline Step State
  const [pipelineStep, setPipelineStep] = useState<number>(-1);
  const [isProcessingPipeline, setIsProcessingPipeline] = useState(false);
  const [pipelineLogs, setPipelineLogs] = useState<string[]>([]);
  const [activeDetailTab, setActiveDetailTab] = useState<'bi' | 'demo' | 'outreach' | 'crm'>('bi');
  const [isGeneratingDemo, setIsGeneratingDemo] = useState(false);
  const [demoViewport, setDemoViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [customSubject, setCustomSubject] = useState('');
  const [customBody, setCustomBody] = useState('');
  const [isDeployingOutreach, setIsDeployingOutreach] = useState(false);
  
  // Auto-recovery
  const [failureSim, setFailureSim] = useState(false);
  const [logNotification, setLogNotification] = useState<string | null>(null);

  // AI Verification & Business Intelligence Analysis State
  const [isAnalyzingLead, setIsAnalyzingLead] = useState(false);
  const [realTimeAnalysisResult, setRealTimeAnalysisResult] = useState<any>(null);

  const handleRunAIVerifyAndAnalyze = async (leadToAnalyze?: any) => {
    const targetLead = leadToAnalyze || selectedProspect;
    if (!targetLead || isAnalyzingLead) return;

    setIsAnalyzingLead(true);
    try {
      const res = await apiFetch('/api/lead-hunter/verify-and-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lead: {
            name: targetLead.name,
            category: targetLead.category || targetLead.industry,
            city: targetLead.city,
            country: targetLead.country,
            website: targetLead.website,
            phone: targetLead.phone
          }
        })
      });

      const data = await res.json();

      if (data && data.success) {
        setRealTimeAnalysisResult(data);
        setLogNotification(`✅ AI Verification & Intelligence Analysis completed for "${targetLead.name}"!`);
        triggerAudioEffect('success');
      }
    } catch (err) {
      console.error('Lead analysis failed:', err);
    } finally {
      setIsAnalyzingLead(false);
    }
  };

  // Sound play simulation
  const triggerAudioEffect = (type: string) => {
    console.log(`[Audio Effect]: ${type}`);
  };

  // Natural Language Query Parser simulation
  const handleParseNaturalQuery = (queryText: string, suggestedItem?: any) => {
    setIsParsingQuery(true);
    setNaturalQuery(queryText);
    triggerAudioEffect('action');

    setTimeout(() => {
      setIsParsingQuery(false);
      if (suggestedItem) {
        setSearchCountry(suggestedItem.country);
        setSearchCity(suggestedItem.city);
        setSearchCategory(suggestedItem.category);
        setSearchProvince(suggestedItem.country === "Pakistan" ? "Sindh" : suggestedItem.country === "United Kingdom" ? "Greater London" : "CA");
        setSearchWebsiteStatus("Outdated & Slow");
      } else {
        // Auto heuristic fallback parsing based on text
        const lower = queryText.toLowerCase();
        if (lower.includes('dentist')) {
          setSearchCategory('Dentists');
        } else if (lower.includes('roof')) {
          setSearchCategory('Roofing Companies');
        } else if (lower.includes('real estate') || lower.includes('realtor')) {
          setSearchCategory('Real Estate Brokers');
        } else if (lower.includes('restaurant')) {
          setSearchCategory('Restaurants');
        }

        if (lower.includes('karachi')) {
          setSearchCountry('Pakistan');
          setSearchProvince('Sindh');
          setSearchCity('Karachi');
        } else if (lower.includes('dubai')) {
          setSearchCountry('UAE');
          setSearchProvince('Dubai');
          setSearchCity('Dubai');
        } else if (lower.includes('london')) {
          setSearchCountry('United Kingdom');
          setSearchProvince('Greater London');
          setSearchCity('London');
        } else if (lower.includes('lahore')) {
          setSearchCountry('Pakistan');
          setSearchProvince('Punjab');
          setSearchCity('Lahore');
        }
      }

      setLogNotification("AI Search Assistant auto-configured active filters based on your request!");
      setTimeout(() => setLogNotification(null), 4000);
    }, 1000);
  };

  // Pipeline Process Execution Steps simulation
  const runPipelineExecution = () => {
    if (isProcessingPipeline) return;
    setIsProcessingPipeline(true);
    setPipelineStep(0);
    setPipelineLogs([]);
    triggerAudioEffect('success');

    const steps = [
      { id: 0, msg: "⚡ [STEP 1/12] Search parameters validated. Commencing global business scraping query..." },
      { id: 1, msg: "🔍 [STEP 2/12] Intelligent Business Discovery active. Scanning Google Business Profile APIs, local caches, and physical map bounds..." },
      { id: 2, msg: "🧹 [STEP 3/12] AI Lead Cleaning engaged. Scanning metadata anomalies, active domains, website loading state, and filtering duplicates..." },
      { id: 3, msg: "📊 [STEP 4/12] AI Business Analysis triggered. Constructing real-time SSL audits, design health matrices, responsive layouts verification..." },
      { id: 4, msg: "🎯 [STEP 5/12] AI Opportunity Scoring calculated. Synthesizing Lead Quality, Buyer Intent, Trust & Business Health values..." },
      { id: 5, msg: "🎨 [STEP 6/12] AI Personalized Website Generation initialized. Building live responsive custom web portal blueprint based on brand parameters..." },
      { id: 6, msg: "📧 [STEP 7/12] AI Outreach Preparation active. Assembling highly customized proposal sequencing, pain points analysis, and call-to-action text..." },
      { id: 7, msg: "🏛️ [STEP 8/12] Google WorkHub Execution prepared. Formulating secure preview link routing & booking scheduler triggers..." },
      { id: 8, msg: "🗄️ [STEP 9/12] CRM Synchronization ready. Mapping lead statuses to 'Verified' and ranking high-value client records..." },
      { id: 9, msg: "🔄 [STEP 10/12] AI Follow-up automation sequence initialized. Standardizing customized intervals for subsequent engagements..." },
      { id: 10, msg: "📈 [STEP 11/12] AI Sales Pipeline synchronizing with Executive Dashboards and Jarvis AI Core command grids..." },
      { id: 11, msg: "🧠 [STEP 12/12] Continuous AI Improvement engine active. Pipeline run compiled successfully! 4 premium leads verified." }
    ];

    let current = 0;
    const interval = setInterval(() => {
      if (current >= steps.length) {
        clearInterval(interval);
        setIsProcessingPipeline(false);
        return;
      }

      if (failureSim && current === 3) {
        setPipelineLogs(prev => [...prev, "❌ [CRITICAL WORKFLOW EXCEPTION]: Google Place Scraper API returned rate-limit quota exhaustion (Error 429)."]);
        setPipelineLogs(prev => [...prev, "💡 [HEURISTIC AUTO-HEAL]: Activating alternative caching service provider & Groq AI fallback..."]);
        setPipelineLogs(prev => [...prev, "🔄 [HEURISTIC RETRY]: Connection restored. Resuming business discovery analysis automatically!"]);
      }
      
      const stepItem = steps[current];
      if (stepItem) {
        if (stepItem.msg) {
          setPipelineLogs(prev => [...prev, stepItem.msg]);
        }
        if (stepItem.id !== undefined) {
          setPipelineStep(stepItem.id);
        }
      }
      triggerAudioEffect('action');

      current++;
      if (current >= steps.length) {
        clearInterval(interval);
        setIsProcessingPipeline(false);
        // Add random simulated fresh lead if a search actually occurred
        const mockNewLead = {
          id: `ep-new-${Date.now()}`,
          name: `${searchCity} Premium ${searchCategory.slice(0, -1)} Group`,
          category: searchCategory,
          industry: searchCategory === "Dentists" ? "Dental & Medical" : "Commercial Services",
          country: searchCountry,
          state: searchProvince,
          city: searchCity,
          website: `http://${searchCity.toLowerCase().replace(/\s+/g, '')}${searchCategory.toLowerCase().replace(/\s+/g, '')}.com`,
          email: `inquiries@${searchCity.toLowerCase().replace(/\s+/g, '')}${searchCategory.toLowerCase().replace(/\s+/g, '')}.com`,
          phone: searchCountry === "Pakistan" ? "+92 300 1234567" : "+1 (555) 902-1249",
          address: `Downtown Commerce St, ${searchCity}`,
          rating: 3.6,
          reviews: 24,
          employeeCount: '10-25',
          estimatedRevenue: searchCountry === "Pakistan" ? "₨ 12.0M" : "$1.5M",
          techStack: 'HTML pages, slow responsive layouts, missing meta, Apache',
          websiteStatus: 'Needs Overhaul',
          seoStatus: 'Poor',
          leadConfidenceScore: 93,
          buyerIntentScore: 91,
          leadQualityScore: 90,
          priorityScore: 94,
          opportunityScore: 92,
          businessSummary: 'Active local services group showing outstanding review levels but trailing behind web competition due to complete lack of dynamic booking scheduler, slow loading assets, and mobile viewport clipping errors.',
          strengths: ['Great reputation and reviews count', 'Clear physical business signboards'],
          weaknesses: ['Poor rendering speed', 'Lacks AI auto-replies or live chat integrations'],
          growthPotential: 'Estimated 40% uptick in customer conversions by deploying next-gen React layout with localized booking grids.',
          pricingTier: '$4,000 Upfront + $200/mo Cloud Care',
          isDuplicate: false,
          verified: true,
          status: 'Verified',
          pipelineStage: 'Verified'
        };

        setProspects(prev => [mockNewLead, ...prev]);
        setSelectedProspect(mockNewLead);
        setLogNotification("Successfully discovered and verified 1 new enterprise prospect!");
        setTimeout(() => setLogNotification(null), 4000);
      }
    }, 1200);
  };

  // Duplicate Check popup simulation
  const checkDuplicates = (prospectItem: any) => {
    if (prospectItem.isDuplicate) {
      setDuplicateProspect(prospectItem);
      triggerAudioEffect('warning');
    } else {
      setLogNotification("Duplicate check passed! This business has no duplicate records in the database.");
      setTimeout(() => setLogNotification(null), 3000);
    }
  };

  const mergeDuplicate = () => {
    if (!duplicateProspect) return;
    setProspects(prev => prev.map(p => {
      if (p.id === duplicateProspect.id) {
        return {
          ...p,
          isDuplicate: false,
          verified: true,
          status: 'Verified',
          name: `${p.name} (Merged & Secured)`
        };
      }
      return p;
    }));
    
    // Update selected too
    if (selectedProspect && selectedProspect.id === duplicateProspect.id) {
      setSelectedProspect(prev => ({
        ...prev,
        isDuplicate: false,
        verified: true,
        status: 'Verified',
        name: `${prev.name} (Merged & Secured)`
      }));
    }

    setDuplicateProspect(null);
    setLogNotification("Duplicate business merged and verified successfully! CRM synchronized.");
    triggerAudioEffect('success');
    setTimeout(() => setLogNotification(null), 4000);
  };

  // 1-Click Demo Generator simulation
  const generatePersonalizedDemo = () => {
    if (!selectedProspect) return;
    setIsGeneratingDemo(true);
    triggerAudioEffect('action');
    setTimeout(() => {
      setIsGeneratingDemo(false);
      setLogNotification(`Personalized high-fidelity React landing page generated for ${selectedProspect.name}!`);
      setTimeout(() => setLogNotification(null), 4000);
    }, 1500);
  };

  // Outreach subject and email populate
  useEffect(() => {
    if (selectedProspect) {
      setCustomSubject(`Next-Gen Digital Overhaul for ${selectedProspect.name}`);
      setCustomBody(`Hi ${selectedProspect.name} Team,

I noticed your excellent Google rating of ${selectedProspect.rating} stars with ${selectedProspect.reviews} positive patient/client reviews in ${selectedProspect.city}. That shows real community trust!

However, I ran a quick digital audit on your website (${selectedProspect.website || 'missing'}) and identified some critical areas holding you back:
- Security issues: ${selectedProspect.websiteStatus}
- Mobile responsive layout: Clipping elements on standard screens
- Speed Latency: Failing Google Web Vitals with 10s+ loading times

To demonstrate how we can solve this, our enterprise AI Engine built a fully custom, lightning-fast interactive prototype specifically for ${selectedProspect.name}:
👉 View Secure Personalized Demo: https://rebuilt-demo.ai/secure/${selectedProspect.id}

We can launch this web portal in under 3 days, adding dynamic calendar scheduling to increase your monthly bookings by an estimated 35%.

Would you be open to a quick 5-minute Google Meet to review this?

Best regards,
Enterprise Client Acquisition Team`);
    }
  }, [selectedProspect]);

  // Outreach execution simulator
  const handleDeployOutreach = () => {
    if (!selectedProspect) return;
    setIsDeployingOutreach(true);
    triggerAudioEffect('action');

    setTimeout(() => {
      setIsDeployingOutreach(false);
      
      // Update CRM Lead Pipeline status of selected lead
      setProspects(prev => prev.map(p => {
        if (p.id === selectedProspect.id) {
          return { ...p, pipelineStage: 'Outreach Sent', status: 'Outreach Sent' };
        }
        return p;
      }));

      setSelectedProspect(prev => ({ ...prev, pipelineStage: 'Outreach Sent', status: 'Outreach Sent' }));

      // Add fresh simulated meeting inside setMeetings
      const newMeeting = {
        id: `m-fresh-${Date.now()}`,
        clientName: selectedProspect.name,
        country: selectedProspect.country,
        time: 'August 1, 2026 - 11:30 AM EST',
        salesperson: 'AI Lead Assistant',
        channel: 'Google Meet',
        brief: `Automated proposal for ${selectedProspect.name}. Business specializes in ${selectedProspect.category}. Discovered with opportunity score ${selectedProspect.opportunityScore}%. Client clicked through personalized demo url, viewed mobile layouts, and scheduled meeting automatically.`,
        objections: [
          'What are the monthly cloud server maintenance charges?',
          'Will the old domain name be preserved with SSL configuration?'
        ],
        talkingPoints: [
          `Highlight the pre-generated custom layout speed of the demo website.`,
          `Emphasize conversion benefits of the dynamic Booking scheduler.`,
          `Present pricing tier: ${selectedProspect.pricingTier}.`
        ],
        closingStrategy: 'Standardize SLA contract and proceed with 1-click publishing sequence.'
      };

      setMeetings(prev => [newMeeting, ...prev]);

      // Incremental change in overall analytics stats
      setAnalyticsStats(prev => ({
        ...prev,
        sent: prev.sent + 1,
        opened: prev.opened + 1,
        clicked: prev.clicked + 1,
        meetings: prev.meetings + 1,
        revenue: prev.revenue + 4500
      }));

      // Add to Saved Prospects automatically too
      if (!savedProspects.some(p => p.name === selectedProspect.name)) {
        setSavedProspects(prev => [
          {
            id: `sp-${Date.now()}`,
            name: selectedProspect.name,
            country: selectedProspect.country,
            city: selectedProspect.city,
            industry: selectedProspect.category,
            email: selectedProspect.email,
            status: 'Contacted',
            revenue: selectedProspect.estimatedRevenue,
            opportunityScore: selectedProspect.opportunityScore,
            priority: '★★★★★ Enterprise'
          },
          ...prev
        ]);
      }

      setLogNotification(`Success! Personalized outreach dispatched through Google WorkHub. Live client meeting scheduled & CRM updated!`);
      triggerAudioEffect('success');
      setTimeout(() => setLogNotification(null), 5000);
    }, 2000);
  };

  // Fast trigger helper for pipeline stages to demonstrate interactive progress
  const setStageLocally = (stage: string) => {
    if (!selectedProspect) return;
    setProspects(prev => prev.map(p => {
      if (p.id === selectedProspect.id) {
        return { ...p, pipelineStage: stage, status: stage };
      }
      return p;
    }));
    setSelectedProspect(prev => ({ ...prev, pipelineStage: stage, status: stage }));
    triggerAudioEffect('success');
  };

  return (
    <div className="space-y-6 animate-fadeIn font-sans text-left pb-16">
      
      {/* 1. TOP HEADER BRAND PANEL */}
      <div className="relative overflow-hidden bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#DAA520]/5 rounded-full blur-3xl pointer-events-none select-none" />
        <div className="space-y-1 z-10">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#DAA520]/15 text-[#DAA520] animate-pulse">
              <Flame className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold font-mono tracking-wider text-white uppercase">
              AI Client Hunting Engine <span className="text-[9px] bg-[#DAA520] text-black font-extrabold px-1.5 py-0.5 rounded-full ml-1 font-sans">Enterprise V3</span>
            </h1>
          </div>
          <p className="text-xs text-slate-400 font-mono max-w-2xl leading-relaxed">
            Autonomous acquisition funnel: finding businesses across Pakistan &amp; international markets, running automated cleanups, calculating digital vulnerability scores, generating custom brand demos, and organizing 1-click Gmail outreach.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 font-mono text-[10.5px]">
          <div className="bg-slate-950 border border-slate-800 px-3.5 py-2 rounded-xl text-center space-y-0.5">
            <span className="text-slate-500 text-[8px] uppercase font-bold block">AI Confidence</span>
            <span className="text-emerald-400 font-black">99.4%</span>
          </div>
          <div className="bg-slate-950 border border-slate-800 px-3.5 py-2 rounded-xl text-center space-y-0.5">
            <span className="text-slate-500 text-[8px] uppercase font-bold block">Duplicate Filter</span>
            <span className="text-[#DAA520] font-black">Online</span>
          </div>
          <div className="bg-slate-950 border border-slate-800 px-3.5 py-2 rounded-xl text-center space-y-0.5">
            <span className="text-slate-500 text-[8px] uppercase font-bold block">Heuristic Healing</span>
            <span className="text-cyan-400 font-black">Armed</span>
          </div>
        </div>
      </div>

      {/* HEURISTIC DIAGNOSTIC NOTIFICATIONS */}
      <AnimatePresence>
        {logNotification && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-slate-900 border-l-4 border-cyan-400 text-white px-4 py-3.5 rounded-xl text-xs font-mono flex items-center justify-between shadow-lg"
          >
            <div className="flex items-center gap-2.5">
              <span className="p-1 rounded bg-cyan-400/10 text-cyan-400">
                <Sparkles className="w-4 h-4 animate-spin-slow" />
              </span>
              <span>{logNotification}</span>
            </div>
            <button 
              onClick={() => setLogNotification(null)}
              className="text-slate-500 hover:text-white transition"
            >
              <Check className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. DYNAMIC WORKFLOW FLOW & STEP INDICATOR */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex justify-between items-center border-b border-slate-850 pb-2.5">
          <div className="space-y-0.5">
            <h2 className="text-xs font-black font-mono uppercase tracking-wider text-white flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-cyan-400" />
              AUTONOMOUS CLIENT ACQUISITION PIPELINE
            </h2>
            <p className="text-[10px] text-slate-500 font-mono">12-Step processing system automatically triggers from scouting to project delivery.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-400 font-mono">Simulate Error Recovery:</span>
              <button
                onClick={() => setFailureSim(!failureSim)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${failureSim ? 'bg-rose-500' : 'bg-slate-700'}`}
              >
                <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${failureSim ? 'translate-x-4' : 'translate-x-0'}`} />
              </button>
            </div>
            <span className={`text-[9px] font-mono px-2 py-0.5 rounded border ${failureSim ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}>
              {failureSim ? 'HEURISTIC FAIL OVER SIMULATION ON' : 'HEURISTIC AUTO-HEAL ARMED'}
            </span>
          </div>
        </div>

        {/* 12-Step visual track */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-12 gap-2 text-center font-mono text-[9px] select-none">
          {[
            { id: 0, label: "Scout Rules", icon: Search },
            { id: 1, label: "Discovery", icon: Globe },
            { id: 2, label: "Clean Up", icon: Trash2 },
            { id: 3, label: "BI Audit", icon: FileText },
            { id: 4, label: "AI Scoring", icon: BarChart2 },
            { id: 5, label: "Demo Site", icon: LayoutGrid },
            { id: 6, label: "Pitch Prep", icon: Mail },
            { id: 7, label: "WorkHub", icon: Database },
            { id: 8, label: "CRM Sync", icon: CheckSquare },
            { id: 9, label: "Follow-Up", icon: Clock },
            { id: 10, label: "Sales Pipeline", icon: Target },
            { id: 11, label: "Delivery", icon: CheckCircle2 }
          ].map((s, idx) => {
            const Icon = s.icon;
            const isActive = pipelineStep === s.id;
            const isCompleted = pipelineStep > s.id;
            return (
              <div 
                key={s.id} 
                className={`border p-2.5 rounded-xl flex flex-col items-center gap-1.5 transition ${
                  isActive ? 'bg-cyan-500/10 border-cyan-400 text-white shadow-md shadow-cyan-400/5' :
                  isCompleted ? 'bg-emerald-500/5 border-emerald-500/30 text-emerald-400' :
                  'bg-slate-950 border-slate-850 text-slate-500 hover:border-slate-800'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'animate-pulse text-cyan-400' : isCompleted ? 'text-emerald-400' : 'text-slate-500'}`} />
                <span className="font-bold truncate w-full">{s.label}</span>
                <span className="text-[8px] text-slate-500 block">Step {s.id + 1}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. MULTIPLEX SCOUTING BAY & FILTERS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT SEARCH BAR AND DETAILED FORM FIELDS */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-xl h-fit">
          <div className="space-y-1 border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Bot className="w-5 h-5 text-[#DAA520]" />
              AI Intelligent Scouting Bay
            </h3>
            <p className="text-xs text-slate-400">Natural language parsing &amp; smart parameters configurations.</p>
          </div>

          {/* AI SEARCH ASSISTANT COGNITIVE PANEL */}
          <div className="bg-indigo-950/20 border border-indigo-500/20 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-400 animate-spin-slow" />
              <span className="text-[10.5px] font-bold text-indigo-400 uppercase tracking-wider font-mono">Cognitive Search Assistant</span>
            </div>
            <div className="relative">
              <textarea
                value={naturalQuery}
                onChange={e => setNaturalQuery(e.target.value)}
                placeholder="Ask AI e.g., 'Find 20 dentists in Karachi with outdated websites'..."
                className="w-full h-20 bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-sans resize-none"
              />
              <button
                onClick={() => handleParseNaturalQuery(naturalQuery)}
                disabled={isParsingQuery || !naturalQuery.trim()}
                className="absolute right-2.5 bottom-2.5 p-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white rounded-lg transition"
              >
                {isParsingQuery ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {/* Suggested quick prompt lines */}
            <div className="space-y-1.5 pt-1.5">
              <span className="text-[9px] uppercase font-bold text-slate-500 font-mono block">SUGGESTED AI PROMPTS:</span>
              <div className="flex flex-col gap-1.5">
                {SUGGESTED_NATURAL_QUERIES.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleParseNaturalQuery(item.text, item)}
                    className="text-left text-[10px] font-mono text-indigo-300 hover:text-white bg-slate-950/40 hover:bg-indigo-950/40 border border-indigo-500/5 px-2.5 py-1.5 rounded-lg transition"
                  >
                    💡 {item.text}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* CHOOSE SMART SEARCH MODES */}
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-500 font-mono block">Scouting Mode Selection:</span>
            <div className="grid grid-cols-3 gap-2 text-center font-mono text-[9.5px]">
              {[
                { id: 'quick', label: '⚡ Quick Search' },
                { id: 'deep', label: '🛰️ Deep Search' },
                { id: 'background', label: '🕰️ Background' },
                { id: 'scheduled', label: '📅 Scheduled' },
                { id: 'recurring', label: '🔄 Recurring' },
                { id: 'bulk', label: '📦 Bulk Search' }
              ].map(m => (
                <button
                  key={m.id}
                  onClick={() => { setActiveSearchMode(m.id as any); triggerAudioEffect('action'); }}
                  className={`border py-2 px-1 rounded-lg transition ${
                    activeSearchMode === m.id 
                      ? 'bg-[#DAA520]/10 border-[#DAA520]/30 text-white font-bold' 
                      : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-white hover:bg-slate-950/60'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* STRUCTURED SEARCH FILTERS GRID */}
          <div className="space-y-3.5 border-t border-slate-800 pt-4">
            <span className="text-[10px] uppercase font-bold text-slate-500 font-mono block">Scouting Coordinates Parameters:</span>
            
            <div className="grid grid-cols-2 gap-3 font-mono text-[11px]">
              <div className="space-y-1">
                <label className="text-slate-400 text-[10px]">Country</label>
                <select 
                  value={searchCountry} 
                  onChange={e => setSearchCountry(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white text-xs rounded-lg px-2.5 py-2 focus:outline-none"
                >
                  <option>United States</option>
                  <option>Pakistan</option>
                  <option>UAE</option>
                  <option>United Kingdom</option>
                  <option>Canada</option>
                  <option>Australia</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 text-[10px]">Province / State</label>
                <input 
                  type="text" 
                  value={searchProvince} 
                  onChange={e => setSearchProvince(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white text-xs rounded-lg px-2.5 py-2 focus:outline-none"
                  placeholder="e.g. CA"
                />
              </div>

              <div className="space-y-1 col-span-2">
                <label className="text-slate-400 text-[10px]">City / District</label>
                <input 
                  type="text" 
                  value={searchCity} 
                  onChange={e => setSearchCity(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white text-xs rounded-lg px-2.5 py-2 focus:outline-none"
                  placeholder="e.g. San Francisco"
                />
              </div>

              <div className="space-y-1 col-span-2">
                <label className="text-slate-400 text-[10px]">Category / Industry</label>
                <select 
                  value={searchCategory} 
                  onChange={e => setSearchCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white text-xs rounded-lg px-2.5 py-2 focus:outline-none"
                >
                  <option>Dentists</option>
                  <option>Roofing Companies</option>
                  <option>Real Estate Brokers</option>
                  <option>Gyms & Fitness</option>
                  <option>Schools</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 text-[10px]">Employee Count</label>
                <select 
                  value={searchEmployeeCount} 
                  onChange={e => setSearchEmployeeCount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white text-xs rounded-lg px-2.5 py-2 focus:outline-none"
                >
                  <option>All Sizes</option>
                  <option>1-10</option>
                  <option>11-50</option>
                  <option>51-200</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 text-[10px]">Est. Annual Revenue</label>
                <select 
                  value={searchRevenue} 
                  onChange={e => setSearchRevenue(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white text-xs rounded-lg px-2.5 py-2 focus:outline-none"
                >
                  <option>Any Revenue</option>
                  <option>Under $1M</option>
                  <option>$1M - $5M</option>
                  <option>$5M - $10M</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 text-[10px]">Google Map Rating</label>
                <select 
                  value={searchRating} 
                  onChange={e => setSearchRating(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white text-xs rounded-lg px-2.5 py-2 focus:outline-none"
                >
                  <option>Any Rating</option>
                  <option>Under 3.5 Stars</option>
                  <option>Under 4.0 Stars</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 text-[10px]">Website Status</label>
                <select 
                  value={searchWebsiteStatus} 
                  onChange={e => setSearchWebsiteStatus(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white text-xs rounded-lg px-2.5 py-2 focus:outline-none"
                >
                  <option>All</option>
                  <option>Outdated & Slow</option>
                  <option>No SSL Configured</option>
                  <option>No Booking System</option>
                </select>
              </div>
            </div>

            <button
              onClick={runPipelineExecution}
              disabled={isProcessingPipeline}
              className="w-full py-3 mt-2 bg-gradient-to-r from-cyan-600 via-[#DAA520] to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-wider font-mono transition flex items-center justify-center gap-2 shadow-lg"
            >
              {isProcessingPipeline ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  Processing Pipeline...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4 text-white animate-pulse" />
                  Deploy 12-Step Hunting Funnel
                </>
              )}
            </button>
          </div>

          {/* DYNAMIC REAL-TIME CONSOLE OUTPUT DISPLAY */}
          {pipelineLogs.length > 0 && (
            <div className="bg-black border border-slate-850 p-4 rounded-xl space-y-2">
              <span className="text-[9.5px] uppercase font-bold text-[#DAA520] font-mono block animate-pulse">🛰️ Live AI Pipeline Execution Diagnostics:</span>
              <div className="h-44 overflow-y-auto font-mono text-[9.5px] text-slate-400 space-y-1.5 scrollbar-thin scrollbar-thumb-slate-800 text-left">
                {pipelineLogs.map((log, idx) => (
                  <p key={idx} className={`leading-relaxed ${log.includes('❌') ? 'text-rose-400' : log.includes('💡') ? 'text-cyan-400' : log.includes('🧠') ? 'text-emerald-400' : 'text-slate-400'}`}>
                    {log}
                  </p>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* RIGHT PROSPECTS LIST TABLE / BENTO GRID */}
        <div className="lg:col-span-8 space-y-6">
          
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-850 pb-3">
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider flex items-center gap-1.5">
                  <Database className="w-4.5 h-4.5 text-cyan-400" />
                  Scouted Prospects Staging &amp; Verification
                </h3>
                <p className="text-[11px] text-slate-400 font-mono">Select a qualified lead to inspect automated BI Reports, build dynamic layouts, or queue email sequences.</p>
              </div>

              {/* View Layout buttons */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setViewLayout('table')}
                  className={`p-2 rounded-lg transition ${viewLayout === 'table' ? 'bg-[#DAA520]/15 text-[#DAA520]' : 'bg-slate-950 text-slate-500 hover:text-white'}`}
                  title="Spreadsheet view"
                >
                  <Table className="w-4.5 h-4.5" />
                </button>
                <button
                  onClick={() => setViewLayout('bento')}
                  className={`p-2 rounded-lg transition ${viewLayout === 'bento' ? 'bg-[#DAA520]/15 text-[#DAA520]' : 'bg-slate-950 text-slate-500 hover:text-white'}`}
                  title="Bento cards view"
                >
                  <LayoutGrid className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>

            {/* LIVE DUPLICATE MERGER ALERT SECTION */}
            {prospects.some(p => p.isDuplicate) && (
              <div className="bg-amber-950/20 border border-amber-500/20 p-4 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 mt-0.5">
                    <AlertTriangle className="w-4.5 h-4.5 animate-bounce" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider">Duplicate Record Flagged in Scraped Data</h4>
                    <p className="text-[10px] text-slate-400 font-mono leading-relaxed">
                      "London Roof Solutions" is already present or matches existing business identifiers (address/website coordinates) in current CRM database records.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => checkDuplicates(prospects.find(p => p.isDuplicate))}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black text-[10px] font-mono font-extrabold uppercase rounded-lg transition flex items-center gap-1.5 shrink-0"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Resolve Duplicate
                </button>
              </div>
            )}

            {/* DUPLICATE DETECTOR CONFIRMATION POPUP MODAL */}
            <AnimatePresence>
              {duplicateProspect && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="max-w-md w-full bg-[#0d0e12] border border-slate-800 p-6 rounded-2xl shadow-2xl space-y-4"
                  >
                    <div className="flex items-center gap-2.5 text-amber-400">
                      <AlertTriangle className="w-5 h-5 animate-pulse" />
                      <h3 className="text-sm font-bold uppercase font-mono">Confirm Business Records Merger</h3>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed font-mono">
                      Are you sure you want to merge duplicate entry <strong className="text-white">"{duplicateProspect.name}"</strong> with existing files in CRM database? AI will preserve historic notes, phone telemetry, and consolidate duplicate email/website fields.
                    </p>
                    <div className="p-3 bg-black/40 border border-slate-850 rounded-xl space-y-1 text-[10.5px] font-mono text-slate-400">
                      <div><strong className="text-white">Domain:</strong> {duplicateProspect.website}</div>
                      <div><strong className="text-white">Public Contact:</strong> {duplicateProspect.phone}</div>
                      <div><strong className="text-white">Location Match:</strong> {duplicateProspect.address}</div>
                    </div>
                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={() => setDuplicateProspect(null)}
                        className="flex-1 py-2 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 text-xs font-mono font-bold uppercase rounded-lg transition"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={mergeDuplicate}
                        className="flex-1 py-2 bg-amber-500 hover:bg-amber-400 text-black text-xs font-mono font-bold uppercase rounded-lg transition"
                      >
                        Merge Entries
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* VIEW LAYOUT RENDERING CONDITIONAL */}
            {viewLayout === 'table' ? (
              <div className="overflow-x-auto border border-slate-850 rounded-xl">
                <table className="w-full text-left font-mono text-[10.5px]">
                  <thead>
                    <tr className="bg-slate-950 border-b border-slate-850 text-slate-400 uppercase font-black text-[9px] select-none">
                      <th className="py-3.5 px-4">Business Name</th>
                      <th className="py-3.5 px-3">Category / Market</th>
                      <th className="py-3.5 px-3 text-center">Quality</th>
                      <th className="py-3.5 px-3 text-center">Intent</th>
                      <th className="py-3.5 px-3 text-center">Opportunity</th>
                      <th className="py-3.5 px-3">Revenue Value</th>
                      <th className="py-3.5 px-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850/60">
                    {prospects.map(p => {
                      const isSel = selectedProspect && selectedProspect.id === p.id;
                      return (
                        <tr
                          key={p.id}
                          onClick={() => { setSelectedProspect(p); triggerAudioEffect('action'); }}
                          className={`hover:bg-slate-850/35 transition cursor-pointer ${isSel ? 'bg-[#DAA520]/5 text-white border-l-2 border-[#DAA520]' : 'text-slate-300'}`}
                        >
                          <td className="py-4 px-4">
                            <div className="space-y-0.5 truncate max-w-[150px]">
                              <strong className="text-white text-xs font-bold block truncate">{p.name}</strong>
                              <span className="text-slate-500 block text-[9.5px] truncate">{p.city}, {p.country}</span>
                            </div>
                          </td>
                          <td className="py-4 px-3">
                            <div className="space-y-0.5">
                              <span className="text-white block font-semibold">{p.category}</span>
                              <span className="text-slate-500 block text-[9px] truncate">{p.techStack.split(',')[0]}</span>
                            </div>
                          </td>
                          <td className="py-4 px-3 text-center font-bold">
                            <div className="flex flex-col items-center">
                              <span className="text-amber-400">{p.leadQualityScore}%</span>
                              <div className="w-10 bg-slate-950 h-1 rounded overflow-hidden mt-1">
                                <div className="bg-amber-400 h-full" style={{ width: `${p.leadQualityScore}%` }} />
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-3 text-center font-bold">
                            <div className="flex flex-col items-center">
                              <span className="text-cyan-400">{p.buyerIntentScore}%</span>
                              <div className="w-10 bg-slate-950 h-1 rounded overflow-hidden mt-1">
                                <div className="bg-cyan-400 h-full" style={{ width: `${p.buyerIntentScore}%` }} />
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-3 text-center font-bold">
                            <span className="text-emerald-400 text-xs">{p.opportunityScore}%</span>
                          </td>
                          <td className="py-4 px-3 font-bold text-white">{p.estimatedRevenue}</td>
                          <td className="py-4 px-3 text-center">
                            <span className={`px-2.5 py-1 text-[8.5px] font-black uppercase rounded ${
                              p.pipelineStage === 'Won' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                              p.pipelineStage === 'Outreach Sent' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                              p.isDuplicate ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                              'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                            }`}>
                              {p.isDuplicate ? 'Duplicate' : p.pipelineStage}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {prospects.map(p => {
                  const isSel = selectedProspect && selectedProspect.id === p.id;
                  return (
                    <div
                      key={p.id}
                      onClick={() => { setSelectedProspect(p); triggerAudioEffect('action'); }}
                      className={`border p-4.5 rounded-xl space-y-3 hover:border-slate-800 cursor-pointer transition ${isSel ? 'bg-[#DAA520]/5 border-[#DAA520]' : 'bg-slate-950 border-slate-850'}`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div className="space-y-0.5 truncate">
                          <h4 className="text-white text-xs font-bold truncate">{p.name}</h4>
                          <span className="text-[10px] text-slate-500 block font-mono">{p.city}, {p.country} • {p.category}</span>
                        </div>
                        <span className={`px-2 py-0.5 text-[8px] font-bold font-mono uppercase rounded ${
                          p.pipelineStage === 'Won' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-cyan-500/10 text-cyan-400'
                        }`}>
                          {p.pipelineStage}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 font-mono text-[9px] text-center">
                        <div className="bg-black border border-slate-850 p-1.5 rounded">
                          <span className="text-slate-500 block">Quality</span>
                          <span className="text-amber-400 font-bold block text-xs">{p.leadQualityScore}%</span>
                        </div>
                        <div className="bg-black border border-slate-850 p-1.5 rounded">
                          <span className="text-slate-500 block">Intent</span>
                          <span className="text-cyan-400 font-bold block text-xs">{p.buyerIntentScore}%</span>
                        </div>
                        <div className="bg-black border border-slate-850 p-1.5 rounded">
                          <span className="text-slate-500 block">Priority</span>
                          <span className="text-emerald-400 font-bold block text-xs">{p.priorityScore}%</span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                        <span>Est. Revenue: <strong className="text-white">{p.estimatedRevenue}</strong></span>
                        <span className="text-cyan-400">Score: {p.opportunityScore}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* AI CLIENT RECOMMENDATION MATRIX PANEL */}
          <div className="bg-gradient-to-r from-slate-900 to-indigo-950 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="border-b border-white/5 pb-2.5">
              <h3 className="text-xs font-black font-mono uppercase tracking-wider text-white flex items-center gap-1.5">
                <Star className="w-4 h-4 text-[#DAA520] animate-spin-slow" />
                AI SCOUTING RECOMMENDATIONS &amp; GROWTH PREDICTIONS
              </h3>
              <p className="text-[10.5px] text-indigo-200 font-mono">The highest yielding client opportunities recommended based on structural design gaps.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
              <div className="bg-slate-950/60 border border-indigo-500/10 p-4 rounded-xl space-y-2 text-left">
                <span className="text-[#DAA520] font-bold text-[10px] uppercase block">🎯 Prime Acquisition Opportunity</span>
                <p className="text-white font-bold text-xs">Apex Dental Care (San Francisco)</p>
                <p className="text-slate-400 text-[10px] leading-relaxed">
                  Severe conversion friction combined with 12s load times. An elegant layout overhaul with automated HIPAA compliant scheduling represents a massive 35% growth prospect.
                </p>
                <div className="flex gap-2.5 text-[9.5px]">
                  <span className="text-emerald-400 font-bold">Est. Revenue: $2.8M</span>
                  <span className="text-cyan-400 font-bold">SLA Fit: High</span>
                </div>
              </div>

              <div className="bg-slate-950/60 border border-indigo-500/10 p-4 rounded-xl space-y-2 text-left">
                <span className="text-cyan-400 font-bold text-[10px] uppercase block">🎯 Emerging Market Target</span>
                <p className="text-white font-bold text-xs">Karachi Fitness Arena (Karachi)</p>
                <p className="text-slate-400 text-[10px] leading-relaxed">
                  Highly prestigious Block 4 Clifton gym running outdated PHP without online subscription billing gateways. High-ticket local potential using revenue sharing structures.
                </p>
                <div className="flex gap-2.5 text-[9.5px]">
                  <span className="text-emerald-400 font-bold">Est. Revenue: ₨ 8.5M</span>
                  <span className="text-cyan-400 font-bold">SLA Fit: Medium</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* 4. ACTIVE PROSPECT DETAILED INTELLIGENCE PANEL */}
      {selectedProspect && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-2xl">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-850 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-sm">🏢</span>
                <h3 className="text-base font-bold text-white">{selectedProspect.name}</h3>
                <span className="text-[10px] font-mono bg-slate-950 border border-slate-800 px-2.5 py-0.5 rounded text-slate-400">
                  {selectedProspect.city}, {selectedProspect.country}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                Opportunity Score: <span className="text-emerald-400 font-black">{selectedProspect.opportunityScore}%</span> • Est. Revenue: <span className="text-white font-bold">{selectedProspect.estimatedRevenue}</span>
              </p>
            </div>

            {/* TAB SELECTORS */}
            <div className="flex flex-wrap gap-1 font-mono text-[10.5px]">
              {[
                { id: 'bi', label: '📊 BI Report', icon: FileText },
                { id: 'demo', label: '🎨 Personalized Demo', icon: LayoutGrid },
                { id: 'outreach', label: '📧 Gmail OS Outreach', icon: Mail },
                { id: 'crm', label: '🗄️ CRM Pipeline Track', icon: Database }
              ].map(t => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => { setActiveDetailTab(t.id as any); triggerAudioEffect('action'); }}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border transition ${
                      activeDetailTab === t.id
                        ? 'bg-[#DAA520]/15 border-[#DAA520]/40 text-white font-black'
                        : 'bg-slate-950 border-transparent text-slate-400 hover:text-white hover:bg-slate-900'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* TAB CONTENTS CONDITIONAL */}
          
          {/* A. BUSINESS INTELLIGENCE TAB */}
          {activeDetailTab === 'bi' && (
            <div className="space-y-6 animate-fadeIn">
              {/* TRIGGER LIVE AI VERIFICATION & ANALYSIS */}
              <div className="bg-gradient-to-r from-indigo-950/80 via-slate-900 to-slate-950 border border-indigo-500/30 p-4 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                      AI Business Intelligence &amp; Verification Engine
                    </h4>
                  </div>
                  <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                    Run real-time Gemini AI verification on {selectedProspect.name} to detect fake leads, generate Website Opportunity Scores (0-100), and build custom sales angles.
                  </p>
                </div>
                <button
                  onClick={() => handleRunAIVerifyAndAnalyze()}
                  disabled={isAnalyzingLead}
                  className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-black font-mono font-black text-xs uppercase rounded-xl transition flex items-center gap-2 shrink-0 shadow-lg cursor-pointer"
                >
                  {isAnalyzingLead ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-black" />
                      Analyzing Business...
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 fill-current" />
                      Execute AI Deep Verification
                    </>
                  )}
                </button>
              </div>

              {/* REAL-TIME AI ANALYSIS RESULT DISPLAY */}
              {realTimeAnalysisResult && (
                <div className="bg-slate-950 border border-amber-500/30 p-5 rounded-2xl space-y-4 shadow-xl">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4.5 h-4.5 text-amber-400" />
                      <h4 className="text-xs font-black uppercase text-white tracking-wider">
                        Real-Time Verification &amp; BI Strategy Report
                      </h4>
                    </div>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-extrabold">
                      AI SCORE: {realTimeAnalysisResult.intelligenceReport?.websiteOpportunityScore || 88}/100
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
                    <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                      <span className="text-slate-500 text-[9px] uppercase font-bold block">Business Existence</span>
                      <span className="text-emerald-400 font-bold">
                        {realTimeAnalysisResult.verification?.isRealBusiness ? 'Verified Active Business' : 'Unverified Listing'}
                      </span>
                    </div>

                    <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                      <span className="text-slate-500 text-[9px] uppercase font-bold block">Recommended Site Type</span>
                      <span className="text-cyan-400 font-bold">
                        {realTimeAnalysisResult.intelligenceReport?.recommendedWebsiteType || 'High-Converting React Portal'}
                      </span>
                    </div>

                    <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                      <span className="text-slate-500 text-[9px] uppercase font-bold block">Sales Angle</span>
                      <span className="text-amber-400 font-bold truncate block">
                        {realTimeAnalysisResult.intelligenceReport?.salesAngle || 'Urgent Mobile Booking Expansion'}
                      </span>
                    </div>
                  </div>

                  {/* Pitch Scripts */}
                  {realTimeAnalysisResult.intelligenceReport?.coldCallScript && (
                    <div className="space-y-3 pt-2">
                      <div className="p-3 bg-black/60 border border-slate-850 rounded-xl space-y-1">
                        <span className="text-amber-400 text-[10px] uppercase font-bold block">📞 AI Generated Cold Call Script:</span>
                        <p className="text-slate-300 text-[11px] font-mono leading-relaxed italic">
                          "{realTimeAnalysisResult.intelligenceReport.coldCallScript}"
                        </p>
                      </div>

                      <div className="p-3 bg-black/60 border border-slate-850 rounded-xl space-y-1">
                        <span className="text-emerald-400 text-[10px] uppercase font-bold block">💬 AI Generated WhatsApp Message Pitch:</span>
                        <p className="text-slate-300 text-[11px] font-mono leading-relaxed">
                          {realTimeAnalysisResult.intelligenceReport.whatsAppMessage}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-8 space-y-5">
                  <div className="bg-slate-950 border border-slate-850 p-5 rounded-2xl space-y-3.5">
                    <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider border-b border-slate-850 pb-2">Business Profile &amp; Intelligence Summary</h4>
                    <p className="text-xs text-slate-300 font-mono leading-relaxed">{selectedProspect.businessSummary}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-emerald-950/10 border border-emerald-500/20 p-5 rounded-2xl space-y-3">
                      <h5 className="text-[10px] font-black text-emerald-400 uppercase font-mono tracking-wider flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5" />
                        Business Strengths
                      </h5>
                      <ul className="space-y-2 font-mono text-[10.5px] text-slate-300 list-disc list-inside">
                        {selectedProspect.strengths.map((str: string, i: number) => (
                          <li key={i}>{str}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-rose-950/10 border border-rose-500/20 p-5 rounded-2xl space-y-3">
                      <h5 className="text-[10px] font-black text-rose-400 uppercase font-mono tracking-wider flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Identified Vulnerabilities
                      </h5>
                      <ul className="space-y-2 font-mono text-[10.5px] text-slate-300 list-disc list-inside">
                        {selectedProspect.weaknesses.map((weak: string, i: number) => (
                          <li key={i}>{weak}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

              <div className="md:col-span-4 bg-slate-950 border border-slate-850 p-5 rounded-2xl space-y-4">
                <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider border-b border-slate-850 pb-2">AI Pitching Configuration</h4>
                
                <div className="space-y-3.5 font-mono text-[10.5px]">
                  <div className="space-y-0.5 bg-slate-900 border border-slate-850 p-3 rounded-xl">
                    <span className="text-slate-500 text-[8.5px] uppercase block">Growth Potential Projection</span>
                    <p className="text-slate-200 leading-relaxed text-[10px] mt-1">{selectedProspect.growthPotential}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="bg-slate-900 border border-slate-850 p-2.5 rounded-xl">
                      <span className="text-slate-500 text-[8px] uppercase block">Recommended Price</span>
                      <strong className="text-emerald-400 text-[11px] block mt-1">{selectedProspect.pricingTier.split(' + ')[0]}</strong>
                    </div>
                    <div className="bg-slate-900 border border-slate-850 p-2.5 rounded-xl">
                      <span className="text-slate-500 text-[8px] uppercase block">Maintenance Cost</span>
                      <strong className="text-[#DAA520] text-[11px] block mt-1">{selectedProspect.pricingTier.split(' + ')[1] || '₨ 15k/mo'}</strong>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-slate-500 text-[8.5px] uppercase block">Technical Audit Signature</span>
                    <div className="bg-slate-900 border border-slate-850 p-2.5 rounded-xl text-[9px] text-slate-400 font-mono truncate">
                      {selectedProspect.techStack}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-slate-500 text-[8.5px] uppercase block">SEO Index Status</span>
                    <div className="bg-slate-900 border border-slate-850 p-2.5 rounded-xl text-[9px] text-slate-400 font-mono">
                      {selectedProspect.seoStatus}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

          {/* B. PERSONALIZED DEMO TAB */}
          {activeDetailTab === 'demo' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="flex justify-between items-center bg-slate-950 border border-slate-850 p-4 rounded-xl">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-white uppercase font-mono">Simulated Layout Preview Frame</h4>
                  <p className="text-[10px] text-slate-400 font-mono">AI Website Builder assembled this design based on public business coordinates.</p>
                </div>
                <div className="flex gap-1.5 font-mono text-[9.5px]">
                  <button
                    onClick={() => { setDemoViewport('desktop'); triggerAudioEffect('action'); }}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border transition ${demoViewport === 'desktop' ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400 font-bold' : 'bg-slate-900 border-slate-850 text-slate-400'}`}
                  >
                    <Monitor className="w-3 h-3" />
                    <span>Desktop</span>
                  </button>
                  <button
                    onClick={() => { setDemoViewport('tablet'); triggerAudioEffect('action'); }}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border transition ${demoViewport === 'tablet' ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400 font-bold' : 'bg-slate-900 border-slate-850 text-slate-400'}`}
                  >
                    <Tablet className="w-3 h-3" />
                    <span>Tablet</span>
                  </button>
                  <button
                    onClick={() => { setDemoViewport('mobile'); triggerAudioEffect('action'); }}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border transition ${demoViewport === 'mobile' ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400 font-bold' : 'bg-slate-900 border-slate-850 text-slate-400'}`}
                  >
                    <Smartphone className="w-3 h-3" />
                    <span>Mobile</span>
                  </button>
                </div>
              </div>

              {/* DEMO SIMULATOR INTERACTIVE PREVIEW */}
              <div className="flex justify-center items-center py-6 bg-slate-950 rounded-2xl border border-slate-850 min-h-[380px] overflow-hidden relative">
                
                {/* Simulated device frames */}
                <div 
                  className={`bg-slate-900 border-4 border-slate-800 rounded-3xl overflow-hidden transition-all duration-300 relative shadow-2xl ${
                    demoViewport === 'desktop' ? 'w-[680px] h-[340px]' :
                    demoViewport === 'tablet' ? 'w-[420px] h-[340px]' :
                    'w-[240px] h-[340px]'
                  }`}
                >
                  {/* Web header */}
                  <div className="bg-slate-950 border-b border-slate-850 px-4 py-2 flex justify-between items-center text-[10px]">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                      <strong className="text-white text-[9px] font-mono">{selectedProspect.name}</strong>
                    </div>
                    <div className="flex gap-2 text-slate-400 font-sans text-[8.5px]">
                      <span>Services</span>
                      <span>About</span>
                      <span>Reviews</span>
                    </div>
                  </div>

                  {/* Web Hero content */}
                  <div className="p-6 text-center space-y-4 flex flex-col items-center justify-center h-[calc(100%-35px)] relative">
                    <div className="absolute inset-0 bg-gradient-to-b from-[#DAA520]/5 via-transparent to-black/30 pointer-events-none select-none" />
                    <span className="text-[8px] bg-[#DAA520]/15 text-[#DAA520] font-black uppercase px-2.5 py-0.5 rounded-full z-10 font-mono">Next-Gen Rebuild</span>
                    <h4 className="text-sm font-black text-white leading-tight max-w-sm z-10 font-mono">
                      Dynamic Health, Comfort &amp; Professional Care at {selectedProspect.name}
                    </h4>
                    <p className="text-[8.5px] text-slate-400 max-w-xs leading-relaxed z-10 font-sans">
                      Enjoy state-of-the-art booking structures, 1-click WhatsApp assistance, and encrypted appointment schedules.
                    </p>
                    <button 
                      onClick={() => { triggerAudioEffect('success'); setLogNotification("Interactive CTA Click simulation tracked successfully!"); setTimeout(() => setLogNotification(null), 3000); }}
                      className="px-4 py-2 bg-[#DAA520] text-black text-[9px] font-black uppercase rounded-lg z-10 hover:bg-amber-400 transition"
                    >
                      Book a Session Now
                    </button>
                  </div>
                </div>

              </div>

              <div className="flex justify-between items-center">
                <span className="text-[10px] text-slate-400 font-mono">🔗 Secure Custom URL: <strong className="text-white">https://rebuilt-demo.ai/secure/{selectedProspect.id}</strong></span>
                <button
                  onClick={generatePersonalizedDemo}
                  disabled={isGeneratingDemo}
                  className="px-4 py-2 bg-slate-950 border border-slate-800 text-[#DAA520] hover:text-white hover:bg-slate-800 text-[10px] font-mono font-bold uppercase rounded-xl transition"
                >
                  Regenerate Design Template
                </button>
              </div>
            </div>
          )}

          {/* C. GMAIL OS OUTREACH TAB */}
          {activeDetailTab === 'outreach' && (
            <div className="space-y-4.5 animate-fadeIn">
              <div className="bg-slate-950 border border-slate-850 p-4.5 rounded-xl space-y-3">
                <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                  <span className="text-[10px] font-bold text-white font-mono uppercase tracking-wider">Configure Personalized Gmail Sequence</span>
                  <span className="text-[9px] text-slate-500 font-mono">Google WorkHub API Integrations</span>
                </div>

                <div className="space-y-3 font-mono text-xs text-left">
                  <div className="space-y-1">
                    <label className="text-slate-400 text-[10px]">Email Subject:</label>
                    <input
                      type="text"
                      value={customSubject}
                      onChange={e => setCustomSubject(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-[#DAA520]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-400 text-[10px]">Email Body Template:</label>
                    <textarea
                      value={customBody}
                      onChange={e => setCustomBody(e.target.value)}
                      className="w-full h-56 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-[#DAA520] leading-relaxed"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <p className="text-[9px] text-slate-500 font-mono leading-normal max-w-md">
                  🚀 Deploying outreach automatically pushes leads into Saved Prospects, logs scheduled meetings, and updates overall analytics.
                </p>
                <button
                  onClick={handleDeployOutreach}
                  disabled={isDeployingOutreach}
                  className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-mono text-[10.5px] font-black uppercase rounded-xl transition flex items-center gap-1.5 shadow-lg"
                >
                  {isDeployingOutreach ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Deploying...
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      Push to Google WorkHub &amp; Outreach
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* D. CRM PIPELINE TAB */}
          {activeDetailTab === 'crm' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="bg-slate-950 border border-slate-850 p-5 rounded-xl space-y-4">
                <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider border-b border-slate-850 pb-2">Active Lead CRM Pipeline Tracker</h4>
                
                <div className="relative pt-2 pb-6">
                  {/* Connecting Line */}
                  <div className="absolute top-[34px] left-8 right-8 h-0.5 bg-slate-850" />
                  
                  <div className="relative grid grid-cols-5 text-center font-mono text-[10px] uppercase select-none">
                    {[
                      { stage: 'Verified', label: '1. Scanned' },
                      { stage: 'Outreach Sent', label: '2. Contacted' },
                      { stage: 'Demo Viewed', label: '3. Demo Opened' },
                      { stage: 'Replied', label: '4. Replied' },
                      { stage: 'Won', label: '5. Contract Won' }
                    ].map((step, idx) => {
                      const stagesList = ['Verified', 'Outreach Sent', 'Demo Viewed', 'Replied', 'Won'];
                      const currentIdx = stagesList.indexOf(selectedProspect.pipelineStage || 'Verified');
                      const stepIdx = stagesList.indexOf(step.stage);
                      const isDone = stepIdx <= currentIdx;
                      const isCurrent = stepIdx === currentIdx;

                      return (
                        <div 
                          key={idx} 
                          onClick={() => setStageLocally(step.stage)}
                          className="flex flex-col items-center gap-2 cursor-pointer group"
                        >
                          <div className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all ${
                            isCurrent ? 'bg-cyan-500/10 border-cyan-400 text-cyan-400 shadow-md shadow-cyan-400/20' :
                            isDone ? 'bg-emerald-500/10 border-emerald-400 text-emerald-400' :
                            'bg-slate-900 border-slate-850 text-slate-600 group-hover:border-slate-700'
                          }`}>
                            {isDone ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                          </div>
                          <span className={`font-bold ${isCurrent ? 'text-cyan-400' : isDone ? 'text-emerald-400' : 'text-slate-500'}`}>
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-850 p-4.5 rounded-xl space-y-3 font-mono text-[10px] text-slate-400 text-left">
                <h5 className="font-bold text-white uppercase text-[10.5px]">Automation Rules Configuration</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-900 rounded-lg space-y-1">
                    <span className="text-[#DAA520] font-black uppercase text-[8.5px]">SMART DRIP RULE 1</span>
                    <p className="text-slate-200">If email opened but demo has no click views for 48 hours, auto-dispatch Follow-Up #2 (Pain Points focus).</p>
                  </div>
                  <div className="p-3 bg-slate-900 rounded-lg space-y-1">
                    <span className="text-cyan-400 font-black uppercase text-[8.5px]">SMART DRIP RULE 2</span>
                    <p className="text-slate-200">If client books scheduling meeting on Google Meet, stop active sequence queue instantly and create sales pipeline task.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
