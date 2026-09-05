/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface WebsiteAudit {
  exists: boolean;
  ssl: boolean;
  mobileResponsive: boolean;
  score: number;
  speed: string; // 'Fast' | 'Average' | 'Slow'
  hasChat: boolean;
  hasBooking: boolean;
  hasContactForm: boolean;
  techStack: string;
  details: string;
}

export interface SeoAudit {
  score: number;
  title: string;
  description: string;
  headingsStructured: boolean;
  imagesAlt: boolean;
  sitemap: boolean;
  robots: boolean;
  details: string;
}

export interface SocialAudit {
  score: number;
  facebook: string | null;
  instagram: string | null;
  linkedin: string | null;
  youtube: string | null;
  tiktok: string | null;
  twitter: string | null;
  postingFrequency: string; // 'Daily' | 'Weekly' | 'Monthly' | 'Inactive'
  engagement: string; // 'High' | 'Medium' | 'Low'
  consistency: string;
}

export interface AiOpportunities {
  needRedesign: boolean;
  needChatbot: boolean;
  needAutomation: boolean;
  needSEO: boolean;
  needSocial: boolean;
  score: number; // 0-100
  priority: 'Extreme' | 'Hot' | 'High' | 'Medium' | 'Low';
}

export interface RevenueEstimation {
  websiteRedesign: number;
  aiChatbot: number;
  seo: number;
  automation: number;
  totalValue: number;
}

export interface AiSales {
  businessSummary: string;
  problemsFound: string;
  recommendedServices: string;
  outreachEmail: string;
  outreachWhatsapp: string;
  outreachLinkedin: string;
  discoveryScript: string;
  proposalSummary: string;
}

export interface RedesignConcept {
  homepageConcept: string;
  heroSection: string;
  cta: string;
  designAdvice: string;
}

export interface BusinessIntelligence {
  establishedYear: number;
  operatingStatus: 'Thriving' | 'Steady' | 'Growing' | 'Needs Attention';
  employeeCountEstimate: string;
  estimatedAnnualRevenue: string;
  monthlyWebTrafficEstimate: number;
  trafficTrend: 'Upward' | 'Stable' | 'Declining';
  footTrafficSpikes: string[];
  businessHealthScore: number;
  competitors: string[];
  adHistory: {
    hasActiveAds: boolean;
    channels: string[];
  };
}

export interface FootprintReport {
  business_name: string;
  location: string;
  website: string;
  phone: string;
  category: string;
  audit: {
    website_score: number;
    seo_score: number;
    social_score: number;
    buyer_intent_score: number;
    opportunity_score: number;
  };
  revenue_estimate: {
    min: string;
    max: string;
    total_opportunity: string;
  };
  insights: {
    summary: string;
    problems: string[];
    opportunities: string[];
    sales_angle: string;
    urgency: string;
  };
  recommendations: string[];
  classification: string;
  businessIntelligence?: BusinessIntelligence;
}

export interface LeadLabel {
  id: string;
  name: string;
  color: string;
  bgClass?: string;
  textClass?: string;
  borderClass?: string;
  description?: string;
}

export const PRIORITY_LEAD_LABELS: Record<'Extreme' | 'Hot' | 'High' | 'Medium' | 'Low', LeadLabel> = {
  Extreme: {
    id: 'priority-extreme',
    name: 'Priority: Extreme',
    color: '#ef4444',
    bgClass: 'bg-rose-500/20',
    textClass: 'text-rose-400',
    borderClass: 'border-rose-500/40',
    description: 'Extreme SEO & digital deficiency (Top Conversion Target)'
  },
  Hot: {
    id: 'priority-hot',
    name: 'Priority: Hot',
    color: '#f97316',
    bgClass: 'bg-orange-500/20',
    textClass: 'text-orange-400',
    borderClass: 'border-orange-500/40',
    description: 'Hot SEO/digital opportunity (High buyer urgency)'
  },
  High: {
    id: 'priority-high',
    name: 'Priority: High',
    color: '#eab308',
    bgClass: 'bg-amber-500/20',
    textClass: 'text-amber-400',
    borderClass: 'border-amber-500/40',
    description: 'High priority digital expansion candidate'
  },
  Medium: {
    id: 'priority-medium',
    name: 'Priority: Medium',
    color: '#3b82f6',
    bgClass: 'bg-blue-500/20',
    textClass: 'text-blue-400',
    borderClass: 'border-blue-500/40',
    description: 'Medium priority opportunity'
  },
  Low: {
    id: 'priority-low',
    name: 'Priority: Low',
    color: '#64748b',
    bgClass: 'bg-slate-500/20',
    textClass: 'text-slate-400',
    borderClass: 'border-slate-500/40',
    description: 'Standard digital presence'
  }
};

