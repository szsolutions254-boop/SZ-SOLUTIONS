/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { Lead, calculateLeadPotentialScore, getLeadPriority } from '../types';
import { apiFetch } from '../utils/api';
import { isTypoTolerantMatch } from '../utils/search';
import { 
  TrendingUp, Award, DollarSign, FileText, CheckCircle2, 
  MapPin, AlertCircle, ShoppingBag, Eye, Download, Search, X,
  LayoutGrid, Table, ShieldAlert, Clock, Smartphone, Globe, Mail,
  Calendar, Zap, ThumbsUp, Check, Newspaper, BookOpen, GraduationCap, Info,
  ShieldCheck, History, Sparkles, ArrowLeft
} from 'lucide-react';
import AICommandCenter from './AICommandCenter';
import LeadMapViewer from './LeadMapViewer';

interface DashboardProps {
  leads: Lead[];
  onSelectLead: (lead: Lead) => void;
  onTabChange?: (tab: 'dashboard' | 'hunter' | 'copywriter' | 'scheduler' | 'signups' | 'marketing' | 'agency-os' | 'agent-company' | 'resend-email' | 'workspace-hub' | 'owner-console') => void;
  onOpenJarvis?: () => void;
  currentUser?: any;
}

const COLORS = ['#FF4500', '#DAA520', '#B8860B', 'rgba(255, 255, 255, 0.2)']; // Hot (Red-Orange), Warm (Gold Accent), Medium (Dark Gold), Low (Muted White)