export const DEFAULT_LEAD_LABELS: LeadLabel[] = [
  PRIORITY_LEAD_LABELS.Extreme,
  PRIORITY_LEAD_LABELS.Hot,
  PRIORITY_LEAD_LABELS.High,
  PRIORITY_LEAD_LABELS.Medium,
  PRIORITY_LEAD_LABELS.Low,
  { id: 'contacted', name: 'Contacted', color: '#3b82f6', bgClass: 'bg-blue-500/15', textClass: 'text-blue-400', borderClass: 'border-blue-500/30', description: 'Initial outreach sent' },
  { id: 'negotiating', name: 'Negotiating', color: '#f59e0b', bgClass: 'bg-amber-500/15', textClass: 'text-amber-400', borderClass: 'border-amber-500/30', description: 'In active deal discussions' },
  { id: 'follow-up', name: 'Follow-up Needed', color: '#8b5cf6', bgClass: 'bg-purple-500/15', textClass: 'text-purple-400', borderClass: 'border-purple-500/30', description: 'Action item or follow-up required' },
  { id: 'hot-lead', name: 'Hot Lead', color: '#ef4444', bgClass: 'bg-rose-500/15', textClass: 'text-rose-400', borderClass: 'border-rose-500/30', description: 'High buyer intent & priority' },
  { id: 'meeting-scheduled', name: 'Meeting Scheduled', color: '#10b981', bgClass: 'bg-emerald-500/15', textClass: 'text-emerald-400', borderClass: 'border-emerald-500/30', description: 'Demo or strategy meeting booked' },
  { id: 'proposal-sent', name: 'Proposal Sent', color: '#ec4899', bgClass: 'bg-pink-500/15', textClass: 'text-pink-400', borderClass: 'border-pink-500/30', description: 'Custom proposal delivered' },
  { id: 'enterprise', name: 'Enterprise VIP', color: '#06b6d4', bgClass: 'bg-cyan-500/15', textClass: 'text-cyan-400', borderClass: 'border-cyan-500/30', description: 'High budget enterprise target' },
  { id: 'not-interested', name: 'Not Interested', color: '#64748b', bgClass: 'bg-slate-500/15', textClass: 'text-slate-400', borderClass: 'border-slate-500/30', description: 'Unresponsive or cold' }
];

export interface Lead {
  id: string;
  userId: string;
  name: string;
  email?: string;
  category: string;
  address: string;
  phone: string;
  website: string;
  rating: number;
  reviews: number;
  mapsUrl: string;
  status: 'new' | 'contacted' | 'replied' | 'meeting' | 'proposal_sent' | 'negotiation' | 'won' | 'lost' | 'saved' | 'in_campaign' | 'exported';
  source?: string;
  lead_source?: string;
  quickLeadId?: string;
  niche?: string;
  websiteDetectionStatus?: 'NO_WEBSITE' | 'HAS_WEBSITE' | 'WEAK_WEBSITE' | 'BROKEN_WEBSITE' | 'OUTDATED_WEBSITE' | 'STRONG_WEBSITE' | 'WEBSITE_EXISTS' | 'WEBSITE_BROKEN' | 'WEBSITE_OUTDATED' | 'WEBSITE_SLOW' | 'WEBSITE_MOBILE_POOR' | 'WEBSITE_UNKNOWN';
  websiteOpportunityScore?: number;
  leadScoreValue?: number;
  businessQualityScore?: number;
  buyingOpportunityScore?: number;
  contactability?: string;
  discoveryDate?: string;
  opportunityReasons?: string[];
  recommendedService?: string;
  recommendedPitch?: string;
  notes?: string;
  googleSheetId?: string;
  googleSheetUrl?: string;
  exportedAt?: string;
  exportedToSheetsAt?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  labels?: LeadLabel[];
  latitude: number;
  longitude: number;
  createdAt: string;
  city?: string;
  country?: string;
  location?: string;
  demoWebsiteUrl?: string;
  pioHostDeployed?: boolean;
  ownerName?: string;
  ownerEmail?: string;
  ownerPhone?: string;
  ownerRole?: string;
  // Master Lead Engine V2 Fields
  verificationStatus?: 'Verified' | 'Partially Verified' | 'Unverified' | 'Invalid' | 'Verification Failed';
  verificationConfidence?: number;
  enrichmentStatus?: 'Enriched' | 'Partial' | 'Pending' | 'Failed' | 'verified';
  qualificationStatus?: 'Qualified' | 'Not Qualified' | 'Needs Review';
  qualificationReasons?: string[];
  leadQualityScore?: number;
  leadQualityTier?: 'Very High' | 'High' | 'Medium' | 'Low';
  szOpportunityScore?: number;
  opportunitySignals?: string[];
  companySize?: string;
  industry?: string;
  decisionMaker?: string;
  decisionMakerRole?: string;
  decisionMakerEmail?: string;
  decisionMakerPhone?: string;
  decisionMakerLinkedIn?: string;
  businessDescription?: string;
  services?: string[];
  firecrawlIntelligence?: any;
  sourceProvenance?: any;

  websiteAudit?: WebsiteAudit;
  websiteStatusBadge?: 'NO_WEBSITE' | 'HAS_WEBSITE' | 'BROKEN_WEBSITE' | 'UNDER_CONSTRUCTION' | 'REDIRECT_ISSUE' | 'NOT_REACHABLE';
  websiteStatusReason?: string;
  noWebsiteDetected?: boolean;
  opportunityLevel?: 'Very High' | 'High' | 'Medium' | 'Low';
  aiRecommendedAction?: string;
  seoAudit?: SeoAudit;
  socialAudit?: SocialAudit;
  aiOpportunities?: AiOpportunities;
  revenueEstimation?: RevenueEstimation;
  aiSales?: AiSales;
  redesignConcept?: RedesignConcept;
  footprintReport?: FootprintReport;

  // Need My Service / Service Opportunity Engine Fields
  service_name?: string;
  serviceName?: string;
  service_need_score?: number;
  serviceNeedScore?: number;
  urgency_score?: number;
  urgencyScore?: number;
  service_fit_score?: number;
  serviceFitScore?: number;
  commercial_fit_score?: number;
  commercialFitScore?: number;
  opportunity_score?: number;
  opportunityScore?: number;
  confidence_score?: number;
  need_level?: 'Very High' | 'High' | 'Good' | 'Low' | 'Very Low';
  needLevel?: 'Very High' | 'High' | 'Good' | 'Low' | 'Very Low';
  urgency_level?: 'Very High' | 'High' | 'Medium' | 'Low';
  urgencyLevel?: 'Very High' | 'High' | 'Medium' | 'Low';
  detected_problems?: string[];
  detectedProblems?: string[];
  detected_signals?: string[];
  detectedSignals?: string[];
  evidence?: string[];
  ai_reasoning?: string;
  aiReasoning?: string;
  why_this_lead?: string;
  whyThisLead?: string;
  recommended_action?: string;
  recommendedAction?: string;
  service_profile_id?: string;
  serviceProfileId?: string;
  analysis_status?: string;
  analysisStatus?: string;
  analysis_timestamp?: string;
  analysisTimestamp?: string;
  demo_recommended?: boolean;
  demoRecommended?: boolean;
  outreach_recommended?: boolean;
  outreachRecommended?: boolean;
  whatsappSentAt?: string;
  whatsappMessageSent?: string;
  whatsappHistory?: Array<{
    timestamp: string;
    message: string;
    recipientPhone: string;
    templateType: string;
  }>;
  emailSentAt?: string;
  vapiStatus?: 'queued' | 'in-progress' | 'completed' | 'failed';
  vapiCallId?: string;
  vapiRouted?: boolean;
  vapiRoutedAt?: string;
  vapiFollowupScheduled?: boolean;
  vapiCallHistory?: any[];

  emailHistory?: Array<{
    timestamp: string;
    subject: string;
    message: string;
    recipientEmail: string;
    stepIndex: number;
    status: 'sent' | 'opened' | 'replied';
  }>;
  blandCallHistory?: Array<{
    timestamp: string;
    callId: string;
    status: string;
    to: string;
    scriptUsed: string;
    transcript?: string;
    recordingUrl?: string;
    duration?: number;
    completed: boolean;
  }>;
  callIntelligenceHistory?: Array<{
    id: string;
    timestamp: string;
    duration?: number;
    fileName: string;
    transcript: string;
    diarizedUtterances?: Array<{
      speaker: string;
      text: string;
      start: number;
      end: number;
    }>;
    analysis: {
      summary: string;
      sentiment: string;
      objections: string[];
      buyingSignals: string[];
      questionsAsked: string[];
      actionItems: string[];
      followUpSuggestions: string[];
      aiCoachingScore: number;
      aiCoachingFeedback: string;
    };
  }>;
  aiSummary?: string;
  latestNewsSummary?: string;
  lastNewsUpdateTime?: string;
  sourceCount?: number;
  personalizationStatus?: string;
  newsArticles?: Array<{
    title: string;
    description: string;
    url: string;
    source: string;
    published_at: string;
  }>;
  schoolIntel?: {
    schoolNews: string;
    admissions: string;
    academicPrograms: string;
    events: string;
    competitions: string;
    awards: string;
    campusExpansion: string;
    technologyAdoption: string;
    publicAnnouncements: string;
    aiSchoolSummary: string;
  };
  companyIntel?: {
    companyNews: string;
    companyUpdates: string;
    newProducts: string;
    newServices: string;
    expansionNews: string;
    awards: string;
    partnerships: string;
    fundingNews: string;
    hiringActivity: string;
    events: string;
    publicReputationSummary: string;
    aiBusinessSummary: string;
  };
  emailStatus?: 'Verified' | 'Risky' | 'Invalid' | 'Unknown';
  emailConfidence?: number;
  emailDetails?: { formatValid: boolean; domainExists: boolean; businessConsistency: boolean; isDisposable: boolean; };
  phoneStatus?: 'Valid Format' | 'Invalid Format' | 'Unknown Status';
  phoneDetails?: { internationalFormat: string; countryCode: string; numberStructureValid: boolean; isDuplicate: boolean; phoneType?: string; whatsappStatus?: string; phoneConfidence?: number; displayPhone?: string; };
  twilioStatus?: string;
  messagingStatus?: string;
  websiteStatus?: 'Verified' | 'Risky' | 'Offline' | 'Unknown';
  websiteDetails?: { loads: boolean; httpsEnabled: boolean; basicResponse: string; mobileAccessible: boolean; };
  confidenceLevel?: 'High' | 'Medium' | 'Low';
  dataCompleteness?: number;
  lastVerifiedTime?: string;
  priorityLevel?: 'High' | 'Medium' | 'Low';
  priorityScore?: number;
  confidenceScore?: number;
  categoryMatch?: number;
  locationMatch?: number;
  dataConfidence?: number;
  leadQuality?: number;
  overallSearchAccuracy?: number;
  validationExplanation?: string;
  whatsappVerified?: boolean;
  displayPhone?: string;
  phoneType?: string;
  phoneCountryCode?: string;
  whatsappStatus?: string;
  phoneConfidence?: number;
  phoneIntelligence?: any;