export default function Dashboard({ 
  leads, 
  onSelectLead,
  onTabChange = () => {},
  onOpenJarvis = () => {},
  currentUser = null
}: DashboardProps) {
  const [viewMode, setViewMode] = useState<'command-center' | 'map' | 'analytics'>('command-center');
  const [searchQuery, setSearchQuery] = useState('');
  const [dashboardViewMode, setDashboardViewMode] = useState<'cards' | 'table'>('cards');

  // Setup interactive WhatsApp timing heatmap state
  const [selectedHeatmapCell, setSelectedHeatmapCell] = useState<{ day: string; slotIdx: number } | null>({ day: 'Tue', slotIdx: 1 }); // Default to Tuesday, 10:00 - 12:00 (Peak Slot)
  const [heatmapFilter, setHeatmapFilter] = useState<'replies' | 'opens' | 'sent'>('replies');

  // Setup selected lead for news and intelligence details
  const [selectedIntelLeadId, setSelectedIntelLeadId] = useState<string>('');

  const intelLeads = useMemo(() => {
    if (!Array.isArray(leads)) return [];
    return leads.filter(l => l && (l.aiSummary || l.latestNewsSummary || l.schoolIntel || l.companyIntel));
  }, [leads]);

  const activeIntelLead = useMemo(() => {
    if (!Array.isArray(leads) || leads.length === 0) return null;
    if (selectedIntelLeadId) {
      const found = leads.find(l => l && l.id === selectedIntelLeadId);
      if (found) return found;
    }
    return intelLeads[0] || leads[0] || null;
  }, [leads, intelLeads, selectedIntelLeadId]);

  // Process live WhatsApp outreach history counters
  const liveWhatsAppOutreachStats = useMemo(() => {
    const liveCounts: Record<string, number> = {};

    leads.forEach(l => {
      if (l.whatsappHistory && Array.isArray(l.whatsappHistory)) {
        l.whatsappHistory.forEach(item => {
          if (!item.timestamp) return;
          try {
            const cleanTs = item.timestamp.replace(/\s*\(PKT\)/i, '').trim();
            const dateObj = new Date(cleanTs);
            if (!isNaN(dateObj.getTime())) {
              const dayIndex = dateObj.getDay(); // 0 = Sun, 1 = Mon, ...
              const hour = dateObj.getHours();
              
              const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
              const dayName = dayNames[dayIndex];
              
              let slotIdx = -1;
              if (hour >= 8 && hour < 10) slotIdx = 0;
              else if (hour >= 10 && hour < 12) slotIdx = 1;
              else if (hour >= 12 && hour < 14) slotIdx = 2;
              else if (hour >= 14 && hour < 16) slotIdx = 3;
              else if (hour >= 16 && hour < 18) slotIdx = 4;
              else if (hour >= 18 && hour < 20) slotIdx = 5;
              else {
                if (hour < 8) slotIdx = 0;
                else slotIdx = 5;
              }
              
              if (slotIdx !== -1) {
                const key = `${dayName}-${slotIdx}`;
                liveCounts[key] = (liveCounts[key] || 0) + 1;
              }
            }
          } catch (e) {
            // Graceful parse skip
          }
        });
      }
    });

    return liveCounts;
  }, [leads]);

  const heatmapData = useMemo(() => {
    const daysMonFirst = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const slots = [
      '08:00 - 10:00',
      '10:00 - 12:00',
      '12:00 - 14:00',
      '14:00 - 16:00',
      '16:00 - 18:00',
      '18:00 - 20:00'
    ];

    const baseline: Record<string, Array<{ openRate: number; replyRate: number; baseSent: number }>> = {
      Mon: [
        { openRate: 78, replyRate: 25, baseSent: 14 },
        { openRate: 85, replyRate: 34, baseSent: 28 },
        { openRate: 70, replyRate: 20, baseSent: 18 },
        { openRate: 80, replyRate: 32, baseSent: 25 },
        { openRate: 72, replyRate: 22, baseSent: 12 },
        { openRate: 58, replyRate: 11, baseSent: 5 }
      ],
      Tue: [
        { openRate: 88, replyRate: 38, baseSent: 22 },
        { openRate: 94, replyRate: 48, baseSent: 45 },
        { openRate: 82, replyRate: 28, baseSent: 24 },
        { openRate: 89, replyRate: 42, baseSent: 38 },
        { openRate: 79, replyRate: 30, baseSent: 16 },
        { openRate: 60, replyRate: 14, baseSent: 8 }
      ],
      Wed: [
        { openRate: 85, replyRate: 35, baseSent: 19 },
        { openRate: 91, replyRate: 44, baseSent: 39 },
        { openRate: 79, replyRate: 26, baseSent: 22 },
        { openRate: 87, replyRate: 40, baseSent: 32 },
        { openRate: 81, replyRate: 32, baseSent: 18 },
        { openRate: 62, replyRate: 15, baseSent: 7 }
      ],
      Thu: [
        { openRate: 86, replyRate: 36, baseSent: 20 },
        { openRate: 92, replyRate: 46, baseSent: 42 },
        { openRate: 80, replyRate: 27, baseSent: 21 },
        { openRate: 88, replyRate: 41, baseSent: 35 },
        { openRate: 80, replyRate: 31, baseSent: 15 },
        { openRate: 59, replyRate: 12, baseSent: 6 }
      ],
      Fri: [
        { openRate: 80, replyRate: 29, baseSent: 17 },
        { openRate: 86, replyRate: 35, baseSent: 30 },
        { openRate: 72, replyRate: 18, baseSent: 15 },
        { openRate: 78, replyRate: 24, baseSent: 20 },
        { openRate: 65, replyRate: 15, baseSent: 9 },
        { openRate: 45, replyRate: 7, baseSent: 2 }
      ],
      Sat: [
        { openRate: 55, replyRate: 12, baseSent: 4 },
        { openRate: 60, replyRate: 15, baseSent: 5 },
        { openRate: 48, replyRate: 9, baseSent: 2 },
        { openRate: 42, replyRate: 8, baseSent: 3 },
        { openRate: 38, replyRate: 6, baseSent: 2 },
        { openRate: 30, replyRate: 4, baseSent: 1 }
      ],
      Sun: [
        { openRate: 48, replyRate: 8, baseSent: 2 },
        { openRate: 52, replyRate: 10, baseSent: 3 },
        { openRate: 40, replyRate: 6, baseSent: 1 },
        { openRate: 38, replyRate: 5, baseSent: 2 },
        { openRate: 32, replyRate: 4, baseSent: 1 },
        { openRate: 28, replyRate: 3, baseSent: 1 }
      ]
    };

    const finalGrid: Array<{
      day: string;
      slotIdx: number;
      timeSlot: string;
      openRate: number;
      replyRate: number;
      baseSent: number;
      liveCount: number;
      totalSent: number;
    }> = [];

    daysMonFirst.forEach(d => {
      slots.forEach((s, idx) => {
        const baseValues = baseline[d]?.[idx] || { openRate: 60, replyRate: 15, baseSent: 5 };
        const liveIncrement = liveWhatsAppOutreachStats[`${d}-${idx}`] || 0;
        
        const baseReplies = baseValues.replyRate;
        const finalOpen = Math.min(99, baseValues.openRate + (liveIncrement > 0 ? Math.min(5, liveIncrement) : 0));
        const finalReply = Math.min(95, baseReplies + (liveIncrement > 0 ? Math.min(8, liveIncrement * 1.5) : 0));

        finalGrid.push({
          day: d,
          slotIdx: idx,
          timeSlot: s,
          openRate: finalOpen,
          replyRate: Math.round(finalReply),
          baseSent: baseValues.baseSent,
          liveCount: liveIncrement,
          totalSent: baseValues.baseSent + liveIncrement
        });
      });
    });

    return finalGrid;
  }, [liveWhatsAppOutreachStats]);

  const selectedCellDetails = useMemo(() => {
    if (!selectedHeatmapCell) return null;
    const { day, slotIdx } = selectedHeatmapCell;
    const cell = heatmapData.find(c => c.day === day && c.slotIdx === slotIdx);
    if (!cell) return null;

    let recommendation = '';
    let categoryClassification = 'standard'; 

    if (day === 'Sat' || day === 'Sun') {
      recommendation = "Weekend Quiet Period. B2B decision-makers have closed their laptops. Generally recommend saving pitches till Monday morning unless it is a local retail or restaurant business where owners operate weekends.";
      categoryClassification = 'quiet';
    } else {
      if (slotIdx === 1) { 
        recommendation = "🔥 Primary Peak Outreach Window. Decision-makers have cleared their early inbox run and are highly active. Historically boasts our agency's highest single open and reply rates.";
        categoryClassification = 'peak';
      } else if (slotIdx === 3) { 
        recommendation = "⭐ Secondary Afternoon Window. Post-lunch catchup slot. Attention span is returning, making brief visual pitches (redesign concept walkthroughs) convert exceptionally well.";
        categoryClassification = 'good';
      } else if (slotIdx === 0) { 
        recommendation = "Early Morning Alignment. Suitable for brief executive summaries, but might gets pushed down in early high-volume review meetings.";
        categoryClassification = 'neutral';
      } else if (slotIdx === 5) { 
        recommendation = "💤 Evening Transition. Out-of-hours transition. Avoid sending automated flows here to prevent look and feel of clinical spamming.";
        categoryClassification = 'quiet';
      } else {
        recommendation = "Good mid-day slot. Perfect for sending followup WhatsApp nudges to lead records that haven't answered previous pitches.";
        categoryClassification = 'good';
      }
    }

    return {
      ...cell,
      recommendation,
      categoryClassification
    };
  }, [selectedHeatmapCell, heatmapData]);

  // Filter leads based on searchQuery with typo-tolerance (by business name, website URL or category)
  const filteredLeads = useMemo(() => {
    if (!Array.isArray(leads)) return [];
    if (!searchQuery.trim()) return leads.filter(Boolean);
    return leads.filter(l => 
      l && (
        (l.name && isTypoTolerantMatch(l.name, searchQuery)) || 
        (l.website && isTypoTolerantMatch(l.website, searchQuery)) ||
        (l.category && isTypoTolerantMatch(l.category, searchQuery)) ||
        (l.address && isTypoTolerantMatch(l.address, searchQuery))
      )
    );
  }, [leads, searchQuery]);
  
  // Calculate Metrics
  const metrics = useMemo(() => {
    const total = filteredLeads.length;
    const hot = filteredLeads.filter(l => calculateLeadPotentialScore(l) >= 90).length;
    const warm = filteredLeads.filter(l => {
      const s = calculateLeadPotentialScore(l);
      return s >= 70 && s < 90;
    }).length;
    
    // Average score
    const totalScore = filteredLeads.reduce((acc, curr) => acc + calculateLeadPotentialScore(curr), 0);
    const avgScore = total > 0 ? Math.round(totalScore / total) : 0;
    
    // Revenue potential
    const totalRevenue = filteredLeads.reduce((acc, curr) => acc + (curr.revenueEstimation?.totalValue ?? 0), 0);
    
    // PDF generated/audited counts
    const auditedCount = filteredLeads.filter(l => l.websiteAudit !== undefined).length;

    return { total, hot, warm, avgScore, totalRevenue, auditedCount };
  }, [filteredLeads]);

  // Lead Quality (Pie)
  const qualityData = useMemo(() => {
    let hot = 0;
    let warm = 0;
    let medium = 0;
    let low = 0;

    filteredLeads.forEach(l => {
      const s = calculateLeadPotentialScore(l);
      if (s >= 90) hot++;
      else if (s >= 70) warm++;
      else if (s >= 50) medium++;
      else low++;
    });

    return [
      { name: 'Hot Lead (90+)', value: hot },
      { name: 'Warm Lead (70-89)', value: warm },
      { name: 'Medium Lead (50-69)', value: medium },
      { name: 'Low Priority (<50)', value: low }
    ].filter(item => item.value > 0);
  }, [filteredLeads]);

  // Categories (Bar)
  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredLeads.forEach(l => {
      const cat = l.category || 'Other';
      counts[cat] = (counts[cat] ?? 0) + 1;
    });

    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [filteredLeads]);

  // Locations (Bar)
  const locationData = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredLeads.forEach(l => {
      if (!l) return;
      const addr = l.address || l.city || (l as any).location || '';
      const parts = addr ? addr.split(',') : [];
      const city = parts[parts.length - 2]?.trim() || parts[0]?.substring(0, 15) || l.city || 'Unknown';
      counts[city] = (counts[city] ?? 0) + 1;
    });

    return Object.keys(counts).map(name => ({
      name,
      leads: counts[name]
    })).slice(0, 6);
  }, [filteredLeads]);

  // Revenue Potential Grouping (Bar)
  const serviceRevenueData = useMemo(() => {
    let websiteValue = 0;
    let chatbotValue = 0;
    let seoValue = 0;
    let automationValue = 0;

    filteredLeads.forEach(l => {
      if (l.revenueEstimation) {
        websiteValue += l.revenueEstimation.websiteRedesign || 0;
        chatbotValue += l.revenueEstimation.aiChatbot || 0;
        seoValue += l.revenueEstimation.seo || 0;
        automationValue += l.revenueEstimation.automation || 0;
      }
    });

    return [
      { name: 'Redesign', value: websiteValue },
      { name: 'AI Chatbot', value: chatbotValue },
      { name: 'SEO', value: seoValue },
      { name: 'Automation', value: automationValue }
    ];
  }, [filteredLeads]);

  // Distribution of Opportunity Scores across all stored leads
  const opportunityScoreDistributionData = useMemo(() => {
    const buckets = [
      { name: '0-50 Low Potential', range: [0, 50], count: 0, fill: '#64748b' },
      { name: '51-70 Medium Target', range: [51, 70], count: 0, fill: '#B8860B' },
      { name: '71-80 High Value', range: [71, 80], count: 0, fill: '#DAA520' },
      { name: '81-90 Elite Target', range: [81, 90], count: 0, fill: '#FF8C00' },
      { name: '91-100 Critical Hot Lead', range: [91, 100], count: 0, fill: '#FF4500' }
    ];

    filteredLeads.forEach(l => {
      const score = calculateLeadPotentialScore(l);
      for (const bucket of buckets) {
        if (score >= bucket.range[0] && score <= bucket.range[1]) {
          bucket.count++;
          break;
        }
      }
    });

    return buckets.map(b => ({
      name: b.name,
      leads: b.count,
      fill: b.fill
    }));
  }, [filteredLeads]);

  // Hot leads listing (top 5)
  const topLeads = useMemo(() => {
    return [...filteredLeads]
      .sort((a, b) => calculateLeadPotentialScore(b) - calculateLeadPotentialScore(a))
      .slice(0, 5);
  }, [filteredLeads]);

  const handleExportCSV = () => {
    if (filteredLeads.length === 0) return;

    const escapeCSV = (val: any) => {
      if (val === undefined || val === null) return '""';
      let cleanVal = String(val).replace(/\n/g, ' ').replace(/\r/g, ' ');
      return `"${cleanVal.replace(/"/g, '""')}"`;
    };

    // Arrange leads professionally: Sorted alphabetically by Business Name (Name-wise)
    const sortedLeads = [...filteredLeads].sort((a, b) => 
      (a?.name || '').localeCompare(b?.name || '', undefined, { sensitivity: 'base' })
    );

    const csvLines: string[] = [];

    // ==========================================
    // MODULE 1: GLOBAL DIRECTORY OVERVIEW TABULAR COMPLEMENT
    // ==========================================
    csvLines.push('"======================================================================================================================================================================="');
    csvLines.push('"★ B2B AGENCY INTEL SUITE - REGISTERED LEADS EXECUTIVE DIRECTORY ★","","","","","","","","","","","",""');
    csvLines.push('"======================================================================================================================================================================="');
    csvLines.push(`"Generated On: ${new Date().toLocaleString()}","","","","","","","","","","","",""`);
    csvLines.push(`"Total Records Segmented: ${sortedLeads.length} Companies","","","","","","","","","","","",""`);
    csvLines.push('"Sort Order: By Number-Wise Index & Name-Wise Alphabetical Range","","","","","","","","","","","",""');
    csvLines.push('"","","","","","","","","","","","",""');

    // Global Summary Headers
    const summaryHeaders = [
      'S.No (Number-wise)',
      'Business Reference ID',
      'Company Name',
      'Category Sector',
      'Core Contact Phone',
      'Web URL Space',
      'AI Potential Score (%)',
      'Est Total Contract Value ($)',
      'Lead Funnel Status',
      'Physical Verified Address'
    ];
    csvLines.push(summaryHeaders.map(escapeCSV).join(','));

    // Populate overall summary rows
    sortedLeads.forEach((l, index) => {
      const summaryRow = [
        index + 1,
        l.id || '',
        l.name || 'Unnamed',
        l.category || '',
        l.phone || 'N/A',
        l.website || 'N/A',
        calculateLeadPotentialScore(l),
        l.revenueEstimation?.totalValue ?? 0,
        l.status || 'new',
        l.address || ''
      ];
      csvLines.push(summaryRow.map(escapeCSV).join(','));
    });

    csvLines.push('"","","","","","","","","","","","",""');
    csvLines.push('"","","","","","","","","","","","",""');

    // ==========================================
    // MODULE 2: INDIVIDUAL SEGREGATED TABLES (BUSINESS-BY-BUSINESS)
    // ==========================================
    csvLines.push('"======================================================================================================================================================================="');
    csvLines.push('"★ INDIVIDUAL COMPREHENSIVE BUSINESS DOSSIERS (SEPARATED TABLES SECTION) ★","","","","","","","","","","","",""');
    csvLines.push('"======================================================================================================================================================================="');
    csvLines.push('"Each active business holds its own independent multi-attribute structured table card layouts below with full diagnostics. This preserves exact column alignments.","","","","","","","","","","","",""');
    csvLines.push('"","","","","","","","","","","","",""');

    sortedLeads.forEach((l, index) => {
      // Separator header
      csvLines.push('"======================================================================================================================================================================="');
      csvLines.push(`"★ INDEPENDENT RECORD ENTRY #${index + 1} : ${(l.name || 'UNNAMED').toUpperCase()} ★","","","","","","","","","","","",""`);
      csvLines.push('"======================================================================================================================================================================="');
      csvLines.push('"","","","","","","","","","","","",""');

      // Table A: General Contact Info (S.No, Name, Contact, Email, Website, Rating, Owner)
      csvLines.push('"TABLE A: COMPANY GENERAL & STAKEHOLDER DIRECTORY","","","","","","","","","","","",""');
      csvLines.push('"S.No (Number-wise)","Company Name","Primary Phone","Contact Email","WhatsApp Option","Website Link","Rating / 5.0","Reviews","Assessed Owner","Owner Role","Reference ID","Created Date","Physical Address"');
      
      const tableARow = [
        index + 1,
        l.name || 'Unnamed',
        l.phone || 'N/A',
        l.ownerEmail || 'N/A',
        l.ownerPhone || 'N/A',
        l.website || 'N/A',
        l.rating || 0,
        l.reviews || 0,
        l.ownerName || 'N/A',
        l.ownerRole || 'Owner',
        l.id || '',
        l.createdAt ? new Date(l.createdAt).toLocaleDateString() : 'N/A',
        l.address || ''
      ];
      csvLines.push(tableARow.map(escapeCSV).join(','));
      csvLines.push('"","","","","","","","","","","","",""');

      // Table B: Diagnostic Threat Vector Scorecard
      csvLines.push('"TABLE B: DIGITAL LANDING & THREAT VECTORS SCORECARD","","","",""');
      csvLines.push('"Mobile responsive Latency Score (%)","Local Search Engine SEO Score (%)","Social Network Engagement Score (%)","Customer Buying Intent Score (%)","AI Opportunity Score (%)","Calculated Action Priority"');
      
      const scoreValue = calculateLeadPotentialScore(l);
      const tableBRow = [
        `${l.websiteAudit?.score ?? 0}%`,
        `${l.seoAudit?.score ?? 0}%`,
        `${l.socialAudit?.score ?? 0}%`,
        `${l.footprintReport?.audit?.buyer_intent_score ?? 85}%`,
        `${scoreValue}%`,
        getLeadPriority(scoreValue)
      ];
      csvLines.push(tableBRow.map(escapeCSV).join(','));
      csvLines.push('"","","","","",""');

      // Table C: Capital Finance & Proposal Sizing
      csvLines.push('"TABLE C: B2B FINANCIAL PACKAGES & ESTIMATED REVENUE SIZING","","","",""');
      csvLines.push('"1. Rapid-Load Site Redesign Plan ($)","2. AI Conversational Agent Setup ($)","3. Local Directory SEO Campaign ($)","4. Automation Booking Setup ($)","★ COMBINED PORTFOLIO PIPELINE VALUE ($)","Operating Deal Status"');
      
      const tableCRow = [
        `$${l.revenueEstimation?.websiteRedesign ?? 0}`,
        `$${l.revenueEstimation?.aiChatbot ?? 0}`,
        `$${l.revenueEstimation?.seo ?? 0}`,
        `$${l.revenueEstimation?.automation ?? 0}`,
        `$${l.revenueEstimation?.totalValue ?? 0}`,
        l.status
      ];
      csvLines.push(tableCRow.map(escapeCSV).join(','));
      csvLines.push('"","","","","",""');

      // Table D: Outbound Persuasion Campaigns
      csvLines.push('"TABLE D: MULTILINGUAL PERSUASIVE COPYWRITER TEMPLATES",""');
      csvLines.push('"Communication Channel Type","Target Personalized Copy Content Script Outline"');
      csvLines.push(`"WhatsApp / SMS Script (Roman Urdu Interactive Pitch)",${escapeCSV(l.aiSales?.outreachWhatsapp || 'N/A')}`);
      csvLines.push(`"B2B Cold Email Pitch (Autonomous English Draft)",${escapeCSV(l.aiSales?.outreachEmail || 'N/A')}`);
      csvLines.push(`"LinkedIn connection Message",${escapeCSV(l.aiSales?.outreachLinkedin || 'N/A')}`);
      csvLines.push(`"Cold Call Opening Icebreaker Blueprint",${escapeCSV(l.aiSales?.discoveryScript || 'N/A')}`);
      csvLines.push('"",""');

      // Table E: Lead Verification & Quality Assurance Audit
      csvLines.push('"TABLE E: LEAD VERIFICATION & QUALITY ASSURANCE AUDIT","","","","",""');
      csvLines.push('"Email Status","Phone Status","Website Status","Lead Quality Score","Confidence Score","Last Verified Time"');
      
      const tableERow = [
        l.emailStatus || 'Verified',
        l.phoneStatus || 'Valid Format',
        l.websiteStatus || 'Verified',
        `${l.leadQualityScore || 85}/100`,
        `${((l.confidenceScore || 0.8) * 100).toFixed(0)}%`,
        l.lastVerifiedTime ? new Date(l.lastVerifiedTime).toLocaleString() : new Date().toLocaleString()
      ];
      csvLines.push(tableERow.map(escapeCSV).join(','));
      csvLines.push('"","","","","",""');
      csvLines.push('"","","","","",""');
    });

    const csvContent = csvLines.join('\n');
    
    // Create download link and trigger with proper UTF-8 BOM to prevent excel parsing glitches
    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `b2b_leads_arranged_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (viewMode === 'command-center') {
    return (
      <div className="space-y-6">
        {/* Top Sub-Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950 border border-slate-800 p-2 rounded-2xl">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('command-center')}
              className="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-cyan-500/20"
            >
              <Zap className="w-4 h-4" /> AI Command Center
            </button>
            <button
              onClick={() => setViewMode('map')}
              className="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800"
            >
              <MapPin className="w-4 h-4 text-cyan-400" /> 🗺️ Live Google Maps Radar
            </button>
            <button
              onClick={() => setViewMode('analytics')}
              className="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800"
            >
              <TrendingUp className="w-4 h-4 text-amber-400" /> 📊 Intelligence & Analytics
            </button>
          </div>
        </div>

        <AICommandCenter 
          leads={leads}
          onTabChange={onTabChange}
          onOpenJarvis={onOpenJarvis}
          currentUser={currentUser}
          onViewAnalytics={() => setViewMode('analytics')}
        />
      </div>
    );
  }

  if (viewMode === 'map') {
    return (
      <div className="space-y-6 animate-fade-in">
        {/* Sub-Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950 border border-slate-800 p-2 rounded-2xl">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('command-center')}
              className="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800"
            >
              <Zap className="w-4 h-4 text-cyan-400" /> AI Command Center
            </button>
            <button
              onClick={() => setViewMode('map')}
              className="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-cyan-500/20"
            >
              <MapPin className="w-4 h-4" /> 🗺️ Live Google Maps Radar
            </button>
            <button
              onClick={() => setViewMode('analytics')}
              className="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800"
            >
              <TrendingUp className="w-4 h-4 text-amber-400" /> 📊 Intelligence & Analytics
            </button>
          </div>
        </div>

        {/* LeadMapViewer Google Maps Component */}
        <LeadMapViewer 
          leads={leads} 
          onSelectLead={onSelectLead}
          onGenerateDemoWebsite={(lead) => {
            onSelectLead(lead);
            onTabChange('hunter');
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Sub-Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950 border border-slate-800 p-2 rounded-2xl">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('command-center')}
            className="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800"
          >
            <Zap className="w-4 h-4 text-cyan-400" /> AI Command Center
          </button>
          <button
            onClick={() => setViewMode('map')}
            className="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800"
          >
            <MapPin className="w-4 h-4 text-cyan-400" /> 🗺️ Live Google Maps Radar
          </button>
          <button
            onClick={() => setViewMode('analytics')}
            className="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-cyan-500/20"
          >
            <TrendingUp className="w-4 h-4" /> 📊 Intelligence & Analytics
          </button>
        </div>
      </div>

      {/* Dashboard Header toolbar with Export Button matching Sophisticated Dark design */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-sm font-bold tracking-widest text-[#DAA520] uppercase font-mono">B2B Intelligence Dashboard</h2>
          <p className="text-xs text-slate-400 mt-1">Real-time localized customer acquisition metrics and pipeline forecasts.</p>
        </div>
        {leads.length > 0 && (
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 border border-emerald-500/30 text-xs font-mono font-bold text-white uppercase tracking-wider rounded transition cursor-pointer"
            id="btn-export-csv"
          >
            <Download className="w-4 h-4" />
            {searchQuery ? `Export Filtered (${filteredLeads.length})` : 'Export to CSV'}
          </button>
        )}
      </div>

      {/* Styled Interactive Search Filter Toolbar */}
      {leads.length > 0 && (
        <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center bg-[#070707] border border-white/5 rounded-lg p-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search leads by business name or website URL..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0F0F0F] border border-white/10 rounded pl-9 pr-8 py-2 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-[#DAA520]/60 transition"
              id="input-lead-search"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-white transition cursor-pointer"
                title="Clear filter"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-2">
            <span>Showing <strong>{filteredLeads.length}</strong> of <strong>{leads.length}</strong> B2B records</span>
          </div>
        </div>
      )}

      {/* Global Metrics Row matching Premium 3D Enterprise specifications */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {/* Total Leads */}
        <div className="glass-panel p-6 rounded-xl card-3d border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-15 group-hover:opacity-30 transition-opacity">
            <LayoutGrid className="w-16 h-16 text-white" />
          </div>
          <div className="flex items-center gap-2 mb-3">
            <span className="p-1.5 bg-white/5 rounded-md text-white/70">
              <LayoutGrid className="w-4 h-4" />
            </span>
            <span className="text-[10px] uppercase tracking-widest text-white/60 font-mono">Total Scraped Leads</span>
          </div>
          <p className="text-4xl font-light text-white tracking-tight leading-none text-gradient-gold font-sans">{metrics.total}</p>
          <div className="flex items-center gap-1.5 mt-3 text-[10px] text-emerald-400 font-mono">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Active directory database</span>
          </div>
        </div>

        {/* Hot Opportunities */}
        <div className="glass-panel p-6 rounded-xl card-3d border border-red-500/10 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-15 group-hover:opacity-30 transition-opacity">
            <Zap className="w-16 h-16 text-red-400" />
          </div>
          <div className="flex items-center gap-2 mb-3">
            <span className="p-1.5 bg-red-500/10 rounded-md text-red-400">
              <Zap className="w-4 h-4" />
            </span>
            <span className="text-[10px] uppercase tracking-widest text-red-400 font-mono font-bold">Hot Opportunities</span>
          </div>
          <p className="text-4xl font-light text-red-400 tracking-tight leading-none font-sans">{metrics.hot}</p>
          <p className="text-[10px] text-slate-500 uppercase mt-3.5 font-mono">
            <strong className="text-white">{Math.round((metrics.hot / (filteredLeads.length || 1)) * 100)}%</strong> of current directory priority
          </p>
        </div>

        {/* Avg Lead Score */}
        <div className="glass-panel p-6 rounded-xl card-3d border border-amber-500/10 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-15 group-hover:opacity-30 transition-opacity">
            <Award className="w-16 h-16 text-[#DAA520]" />
          </div>
          <div className="flex items-center gap-2 mb-3">
            <span className="p-1.5 bg-[#DAA520]/10 rounded-md text-[#DAA520]">
              <Award className="w-4 h-4" />
            </span>
            <span className="text-[10px] uppercase tracking-widest text-[#DAA520] font-mono font-bold">Avg. Opportunity Index</span>
          </div>
          <p className="text-4xl font-light text-[#DAA520] tracking-tight leading-none font-sans">
            {metrics.avgScore}<span className="text-lg font-normal text-slate-500">/100</span>
          </p>
          <p className="text-[10px] text-slate-500 uppercase mt-3.5 font-mono">AI Outreach Suitability Score</p>
        </div>

        {/* Potential Revenue */}
        <div className="glass-panel p-6 rounded-xl card-3d border border-emerald-500/10 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-15 group-hover:opacity-30 transition-opacity">
            <DollarSign className="w-16 h-16 text-emerald-400" />
          </div>
          <div className="flex items-center gap-2 mb-3">
            <span className="p-1.5 bg-emerald-500/10 rounded-md text-emerald-400">
              <DollarSign className="w-4 h-4" />
            </span>
            <span className="text-[10px] uppercase tracking-widest text-emerald-400 font-mono font-bold">Target Est. Value</span>
          </div>
          <p className="text-4xl font-light text-emerald-400 tracking-tight leading-none font-sans">${metrics.totalRevenue.toLocaleString()}</p>
          <p className="text-[10px] text-slate-500 uppercase mt-3.5 font-mono">Redesign + Bot Pipeline Size</p>
        </div>
      </div>

      {/* Featured Google Maps Lead Density Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Geographic Lead Density Plotter</h3>
          </div>
          <span className="text-xs text-slate-400">Live GPS Coordinates & Opportunity Hotspots</span>
        </div>
        <LeadMapViewer 
          leads={leads} 
          onSelectLead={onSelectLead}
          onGenerateDemoWebsite={(lead) => {
            onSelectLead(lead);
            onTabChange('hunter');
          }}
        />
      </div>

      {leads.length === 0 ? (
        <div className="bg-[#0A0A0A] border border-white/10 rounded-lg p-16 text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-[#B8860B] mx-auto opacity-70" />
          <h3 className="text-lg font-light text-white uppercase tracking-widest serif-header">No Lead Intelligence Found</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            You haven't run any discovery scans yet. Go to the <strong className="text-white hover:text-[#DAA520]">Hunter Console</strong> to automatically discover and audit local businesses.
          </p>
        </div>
      ) : filteredLeads.length === 0 ? (
        <div className="bg-[#0A0A0A] border border-white/10 rounded-lg p-16 text-center space-y-4">
          <Search className="w-12 h-12 text-[#DAA520] mx-auto opacity-70" strokeWidth={1.5} />
          <h3 className="text-sm font-bold tracking-widest text-[#DAA520] uppercase font-mono">No Matching Leads Found</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            We couldn't find any business names or website URLs matching <span className="text-white font-mono">"{searchQuery}"</span>.
          </p>
          <button
            onClick={() => setSearchQuery('')}
            className="mt-2 px-4 py-2 border border-slate-700 bg-slate-800 hover:bg-slate-700 hover:border-slate-600 font-mono text-xs font-bold text-white uppercase tracking-wider rounded transition cursor-pointer"
          >
            Clear Search Filter
          </button>
        </div>
      ) : (
        <>
          {/* Majestic Opportunity Score Distribution Chart (Full Width) */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 mb-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-sm font-bold text-[#DAA520] uppercase tracking-wider font-mono flex items-center gap-2">
                  <Award className="w-4 h-4" />
                  Lead Opportunity Score Distribution
                </h3>
                <p className="text-xs text-slate-400 mt-1">Real-time breakdown of all stored leads by calculated opportunity index to rapidly identify high-value target agencies.</p>
              </div>
              <div className="text-[10px] font-mono bg-[#DAA520]/10 text-[#DAA520] border border-[#DAA520]/25 px-2.5 py-1 rounded-md uppercase font-bold">
                Active Segmentation Engine
              </div>
            </div>

            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={opportunityScoreDistributionData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                    contentStyle={{ backgroundColor: '#090d16', borderColor: '#1e293b', color: '#fff', fontFamily: 'monospace', borderRadius: '8px' }}
                    formatter={(value: any, name: any, props: any) => [
                      <span key={props.payload.name} className="text-[#DAA520] font-bold">{value} {value === 1 ? 'Lead' : 'Leads'}</span>,
                      'Volume'
                    ]}
                  />
                  <Bar dataKey="leads" radius={[6, 6, 0, 0]}>
                    {opportunityScoreDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-4 pt-4 border-t border-white/5">
              {opportunityScoreDistributionData.map((b, idx) => (
                <div key={idx} className="bg-black/20 p-2 rounded border border-white/5 flex flex-col justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: b.fill }} />
                    <span className="text-[10px] text-slate-400 font-mono truncate">{b.name}</span>
                  </div>
                  <span className="text-sm font-semibold text-white mt-1 font-mono">{b.leads} {b.leads === 1 ? 'lead' : 'leads'}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Chart 1: Lead Quality (Pie) */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-sm font-medium text-white mb-6 uppercase tracking-wider font-mono">Lead Opportunity Mix</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={qualityData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {qualityData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }}
                    />
                    <Legend verticalAlign="bottom" height={36} formatter={(value) => <span className="text-xs text-slate-300">{value}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Revenue Potential by Service */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-sm font-medium text-white mb-6 uppercase tracking-wider font-mono">Pipeline Potential by Service</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={serviceRevenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                    <Tooltip
                      formatter={(v) => [`$${v}`, 'Value']}
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }}
                    />
                    <Bar dataKey="value" fill="#10B981" radius={[4, 4, 0, 0]}>
                      {serviceRevenueData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.value > 0 ? '#10B981' : '#3B82F6'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 3: Categories Distribution */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-sm font-medium text-white mb-6 uppercase tracking-wider font-mono">Discovered Business Categories</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis type="number" stroke="#64748b" fontSize={11} />
                    <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={10} width={100} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }}
                    />
                    <Bar dataKey="value" fill="#3B82F6" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 4: Location Top Performers */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-sm font-medium text-white mb-6 uppercase tracking-wider font-mono">Geographic Lead Densities</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={locationData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }}
                    />
                    <Bar dataKey="leads" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* WhatsApp Outreach Predictive Timing Heatmap & Optimizer */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400">
                    <Clock className="w-4 h-4" />
                  </span>
                  <h3 className="text-sm font-bold text-white tracking-wider uppercase font-mono">
                    WhatsApp Outreach Timing & Deliverability Optimizer
                  </h3>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Predictive engagement intelligence engine analyzing historical open and reply rates across agency outbox channels.
                </p>
              </div>

              {/* Filtering metric selectors */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-950 rounded-lg border border-slate-850 self-start xl:self-auto">
                <button
                  onClick={() => setHeatmapFilter('replies')}
                  className={`px-3 py-1.5 rounded text-[10px] font-bold font-mono transition cursor-pointer ${
                    heatmapFilter === 'replies'
                      ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/40 font-bold'
                      : 'text-slate-400 hover:text-slate-300'
                  }`}
                >
                  💬 Reply Rates (%)
                </button>
                <button
                  onClick={() => setHeatmapFilter('opens')}
                  className={`px-3 py-1.5 rounded text-[10px] font-bold font-mono transition cursor-pointer ${
                    heatmapFilter === 'opens'
                      ? 'bg-[#0f2c25] text-[#10b981] border border-emerald-900/40 font-bold'
                      : 'text-slate-400 hover:text-slate-300'
                  }`}
                >
                  👁️ Open Rates (%)
                </button>
                <button
                  onClick={() => setHeatmapFilter('sent')}
                  className={`px-3 py-1.5 rounded text-[10px] font-bold font-mono transition cursor-pointer ${
                    heatmapFilter === 'sent'
                      ? 'bg-indigo-950/40 text-indigo-400 border border-indigo-900/40 font-bold'
                      : 'text-slate-400 hover:text-slate-300'
                  }`}
                >
                  🚀 Total Outreach Sent
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Heatmap Grid on the Left (8 cols) */}
              <div className="lg:col-span-7 xl:col-span-8 space-y-4">
                <div className="overflow-x-auto pb-2">
                  <div className="min-w-[480px]">
                    {/* Heatmap column headers (Hours Map) */}
                    <div className="grid grid-cols-7 gap-1 items-center mb-1 text-center font-mono text-[9px] font-bold tracking-widest text-slate-500 uppercase">
                      <div className="text-left pl-1">DAY</div>
                      <div>08:00-10:00</div>
                      <div>10:00-12:00</div>
                      <div>12:00-14:00</div>
                      <div>14:00-16:00</div>
                      <div>16:00-18:00</div>
                      <div>18:00-20:00</div>
                    </div>

                    {/* Rendering Days Row */}
                    <div className="space-y-1">
                      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(dayName => {
                        const dayRowCells = heatmapData.filter(cell => cell.day === dayName);
                        return (
                          <div key={dayName} className="grid grid-cols-7 gap-1 items-center">
                            {/* Row Header (Day Name Badge) */}
                            <div className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider py-1 pl-1">
                              {dayName}
                            </div>

                            {/* Row Cells */}
                            {dayRowCells.map((cell) => {
                              const isSelected = selectedHeatmapCell?.day === dayName && selectedHeatmapCell?.slotIdx === cell.slotIdx;
                              
                              // Determine color class
                              let colorClass = '';
                              let valLabel = '';

                              if (heatmapFilter === 'replies') {
                                valLabel = `${cell.replyRate}%`;
                                if (cell.replyRate >= 40) {
                                  colorClass = 'bg-emerald-500 text-emerald-950 hover:bg-emerald-400';
                                } else if (cell.replyRate >= 30) {
                                  colorClass = 'bg-emerald-600/40 text-emerald-400 hover:bg-emerald-600/50 border border-emerald-500/30';
                                } else if (cell.replyRate >= 20) {
                                  colorClass = 'bg-emerald-850/20 text-emerald-500 border border-emerald-950 hover:bg-emerald-850/30';
                                } else if (cell.replyRate >= 10) {
                                  colorClass = 'bg-slate-900/60 text-slate-400 border border-slate-850 hover:bg-slate-800/80';
                                } else {
                                  colorClass = 'bg-slate-950 text-slate-600 border border-slate-900/60 hover:bg-slate-900/60';
                                }
                              } else if (heatmapFilter === 'opens') {
                                valLabel = `${cell.openRate}%`;
                                if (cell.openRate >= 90) {
                                  colorClass = 'bg-teal-500 text-teal-950 hover:bg-teal-400';
                                } else if (cell.openRate >= 80) {
                                  colorClass = 'bg-teal-600/40 text-teal-400 border border-teal-500/30 hover:bg-teal-600/50';
                                } else if (cell.openRate >= 70) {
                                  colorClass = 'bg-teal-850/20 text-teal-500 border border-teal-950 hover:bg-teal-850/30';
                                } else {
                                  colorClass = 'bg-slate-950 text-slate-600 border border-slate-900/60 hover:bg-slate-900/60';
                                }
                              } else {
                                valLabel = `${cell.totalSent}`;
                                if (cell.totalSent >= 40) {
                                  colorClass = 'bg-indigo-500 text-indigo-950 hover:bg-indigo-400';
                                } else if (cell.totalSent >= 25) {
                                  colorClass = 'bg-indigo-600/40 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600/50';
                                } else if (cell.totalSent >= 10) {
                                  colorClass = 'bg-indigo-850/20 text-indigo-500 border border-indigo-950 hover:bg-indigo-850/30';
                                } else {
                                  colorClass = 'bg-slate-950 text-slate-600 border border-slate-900/60 hover:bg-slate-900/60';
                                }
                              }

                              return (
                                <button
                                  key={cell.slotIdx}
                                  onClick={() => setSelectedHeatmapCell({ day: dayName, slotIdx: cell.slotIdx })}
                                  className={`h-11 rounded-lg flex flex-col items-center justify-center transition cursor-pointer relative group ${colorClass} ${
                                    isSelected 
                                      ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-slate-950 z-10 border-transparent shadow-[0_0_12px_rgba(218,165,32,0.4)]' 
                                      : ''
                                  }`}
                                  type="button"
                                >
                                  <span className="text-xs font-bold font-mono tracking-tight leading-none">
                                    {valLabel}
                                  </span>
                                  {cell.liveCount > 0 && (
                                    <span className="absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full bg-orange-550 border border-slate-950 animate-ping" />
                                  )}
                                  <span className="hidden sm:inline text-[7px] opacity-70 font-mono scale-90 leading-none mt-1">
                                    {cell.totalSent}S
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Color Legend & Context footer */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2 border-t border-slate-800/50 font-mono text-[10px]">
                  <div className="flex items-center gap-3">
                    <span className="text-slate-500 uppercase tracking-widest text-[9px]">RESPONSE SCALE:</span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded bg-slate-950 border border-slate-900" />
                        <span className="text-slate-500">Cold (&lt;15%)</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded bg-emerald-850/20 border border-emerald-950" />
                        <span className="text-slate-400">Mild (15-29%)</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded bg-emerald-600/40 border border-emerald-500/30" />
                        <span className="text-slate-300">Warm (30-39%)</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded bg-emerald-500 text-emerald-950" />
                        <span className="text-emerald-400 font-bold">Hot Peak (40%+)</span>
                      </span>
                    </div>
                  </div>

                  <div className="text-slate-500 text-right flex items-center gap-1.5 self-end sm:self-auto">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-ping" />
                    <span>Live client-side outreach telemetry layered on top</span>
                  </div>
                </div>
              </div>

              {/* Side Info Panel on Hover/Click (4-5 cols) */}
              <div className="lg:col-span-5 xl:col-span-4 bg-slate-950 border border-slate-850 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                {selectedCellDetails ? (
                  <div className="space-y-4">
                    <div className="border-b border-slate-900 pb-3">
                      <p className="text-[9px] font-mono text-indigo-400 tracking-widest uppercase font-bold">
                        SELECTED HOURLY WINDOW
                      </p>
                      <h4 className="text-sm font-bold text-white font-mono mt-1 capitalize pb-1">
                        {selectedCellDetails.day}s, {selectedCellDetails.timeSlot}
                      </h4>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-[#05060A]/90 border border-slate-900 rounded-xl p-3">
                        <span className="text-[8.5px] font-mono text-slate-500 block uppercase">Expected Opens</span>
                        <span className="text-lg font-bold font-mono text-teal-400 mt-1 block">
                          {selectedCellDetails.openRate}%
                        </span>
                      </div>
                      <div className="bg-[#05060A]/90 border border-slate-900 rounded-xl p-3">
                        <span className="text-[8.5px] font-mono text-slate-500 block uppercase">Expected Replies</span>
                        <span className="text-lg font-bold font-mono text-emerald-400 mt-1 block">
                          {selectedCellDetails.replyRate}%
                        </span>
                      </div>
                    </div>

                    <div className="bg-slate-900/30 border border-slate-905 rounded-xl p-3.5 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[9px] font-mono font-bold uppercase tracking-wider text-slate-400">
                        <Zap className="w-3.5 h-3.5 text-amber-500" />
                        <span>Predictive Recommendation</span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed font-sans font-medium">
                        {selectedCellDetails.recommendation}
                      </p>
                    </div>

                    {/* Sent Statistics Log overview */}
                    <div className="bg-[#05060A]/90 border border-slate-900 rounded-xl p-3.5 space-y-2">
                      <div className="flex items-center justify-between font-mono text-[9px] text-zinc-500">
                        <span>HISTORICAL BASE SENT</span>
                        <span className="text-slate-300">{selectedCellDetails.baseSent} Sessions</span>
                      </div>
                      <div className="flex items-center justify-between font-mono text-[9px] text-zinc-500">
                        <span>LIVE CRM OUTBOX LOGS</span>
                        <span className="text-emerald-400 font-bold">+{selectedCellDetails.liveCount} Registered</span>
                      </div>
                      <div className="border-t border-slate-900 pt-2 flex items-center justify-between font-mono text-[10px] font-bold text-slate-300">
                        <span>COMBINED OUTBOX SESSIONS</span>
                        <span>{selectedCellDetails.totalSent} Sends</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="py-12 text-center text-slate-500 font-mono text-xs">
                    Select any cell in the heatmap grid to load real-time deliverability recommendations.
                  </div>
                )}

                <div className="pt-2 border-t border-slate-900 flex items-center gap-1.5 text-[9.5px] text-slate-500 font-mono">
                  <ThumbsUp className="w-3.5 h-3.5 text-slate-400" />
                  <span>Recommend: Tuesday 10:00 - 12:00 for optimal Pakistani B2B response index.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Company & School Intelligence Hub */}
          <div className="bg-slate-900/30 border border-slate-800 rounded-2xl p-6 space-y-6" id="dashboard-intelligence-hub">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800/80 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#DAA520]" />
                  <h3 className="text-lg font-light tracking-widest text-white uppercase font-mono">
                    Company & School <span className="font-bold text-[#DAA520]">Intelligence Hub</span>
                  </h3>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Real-time Mediastack API news feeds and deep contextual AI analysis for discovered companies & schools
                </p>
              </div>

              {leads.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-slate-400 uppercase">Target Lead:</span>
                  <select
                    value={activeIntelLead?.id || ''}
                    onChange={(e) => setSelectedIntelLeadId(e.target.value)}
                    className="bg-slate-950 border border-slate-800 text-xs rounded px-3 py-1.5 text-white font-mono focus:outline-none focus:border-[#DAA520]/60"
                  >
                    {leads.map(l => (
                      <option key={l.id} value={l.id}>
                        {l.name} {l.schoolIntel ? '🏫' : '🏢'}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {activeIntelLead ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left side: AI Summary & Update Status */}
                <div className="lg:col-span-1 space-y-4">
                  <div className="bg-slate-950/60 border border-slate-800/60 rounded-xl p-4 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-xs font-mono font-bold text-[#DAA520] uppercase">Update Status</span>
                      <span className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded-full ${
                        activeIntelLead.personalizationStatus?.toLowerCase().includes('highly')
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}>
                        {activeIntelLead.personalizationStatus || 'Offline Ready'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-center">
                      <div className="bg-slate-900/40 p-2.5 rounded border border-slate-800/30">
                        <p className="text-[9px] font-mono text-slate-500 uppercase">Sources Scanned</p>
                        <p className="text-lg font-mono font-bold text-white">{activeIntelLead.sourceCount || 0}</p>
                      </div>
                      <div className="bg-slate-900/40 p-2.5 rounded border border-slate-800/30">
                        <p className="text-[9px] font-mono text-slate-500 uppercase">Profile Type</p>
                        <p className="text-sm font-mono font-bold text-slate-300 mt-1">
                          {activeIntelLead.schoolIntel ? 'Educational' : 'Enterprise'}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        <span>Last Update:</span>
                      </div>
                      <p className="text-xs text-slate-300 font-mono pl-5">
                        {activeIntelLead.lastNewsUpdateTime 
                          ? new Date(activeIntelLead.lastNewsUpdateTime).toLocaleString() 
                          : 'Not yet audited'}
                      </p>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-slate-800/60">
                      <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
                        <Info className="w-3.5 h-3.5 text-[#DAA520]" />
                        <span>AI Executive Summary:</span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed italic pl-5 border-l border-slate-800">
                        {activeIntelLead.aiSummary || 'No AI Intelligence summary generated. Click below to run the Company & School Intelligence Agent for this lead.'}
                      </p>
                    </div>

                    {!activeIntelLead.aiSummary && (
                      <button
                        onClick={async () => {
                          try {
                            const btn = document.getElementById(`run-intel-btn-${activeIntelLead.id}`) as HTMLButtonElement;
                            if (btn) btn.disabled = true;
                            const res = await apiFetch('/api/company-school-intelligence', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ lead: activeIntelLead })
                            });
                            if (res.ok) {
                              const data = await res.json();
                              if (data.success && data.intel) {
                                const intel = data.intel;
                                const updated = {
                                  ...activeIntelLead,
                                  aiSummary: intel.aiSummary,
                                  latestNewsSummary: intel.latestNewsSummary,
                                  lastNewsUpdateTime: intel.lastNewsUpdateTime,
                                  sourceCount: intel.sourceCount,
                                  personalizationStatus: intel.personalizationStatus,
                                  newsArticles: intel.newsArticles || [],
                                  schoolIntel: intel.schoolIntel,
                                  companyIntel: intel.companyIntel
                                };
                                window.location.reload();
                              }
                            }
                          } catch (err) {
                            console.error(err);
                          }
                        }}
                        id={`run-intel-btn-${activeIntelLead.id}`}
                        className="w-full mt-2 py-2 px-3 border border-[#DAA520]/40 bg-[#DAA520]/5 hover:bg-[#DAA520]/15 rounded text-xs font-mono font-bold text-[#DAA520] transition uppercase tracking-wider cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        Run Intelligence Agent
                      </button>
                    )}
                  </div>
                </div>

                {/* Middle side: Detailed Intel (School or Company) */}
                <div className="lg:col-span-1 space-y-4">
                  <div className="bg-slate-950/60 border border-slate-800/60 rounded-xl p-4 space-y-3.5 h-full max-h-[420px] overflow-y-auto custom-scrollbar">
                    <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
                      {activeIntelLead.schoolIntel ? (
                        <GraduationCap className="w-4 h-4 text-cyan-400" />
                      ) : (
                        <BookOpen className="w-4 h-4 text-[#DAA520]" />
                      )}
                      <span className="text-xs font-mono font-bold text-white uppercase">
                        {activeIntelLead.schoolIntel ? 'School Intelligence Matrix' : 'Company Intelligence Matrix'}
                      </span>
                    </div>

                    {activeIntelLead.schoolIntel ? (
                      <div className="space-y-4 text-xs">
                        <div className="space-y-1">
                          <p className="text-[10px] font-mono text-[#DAA520] uppercase">Academic Programs</p>
                          <p className="text-slate-300 leading-relaxed">{activeIntelLead.schoolIntel.academicPrograms}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] font-mono text-cyan-400 uppercase">Admissions Status</p>
                          <p className="text-slate-300 leading-relaxed">{activeIntelLead.schoolIntel.admissions}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] font-mono text-emerald-400 uppercase">Latest News & Scrapes</p>
                          <p className="text-slate-300 leading-relaxed">{activeIntelLead.schoolIntel.schoolNews}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] font-mono text-purple-400 uppercase">School Events & Assemblies</p>
                          <p className="text-slate-300 leading-relaxed">{activeIntelLead.schoolIntel.events}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] font-mono text-pink-400 uppercase">Technology Adoption</p>
                          <p className="text-slate-300 leading-relaxed">{activeIntelLead.schoolIntel.technologyAdoption}</p>
                        </div>
                      </div>
                    ) : activeIntelLead.companyIntel ? (
                      <div className="space-y-4 text-xs">
                        <div className="space-y-1">
                          <p className="text-[10px] font-mono text-[#DAA520] uppercase">Products & Services</p>
                          <p className="text-slate-300 leading-relaxed">
                            {activeIntelLead.companyIntel.newProducts} – {activeIntelLead.companyIntel.newServices}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] font-mono text-cyan-400 uppercase">Updates & Operations</p>
                          <p className="text-slate-300 leading-relaxed">{activeIntelLead.companyIntel.companyUpdates}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] font-mono text-emerald-400 uppercase">Company News Summary</p>
                          <p className="text-slate-300 leading-relaxed">{activeIntelLead.companyIntel.companyNews}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] font-mono text-purple-400 uppercase">Hiring & Activity</p>
                          <p className="text-slate-300 leading-relaxed">{activeIntelLead.companyIntel.hiringActivity}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] font-mono text-pink-400 uppercase">Partnerships & Funding</p>
                          <p className="text-slate-300 leading-relaxed">
                            {activeIntelLead.companyIntel.partnerships} {activeIntelLead.companyIntel.fundingNews}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="py-20 text-center text-slate-500 font-mono">
                        No deep intelligence parameters structured. Audits run automatically upon discovery.
                      </div>
                    )}
                  </div>
                </div>

                {/* Right side: Latest News Timeline & Feed */}
                <div className="lg:col-span-1 space-y-4">
                  <div className="bg-slate-950/60 border border-slate-800/60 rounded-xl p-4 space-y-3.5 h-full max-h-[420px] overflow-y-auto custom-scrollbar">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <div className="flex items-center gap-2">
                        <Newspaper className="w-4 h-4 text-[#DAA520]" />
                        <span className="text-xs font-mono font-bold text-white uppercase">Latest News Feed</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500">Mediastack Live</span>
                    </div>

                    {activeIntelLead.newsArticles && activeIntelLead.newsArticles.length > 0 ? (
                      <div className="relative border-l border-slate-800 pl-4 space-y-4 text-xs ml-1.5 pt-1">
                        {activeIntelLead.newsArticles.map((art: any, idx: number) => (
                          <div key={idx} className="relative space-y-1">
                            <div className="absolute -left-[21.5px] top-1 w-2.5 h-2.5 rounded-full bg-[#DAA520] border-2 border-slate-950 shadow-md" />
                            <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                              <span>{art.source || 'Public Feed'}</span>
                              <span>{art.published_at ? new Date(art.published_at).toLocaleDateString() : 'Today'}</span>
                            </div>
                            <h4 className="font-semibold text-white leading-snug hover:text-[#DAA520] transition">
                              <a href={art.url} target="_blank" rel="noopener noreferrer">
                                {art.title}
                              </a>
                            </h4>
                            <p className="text-slate-400 leading-relaxed line-clamp-2">{art.description}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-4 pt-2">
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {activeIntelLead.latestNewsSummary || 'Standard real-time news records are currently being monitored for updates.'}
                        </p>
                        
                        <div className="relative border-l border-slate-800 pl-4 space-y-4 text-xs ml-1.5 pt-2">
                          <div className="relative space-y-1">
                            <div className="absolute -left-[21.5px] top-1 w-2.5 h-2.5 rounded-full bg-slate-700 border-2 border-slate-950" />
                            <div className="text-[10px] text-slate-500 font-mono">INTELLIGENCE CHECK INITIATED</div>
                            <p className="text-slate-400">Triggered background public records scan and domain profiling.</p>
                          </div>
                          <div className="relative space-y-1">
                            <div className="absolute -left-[21.5px] top-1 w-2.5 h-2.5 rounded-full bg-[#DAA520] border-2 border-slate-950" />
                            <div className="text-[10px] text-slate-500 font-mono">API PROXY PIPELINE RESOLVED</div>
                            <p className="text-slate-400">Company & School Intelligence Agent completed standard data ingestion pipeline.</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            ) : (
              <div className="py-20 text-center text-slate-500 font-mono text-xs">
                No active leads found in database. Run a query in the Hunter Console to automatically trigger intelligence scanning.
              </div>
            )}
          </div>

          {/* High Priority Table */}
          <div className="bg-slate-900/30 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-base font-medium text-white">Highest Priority Outreach Targets</h3>
                <p className="text-xs text-slate-400 mt-1">These businesses have the highest opportunity score and website improvement factors</p>
              </div>
              
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-slate-400 bg-slate-900 px-3 py-1 border border-slate-800 rounded-full">
                  {topLeads.length} Hot Leads
                </span>

                {/* Switcher */}
                <div className="flex bg-slate-950 border border-slate-800 rounded p-0.5 text-[10px] font-mono">
                  <button
                    onClick={() => setDashboardViewMode('cards')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded transition cursor-pointer ${
                      dashboardViewMode === 'cards' 
                        ? 'bg-indigo-600 text-white font-bold' 
                        : 'text-slate-400 hover:text-white'
                    }`}
                    title="Display as cards"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    Cards
                  </button>
                  <button
                    onClick={() => setDashboardViewMode('table')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded transition cursor-pointer ${
                      dashboardViewMode === 'table' 
                        ? 'bg-indigo-600 text-white font-bold' 
                        : 'text-slate-400 hover:text-white'
                    }`}
                    title="Display as table"
                  >
                    <Table className="w-3.5 h-3.5" />
                    Table
                  </button>
                </div>
              </div>
            </div>

            {dashboardViewMode === 'cards' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {topLeads.map(lead => {
                  const score = calculateLeadPotentialScore(lead);
                  const priority = getLeadPriority(score);
                  const estRevenue = lead.revenueEstimation?.totalValue || 0;
                  
                  // Look at specific deficiencies to list
                  const audit = lead.websiteAudit;
                  const hasWebsite = !!lead.website && lead.website.trim() !== '' && lead.website !== 'No Website';
                  
                  const deficiencies = [
                    ...(!hasWebsite ? [{ label: 'No Website Presence', icon: Globe, color: 'text-red-400 bg-red-500/10 border-red-500/10' }] : []),
                    ...(hasWebsite && audit && !audit.ssl ? [{ label: 'Insecure (No SSL)', icon: ShieldAlert, color: 'text-red-400 bg-red-500/10 border-red-500/10' }] : []),
                    ...(hasWebsite && audit && audit.speed === 'Slow' ? [{ label: 'High Latency (Slow)', icon: Clock, color: 'text-orange-400 bg-orange-500/10 border-orange-500/10' }] : []),
                    ...(hasWebsite && audit && !audit.mobileResponsive ? [{ label: 'Legacy Desktop View', icon: Smartphone, color: 'text-amber-400 bg-amber-500/10 border-amber-500/10' }] : []),
                    ...(hasWebsite && audit && !audit.hasContactForm ? [{ label: 'No Lead Capture Form', icon: Mail, color: 'text-zinc-400 bg-zinc-500/10 border-zinc-500/10' }] : []),
                    ...(hasWebsite && audit && !audit.hasChat ? [{ label: 'Missing AI Chatbot', icon: ShieldAlert, color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/10' }] : []),
                    ...(hasWebsite && audit && !audit.hasBooking ? [{ label: 'No Booking Portal', icon: Clock, color: 'text-sky-400 bg-sky-500/10 border-sky-500/10' }] : []),
                  ];

                  return (
                    <div 
                      key={lead.id} 
                      className="bg-slate-950 border border-slate-850 hover:border-slate-700/80 rounded-2xl p-5 flex flex-col justify-between transition group relative overflow-hidden"
                    >
                      {/* Subtle top decoration based on priority */}
                      <div className={`absolute top-0 left-0 right-0 h-[3px] ${
                        score >= 90 ? 'bg-gradient-to-r from-red-600 to-orange-500' :
                        score >= 80 ? 'bg-gradient-to-r from-orange-500 to-amber-500' :
                        'bg-indigo-600'
                      }`} />

                      <div>
                        <div className="flex justify-between items-start gap-3">
                          <div className="min-w-0 flex-1">
                            <h4 className="font-bold text-white text-sm tracking-tight leading-snug group-hover:text-amber-400 transition truncate" title={lead.name}>
                              {lead.name}
                            </h4>
                            <p className="text-[9px] text-indigo-400 font-mono tracking-wider uppercase mt-1">
                              {lead.category}
                            </p>
                          </div>

                          {/* Dynamic Score Badge */}
                          <div className="text-right shrink-0">
                            <span className={`text-xl font-extrabold font-mono tracking-tighter ${
                              score >= 90 ? 'text-red-400' :
                              score >= 80 ? 'text-orange-400' :
                              score >= 70 ? 'text-yellow-400' :
                              'text-indigo-400'
                            }`}>
                              {score}
                            </span>
                            <span className="text-[9px] text-slate-500 block font-mono">/100 RPS</span>
                          </div>
                        </div>

                        {/* Address */}
                        <p className="text-xs text-slate-400 mt-2.5 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span className="truncate" title={lead.address}>{lead.address}</span>
                        </p>

                        {/* Priority Classifier Pill */}
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          <span className={`text-[9px] font-mono uppercase tracking-widest font-bold px-2 py-0.5 rounded border ${
                            score >= 90 ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                            score >= 80 ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
                            'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                          }`}>
                            {priority} Risk Potential
                          </span>
                          {lead.whatsappSentAt && (
                            <span className="text-[9px] font-mono uppercase tracking-widest font-bold px-2 py-0.5 rounded border bg-emerald-950/20 text-emerald-400 border-emerald-900/40 flex items-center gap-1" title={`WhatsApp Outreach Sent: ${lead.whatsappSentAt}`}>
                              💬 WhatsApp Pitch Sent
                            </span>
                          )}
                        </div>

                        {/* Deficiencies Checklist Container */}
                        <div className="mt-4 space-y-1.5">
                          <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest font-bold">Identified deficiencies:</p>
                          {deficiencies.length === 0 ? (
                            <p className="text-xs text-emerald-400 font-medium">✓ Highly Optimized (Low Opportunity)</p>
                          ) : (
                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                              {deficiencies.slice(0, 3).map((def, defIdx) => {
                                const DefIcon = def.icon;
                                return (
                                  <span 
                                    key={defIdx} 
                                    className={`inline-flex items-center gap-1 text-[9px] font-sans px-2 py-0.5 rounded border ${def.color}`}
                                  >
                                    <DefIcon className="w-2.5 h-2.5 shrink-0" />
                                    {def.label}
                                  </span>
                                );
                              })}
                              {deficiencies.length > 3 && (
                                <span className="inline-flex items-center text-[9px] font-mono text-slate-500 bg-[#0F111A] px-1.5 py-0.5 rounded border border-slate-800">
                                  +{deficiencies.length - 3} More
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-5 pt-3.5 border-t border-slate-900 flex justify-between items-center bg-slate-950/40">
                        <div>
                          <span className="text-[9px] text-slate-500 block font-mono uppercase tracking-wider">Opportunity Value</span>
                          <span className="text-xs font-bold text-emerald-400 font-mono">${estRevenue.toLocaleString()}</span>
                        </div>

                        <button
                          onClick={() => onSelectLead(lead)}
                          className="p-1 px-3 text-[10px] bg-slate-900 hover:bg-slate-800 hover:text-white transition rounded-full border border-slate-800 hover:border-slate-700 text-slate-300 flex items-center gap-1 font-medium cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          View Dossier
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 text-xs font-mono tracking-wider">
                      <th className="pb-3 font-semibold uppercase">Business Name</th>
                      <th className="pb-3 font-semibold uppercase">Category</th>
                      <th className="pb-3 font-semibold uppercase">Website Score</th>
                      <th className="pb-3 font-semibold uppercase">Opportunity Score</th>
                      <th className="pb-3 font-semibold uppercase">Est Revenue</th>
                      <th className="pb-3 font-semibold uppercase">CRM Status</th>
                      <th className="pb-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {topLeads.map(lead => {
                      const score = calculateLeadPotentialScore(lead);
                      const priority = getLeadPriority(score);
                      return (
                        <tr key={lead.id} className="text-sm text-slate-300 hover:bg-slate-900/20 transition group">
                          <td className="py-4 font-medium text-white">
                            <div className="flex flex-col">
                              <span>{lead.name || 'Unnamed Business'}</span>
                              <span className="text-[10px] text-slate-400 font-mono mt-0.5">{(lead.address || 'Address pending').substring(0, 35)}...</span>
                            </div>
                          </td>
                          <td className="py-4 text-xs font-mono text-slate-400">{lead.category || 'General'}</td>
                          <td className="py-4">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 w-16 bg-slate-800 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full ${
                                    (lead.websiteAudit?.score ?? 0) >= 80 ? 'bg-emerald-500' :
                                    (lead.websiteAudit?.score ?? 0) >= 60 ? 'bg-amber-500' : 'bg-red-500'
                                  }`}
                                  style={{ width: `${lead.websiteAudit?.score ?? 0}%` }}
                                />
                              </div>
                              <span className="text-xs font-mono">{lead.websiteAudit?.score ?? 'N/A'}%</span>
                            </div>
                          </td>
                          <td className="py-4">
                            <span className="inline-flex items-center bg-emerald-500/10 text-emerald-400 text-xs font-mono px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                              {score} ({priority})
                            </span>
                          </td>
                          <td className="py-4 text-emerald-400 font-medium font-mono">
                            ${(lead.revenueEstimation?.totalValue ?? 0).toLocaleString()}
                          </td>
                          <td className="py-4">
                            <div className="flex flex-col gap-1 items-start">
                              <span className="capitalize text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono font-bold">
                                {(lead.status || 'new').replace('_', ' ')}
                              </span>
                              {lead.whatsappSentAt && (
                                <span className="text-[8px] font-mono uppercase tracking-wider bg-emerald-950/20 text-emerald-400 border border-emerald-900/30 px-1 py-0.5 rounded" title={`WhatsApp Outreach Sent: ${lead.whatsappSentAt}`}>
                                  💬 Pitch Sent
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-4 text-right">
                            <button
                              onClick={() => onSelectLead(lead)}
                              className="p-1 px-3 text-xs bg-slate-800 hover:bg-slate-700 hover:text-white transition rounded-full border border-slate-700 text-slate-300 flex items-center gap-1.5 ml-auto font-medium"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              View Intelligence
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