  // Hunter Console Lead Outreach & Script Engine Fields
  generatedScripts?: {
    whatsappScript?: string;
    coldEmailSubject?: string;
    coldEmailBody?: string;
    callScript?: string;
    followUp1?: string;
    followUp2?: string;
    followUp3?: string;
    generatedAt?: string;
  };
  buyerIntent?: 'LOW' | 'MEDIUM' | 'HIGH';

  // Hunter AI Follow-Up & Lead-to-Client Conversion Engine Fields
  contacted?: boolean;
  lastContactedAt?: string;
  contactCount?: number;
  followUpCount?: number;
  nextFollowUpAt?: string;
  followUpStopped?: boolean;
  followUpStopReason?: string;
  outreachStatus?: 'not_contacted' | 'contacted' | 'follow_up_due' | 'responded' | 'interested' | 'meeting_booked' | 'meeting_completed' | 'proposal_sent' | 'negotiation' | 'won' | 'converted_client' | 'stopped';
  responseStatus?: 'no_response' | 'replied_positive' | 'replied_objection' | 'replied_not_interested' | 'asking_price' | 'requested_demo' | 'requested_meeting';
  buyingIntentScore?: number; // 0-100
  buyingIntent?: 'LOW' | 'MEDIUM' | 'HIGH';
  activeObjection?: string;
  nextAction?: {
    action: 'follow_up' | 'call' | 'send_demo' | 'send_proposal' | 'book_meeting' | 'negotiate' | 'wait' | 'stop' | 'convert';
    reason: string;
    confidence: number;
    dueDate?: string;
  };
  salesMemory?: {
    businessSummary?: string;
    websiteStatus?: string;
    initialContactDate?: string;
    contactChannel?: string;
    outreachCount?: number;
    lastResponse?: string;
    intent?: string;
    objection?: string;
    recommendedOffer?: string;
    estimatedDealValue?: string | number;
    nextAction?: string;
    lastUpdated?: string;
  };
  dealId?: string;
  clientId?: string;
  dealValue?: number;
  finalDealValue?: number;
  dealPackage?: string;

  // Apollo Sales Intelligence Engine Fields
  apolloEnrichment?: {
    enriched: boolean;
    companyDomain?: string;
    companyName?: string;
    companySize?: string;
    employeeCount?: number;
    industry?: string;
    businessType?: string;
    location?: string;
    organization?: {
      name?: string;
      website_url?: string;
      linkedin_url?: string;
      twitter_url?: string;
      facebook_url?: string;
      primary_phone?: string;
      estimated_num_employees?: number;
      founded_year?: number;
      industry?: string;
      city?: string;
      country?: string;
      short_description?: string;
      annual_revenue_printed?: string;
      technology_names?: string[];
    };
    decisionMakers?: Array<{
      name: string;
      role: string;
      email: string;
      phone: string;
      linkedin?: string;
      contactQuality: number;
      bestContactMethod: 'WhatsApp' | 'Cold Email' | 'LinkedIn' | 'Phone Call';
      verifiedStatus: 'Verified' | 'Probable' | 'Inferred';
    }>;
    salesIntelligence?: {
      businessOverview: string;
      decisionMaker: string;
      industry: string;
      companySize: string;
      annualRevenue: string;
      painPoints: string[];
      opportunity: string;
      recommendedOffer: string;
      bestContactMethod: 'WhatsApp' | 'Cold Email' | 'LinkedIn' | 'Phone Call';
      techStack: string[];
      marketPosition: string;
    };
    leadQualityScore?: number;
    priority?: 'High' | 'Medium' | 'Low';
    outreachScripts?: {
      coldEmailSubject: string;
      coldEmailBody: string;
      linkedInMessage: string;
      whatsAppMessage: string;
      voiceCallScript: string;
    };
    enrichmentStatus?: 'SUCCESS' | 'PARTIAL' | 'FALLBACK' | 'FAILED';
    lastUpdated?: string;
    rawApolloUsed?: boolean;
    errorMessage?: string;
  };
}

export interface ApolloStats {
  totalEnrichedLeads: number;
  decisionMakersFound: number;
  companiesResearched: number;
  successRate: number;
  apiUsageCount: number;
  lastUpdated: string;
  apiKeyStatus: 'Active' | 'RateLimited' | 'InvalidKey' | 'Unconfigured';
}


export interface GoogleSheetExportSession {
  id: string;
  date: string;
  exportName: string;
  leadCount: number;
  successfulCount: number;
  failedCount: number;
  spreadsheetId?: string;
  spreadsheetUrl?: string;
  exportedBy?: string;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'PARTIAL' | 'FAILED';
}

export interface QuickLeadsQuery {
  category: string;
  niche?: string;
  location: string;
  maxLeads: number;
  opportunityMode?: 'no_website' | 'weak_outdated' | 'all_opportunities' | 'all';
  minOpportunityScore?: number;
}

export interface QuickLeadsJobStatus {
  jobId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  currentStep: string;
  progressPercent: number;
  processedCount: number;
  totalTarget: number;
  discoveredCount: number;
  noWebsiteCount: number;
  weakWebsiteCount: number;
  strongWebsiteExcludedCount: number;
  duplicatesRemovedCount: number;
  errorMessage?: string;
  logs: string[];
}

export interface QuickLeadsResultSummary {
  query: QuickLeadsQuery;
  totalDiscovered: number;
  acceptedLeadsCount: number;
  noWebsiteCount: number;
  weakWebsiteCount: number;
  outdatedWebsiteCount: number;
  brokenWebsiteCount: number;
  strongWebsiteExcludedCount: number;
  duplicatesRemovedCount: number;
  marketDetected: string; // e.g. "Pakistan (Karachi)" or "United States (New York)"
  executionTimeMs: number;
}

export interface LeadScanParams {
  category: string;
  country: string;
  state?: string;
  city: string;
  radius: number; // in meters (default 5000)
  maxLeads: number;
}

export interface UserSettings {
  userId: string;
  spreadsheetId: string | null;
  spreadsheetUrl: string | null;
  schedule: 'daily' | 'weekly' | 'monthly' | 'none';
  automationEnabled: boolean;
  discordWebhookUrl: string | null;
  telegramChatId: string | null;
  notificationsEnabled: boolean;
}

export function calculateLeadPotentialScore(lead: any): number {
  if (!lead) return 10;
  
  let score = 10; // Base score

  const audit = lead.websiteAudit;
  const hasWebsite = !!lead.website && lead.website.trim() !== '' && lead.website !== 'No Website';

  if (!hasWebsite || (audit && !audit.exists)) {
    // No website is a massive systemic deficiency
    // They have no website, hence they have all standard website deficiencies
    score += 55; // Missing Website presence
    score += 15; // SSL vulnerability
    score += 15; // Speed/load friction
    score += 12; // Outbound form deficiency
    score += 8;  // Chat interface deficiency
    score += 5;  // Booking deficiency
  } else if (audit) {
    // If website exists, we analyze the specific verified parameter state
    if (!audit.ssl) {
      score += 15; // Missing SSL security is a severe compliance block
    }
    if (audit.speed === 'Slow') {
      score += 15; // High latency speed dropoff
    } else if (audit.speed === 'Average') {
      score += 5;  // Moderate speed friction
    }
    if (!audit.hasContactForm) {
      score += 12; // Missing standard contact pipeline
    }
    if (!audit.mobileResponsive) {
      score += 12; // Responsive mobile container layout deficiency
    }
    if (!audit.hasChat) {
      score += 8;  // Missing AI smart assistants
    }
    if (!audit.hasBooking) {
      score += 8;  // Missing self-serve calendar booking system
    }
  } else {
    // If they aren't fully audited yet, we run a reliable estimation based on Google Maps rating/reviews
    // and whether they state they have a website URL
    const rating = lead.rating || 4.2;
    const reviews = lead.reviews || 0;
    
    if (!hasWebsite) {
      score += 55; // Missing website
      score += 30; // High probability of multiple channel vulnerabilities
    } else {
      // Basic estimated deficiency points of existing sites
      if (rating < 4.0) score += 15;
      if (reviews < 15) score += 10;
      score += 20; // assumed unoptimized speed/SSL/booking loops
    }
  }

  // Constrain to strict (1-100) range
  return Math.max(1, Math.min(100, score));
}

// ==========================================
// CENTRALIZED LEAD PRIORITY DEFINITIONS & THRESHOLDS
// ==========================================
export const LEAD_PRIORITY_THRESHOLDS = {
  EXTREME_MIN: 90, // 90-100: Extreme
  HOT_MIN: 80,     // 80-89: Hot
  HIGH_MIN: 70,    // 70-79: High
  MEDIUM_MIN: 50,  // 50-69: Medium
  LOW_MAX: 49      // <50: Low
} as const;

export function getLeadPriority(score: number | null | undefined): 'Extreme' | 'Hot' | 'High' | 'Medium' | 'Low' {
  if (score === null || score === undefined || typeof score !== 'number' || isNaN(score)) {
    return 'Low';
  }
  if (score >= LEAD_PRIORITY_THRESHOLDS.EXTREME_MIN) return 'Extreme';
  if (score >= LEAD_PRIORITY_THRESHOLDS.HOT_MIN) return 'Hot';
  if (score >= LEAD_PRIORITY_THRESHOLDS.HIGH_MIN) return 'High';
  if (score >= LEAD_PRIORITY_THRESHOLDS.MEDIUM_MIN) return 'Medium';
  return 'Low';
}

export function extractLeadNumericScore(lead: any): number {
  if (!lead) return 10;
  if (typeof lead.leadScoreValue === 'number' && !isNaN(lead.leadScoreValue)) {
    return lead.leadScoreValue;
  }
  if (typeof lead.opportunityScore === 'number' && !isNaN(lead.opportunityScore)) {
    return lead.opportunityScore;
  }
  if (typeof lead.websiteOpportunityScore === 'number' && !isNaN(lead.websiteOpportunityScore)) {
    return lead.websiteOpportunityScore;
  }
  if (lead.aiOpportunities && typeof lead.aiOpportunities.score === 'number' && !isNaN(lead.aiOpportunities.score)) {
    return lead.aiOpportunities.score;
  }
  if (lead.seoAudit && typeof lead.seoAudit.score === 'number' && !isNaN(lead.seoAudit.score)) {
    // If SEO score is lower, deficiency/opportunity is higher (100 - seoScore)
    return Math.max(1, Math.min(100, 100 - lead.seoAudit.score));
  }
  return calculateLeadPotentialScore(lead);
}

export function getPriorityLabelForLead(lead: any): LeadLabel {
  if (!lead) return PRIORITY_LEAD_LABELS.Low;
  
  // If lead explicitly has a valid canonical priority string
  if (lead.aiOpportunities?.priority && PRIORITY_LEAD_LABELS[lead.aiOpportunities.priority as keyof typeof PRIORITY_LEAD_LABELS]) {
    return PRIORITY_LEAD_LABELS[lead.aiOpportunities.priority as keyof typeof PRIORITY_LEAD_LABELS];
  }
  
  const score = extractLeadNumericScore(lead);
  const priority = getLeadPriority(score);
  return PRIORITY_LEAD_LABELS[priority] || PRIORITY_LEAD_LABELS.Low;
}

export function autoTagLeadWithPriority(lead: Lead): Lead {
  if (!lead) return lead;
  const priorityLabel = getPriorityLabelForLead(lead);
  
  // Filter out any existing priority tags to guarantee no duplicate or conflicting priority levels
  const existingCustomLabels = (lead.labels || []).filter(
    (lbl: LeadLabel) => 
      lbl && 
      lbl.id !== 'priority-extreme' &&
      lbl.id !== 'priority-hot' &&
      lbl.id !== 'priority-high' &&
      lbl.id !== 'priority-medium' &&
      lbl.id !== 'priority-low' &&
      !lbl.id.startsWith('priority-') && 
      !lbl.name.startsWith('Priority:')
  );
  
  return {
    ...lead,
    labels: [priorityLabel, ...existingCustomLabels]
  };
}

export function autoTagLeadsWithPriority(leads: Lead[]): Lead[] {
  if (!Array.isArray(leads)) return [];
  return leads.map(autoTagLeadWithPriority);
}

export interface ExplainableScoreFactor {
  factor: string;
  points: number;
  type: 'Deficiency' | 'Strength' | 'Intent';
  description: string;
}

export function explainLeadPotentialScore(lead: any): { score: number; priority: 'Extreme' | 'Hot' | 'High' | 'Medium' | 'Low'; factors: ExplainableScoreFactor[] } {
  if (!lead) return { score: 10, priority: 'Low', factors: [] };

  const factors: ExplainableScoreFactor[] = [];
  let score = 10;
  factors.push({ factor: 'Verified Profile', points: 10, type: 'Strength', description: 'Business verified in regional directory' });

  const audit = lead.websiteAudit;
  const hasWebsite = !!lead.website && lead.website.trim() !== '' && lead.website !== 'No Website';

  if (!hasWebsite || (audit && !audit.exists)) {
    score += 55;
    factors.push({ factor: 'No Website Detected', points: 55, type: 'Deficiency', description: 'Business currently operates without an official website. Top candidate for website sales.' });
    
    score += 15;
    factors.push({ factor: 'Missing Web Security', points: 15, type: 'Deficiency', description: 'Lacks SSL domain security, impacting local search rankings.' });
    
    score += 15;
    factors.push({ factor: 'Digital Channel Gap', points: 15, type: 'Deficiency', description: 'Unable to capture online customer inquiries or organic mobile searches.' });
  } else if (audit) {
    if (!audit.ssl) {
      score += 15;
      factors.push({ factor: 'Unsecured Website (HTTP)', points: 15, type: 'Deficiency', description: 'Missing HTTPS security SSL certificate.' });
    }
    if (audit.speed === 'Slow') {
      score += 15;
      factors.push({ factor: 'Slow Load Latency', points: 15, type: 'Deficiency', description: 'Slow website page loads cause potential customer drop-off.' });
    } else if (audit.speed === 'Average') {
      score += 5;
      factors.push({ factor: 'Suboptimal Load Speed', points: 5, type: 'Deficiency', description: 'Website performance can be significantly upgraded.' });
    }
    if (!audit.hasContactForm) {
      score += 12;
      factors.push({ factor: 'No Online Inquiry Form', points: 12, type: 'Deficiency', description: 'Missing automated contact capture form.' });
    }
    if (!audit.mobileResponsive) {
      score += 12;
      factors.push({ factor: 'Non-Responsive Mobile UI', points: 12, type: 'Deficiency', description: 'Website layout fails on mobile smartphones.' });
    }
  } else {
    const rating = lead.rating || 4.2;
    const reviews = lead.reviews || 0;
    if (!hasWebsite) {
      score += 55;
      factors.push({ factor: 'No Public Website URL', points: 55, type: 'Deficiency', description: 'Business lacks online website presence.' });
    } else {
      if (rating < 4.0) {
        score += 15;
        factors.push({ factor: 'Low Online Rating', points: 15, type: 'Deficiency', description: 'Rating under 4.0 indicates need for modern digital presence.' });
      }
      if (reviews < 15) {
        score += 10;
        factors.push({ factor: 'Low Review Count', points: 10, type: 'Deficiency', description: 'Fewer reviews than average local competitors.' });
      }
    }
  }

  if (lead.reviews && lead.reviews >= 15) {
    factors.push({ factor: 'Established Local Customer Base', points: 0, type: 'Intent', description: `${lead.reviews} Google reviews confirm active local demand and budget capability.` });
  }

  const finalScore = Math.max(1, Math.min(100, score));
  return {
    score: finalScore,
    priority: getLeadPriority(finalScore),
    factors
  };
}

export interface VoiceCallCustomerResponse {
  question: string;
  response: string;
}

export interface VoiceCallAiAnalysis {
  website_quality?: string;
  seo_issues?: string[];
  script_used?: string;
  pitch_strategy?: string;
  objections_handled?: string[];
}

export interface VoiceCallRecord {
  id: string;
  lead_id: string;
  vapi_call_id: string;
  phone_number: string;
  business_name: string;
  contact_name: string;
  status: 'initiated' | 'in-progress' | 'completed' | 'failed' | 'queued';
  duration: number; // in seconds
  transcript: string;
  summary: string;
  lead_score: number; // 0-100
  interest: 'Hot' | 'Warm' | 'Cold' | 'Interested' | 'Unqualified';
  buying_intent: 'High' | 'Medium' | 'Low';
  budget: 'Low' | 'Medium' | 'High';
  decision_maker: 'Yes' | 'No';
  recommended_action: 'Call Again' | 'Send Demo' | 'Book Meeting' | 'Close Lead';
  outcome: string;
  recording_url?: string;
  customer_responses?: VoiceCallCustomerResponse[];
  ai_analysis?: VoiceCallAiAnalysis;
  created_at: string;
  updated_at: string;
  processed_for_followup?: boolean;
  scheduled_followup_ids?: string[];
  is_simulated?: boolean;
}

export interface VoiceAnalytics {
  totalCalls: number;
  completedCalls: number;
  failedCalls: number;
  avgDurationSec: number;
  interestedLeads: number;
  meetingsBooked: number;
  conversionRatePercent: number;
  autoScheduledTasksCount: number;
  topPerformingScripts?: { title: string; usageCount: number; conversionRate: number }[];
}

export interface ScheduledFollowupTask {
  id: string;
  lead_id: string;
  vapi_call_id: string;
  business_name: string;
  title: string;
  type: 'call' | 'email_demo' | 'meeting' | 'proposal';
  scheduled_for_days: number;
  scheduled_date: string;
  status: 'pending' | 'executing' | 'completed';
  created_at: string;
}

// Hunter AI Follow-Up & Lead-to-Client Engine Core Models
export interface OutreachActivity {
  id: string;
  lead_id: string;
  user_id?: string;
  channel: 'whatsapp' | 'email' | 'linkedin' | 'phone' | 'sms' | 'system';
  activity_type: 'initial_outreach' | 'follow_up' | 'incoming_response' | 'call' | 'meeting' | 'proposal' | 'negotiation' | 'conversion' | 'note';
  message: string;
  subject?: string;
  recipient_contact: string;
  strategy_used?: string;
  follow_up_number?: number;
  response_received?: boolean;
  response_text?: string;
  intent_detected?: string;
  buying_intent_score?: number;
  objection_detected?: string;
  created_at: string;
  status?: 'sent' | 'delivered' | 'read' | 'replied' | 'failed' | 'scheduled';
  meta?: Record<string, any>;
}

export interface AIFollowUpResult {
  strategy: 'gentle_reminder' | 'value_follow_up' | 'website_opportunity' | 'demo_follow_up' | 'pricing_follow_up' | 'objection_handling' | 'meeting_follow_up' | 'final_follow_up';
  strategy_title: string;
  intent: 'no_response' | 'positive_interest' | 'asking_price' | 'has_objection' | 'requested_demo' | 'scheduled_meeting' | 'not_interested';
  buying_intent_score: number; // 0-100
  buying_intent: 'LOW' | 'MEDIUM' | 'HIGH';
  recommended_action: 'follow_up' | 'call' | 'send_demo' | 'send_proposal' | 'book_meeting' | 'negotiate' | 'wait' | 'stop' | 'convert';
  message: string;
  reason: string;
  confidence: number;
  follow_up_number: number;
  avoided_repetition_notes?: string;
  recommended_channel?: 'whatsapp' | 'email' | 'phone';
}

export interface AIResponseClassification {
  intent: 'positive_interest' | 'asking_price' | 'has_objection' | 'requested_demo' | 'scheduled_meeting' | 'not_interested' | 'unclear';
  buying_intent_score: number;
  buying_intent: 'LOW' | 'MEDIUM' | 'HIGH';
  objection?: string;
  objection_type?: 'budget' | 'timing' | 'trust' | 'authority' | 'already_have' | 'need_proof';
  suggested_reply: string;
  next_action: 'follow_up' | 'call' | 'send_demo' | 'send_proposal' | 'book_meeting' | 'negotiate' | 'wait' | 'stop' | 'convert';
  confidence: number;
}

export interface Deal {
  id: string;
  lead_id: string;
  client_id?: string;
  user_id?: string;
  package: string;
  service: string;
  quoted_value: number;
  final_value: number;
  currency: string; // 'PKR' | 'USD' | 'EUR' | 'GBP'
  status: 'discovery' | 'proposal' | 'negotiation' | 'won' | 'lost';
  salesperson?: string;
  payment_terms?: string;
  notes?: string;
  created_at: string;
  closed_at?: string;
}

export interface AgencyClient {
  id: string;
  lead_id?: string;
  deal_id?: string;
  user_id: string;
  name: string;
  business_type: string;
  contact_person?: string;
  phone?: string;
  email?: string;
  location?: string;
  niche?: string;
  source?: string;
  budget: number;
  deal_value?: number;
  requirements: string;
  status: 'active' | 'completed' | 'onboarding';
  created_at: string;
}

export interface SalesJourneyEvent {
  id: string;
  timestamp: string;
  stage: 'DISCOVER' | 'VERIFY' | 'QUALIFY' | 'ANALYZE' | 'CONTACT' | 'FOLLOW_UP' | 'RESPONSE' | 'MEETING' | 'PROPOSAL' | 'NEGOTIATION' | 'WON' | 'CLIENT' | 'PROJECT';
  title: string;
  description: string;
  channel?: string;
  icon?: string;
  badge?: string;
  meta?: Record<string, any>;
}

export interface FollowUpCenterLeadItem {
  lead: Lead;
  outreachHistory: OutreachActivity[];
  lastActivity?: OutreachActivity;
  followUpNumber: number;
  daysSinceLastContact: number;
  dueDate: string;
  urgency: 'overdue' | 'due_today' | 'upcoming' | 'hot';
  aiRecommendedAction?: string;
  buyingIntentScore: number;
  dealValueEstimate: number;
}

export interface FollowUpCenterData {
  stats: {
    dueTodayCount: number;
    overdueCount: number;
    upcomingCount: number;
    hotLeadsCount: number;
    totalActiveFollowups: number;
    respondedCount: number;
    convertedClientsCount: number;
    responseRatePercent: number;
    pipelineValue: number;
    wonRevenue: number;
  };
  dueToday: FollowUpCenterLeadItem[];
  overdue: FollowUpCenterLeadItem[];
  upcoming: FollowUpCenterLeadItem[];
  hotLeads: FollowUpCenterLeadItem[];
}

export interface ServiceProfile {
  id: string;
  name: string;
  category: string;
  problemsSolved: string[];
  desiredOutcomes: string[];
  targetIcp: string[];
  urgencyTriggers: string[];
  evaluationCriteria?: string[];
  demoSupported?: boolean;
}

export interface NeedMyServiceJobProgress {
  jobId: string;
  status: 'discovering' | 'filtering' | 'enriching' | 'auditing' | 'analyzing' | 'scoring' | 'ranking' | 'completed' | 'cancelled' | 'failed';
  currentStep: string;
  progressPercent: number;
  candidatesFound: number;
  analyzedCount: number;
  qualifiedCount: number;
  maxLeads: number;
  logs: string[];
  leads?: Lead[];
  summary?: {
    requestedLeadCount: number;
    deliveredCount: number;
    candidatesFound: number;
    auditedCount: number;
    enrichedCount: number;
    opportunityBreakdown: {
      veryHigh: number;
      high: number;
      good: number;
      low: number;
    };
    serviceName: string;
    targetIndustry: string;
    location: string;
    executionTimeMs: number;
  };
  error?: string;
}

export interface VapiRoutingExecutionLog {
  id: string;
  leadId: string;
  businessName: string;
  phone: string;
  score: number;
  priority: 'Extreme' | 'Hot' | 'High';
  callId: string;
  timestamp: string;
  status: 'success' | 'simulated' | 'failed';
  summary?: string;
}

export interface VapiRoutingRule {
  id: string;
  name: string;
  description: string;
  triggerPriority: 'Extreme';
  minScore: number;
  destination: 'vapi-voice-sales-center';
  action: 'immediate_call' | 'schedule_followup';
  salesGoal: string;
  autoRouteOnDiscovery: boolean;
  enabled: boolean;
  requiresPhone: boolean;
  totalRouted: number;
  lastExecutedAt?: string;
  createdAt: string;
  logs: VapiRoutingExecutionLog[];
}




