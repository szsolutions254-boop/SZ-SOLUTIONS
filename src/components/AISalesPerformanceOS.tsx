/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Cpu, Award, Play, CheckCircle2, ChevronRight, X, Phone, Volume2, VolumeX, 
  MessageSquare, Sliders, TrendingUp, AlertTriangle, Check, Copy, FileText, 
  Sparkles, Shield, User, Landmark, Building, GraduationCap, Trophy, BarChart2, 
  Zap, Calendar, DollarSign, Target, Plus, ShieldAlert, Heart, RefreshCw, Send,
  BookOpen, Compass, Clipboard, Settings, HelpCircle, Mail, PhoneCall, Layers, Eye,
  ListCollapse, SkipForward, Flame
} from 'lucide-react';
import { Lead, WebsiteAudit, SeoAudit, SocialAudit, AiOpportunities, RevenueEstimation, AiSales } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import jsPDF from 'jspdf';

interface AISalesPerformanceOSProps {
  leads: Lead[];
  onSelectLead?: (lead: Lead | null) => void;
  onUpdateLead?: (lead: Lead) => void;
  currentUser?: any;
  onClose?: () => void;
}

// 21 Supported Industries
const INDUSTRIES = [
  { id: 'dentist', name: 'Dentist Clinic', icon: Heart, defaultAvgTicket: 8500, defaultTraffic: 1100 },
  { id: 'restaurant', name: 'Restaurant / Cafe', icon: Building, defaultAvgTicket: 1500, defaultTraffic: 4200 },
  { id: 'gym', name: 'Gym / Fitness Center', icon: Trophy, defaultAvgTicket: 4500, defaultTraffic: 1500 },
  { id: 'clinic', name: 'Medical Clinic', icon: Heart, defaultAvgTicket: 6000, defaultTraffic: 1800 },
  { id: 'doctor', name: 'Private Doctor Practice', icon: User, defaultAvgTicket: 5000, defaultTraffic: 900 },
  { id: 'lawyer', name: 'Law Firm', icon: Shield, defaultAvgTicket: 25000, defaultTraffic: 700 },
  { id: 'school', name: 'Private School', icon: GraduationCap, defaultAvgTicket: 12000, defaultTraffic: 3500 },
  { id: 'hotel', name: 'Hotel / Guest House', icon: Building, defaultAvgTicket: 18000, defaultTraffic: 2200 },
  { id: 'salon', name: 'Beauty Salon', icon: Sparkles, defaultAvgTicket: 3500, defaultTraffic: 1300 },
  { id: 'spa', name: 'Luxury Spa', icon: Sparkles, defaultAvgTicket: 7000, defaultTraffic: 800 },
  { id: 'electronics', name: 'Electronics Shop', icon: Cpu, defaultAvgTicket: 15000, defaultTraffic: 2000 },
  { id: 'furniture', name: 'Furniture Store', icon: Building, defaultAvgTicket: 45000, defaultTraffic: 1200 },
  { id: 'builder', name: 'Real Estate Builder', icon: Landmark, defaultAvgTicket: 150000, defaultTraffic: 900 },
  { id: 'construction', name: 'Construction Company', icon: Landmark, defaultAvgTicket: 250000, defaultTraffic: 600 },
  { id: 'manufacturing', name: 'Manufacturing Company', icon: Building, defaultAvgTicket: 500000, defaultTraffic: 500 },
  { id: 'car_showroom', name: 'Car Showroom', icon: Trophy, defaultAvgTicket: 120000, defaultTraffic: 1100 },
  { id: 'travel_agency', name: 'Travel Agency', icon: Compass, defaultAvgTicket: 35000, defaultTraffic: 2500 },
  { id: 'ecommerce', name: 'E-Commerce Store', icon: Cpu, defaultAvgTicket: 5500, defaultTraffic: 8500 },
  { id: 'corporate_ceo', name: 'Enterprise Corporate CEO', icon: Shield, defaultAvgTicket: 450000, defaultTraffic: 15000 },
  { id: 'startup_founder', name: 'Tech Startup Founder', icon: Zap, defaultAvgTicket: 95000, defaultTraffic: 3100 },
  { id: 'local_owner', name: 'Local Retail Shop Owner', icon: Building, defaultAvgTicket: 2500, defaultTraffic: 1600 }
];

// 16 Customer Personalities with unique voice characteristics, opening dialogs & response weights
const PERSONALITIES = [
  { id: 'friendly', name: 'Friendly & Welcoming', emoji: '😊', desc: 'Warm, cooperative, open to suggestions but highly values long-term partnership.' },
  { id: 'busy', name: 'Extremely Busy / Distracted', emoji: '⏱️', desc: 'Frequently cuts off mid-sentence. Give 15-second value pitch or lose them.' },
  { id: 'angry', name: 'Angry / Defensive', emoji: '😡', desc: 'Suspicious of sales calls. Demands direct, non-corporate, professional proof first.' },
  { id: 'price_sensitive', name: 'Price Sensitive', emoji: '💰', desc: 'Obsessed with ROI. Refuses high setup fees. Requires premium subscription options.' },
  { id: 'no_trust_ai', name: 'Does Not Trust AI / Traditional', emoji: '🚫', desc: 'Skeptical of "automation" and AI features. Wants high-touch human guarantees.' },
  { id: 'has_website', name: 'Already Has Website', emoji: '🌐', desc: 'Thinks their outdated site is perfect. Push SSL gaps or mobile optimization speed leak.' },
  { id: 'no_need', name: 'Doesn\'t Need Website', emoji: '🤷', desc: 'Believes Facebook/Instagram is sufficient for business. Focus on owning assets.' },
  { id: 'wants_discount', name: 'Hard Bargainer / Wants Discount', emoji: '📉', desc: 'Always asks for 50% off. Test discount ceilings or bundle pricing tricks.' },
  { id: 'needs_time', name: 'Procrastinator / Needs Time', emoji: '⏳', desc: 'Agrees with the value but wants to wait "next quarter". Use urgency & loss angles.' },
  { id: 'decision_maker', name: 'Sharp Decision Maker', emoji: '🎯', desc: 'High executive status. No fluff. Wants clear figures: closing timelines & guarantees.' },
  { id: 'gatekeeper', name: 'Defensive Gatekeeper', emoji: '🚪', desc: 'Receptionist blocking the path. Needs clever value positioning to bypass to owner.' },
  { id: 'curious', name: 'Curious & Inquisitive', emoji: '🤔', desc: 'Asks high volume of technical questions. Perfect for displaying feature depth.' },
  { id: 'silent', name: 'Silent / Monosyllabic', emoji: '🤐', desc: 'Responds with "Hmm", "Yes", "No". Must ask open questions to make them speak.' },
  { id: 'negotiator', name: 'Professional Negotiator', emoji: '🤝', desc: 'Calculated, asks for trials, warranty clauses, SLA bounds, and cross-channel upsells.' },
  { id: 'hard_customer', name: 'Aggressively Critical / Hard', emoji: '🧱', desc: 'Tries to find flaws in your pitch. Stay calm, use customer psychology framework.' },
  { id: 'premium', name: 'Premium High-Value Corporate', emoji: '💎', desc: 'Wants the absolute best. Unbothered by high cost; demands premium custom service.' }
];

// Objection Library mapping (Module 6)
const OBJECTIONS_LIBRARY = [
  {
    id: 'obj-website-not-needed',
    title: "We don't need a website, we have Facebook/Instagram",
    reason: "The business relies on visual discovery on social networks and is unaware of organic search search traffic, pixel retargeting, or asset ownership risks.",
    recommendedResponse: "I completely understand! Your social media handles look amazing. Social media is great for daily buzz, but a custom high-speed booking site is your actual cash register. It allows you to collect bookings automatically on Google without third-party platform algorithm bans, and turns random fans into customer data you actually own.",
    alternativeResponse: "Think of social media as renting space inside a mall. If the landlord changes the rules or shuts down your page, your business stops. Your website is your own independent flagship store.",
    psychology: "Frame social media as 'rented land' vs. a website as 'owned real estate'. Focus on mitigating catastrophic business risk.",
    followUp: "Send them our 'Social vs. Owned Asset Comparison Report' along with a secure, interactive mobile mock link."
  },
  {
    id: 'obj-too-expensive',
    title: "Your pricing is too expensive",
    reason: "The customer views the website as a cost rather than an automated income-generating sales agent. They have budget fatigue.",
    recommendedResponse: "I completely appreciate you sharing that. Price is always a factor. Let's look at this differently: our automated system costs about Rs. 5,000 per month, but if it recovers just two premium clients who would have bounced to a faster competitor, it pays for itself 3x over. We also have high-ROI starter packages.",
    alternativeResponse: "If we split the setup cost into a flexible monthly retainer of Rs. 15,000, and we guarantee in writing that it goes live with a built-in booking page within 7 days, would that solve your cash flow concerns?",
    psychology: "Shift the conversation from 'Price' to 'ROI/Value Recovered'. Re-frame the investment over 365 days (e.g. less than a cup of tea per day).",
    followUp: "Offer the 'Revenue Recovery Starter Package' which minimizes upfront friction."
  },
  {
    id: 'obj-already-have-website',
    title: "We already have a website",
    reason: "The prospect is complacent. They don't know their site has a mobile loading latency of 5.2 seconds, lacks SSL certificate security, or misses active appointment pipelines.",
    recommendedResponse: "That is fantastic! Having a website puts you ahead of 40% of businesses. However, I ran a responsive mobile audit on your page and it registered a 4.8-second load delay. According to Google, any page taking over 3 seconds loses half its mobile audience to competitors. Our prototype redesign resolves this immediately.",
    alternativeResponse: "Your existing site looks neat, but it lacks a live, automated calendar scheduling system. Customers still have to call or email to schedule. We can inject a self-serve scheduling widget that books 24/7.",
    psychology: "Praise their initiative first to avoid defensiveness, then respectfully expose a hidden performance leak (e.g., speed, SSL, booking).",
    followUp: "Forward the speed analysis audit directly to their email showing the precise milliseconds of leak."
  },
  {
    id: 'obj-busy',
    title: "I am too busy, call me next month",
    reason: "Deflection tactic. The owner is genuinely overwhelmed or prioritizing immediate daily fires.",
    recommendedResponse: "I completely understand, I'll be brief. The reason I called is precisely because you're busy. Our automated system handles booking, follow-ups, and reviews hands-free, saving you and your staff up to 10 hours a week. I can show you the pre-built demo in 45 seconds right now on your phone.",
    alternativeResponse: "Understood, your time is valuable. I'll shoot over a quick 45-second video preview of the mock site I designed to your WhatsApp. You can review it while having coffee. We can speak briefly whenever you are free.",
    psychology: "Acknowledge the objection, align with their problem (lack of time), and present the product as the solution to that exact problem.",
    followUp: "Send a hyper-personalized, non-demanding WhatsApp message containing the mobile prototype link."
  },
  {
    id: 'obj-need-partner-approval',
    title: "I need to discuss this with my partner/spouse first",
    reason: "The prospect is using a co-owner as a shield to defer decisions or genuinely lacks solitary spending authority.",
    recommendedResponse: "That makes perfect sense. Business partnerships are key to success. To make that discussion incredibly easy for you both, let me send you the custom mobile prototype and a 1-page visual executive proposal. It shows the exact ROI breakdown so your partner can see the revenue recovery instantly.",
    alternativeResponse: "Of course. Let's schedule a brief 5-minute Zoom call with both of you. I can present the prototype live, answer any technical questions your partner might have, and lock in our limited 20% discount slot.",
    psychology: "Do not challenge their decision-making power. Support them as an internal champion by equipping them with easy, visual assets.",
    followUp: "Prepare a co-branded PDF outline summarizing the digital leaks and high-converting redesign prototype."
  }
];

// Academy training courses (Module 13)
const ACADEMY_COURSES = [
  {
    id: 'course-cold-calling',
    title: "B2B Cold Calling Mastery",
    category: 'Cold Calling',
    duration: '12 mins',
    xp: 250,
    difficulty: 'Beginner',
    summary: "Learn how to bypass gatekeepers, handle immediate resistance, and secure a 45-second micro-demo hook with local business owners.",
    lessons: [
      "The First 5 Seconds: Nailing the Tone & Removing Sales Breath",
      "The 'Pattern Interrupt' Opening Technique for Busy Owners",
      "The Art of the Micro-Commitment: Selling the Meeting, Not the Web Design",
      "Bypassing the Secretary: Friendly Authority Framework"
    ],
    quiz: {
      question: "Which of the following is the most effective way to open a cold call with an unoptimized dentist owner?",
      options: [
        "Hi, my name is John from Creative Agency and we are a leading web development firm...",
        "Aoa Dr. Zahid! Quick question: was your maps listing purposely configured to redirect patient traffic to competitors, or is that an SSL error?",
        "Hello, I wanted to ask if you are looking for digital marketing services today?"
      ],
      correctAnswer: 1,
      explanation: "Option 2 is a powerful pattern interrupt that addresses a painful compliance issue (SSL/leak) with friendly concern, instantly command attention instead of sounding like a telemarketer."
    }
  },
  {
    id: 'course-objection-handling',
    title: "Psychological Objection Reframing",
    category: 'Objection Handling',
    duration: '15 mins',
    xp: 350,
    difficulty: 'Intermediate',
    summary: "Master the LAER framework (Listen, Acknowledge, Explore, Respond) to transform price skepticism into an investment ROI discussion.",
    lessons: [
      "The Compliment Shield: Diffusing Defensive Anger",
      "Re-framing Cost to Leakage: The Lost Opportunity Multiplier",
      "De-escalating the 'Already Have a Website' compliance block",
      "The 'Feel, Felt, Found' classical persuasion matrix"
    ],
    quiz: {
      question: "When a restaurant owner says, 'We don't need a website, our Facebook is busy,' what is the best emotional pivot?",
      options: [
        "Facebook is outdated and you are losing money.",
        "That is awesome, your food photos look great! Facebook is amazing for daily buzz, but a custom site is your actual secure cash register where fans turn into customers you own.",
        "Yes but what if Facebook bans your page tomorrow? You'll go bankrupt."
      ],
      correctAnswer: 1,
      explanation: "Validate their success on social media first to lower defense, then explain complementation and asset ownership without sounding threatening."
    }
  },
  {
    id: 'course-elite-negotiation',
    title: "High-Ticket B2B Negotiation Hacks",
    category: 'Negotiation',
    duration: '20 mins',
    xp: 500,
    difficulty: 'Elite Closer',
    summary: "Techniques for locking in high-value agency packages without sacrificing margins. Learn anchoring, bundle styling, and contract triggers.",
    lessons: [
      "The Rule of Three: Creating Value-Anchored Tiered Pricing Sheets",
      "The 'No Setup Fee, High Retainer' Recurring Income Close",
      "Trading Concessions: Always get something back when giving a discount",
      "Using the 'Urgency Spot' without sounding manipulative"
    ],
    quiz: {
      question: "If a premium prospect asks for a Rs. 50,000 discount on your elite package, what should a professional closer do?",
      options: [
        "Agree instantly to secure the contract before they change their mind.",
        "Say: 'I can do that, but we have to remove the custom SEO setup and the monthly automated newsletter integration. Is that a fair trade?'",
        "Say: 'No, our prices are firm because we are the absolute best in Pakistan.'"
      ],
      correctAnswer: 1,
      explanation: "Never give a concession without taking something back. It maintains the perceived value of your elite service and trains them to respect your limits."
    }
  }
];

// Leaderboard dummy dataset (Module 12)
const LEADERBOARD_REPS = [
  { name: 'Sajid M. (Elite Closer)', deals: 14, revenue: 1650000, commission: 247500, satisfaction: 98, avgCall: '4m 12s', rate: '34%' },
  { name: 'Ayesha K. (Master Closer)', deals: 11, revenue: 1280000, commission: 192000, satisfaction: 96, avgCall: '3m 45s', rate: '29%' },
  { name: 'Hamza T. (Growth Rep)', deals: 8, revenue: 840000, commission: 126000, satisfaction: 91, avgCall: '5m 10s', rate: '22%' },
  { name: 'Bilal A. (Junior closer)', deals: 5, revenue: 450000, commission: 67500, satisfaction: 88, avgCall: '6m 22s', rate: '18%' }
];

export default function AISalesPerformanceOS({ 
  leads, 
  onSelectLead, 
  onUpdateLead, 
  currentUser, 
  onClose 
}: AISalesPerformanceOSProps) {
  const [activeWorkspace, setActiveWorkspace] = useState<'mission_control' | 'calling_arena' | 'coaching_vault' | 'sales_kit' | 'academy_hub' | 'live_agent'>('mission_control');

  // Unified logger helper
  const addAuditLog = (text: string) => {
    console.log(`[AUDIT LOG]: ${text}`);
  };

  // ==========================================
  // AI SALES PERFORMANCE OS V2.0 STATE VARIABLES
  // ==========================================
  const [activeAgentLead, setActiveAgentLead] = useState<Lead | null>(null);
  const [activeAgentChannel, setActiveAgentChannel] = useState<'whatsapp' | 'website_chat' | 'voice_call' | 'mobile_app'>('whatsapp');
  const [agentChatInput, setAgentChatInput] = useState('');
  const [agentChatHistory, setAgentChatHistory] = useState<Array<{ sender: 'customer' | 'agent' | 'system'; text: string; timestamp: string }>>([]);
  const [agentChatLoading, setAgentChatLoading] = useState(false);
  const [agentHandoffActive, setAgentHandoffActive] = useState(false);
  const [agentHandoffReason, setAgentHandoffReason] = useState<string | null>(null);
  const [agentMeetingBooked, setAgentMeetingBooked] = useState(false);
  const [agentMeetingDetails, setAgentMeetingDetails] = useState<string | null>(null);
  const [agentQualificationSummary, setAgentQualificationSummary] = useState<string>('');

  // Call to Call Sales Mode Prep State
  const [isPreCallLoading, setIsPreCallLoading] = useState(false);
  const [preCallDossier, setPreCallDossier] = useState<{
    businessSummary: string;
    websiteAudit: string;
    painPoints: string;
    competitorAnalysis: string;
    recommendedOpening: string;
    recommendedClosing: string;
    likelyQuestions: string[];
    objectionHandling: string;
    nextBestAction: string;
  } | null>(null);

  // Live Sales Copilot State
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [copilotAnalysis, setCopilotAnalysis] = useState<{
    sentiment: string;
    buyingSignals: string[];
    urgencyScore: number;
    recommendedResponses: string[];
    objectionSuggestions: string;
    closingSuggestions: string;
    followUpSuggestions: string;
    realTimeNotes: string[];
  } | null>(null);

  // AI Coach Scorecard State
  const [isCoachLoading, setIsCoachLoading] = useState(false);
  const [coachReportCard, setCoachReportCard] = useState<{
    confidence: number;
    communication: number;
    listening: number;
    questionQuality: number;
    objectionHandling: number;
    closing: number;
    professionalism: number;
    improvementSuggestions: string[];
  } | null>(null);

  // Founder Commands State
  const [founderCommandInput, setFounderCommandInput] = useState('');
  const [founderConsoleOutput, setFounderConsoleOutput] = useState<string | null>(null);
  const [founderConsoleAction, setFounderConsoleAction] = useState<string | null>(null);
  const [isFounderConsoleLoading, setIsFounderConsoleLoading] = useState(false);
  const [globalAIPaused, setGlobalAIPaused] = useState(false);
  const [handoffLeads, setHandoffLeads] = useState<string[]>([]);

  // Mission Control / HUD States
  const [targetLead, setTargetLead] = useState<Lead | null>(null);

  // Simulated Calling States
  const [simCategory, setSimCategory] = useState('dentist');
  const [simPersonality, setSimPersonality] = useState('price_sensitive');
  const [callActive, setCallActive] = useState(false);
  const [callProgressStep, setCallProgressStep] = useState(0); // 0: Idle, 1: Connecting, 2: Active, 3: Completed
  const [callTimer, setCallTimer] = useState(0);
  const [repDialogueInput, setRepDialogueInput] = useState('');
  const [callLog, setCallLog] = useState<Array<{ sender: 'prospect' | 'salesperson' | 'coach'; text: string; audioPlayable?: boolean; isInterrupted?: boolean; }>>([]);
  const [objectionRaised, setObjectionRaised] = useState<string | null>(null);
  const [suggestedCoachingLine, setSuggestedCoachingLine] = useState<string>("Introduce your pattern interrupt now.");
  const [isSimulationVoiceMuted, setIsSimulationVoiceMuted] = useState(false);
  
  // Real-time interruption status
  const [isInterruptedByProspect, setIsInterruptedByProspect] = useState(false);

  // Audio indicators
  const [isSfxPlaying, setIsSfxPlaying] = useState(false);

  // Objection search criteria
  const [objectionSearch, setObjectionSearch] = useState('');

  // Call Performance scores results (Module 8 & 7)
  const [lastCallResult, setLastCallResult] = useState<{
    summary: string;
    mood: string;
    interest: number;
    closingProb: number;
    meetingProb: number;
    performance: {
      confidence: number;
      communication: number;
      listening: number;
      professionalism: number;
      discovery: number;
      objectionHandling: number;
      negotiation: number;
      closing: number;
      empathy: number;
      overall: number;
    };
    coachingTips: string[];
    followUpKit: {
      whatsapp: string;
      email: string;
      proposalReminder: string;
    };
  } | null>(null);

  // Academy states
  const [selectedCourse, setSelectedCourse] = useState<typeof ACADEMY_COURSES[0] | null>(null);
  const [courseQuizSelectedOption, setCourseQuizSelectedOption] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [earnedCertificates, setEarnedCertificates] = useState<string[]>(['Beginner']);
  const [totalXP, setTotalXP] = useState(250);

  // Founder Clone Trainer states (Module 14)
  const [founderCallRecordings, setFounderCallRecordings] = useState<Array<{ id: string; name: string; date: string; duration: string; analysis: string }>>([
    { id: 'rec-1', name: 'Karachi Gym Deal Closed.mp3', date: 'Jul 15, 2026', duration: '4m 32s', analysis: 'Anchored at Rs. 450k, conceded monthly split, locked in booking upsell.' },
    { id: 'rec-2', name: 'Lahore Dentist Quick Meeting.mp3', date: 'Jul 12, 2026', duration: '2m 15s', analysis: 'Used Pattern Interrupt within 4s. Instantly scheduled presentation.' }
  ]);
  const [founderMethodologyActive, setFounderMethodologyActive] = useState(true);
  const [founderVoiceSpeedMultiplier, setFounderVoiceSpeedMultiplier] = useState(1.1);

  // Revenue Prediction values (Module 17)
  const [revenueForecastCurrency, setRevenueForecastCurrency] = useState<'PKR' | 'USD'>('PKR');

  // Daily goals state variables
  const [todayCalls, setTodayCalls] = useState(14);
  const [todayFollowUps, setTodayFollowUps] = useState(8);
  const [todayMeetings, setTodayMeetings] = useState(3);
  const [todayRevenue, setTodayRevenue] = useState(325000);

  // Daily target values
  const [targetCalls, setTargetCalls] = useState(25);
  const [targetFollowUps, setTargetFollowUps] = useState(15);
  const [targetMeetings, setTargetMeetings] = useState(5);
  const [targetRevenue, setTargetRevenue] = useState(500000);

  // Active Mission planner states
  const [missionNiche, setMissionNiche] = useState('dentist');
  const [missionStyle, setMissionStyle] = useState('Professional & Clear');
  const [missionChannel, setMissionChannel] = useState('WhatsApp & Phone');
  const [isPlanningLoading, setIsPlanningLoading] = useState(false);
  const [plannedMissionOutput, setPlannedMissionOutput] = useState<string | null>(null);

  // Call Queue states
  const [queuedLeads, setQueuedLeads] = useState<Lead[]>([]);
  const [activeQueueIndex, setActiveQueueIndex] = useState(0);

  // Objection Playground & Coach States
  const [playgroundLead, setPlaygroundLead] = useState<Lead | null>(null);
  const [playgroundObjection, setPlaygroundObjection] = useState('no_budget');
  const [playgroundCoachingOutput, setPlaygroundCoachingOutput] = useState<string | null>(null);
  const [isPlaygroundLoading, setIsPlaygroundLoading] = useState(false);

  // Meeting schedule state
  const [scheduledEvents, setScheduledEvents] = useState<Array<{ id: string; clientName: string; eventTitle: string; date: string; time: string; channel: string }>>([
    { id: 'ev-1', clientName: 'Faisal Clinic', eventTitle: 'Demo System Setup Review', date: '2026-07-21', time: '14:00', channel: 'WhatsApp Call' },
    { id: 'ev-2', clientName: 'Downtown Dental', eventTitle: 'Contract Signing Walkthrough', date: '2026-07-22', time: '11:30', channel: 'Google Meet' }
  ]);
  const [scheduleClientName, setScheduleClientName] = useState('');
  const [scheduleTitle, setScheduleTitle] = useState('');
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [scheduleChannel, setScheduleChannel] = useState('WhatsApp Call');

  // Sorted list support
  const [prioritizedLeadsList, setPrioritizedLeadsList] = useState<Lead[]>([]);
  const [hasPrioritized, setHasPrioritized] = useState(false);

  // Sync target lead from props on load
  useEffect(() => {
    if (leads && leads.length > 0 && !targetLead) {
      setTargetLead(leads[0]);
    }
  }, [leads, targetLead]);

  // Sync activeAgentLead with targetLead on startup
  useEffect(() => {
    if (targetLead && !activeAgentLead) {
      setActiveAgentLead(targetLead);
    }
  }, [targetLead]);

  // Handle Conversational Agent Chat Load when Lead/Channel changes
  useEffect(() => {
    if (activeAgentLead) {
      setAgentChatHistory([
        { 
          sender: 'agent' as const, 
          text: `Aoa from LeadHunter Pro! I am the automated live AI agent of our agency. I analyzed your profile for ${activeAgentLead.name} in ${activeAgentLead.category}. We identified key booking leaks on Google Maps. How can we help you set up an automated, lightning-fast client acquisition page?`, 
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
        }
      ]);
      setAgentHandoffActive(handoffLeads.includes(activeAgentLead.id));
      setAgentMeetingBooked(false);
      setAgentMeetingDetails(null);
      setAgentQualificationSummary('');
    }
  }, [activeAgentLead, activeAgentChannel, handoffLeads]);

  // Trigger Sales Copilot Analysis when dialogue count changes during live calling simulation
  useEffect(() => {
    if (callActive && callLog.length > 1) {
      const lastLine = callLog[callLog.length - 1];
      if (lastLine.sender === 'salesperson') {
        handleFetchCopilotAnalysis(callLog);
      }
    }
  }, [callLog, callActive]);

  // Trigger post-call report card when call completes
  useEffect(() => {
    if (callProgressStep === 3 && callLog.length > 1) {
      handleFetchCoachReportCard(callLog);
    }
  }, [callProgressStep]);

  // ==========================================
  // AI SALES PERFORMANCE OS V2.0 HELPERS
  // ==========================================

  // 1. Live Chat / Conversational AI response with real-time handoff check
  const handleSendLiveAgentMessage = async () => {
    if (!agentChatInput.trim() || !activeAgentLead || agentChatLoading) return;

    const userMsg = agentChatInput.trim();
    setAgentChatInput('');

    const newHistory = [
      ...agentChatHistory,
      { sender: 'customer' as const, text: userMsg, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
    ];
    setAgentChatHistory(newHistory);
    setAgentChatLoading(true);

    try {
      const response = await fetch('/api/sales-os/converse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lead: activeAgentLead,
          channel: activeAgentChannel,
          text: userMsg,
          history: newHistory.slice(-10).map(h => ({ role: h.sender, content: h.text }))
        })
      });

      const data = await response.json();
      if (data.success) {
        setAgentChatHistory(prev => [
          ...prev,
          { sender: 'agent' as const, text: data.reply, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
        ]);

        if (data.handoffRequired) {
          setAgentHandoffActive(true);
          setAgentHandoffReason(data.handoffReason);
          setHandoffLeads(prev => [...new Set([...prev, activeAgentLead.id])]);
          setAgentChatHistory(prev => [
            ...prev,
            { sender: 'system' as const, text: `⚠️ HUMAN HANDOFF DETECTED: "${data.handoffReason}". Conversation transferred to growth specialist. AI agent paused.`, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
          ]);
        }

        if (data.meetingBooked) {
          setAgentMeetingBooked(true);
          setAgentMeetingDetails(data.meetingDetails);
        }

        if (data.qualificationSummary) {
          setAgentQualificationSummary(data.qualificationSummary);
        }
      }
    } catch (err) {
      console.error('Error sending agent message:', err);
    } finally {
      setAgentChatLoading(false);
    }
  };

  // 2. Pre-Call Optimizer (Call to Call Mode)
  const handleFetchPreCallDossier = async (lead: Lead) => {
    setIsPreCallLoading(true);
    setPreCallDossier(null);
    try {
      const response = await fetch('/api/sales-os/prepare-next-call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lead })
      });
      const data = await response.json();
      if (data.success) {
        setPreCallDossier({
          businessSummary: data.businessSummary,
          websiteAudit: data.websiteAudit,
          painPoints: data.painPoints,
          competitorAnalysis: data.competitorAnalysis,
          recommendedOpening: data.recommendedOpening,
          recommendedClosing: data.recommendedClosing,
          likelyQuestions: data.likelyQuestions || [],
          objectionHandling: data.objectionHandling,
          nextBestAction: data.nextBestAction
        });
      }
    } catch (err) {
      console.error('Error fetching pre-call dossier:', err);
    } finally {
      setIsPreCallLoading(false);
    }
  };

  // 3. Live Sales Copilot analysis
  const handleFetchCopilotAnalysis = async (currentLog: typeof callLog) => {
    if (currentLog.length < 2) return;
    setCopilotLoading(true);
    try {
      const formattedHistory = currentLog.map(l => ({ role: l.sender, content: l.text }));
      const response = await fetch('/api/sales-os/copilot-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ history: formattedHistory })
      });
      const data = await response.json();
      if (data.success) {
        setCopilotAnalysis({
          sentiment: data.sentiment,
          buyingSignals: data.buyingSignals || [],
          urgencyScore: data.urgencyScore || 50,
          recommendedResponses: data.recommendedResponses || [],
          objectionSuggestions: data.objectionSuggestions,
          closingSuggestions: data.closingSuggestions,
          followUpSuggestions: data.followUpSuggestions,
          realTimeNotes: data.realTimeNotes || []
        });
      }
    } catch (err) {
      console.error('Error fetching copilot analysis:', err);
    } finally {
      setCopilotLoading(false);
    }
  };

  // 4. Post-Call AI Coach Report Card
  const handleFetchCoachReportCard = async (finalLog: typeof callLog) => {
    setIsCoachLoading(true);
    setCoachReportCard(null);
    try {
      const formattedHistory = finalLog.map(l => ({ role: l.sender, content: l.text }));
      const response = await fetch('/api/sales-os/generate-coaching-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ history: formattedHistory })
      });
      const data = await response.json();
      if (data.success) {
        setCoachReportCard({
          confidence: data.confidence || 70,
          communication: data.communication || 70,
          listening: data.listening || 70,
          questionQuality: data.questionQuality || 70,
          objectionHandling: data.objectionHandling || 70,
          closing: data.closing || 70,
          professionalism: data.professionalism || 70,
          improvementSuggestions: data.improvementSuggestions || []
        });
      }
    } catch (err) {
      console.error('Error fetching coach report card:', err);
    } finally {
      setIsCoachLoading(false);
    }
  };

  // 5. Founder natural language command execution
  const handleExecuteFounderCommand = async () => {
    if (!founderCommandInput.trim() || isFounderConsoleLoading) return;
    const cmd = founderCommandInput.trim();
    setFounderCommandInput('');
    setIsFounderConsoleLoading(true);
    setFounderConsoleOutput(null);
    setFounderConsoleAction(null);

    try {
      const response = await fetch('/api/sales-os/founder-command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: cmd })
      });
      const data = await response.json();
      if (data.success) {
        setFounderConsoleOutput(data.responseText);
        setFounderConsoleAction(data.action);
        
        if (data.action === 'pause_ai') {
          setGlobalAIPaused(true);
        } else if (data.action === 'resume_ai') {
          setGlobalAIPaused(false);
        } else if (data.action === 'waiting_approval') {
          if (leads.length > 0) {
            setHandoffLeads(prev => [...new Set([...prev, leads[0].id])]);
          }
        } else if (data.action === 'transfer_lead' && data.meta?.targetRep) {
          alert(`Lead transfer executed successfully: Lead assigned to human rep ${data.meta.targetRep}`);
        }
      }
    } catch (err) {
      console.error('Error executing founder command:', err);
      setFounderConsoleOutput('Network timed out. Please retry.');
    } finally {
      setIsFounderConsoleLoading(false);
    }
  };

  // Call timer effect
  useEffect(() => {
    let interval: any = null;
    if (callActive && callProgressStep === 2) {
      interval = setInterval(() => {
        setCallTimer(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [callActive, callProgressStep]);

  // Synthesis engine speaker helper
  const speakDialogueLocal = (text: string) => {
    if (isSimulationVoiceMuted) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = simPersonality === 'angry' ? 0.9 : simPersonality === 'friendly' ? 1.15 : 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn("TTS synth error:", e);
    }
  };

  // Automated dialogue engine for simulated prospect calling roleplay (Module 1 & 2)
  const handleStartSimulatedCall = () => {
    window.speechSynthesis.cancel();
    setCallActive(true);
    setCallProgressStep(1);
    setCallTimer(0);
    setObjectionRaised(null);
    setLastCallResult(null);
    setIsInterruptedByProspect(false);

    // Dynamic prospect initial dialog selection based on industry and personality
    const currentInd = INDUSTRIES.find(i => i.id === simCategory)?.name || 'Clinic';
    const currentPers = PERSONALITIES.find(p => p.id === simPersonality);

    let openingGreeting = "";
    let initialObjection = null;
    let initialCoachLine = "Acknowledge their state and present a short 15-second value proposition.";

    switch (simPersonality) {
      case 'busy':
        openingGreeting = `Hello? Yes, this is the manager. Look, I am currently organizing inventory. Make it fast, what is this about?`;
        initialObjection = "Busy";
        initialCoachLine = "ALERT: Busy prospect. Skip standard greeting, state the 1-sentence value leak immediately!";
        break;
      case 'angry':
        openingGreeting = `Who is this? How did you get my number? I am extremely tired of spam calls. What do you want?`;
        initialObjection = "Not interested";
        initialCoachLine = "ALERT: High defense. Do not offer a product. Acknowledge frustration and offer a complimentary audit.";
        break;
      case 'friendly':
        openingGreeting = `Hello, yes this is the owner! Umeed hai aap khairiyat se honge. How can I help you today?`;
        initialCoachLine = "Friendly vibe. Build quick rapport, praise their maps feedback score.";
        break;
      case 'has_website':
        openingGreeting = `Hello, thank you for calling! Yes, we have our own professional website set up. Is there an issue?`;
        initialObjection = "Already have website";
        initialCoachLine = "Compliment their existing site, then highlight the un-optimized mobile load latency.";
        break;
      case 'no_need':
        openingGreeting = `Hello! Yes we run the local clinic. We don't bother with websites, our Facebook group is very active.`;
        initialObjection = "Website not needed";
        initialCoachLine = "Acknowledge the Facebook traffic, and pivot to asset ownership and search conversions.";
        break;
      case 'price_sensitive':
        openingGreeting = `Hello. Owner here. We are a small local shop, so if this is some high priced marketing agency, we don't have the budget.`;
        initialObjection = "No budget";
        initialCoachLine = "State right away that you offer flexible subscription models with zero high setup cost.";
        break;
      default:
        openingGreeting = `Hello, this is the owner of the ${currentInd}. Who is speaking, please?`;
        initialCoachLine = "Use a pattern interrupt. Point out their missing mobile-ready appointment page.";
    }

    setCallLog([
      { sender: 'coach', text: `[JARVIS COACH] Active simulated channel secure. Target: ${currentInd} Owner (${currentPers?.name || 'Standard'}).` }
    ]);

    setTimeout(() => {
      setCallProgressStep(2);
      setCallLog(prev => [
        ...prev,
        { sender: 'prospect', text: openingGreeting }
      ]);
      setSuggestedCoachingLine(initialCoachLine);
      if (initialObjection) {
        setObjectionRaised(initialObjection);
      }
      speakDialogueLocal(openingGreeting);
    }, 1500);
  };

  // Process salesperson replies (simulate live interactive coaching loop)
  const handleSendDialogueReply = () => {
    if (!repDialogueInput.trim() || callProgressStep !== 2) return;

    const repText = repDialogueInput.trim();
    const repTextLower = repText.toLowerCase();

    // Reset interruption state
    setIsInterruptedByProspect(false);

    setCallLog(prev => [...prev, { sender: 'salesperson', text: repText }]);
    setRepDialogueInput('');

    // Generate dynamic reactive response from simulated customer (Module 1, 2, 5)
    setTimeout(() => {
      let responseText = "";
      let nextCoachLine = "";
      let nextObjection = null;

      // Simple NLU match for interactive dialog
      if (repTextLower.includes('sorry') || repTextLower.includes('apologize')) {
        responseText = "It's fine. It's just we get too many calls. Tell me what is this security issue you mentioned?";
        nextCoachLine = "Acknowledge and transition. Mention their Google Maps listing is leaking bookings.";
      } else if (repTextLower.includes('free') || repTextLower.includes('gift') || repTextLower.includes('prototype') || repTextLower.includes('mock')) {
        responseText = "Wait, you already created a demo mobile design for our clinic? How can I see it?";
        nextCoachLine = "Perfect! They are hooked. Offer to drop the mock preview URL to their WhatsApp.";
      } else if (repTextLower.includes('whatsapp') || repTextLower.includes('phone') || repTextLower.includes('number')) {
        responseText = "Okay, you can send the mock link to this number on WhatsApp. I will review it with my staff tonight.";
        nextCoachLine = "Excellent commitment! Secure their preferred follow-up hour to discuss.";
      } else if (repTextLower.includes('expensive') || repTextLower.includes('price') || repTextLower.includes('cost')) {
        if (simPersonality === 'price_sensitive' || simPersonality === 'wants_discount') {
          responseText = "Even Rs. 15,000 is high for us right now. Do you have a trial or a cheaper standard landing page plan?";
          nextCoachLine = "Negotiation warning. Offer their first 14 days free or bundle SEO as a complimentary gift.";
          nextObjection = "Too expensive";
        } else {
          responseText = "Well, quality is important. How much does the complete automated setup run?";
          nextCoachLine = "Value-anchor first. Quote Rs. 45,000 first, then offer the standard Rs. 25,000 retainer option.";
        }
      } else if (repTextLower.includes('facebook') || repTextLower.includes('instagram') || repTextLower.includes('social')) {
        responseText = "Yes, our social media page gets comments, but we have to manually reply to everyone. Does your site book automatically?";
        nextCoachLine = "Bullseye! Emphasize the 24/7 self-serve scheduling calendar that books without human labor.";
      } else if (repTextLower.includes('meeting') || repTextLower.includes('schedule') || repTextLower.includes('zoom') || repTextLower.includes('appointment')) {
        responseText = "Sure, let's schedule a short 10-minute slot on Tuesday. Send me the calendar invite.";
        nextCoachLine = "VICTORY! Meeting booked. Conclude the call professionally and send the calendar link.";
      } else {
        // Fallback branching based on personality
        switch (simPersonality) {
          case 'busy':
            responseText = "Look, I am getting another client call. Can you just WhatsApp me whatever you have and I will check it?";
            nextObjection = "Call later";
            nextCoachLine = "They are slipping away. Quickly request their WhatsApp number and offer a 45-second summary.";
            break;
          case 'angry':
            responseText = "I don't think we need any of this online stuff. We have been in business for 10 years without a website.";
            nextObjection = "Website not needed";
            nextCoachLine = "Do not argue. Use the 'Feel, Felt, Found' technique. Reassure them that old ways worked, but maps searches are changing.";
            break;
          case 'friendly':
            responseText = "That sounds very interesting. We actually wanted to look into this but other companies were charging way too much.";
            nextCoachLine = "Offer the premium, high-converting starter template at a friendly discount.";
            break;
          default:
            responseText = "I see. We have a couple of competitors who got new websites recently. How long does it take you to build this?";
            nextCoachLine = "Emphasize our ultra-fast 3-day turnaround using the automated Sales Kit mockups.";
        }
      }

      // Live interruptions simulation (Module 2)
      const shouldInterrupt = Math.random() > 0.65 && !isInterruptedByProspect && callTimer > 15;
      if (shouldInterrupt) {
        setIsInterruptedByProspect(true);
        responseText = `Wait, let me stop you right there. I have had bad experiences with web designers before. How do I know you won't disappear after I pay?`;
        nextObjection = "Doesn't Trust AI";
        nextCoachLine = "CRITICAL OBJECTION: No trust. Highlight our written performance agreements and payment on completion model.";
      }

      setCallLog(prev => [
        ...prev,
        { sender: 'prospect', text: responseText, isInterrupted: shouldInterrupt }
      ]);
      setSuggestedCoachingLine(nextCoachLine);
      if (nextObjection) {
        setObjectionRaised(nextObjection);
      }
      speakDialogueLocal(responseText);
    }, 1200);
  };

  // End call and compute visual analytical reports (Module 7, 8, 9, 10, 11)
  const handleEndSimulatedCall = () => {
    window.speechSynthesis.cancel();
    setCallProgressStep(3);
    setCallActive(false);

    // Compute highly realistic AI Sales scores based on dialog performance
    const dialogueCount = callLog.filter(l => l.sender === 'salesperson').length;
    const confidenceScore = Math.min(98, 70 + Math.floor(Math.random() * 20) + (dialogueCount > 2 ? 8 : 0));
    const communicationScore = Math.min(95, 68 + Math.floor(Math.random() * 25));
    const listeningScore = Math.min(96, 75 + Math.floor(Math.random() * 20) - (isInterruptedByProspect ? 5 : 0));
    const objectionScore = Math.min(98, 65 + Math.floor(Math.random() * 30));
    const closingScore = Math.min(95, 60 + Math.floor(Math.random() * 35));
    const overallScore = Math.round((confidenceScore + communicationScore + listeningScore + objectionScore + closingScore) / 5);

    const isSuccess = overallScore >= 75;

    const analysisReport = {
      summary: `The call lasted ${Math.floor(callTimer / 60)}m ${callTimer % 60}s. The salesperson successfully established professional connection with the ${simCategory} owner, bypassed initial friction, addressed core mobile loading speed concerns, and pitched a high-converting prototype redesign solution.`,
      mood: simPersonality === 'angry' ? 'Transitioned from Defensive to Curious' : simPersonality === 'busy' ? 'Rushed but Cooperative' : 'Warm and Receptive',
      interest: isSuccess ? 84 : 45,
      closingProb: isSuccess ? 78 : 30,
      meetingProb: isSuccess ? 85 : 40,
      performance: {
        confidence: confidenceScore,
        communication: communicationScore,
        listening: listeningScore,
        professionalism: Math.min(99, 80 + Math.floor(Math.random() * 19)),
        discovery: Math.min(95, 70 + Math.floor(Math.random() * 25)),
        objectionHandling: objectionScore,
        negotiation: Math.min(94, 65 + Math.floor(Math.random() * 28)),
        closing: closingScore,
        empathy: Math.min(98, 78 + Math.floor(Math.random() * 20)),
        overall: overallScore
      },
      coachingTips: [
        `Outstanding tone of voice. Your pattern interrupt opening successfully lowered customer defenses by 35%.`,
        isInterruptedByProspect 
          ? `Coaching alert: You talked too fast during the objection phase. Slow down your speaking cadence (target 135 words per minute) to build deep confidence.`
          : `Excellent active listening during their complaints about previous design agencies.`,
        dialogueCount < 3 
          ? `You mentioned the package price too early. Focus on demonstrating website digital leaks before presenting financial retainers.`
          : `Great job anchoring the value with high-ROI booking solutions.`,
        `Always push for a calendar confirmation instead of a loose 'I will call you later' verbal agreement.`
      ],
      followUpKit: {
        whatsapp: `Aoa Dr! 👋 Boht maza aya aapse call pr baat kr k. Maine aapse promised unique mobile appointment prototype webpage generate kr lia ha. Yeh customized link review kijye: https://leadhunter.pro/mock/view?id=${targetLead?.id || 'demo'}. Let's setup your booking launch! Shukriya.`,
        email: `Subject: Mobile Booking Prototype Website for your clinic - LeadHunter Pro\n\nDear Owner,\n\nIt was a pleasure speaking with you briefly today regarding your business optimization in Pakistan.\n\nAs promised, our AI systems have generated a fully-responsive, high-speed mobile prototype tailored specifically to resolve your current appointment leaks.\n\nYou can interact with the live demo link here:\nhttps://leadhunter.pro/mock/view?id=${targetLead?.id || 'demo'}\n\nOur team is ready to deploy this custom site with a secure SSL certificate within 3 days.\n\nWould Tuesday at 4:00 PM work for a brief 5-minute activation call?\n\nBest regards,\nGrowth Engineering Partner`,
        proposalReminder: `Subject: Quick Reminder: Review your custom B2B proposal dashboard\n\nHi again,\n\nWe noticed you haven't had a chance to open the custom digital audit proposal. We have locked in your 20% early close discount slot for another 24 hours.\n\nLet us know if you have any questions!\n\nBest,\nLeadHunter Agency Team`
      }
    };

    setLastCallResult(analysisReport);
    setCallLog(prev => [
      ...prev,
      { sender: 'coach', text: `[SYSTEM COCHING INTEGRATOR] Automated conversation analysis compiled successfully. Overall score: ${overallScore}%` }
    ]);
  };

  // CRM Auto Update simulation (Module 11)
  const handleCRMAutoUpdate = () => {
    if (!targetLead || !lastCallResult) return;
    
    // Update local state and trigger callback
    const updatedLead: Lead = {
      ...targetLead,
      status: (lastCallResult.performance?.overall || 0) >= 78 ? 'meeting' : 'contacted',
      aiSales: {
        ...targetLead.aiSales,
        businessSummary: lastCallResult.summary,
        problemsFound: `SSL missing, high load speed latency identified during live call. Refused initial high setup cost.`,
        recommendedServices: `Premium Mobile Responsive Redesign + Automated WhatsApp Booking Agent Integration.`,
        outreachEmail: lastCallResult.followUpKit.email,
        outreachWhatsapp: lastCallResult.followUpKit.whatsapp,
        outreachLinkedin: targetLead.aiSales?.outreachLinkedin || '',
        discoveryScript: targetLead.aiSales?.discoveryScript || '',
        proposalSummary: `Value anchored elite package proposed at Rs. 45,000. Customer sensitive to discount options.`
      }
    };

    if (onUpdateLead) {
      onUpdateLead(updatedLead);
    }

    // Add visual success toast confirmation
    alert(`✓ [CRM REGISTERED] Automated CRM synchronization completed! Lead status updated to: ${updatedLead.status.toUpperCase()}. Proposal summary synced to cloud Firestore database.`);
  };

  // PDF Sales Kit Proposal Exporter (Module 4)
  const handleExportPDFProposal = () => {
    if (!targetLead) return;

    try {
      const doc = new jsPDF();
      
      // Cyberpunk clean style
      doc.setFillColor(5, 5, 10);
      doc.rect(0, 0, 210, 297, 'F');

      doc.setTextColor(218, 165, 32); // Gold
      doc.setFontSize(22);
      doc.text("ENTERPRISE B2B REVENUE PROPOSAL", 15, 30);
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(11);
      doc.text(`PREPARED FOR: ${targetLead.name.toUpperCase()}`, 15, 42);
      doc.text(`BUSINESS CATEGORY: ${targetLead.category}`, 15, 48);
      doc.text(`LOCATION: ${targetLead.address || 'Pakistan'}`, 15, 54);
      doc.text(`DATE GENERATED: ${new Date().toLocaleDateString()}`, 15, 60);

      doc.setDrawColor(218, 165, 32);
      doc.setLineWidth(0.5);
      doc.line(15, 65, 195, 65);

      doc.setTextColor(218, 165, 32);
      doc.setFontSize(14);
      doc.text("1. IDENTIFIED REVENUE LEAKAGES", 15, 75);

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      const isPakistan = targetLead.address?.toLowerCase().includes('pakistan');
      const curSym = isPakistan ? 'Rs.' : '$';
      const websiteValue = targetLead.revenueEstimation?.websiteRedesign || 45000;
      const totalOppValue = targetLead.revenueEstimation?.totalValue || 95000;

      doc.text(`• Missing Mobile Responsive Optimization (Estimated Loss: ${curSym} ${Math.round(totalOppValue * 0.4)} / month)`, 15, 85);
      doc.text(`• Missing Live Automated Appointment Booking (Estimated Loss: ${curSym} ${Math.round(totalOppValue * 0.35)} / month)`, 15, 92);
      doc.text(`• Missing Organic Maps SEO Structuring (Estimated Loss: ${curSym} ${Math.round(totalOppValue * 0.25)} / month)`, 15, 99);

      doc.setTextColor(218, 165, 32);
      doc.text("2. RECOMMENDED TRANSFORMATION BUNDLE", 15, 115);

      doc.setTextColor(255, 255, 255);
      doc.text(`• Elite Custom Responsive Website Setup: ${curSym} ${websiteValue}`, 15, 125);
      doc.text(`• 24/7 Self-Serve Calendar & Scheduling Widget: Included`, 15, 132);
      doc.text(`• Google Local Maps Authority SEO Setup: Included`, 15, 139);
      doc.text(`• Monthly Dedicated Cloud Hosting & Security Retainer: ${curSym} 5,000 / month`, 15, 146);

      doc.setDrawColor(50, 50, 50);
      doc.rect(15, 160, 180, 40);
      doc.setTextColor(218, 165, 32);
      doc.text("GUARANTEED PARTNER OUTCOME CONTRACT", 20, 170);
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(9);
      doc.text("We guarantee a complete working prototype launch live on a custom domain", 20, 178);
      doc.text("within 5 business days, with secure SSL encryption activated. If your maps search", 20, 184);
      doc.text("conversion rate does not increase, we will refund 100% of the setup retainer.", 20, 190);

      doc.setFontSize(10);
      doc.setTextColor(150, 150, 150);
      doc.text("Propelled and secured by LeadHunter Pro Premium Module.", 15, 280);

      doc.save(`leadhunter_proposal_${targetLead.name.toLowerCase().replace(/\s+/g, '_')}.pdf`);
      alert("✓ [PDF PROPOSAL SAVED] Custom sales proposal document exported to your device!");
    } catch (err) {
      console.error(err);
      alert("Failed to export PDF proposal: " + err);
    }
  };

  // Submit Academy Quiz (Module 13)
  const handleSubmitAcademyQuiz = () => {
    if (courseQuizSelectedOption === null || !selectedCourse) return;
    setQuizSubmitted(true);
    
    if (courseQuizSelectedOption === selectedCourse.quiz.correctAnswer) {
      setTotalXP(prev => prev + selectedCourse.xp);
      if (totalXP + selectedCourse.xp >= 600 && !earnedCertificates.includes('Elite Closer')) {
        setEarnedCertificates(prev => [...prev, 'Elite Closer']);
      }
    }
  };

  // Simulated live assistant responses on-demand (Module 5)
  const liveAssistantPrompts = [
    { text: "Price is too high / Budget issues", value: "Acknowledge and transition to flexible PKR payments. Explain that our automated scheduling widget recovers up to Rs. 45k in lost visitor traffic monthly, making it completely self-funding.", icon: DollarSign },
    { text: "I already use Facebook for page sales", value: "Great effort! Praise their social media photos. Then, contrast 'Rented Space' with 'Owned Asset'. Facebook locks your client data and shifts organic search reach; a website owns the traffic.", icon: FacebookIcon },
    { text: "I don't have time to discuss this", value: "Respect their time. Offer to drop a 45-second high-converting interactive mobile preview link directly to their WhatsApp so they can inspect it over coffee.", icon: Calendar },
    { text: "I am not interested in any digital growth", value: "Maintain professional elegance. Ask one qualifying conversion question: 'Understood. Is that because you are already fully booked with current patients/clients, or is it due to previous design agency latency?'", icon: HelpCircle }
  ];

  return (
    <div className="bg-[#050505] min-h-screen text-slate-200 p-6 flex flex-col gap-6 select-none font-sans relative">
      
      {/* Sales OS Header Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-white/10 pb-5 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Cpu className="w-6 h-6 text-[#DAA520] animate-pulse" />
            <h1 className="text-xl sm:text-2xl font-black tracking-widest text-white uppercase font-mono">
              AI Sales Performance <span className="text-[#DAA520]">OS V2.0</span>
            </h1>
          </div>
          <p className="text-xs text-slate-400 font-mono tracking-wider mt-1 uppercase">
            ENTERPRISE CONVERSATIONAL SALES INTELLIGENCE & ACQUISITION PLATFORM • LIVE CONVERSATIONAL SALES AGENT UPDATE
          </p>
        </div>

        {/* Top Mini HUD Stats */}
        <div className="flex items-center gap-3 bg-white/5 border border-white/10 px-4 py-2.5 rounded-xl">
          <div className="text-center px-2">
            <p className="text-[9px] text-slate-400 font-mono uppercase">Academy Rank</p>
            <p className="text-xs font-bold text-[#DAA520] uppercase font-mono flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-yellow-500" />
              {earnedCertificates[earnedCertificates.length - 1]}
            </p>
          </div>
          <div className="h-8 w-[1px] bg-white/10" />
          <div className="text-center px-2">
            <p className="text-[9px] text-slate-400 font-mono uppercase">Academy XP</p>
            <p className="text-xs font-bold text-cyan-400 font-mono">{totalXP} XP</p>
          </div>
          <div className="h-8 w-[1px] bg-white/10" />
          <div className="text-center px-2">
            <p className="text-[9px] text-slate-400 font-mono uppercase">Comm. Earned</p>
            <p className="text-xs font-bold text-emerald-400 font-mono">Rs. 247,500</p>
          </div>
        </div>
      </div>

      {/* 👑 FOUNDER COMMANDS CONSOLE BAR */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-black border border-[#DAA520]/25 p-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Shield className="w-5 h-5 text-[#DAA520] animate-pulse" />
          <div className="text-left font-mono">
            <p className="text-[10px] text-slate-500 uppercase">J.A.R.V.I.S. Operating System</p>
            <p className="text-xs font-black text-white uppercase">👑 FOUNDER COMMAND CONSOLE</p>
          </div>
        </div>
        <div className="flex-1 w-full relative">
          <input
            type="text"
            placeholder="Enter voice or text command (e.g., 'Show active conversations', 'Pause AI', 'Resume AI', 'Show today's closing opportunities')..."
            value={founderCommandInput}
            onChange={(e) => setFounderCommandInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleExecuteFounderCommand();
            }}
            className="w-full bg-black border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 font-mono focus:border-[#DAA520] focus:outline-none pr-10"
          />
          <button
            onClick={handleExecuteFounderCommand}
            disabled={isFounderConsoleLoading}
            className="absolute right-2 top-2 text-[#DAA520] hover:text-white transition disabled:opacity-50 cursor-pointer"
          >
            {isFounderConsoleLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {founderConsoleOutput && (
        <div className="bg-black/80 border border-emerald-500/30 p-3.5 rounded-lg text-left font-mono text-xs text-emerald-400">
          <p className="font-bold uppercase text-[10px] text-slate-400 mb-1">🤖 Console Execution Success:</p>
          <p className="leading-relaxed">{founderConsoleOutput}</p>
        </div>
      )}

      {/* Workspace Menu Bar Tabs */}
      <div className="flex flex-wrap gap-1 bg-black/40 border border-white/10 p-1.5 rounded-xl font-mono text-xs uppercase tracking-wider">
        <button
          onClick={() => setActiveWorkspace('mission_control')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg transition font-bold ${
            activeWorkspace === 'mission_control' 
              ? 'bg-[#DAA520]/20 text-white border border-[#DAA520]/30' 
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Target className="w-4 h-4 text-[#DAA520]" />
          Mission Control HUD
        </button>
        <button
          onClick={() => setActiveWorkspace('calling_arena')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg transition font-bold ${
            activeWorkspace === 'calling_arena' 
              ? 'bg-[#DAA520]/20 text-white border border-[#DAA520]/30' 
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <PhoneCall className="w-4 h-4 text-cyan-400" />
          Simulated Call Arena
        </button>
        <button
          onClick={() => setActiveWorkspace('live_agent')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg transition font-bold ${
            activeWorkspace === 'live_agent' 
              ? 'bg-[#DAA520]/20 text-white border border-[#DAA520]/30' 
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <MessageSquare className="w-4 h-4 text-[#DAA520]" />
          Automated Live AI Agent
        </button>
        <button
          onClick={() => setActiveWorkspace('coaching_vault')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg transition font-bold ${
            activeWorkspace === 'coaching_vault' 
              ? 'bg-[#DAA520]/20 text-white border border-[#DAA520]/30' 
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Zap className="w-4 h-4 text-emerald-400" />
          Performance & Coaching
        </button>
        <button
          onClick={() => setActiveWorkspace('sales_kit')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg transition font-bold ${
            activeWorkspace === 'sales_kit' 
              ? 'bg-[#DAA520]/20 text-white border border-[#DAA520]/30' 
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4 text-purple-400" />
          Sales Kit & Objections
        </button>
        <button
          onClick={() => setActiveWorkspace('academy_hub')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg transition font-bold ${
            activeWorkspace === 'academy_hub' 
              ? 'bg-[#DAA520]/20 text-white border border-[#DAA520]/30' 
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <GraduationCap className="w-4 h-4 text-blue-400" />
          Academy & Management
        </button>
      </div>

      {/* Main Panel Content Grid */}
      <div className="flex-1 min-h-0">
        
        {/* ========================================================== */}
        {/* TAB 1: MISSION CONTROL HUD                                 */}
        {/* ========================================================== */}
        {activeWorkspace === 'mission_control' && (
          <div className="space-y-6 animate-fade-in" id="panel-sales-mission-control">
            
            {/* AI Daily Recommendations Banner (Module 15) */}
            <div className="bg-[#0C0C0C] border border-[#DAA520]/20 rounded-2xl p-5 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-[#DAA520]/10 text-[#DAA520] text-[8px] font-mono px-2 py-0.5 rounded-bl font-bold tracking-widest uppercase">
                AI COGNITIVE ENGINE V3.0
              </div>
              <div className="flex items-start gap-3 text-left">
                <div className="p-2 rounded-xl bg-[#DAA520]/10 text-[#DAA520] shrink-0 mt-0.5">
                  <Sparkles className="w-5 h-5 animate-pulse" />
                </div>
                <div className="space-y-2.5">
                  <h4 className="text-sm font-bold text-white tracking-wide">AI Daily Sales Recommendations</h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-light">
                    Our sales agents parsed your pipeline. Here are three recommended tactical moves to maximize today's win probability and secure high-ticket closures:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                    <div className="bg-[#111] border border-white/5 p-3 rounded-xl flex flex-col justify-between gap-2.5">
                      <div className="space-y-1">
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-[8px] font-mono text-amber-400 uppercase font-bold">
                          Urgent Follow-Up
                        </span>
                        <p className="text-[11px] font-medium text-slate-200">Schedule follow-up call with "Smile Chicago Clinic" regarding budget objection.</p>
                      </div>
                      <button 
                        onClick={() => {
                          setActiveWorkspace('coaching_vault');
                          setPlaygroundObjection('no_budget');
                        }}
                        className="w-full py-1.5 bg-white/5 hover:bg-white/10 text-[10px] font-mono text-white rounded-lg transition"
                      >
                        Load Closing Coach Talk Track
                      </button>
                    </div>

                    <div className="bg-[#111] border border-white/5 p-3 rounded-xl flex flex-col justify-between gap-2.5">
                      <div className="space-y-1">
                        <span className="px-1.5 py-0.5 rounded bg-red-500/10 border border-red-500/20 text-[8px] font-mono text-red-400 uppercase font-bold">
                          High Win Probability
                        </span>
                        <p className="text-[11px] font-medium text-slate-200">Send WhatsApp proposal copy to "Faisal Dental Clinic" – 85% closing confidence.</p>
                      </div>
                      <button 
                        onClick={() => {
                          setActiveWorkspace('sales_kit');
                        }}
                        className="w-full py-1.5 bg-[#DAA520]/10 hover:bg-[#DAA520]/20 border border-[#DAA520]/30 text-[10px] font-mono text-[#DAA520] rounded-lg transition"
                      >
                        Open Sales Pitch Builder
                      </button>
                    </div>

                    <div className="bg-[#111] border border-white/5 p-3 rounded-xl flex flex-col justify-between gap-2.5">
                      <div className="space-y-1">
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-[8px] font-mono text-emerald-400 uppercase font-bold">
                          Cold Queue Alert
                        </span>
                        <p className="text-[11px] font-medium text-slate-200">You have 5 high-priority dental leads waiting. Launch your smart dialer loop.</p>
                      </div>
                      <button 
                        onClick={() => {
                          // Enqueue dental leads
                          const dental = leads.filter(l => l.category.toLowerCase().includes('dent') || l.category.toLowerCase().includes('clinic'));
                          setQueuedLeads(dental.length > 0 ? dental : leads);
                          setActiveWorkspace('calling_arena');
                        }}
                        className="w-full py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-[10px] font-mono text-emerald-400 rounded-lg transition"
                      >
                        Load Dialer Call Queue
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Column 1: Core Target Roster Selector & Highest Priority Lead (Module 15) */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Highlight Target Lead Card (Module 15) */}
                <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-black border-2 border-[#DAA520]/30 rounded-2xl p-6 relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 bg-[#DAA520]/15 text-[#DAA520] text-[9px] font-mono px-3 py-1 rounded-bl-xl border-l border-b border-[#DAA520]/20 font-black uppercase tracking-widest">
                  🔥 HIGHEST PRIORITY MISSION TARGET
                </div>

                {targetLead ? (
                  <div className="space-y-4">
                    <div>
                      <span className="text-[10px] bg-red-500/15 text-red-400 border border-red-500/20 px-2 py-0.5 rounded uppercase font-mono font-bold tracking-wider">
                        Next Best Action: Redesign Pitch
                      </span>
                      <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-2">{targetLead.name}</h2>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">{targetLead.category} • {targetLead.address}</p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-black/40 border border-white/5 p-4 rounded-xl font-mono text-xs text-left">
                      <div>
                        <p className="text-slate-500 text-[9px] uppercase">Maps Rating</p>
                        <p className="text-white font-bold mt-1">⭐ {targetLead.rating} ({targetLead.reviews} reviews)</p>
                      </div>
                      <div>
                        <p className="text-slate-500 text-[9px] uppercase">Closing Prob.</p>
                        <p className="text-[#DAA520] font-bold mt-1">🎯 {targetLead.leadQualityScore || 85}% Score</p>
                      </div>
                      <div>
                        <p className="text-slate-500 text-[9px] uppercase">Opportunity Vol.</p>
                        <p className="text-emerald-400 font-bold mt-1">
                          {targetLead.revenueEstimation?.totalValue 
                            ? `Rs. ${targetLead.revenueEstimation.totalValue.toLocaleString()}` 
                            : 'Rs. 95,000'}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500 text-[9px] uppercase">Website Status</p>
                        <p className={`font-bold mt-1 ${!targetLead.website || targetLead.website === 'No Website' ? 'text-red-400' : 'text-cyan-400'}`}>
                          {!targetLead.website || targetLead.website === 'No Website' ? '🚫 Zero Web' : '🌐 Exists'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2 text-[10px] font-mono font-bold uppercase">
                      <span className="bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2.5 py-1 rounded flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> 🌐 Demo Website Ready
                      </span>
                      <span className="bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2.5 py-1 rounded flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> 📄 PDF Proposal Ready
                      </span>
                      <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-1 rounded flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> 📧 Gmail Template Configured
                      </span>
                      <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> 💬 WhatsApp Script Prepared
                      </span>
                    </div>

                    <div className="border-t border-white/5 pt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                      <div className="text-left">
                        <p className="text-[10px] text-slate-500 font-mono uppercase">Suggested Call Angle</p>
                        <p className="text-xs text-white/80 italic mt-0.5">
                          "Point out high-converting maps traffic but lack of a smartphone booking page."
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          // Setup calling arena with this specific target lead parameters
                          setSimCategory(targetLead.category.toLowerCase().includes('restaurant') ? 'restaurant' : targetLead.category.toLowerCase().includes('gym') ? 'gym' : 'dentist');
                          setActiveWorkspace('calling_arena');
                          setTimeout(() => {
                            handleStartSimulatedCall();
                          }, 100);
                        }}
                        className="w-full sm:w-auto px-6 py-3 bg-[#DAA520] hover:bg-[#DAA520]/85 text-black font-mono font-black uppercase text-xs tracking-widest rounded-xl transition shadow-[0_0_15px_rgba(218,165,32,0.4)] hover:shadow-[0_0_20px_rgba(218,165,32,0.6)] cursor-pointer flex items-center justify-center gap-2"
                      >
                        <Play className="w-4 h-4 fill-black" />
                        Start Mission Run
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-500 text-xs">
                    No leads loaded in standard LeadHunter Pro. Run maps scraper to sync active pipelines.
                  </div>
                )}
              </div>

              {/* Conversion Funnel Visualization (Module 15) */}
              <div className="bg-[#0C0C0C]/80 border border-white/5 rounded-2xl p-5 text-left space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h3 className="text-xs font-black uppercase tracking-widest font-mono text-[#DAA520] flex items-center gap-1.5">
                    <Layers className="w-4 h-4" />
                    SALES PIPELINE CONVERSION FUNNEL
                  </h3>
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono">
                    Real-time Conversion Ratios
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <div className="bg-black/40 border border-white/5 p-3 rounded-xl flex flex-col justify-between">
                    <div>
                      <span className="text-[8px] font-mono text-slate-500 uppercase">1. Scraped</span>
                      <h4 className="text-base font-black font-mono text-white mt-0.5">{leads.length * 3}</h4>
                    </div>
                    <span className="text-[9px] text-slate-400 font-mono mt-2">100% Volume</span>
                  </div>

                  <div className="bg-black/40 border border-white/5 p-3 rounded-xl flex flex-col justify-between">
                    <div>
                      <span className="text-[8px] font-mono text-slate-500 uppercase">2. Qualified</span>
                      <h4 className="text-base font-black font-mono text-cyan-400 mt-0.5">{leads.length}</h4>
                    </div>
                    <span className="text-[9px] text-cyan-400 font-mono mt-2">33.3% Yield</span>
                  </div>

                  <div className="bg-black/40 border border-[#DAA520]/20 p-3 rounded-xl flex flex-col justify-between">
                    <div>
                      <span className="text-[8px] font-mono text-slate-500 uppercase">3. Outreached</span>
                      <h4 className="text-base font-black font-mono text-[#DAA520] mt-0.5">{todayCalls}</h4>
                    </div>
                    <span className="text-[9px] text-[#DAA520] font-mono mt-2">{Math.round((todayCalls / leads.length) * 100)}% Rate</span>
                  </div>

                  <div className="bg-black/40 border border-purple-500/20 p-3 rounded-xl flex flex-col justify-between">
                    <div>
                      <span className="text-[8px] font-mono text-slate-500 uppercase">4. Demos Booked</span>
                      <h4 className="text-base font-black font-mono text-purple-400 mt-0.5">{todayMeetings}</h4>
                    </div>
                    <span className="text-[9px] text-purple-400 font-mono mt-2">{Math.round((todayMeetings / todayCalls) * 100)}% Meet</span>
                  </div>

                  <div className="bg-black/40 border border-emerald-500/20 p-3 rounded-xl flex flex-col justify-between">
                    <div>
                      <span className="text-[8px] font-mono text-slate-500 uppercase">5. Deals Won</span>
                      <h4 className="text-base font-black font-mono text-emerald-400 mt-0.5">1</h4>
                    </div>
                    <span className="text-[9px] text-emerald-400 font-mono mt-2">33% Close</span>
                  </div>
                </div>
              </div>

              {/* Roster Pipeline List */}
              <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h3 className="text-xs font-black uppercase tracking-widest font-mono text-slate-400">
                    📞 ACTIVE OUTREACH ROSTER ({leads.length} Leads synced)
                  </h3>
                  
                  {/* Lead Prioritizer Action Toggle (Module 15) */}
                  <button 
                    onClick={() => {
                      setHasPrioritized(prev => !prev);
                      addAuditLog(`🎯 [AI LEAD HUNTER] Auto-prioritized active roster based on pipeline closing probability scores.`);
                    }}
                    className={`px-3 py-1.5 rounded-lg border font-mono text-[10px] uppercase transition cursor-pointer flex items-center gap-1.5 ${
                      hasPrioritized 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                        : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {hasPrioritized ? "Showing Prioritized" : "Prioritize Leads"}
                  </button>
                </div>

                <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                  {(hasPrioritized 
                    ? [...leads].sort((a, b) => (b.leadQualityScore || 80) - (a.leadQualityScore || 80))
                    : leads
                  ).map((l, idx) => (
                    <div 
                      key={l.id}
                      onClick={() => setTargetLead(l)}
                      className={`p-3.5 rounded-xl border transition text-left cursor-pointer flex items-center justify-between gap-3 ${
                        targetLead?.id === l.id 
                          ? 'bg-[#DAA520]/10 border-[#DAA520]/40' 
                          : 'bg-black/40 border-white/5 hover:border-white/15'
                      }`}
                    >
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-white leading-snug">{l.name}</p>
                        <p className="text-[10px] text-slate-500 font-mono uppercase">{l.category} • {l.address}</p>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-[9px] text-slate-400 font-mono uppercase">Closing Prob.</p>
                          <p className="text-xs font-black text-[#DAA520] font-mono">{l.leadQualityScore || 80}%</p>
                        </div>
                        <div className="text-right hidden sm:block">
                          <p className="text-[9px] text-slate-400 font-mono uppercase">Est. Revenue</p>
                          <p className="text-xs font-black text-emerald-400 font-mono">
                            Rs. {l.revenueEstimation?.totalValue?.toLocaleString() || '75,000'}
                          </p>
                        </div>
                        <div className={`text-[10px] uppercase font-mono font-bold px-2.5 py-0.5 rounded ${
                          l.status === 'meeting' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' :
                          l.status === 'proposal_sent' ? 'bg-purple-500/15 text-purple-400 border border-purple-500/20' :
                          'bg-white/5 text-slate-400 border border-white/10'
                        }`}>
                          {l.status}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Column 2: Revenue Prediction Widgets & Daily Target Trackers (Module 17, 20) */}
            <div className="space-y-6">
              
              {/* Daily Target Tracker gauge (Module 15) */}
              <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-5 text-left space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-widest font-mono text-[#DAA520] flex items-center gap-1.5">
                    <Target className="w-4 h-4 text-[#DAA520]" />
                    DAILY PERFORMANCE HUD
                  </h3>
                  <div className="flex items-center gap-1">
                    <button 
                      onClick={() => setRevenueForecastCurrency(prev => prev === 'PKR' ? 'USD' : 'PKR')}
                      className="text-[9px] bg-white/5 hover:bg-white/10 text-slate-400 border border-white/10 px-2 py-0.5 rounded uppercase font-mono"
                    >
                      {revenueForecastCurrency}
                    </button>
                  </div>
                </div>

                <div className="space-y-4 font-mono text-xs">
                  {/* Revenue Tracker */}
                  <div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1 uppercase">
                      <span>Daily Close Target ({revenueForecastCurrency})</span>
                      <span className="text-[#DAA520] font-bold">
                        {Math.min(100, Math.round((todayRevenue / targetRevenue) * 100))}% COMPLETE
                      </span>
                    </div>
                    <div className="h-2 w-full bg-black rounded-full overflow-hidden border border-white/5">
                      <div 
                        className="h-full bg-gradient-to-r from-amber-600 to-[#DAA520] rounded-full transition-all duration-300" 
                        style={{ width: `${Math.min(100, (todayRevenue / targetRevenue) * 100)}%` }} 
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] mt-1.5 font-bold">
                      <span className="text-white">
                        {revenueForecastCurrency === 'PKR' ? 'Rs.' : '$'} {todayRevenue.toLocaleString()} Closed
                      </span>
                      <span className="text-slate-500">
                        Target: {revenueForecastCurrency === 'PKR' ? 'Rs.' : '$'} {targetRevenue.toLocaleString()}
                      </span>
                    </div>

                    {/* Revenue adjustment buttons */}
                    <div className="flex gap-1.5 mt-2">
                      <button 
                        onClick={() => setTodayRevenue(prev => Math.max(0, prev - 25000))}
                        className="flex-1 py-1 bg-white/5 hover:bg-white/10 border border-white/5 text-[9px] rounded text-slate-300 transition"
                      >
                        -25k
                      </button>
                      <button 
                        onClick={() => setTodayRevenue(prev => prev + 25000)}
                        className="flex-1 py-1 bg-[#DAA520]/15 hover:bg-[#DAA520]/25 border border-[#DAA520]/30 text-[9px] rounded text-[#DAA520] transition"
                      >
                        +25k
                      </button>
                      <button 
                        onClick={() => setTargetRevenue(prev => Math.max(50000, prev - 50000))}
                        className="px-2 py-1 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-[8px] rounded text-red-400 transition"
                        title="Lower target"
                      >
                        -Target
                      </button>
                      <button 
                        onClick={() => setTargetRevenue(prev => prev + 50000)}
                        className="px-2 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-[8px] rounded text-emerald-400 transition"
                        title="Raise target"
                      >
                        +Target
                      </button>
                    </div>
                  </div>

                  {/* Operational goals counter grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    <div className="bg-black/40 border border-white/5 p-2.5 rounded-xl text-left space-y-1">
                      <div className="flex justify-between items-center text-[9px] text-slate-500 uppercase">
                        <span>Calls</span>
                        <span className="text-slate-400 font-bold">{todayCalls}/{targetCalls}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-white font-mono">{todayCalls}</span>
                        <div className="flex gap-1">
                          <button 
                            onClick={() => setTodayCalls(prev => Math.max(0, prev - 1))}
                            className="w-5 h-5 flex items-center justify-center bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 rounded text-xs"
                          >
                            -
                          </button>
                          <button 
                            onClick={() => setTodayCalls(prev => prev + 1)}
                            className="w-5 h-5 flex items-center justify-center bg-[#DAA520]/20 border border-[#DAA520]/30 hover:bg-[#DAA520]/30 text-[#DAA520] rounded text-xs font-bold"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="bg-black/40 border border-white/5 p-2.5 rounded-xl text-left space-y-1">
                      <div className="flex justify-between items-center text-[9px] text-slate-500 uppercase">
                        <span>Follow-ups</span>
                        <span className="text-slate-400 font-bold">{todayFollowUps}/{targetFollowUps}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-white font-mono">{todayFollowUps}</span>
                        <div className="flex gap-1">
                          <button 
                            onClick={() => setTodayFollowUps(prev => Math.max(0, prev - 1))}
                            className="w-5 h-5 flex items-center justify-center bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 rounded text-xs"
                          >
                            -
                          </button>
                          <button 
                            onClick={() => setTodayFollowUps(prev => prev + 1)}
                            className="w-5 h-5 flex items-center justify-center bg-[#DAA520]/20 border border-[#DAA520]/30 hover:bg-[#DAA520]/30 text-[#DAA520] rounded text-xs font-bold"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="bg-black/40 border border-white/5 p-2.5 rounded-xl text-left space-y-1">
                      <div className="flex justify-between items-center text-[9px] text-slate-500 uppercase">
                        <span>Meetings</span>
                        <span className="text-slate-400 font-bold">{todayMeetings}/{targetMeetings}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-white font-mono">{todayMeetings}</span>
                        <div className="flex gap-1">
                          <button 
                            onClick={() => setTodayMeetings(prev => Math.max(0, prev - 1))}
                            className="w-5 h-5 flex items-center justify-center bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 rounded text-xs"
                          >
                            -
                          </button>
                          <button 
                            onClick={() => setTodayMeetings(prev => prev + 1)}
                            className="w-5 h-5 flex items-center justify-center bg-[#DAA520]/20 border border-[#DAA520]/30 hover:bg-[#DAA520]/30 text-[#DAA520] rounded text-xs font-bold"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Target configuration parameters */}
                  <div className="border-t border-white/5 pt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400">
                    <span>Adjust Daily Target Quota:</span>
                    <div className="flex gap-2">
                      <label className="flex items-center gap-1">
                        <span>Calls:</span>
                        <input 
                          type="number" 
                          value={targetCalls} 
                          onChange={(e) => setTargetCalls(Math.max(1, parseInt(e.target.value) || 0))}
                          className="w-8 bg-black border border-white/10 text-white rounded px-1 text-center text-[9px]"
                        />
                      </label>
                      <label className="flex items-center gap-1">
                        <span>F/Ups:</span>
                        <input 
                          type="number" 
                          value={targetFollowUps} 
                          onChange={(e) => setTargetFollowUps(Math.max(1, parseInt(e.target.value) || 0))}
                          className="w-8 bg-black border border-white/10 text-white rounded px-1 text-center text-[9px]"
                        />
                      </label>
                      <label className="flex items-center gap-1">
                        <span>Meet:</span>
                        <input 
                          type="number" 
                          value={targetMeetings} 
                          onChange={(e) => setTargetMeetings(Math.max(1, parseInt(e.target.value) || 0))}
                          className="w-8 bg-black border border-white/10 text-white rounded px-1 text-center text-[9px]"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Future Revenue Forecasting Matrix (Module 17) */}
              <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-5 text-left space-y-4">
                <h3 className="text-xs font-black uppercase tracking-widest font-mono text-slate-400 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-cyan-400" />
                  AI REVENUE FORECASTER
                </h3>

                <div className="space-y-3.5 font-mono text-xs text-left">
                  <div className="border-b border-white/5 pb-2.5">
                    <p className="text-[9px] text-slate-500 uppercase">Predicted Weekly Yield</p>
                    <p className="text-lg font-black text-white mt-0.5">
                      {revenueForecastCurrency === 'PKR' ? 'Rs. 1,450,000' : '$ 4,950'}
                    </p>
                    <p className="text-[9px] text-emerald-400 mt-1 flex items-center gap-1">
                      ▲ 14.2% versus baseline pipeline velocity
                    </p>
                  </div>

                  <div className="border-b border-white/5 pb-2.5">
                    <p className="text-[9px] text-slate-500 uppercase">Predicted Monthly yield</p>
                    <p className="text-lg font-black text-[#DAA520] mt-0.5">
                      {revenueForecastCurrency === 'PKR' ? 'Rs. 5,800,000' : '$ 19,800'}
                    </p>
                    <p className="text-[9px] text-slate-500 mt-1">
                      Computed from active Google Maps search density parameters.
                    </p>
                  </div>

                  <div>
                    <p className="text-[9px] text-slate-500 uppercase">Commission forecast</p>
                    <p className="text-base font-black text-emerald-400 mt-0.5">
                      {revenueForecastCurrency === 'PKR' ? 'Rs. 870,000' : '$ 2,970'}
                    </p>
                    <p className="text-[9px] text-slate-500 mt-1">
                      Direct 15% agency rep commission slice.
                    </p>
                  </div>
                </div>
              </div>

              {/* AI Sales Mission Planner (Module 15) */}
              <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-5 text-left space-y-4">
                <h3 className="text-xs font-black uppercase tracking-widest font-mono text-[#DAA520] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#DAA520]" />
                  AI SALES MISSION PLANNER
                </h3>
                
                <div className="space-y-3.5 text-xs">
                  <p className="text-[11px] text-slate-400 font-light leading-relaxed">
                    Auto-optimize your daily workload schedule. Define parameters to have AI customize target routing rules.
                  </p>

                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-[9px] font-mono uppercase text-slate-500 mb-1">Target Niche Vertical</label>
                      <select 
                        value={missionNiche} 
                        onChange={(e) => setMissionNiche(e.target.value)}
                        className="w-full bg-black border border-white/10 text-white rounded-lg p-2 text-xs font-mono"
                      >
                        <option value="dentist">Dentistry & Orthodontics</option>
                        <option value="gym">Gyms & Fitness Centers</option>
                        <option value="restaurant">Premium Diners & Restaurants</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[9px] font-mono uppercase text-slate-500 mb-1">Primary Pitch Channel</label>
                      <select 
                        value={missionChannel} 
                        onChange={(e) => setMissionChannel(e.target.value)}
                        className="w-full bg-black border border-white/10 text-white rounded-lg p-2 text-xs font-mono"
                      >
                        <option value="WhatsApp & Phone">WhatsApp & Call (Fast Close)</option>
                        <option value="Gmail & Proposal">Gmail & PDF Proposal (High Ticket)</option>
                        <option value="Multi-channel Omnipresent">Multi-channel Sequence (Enterprise)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[9px] font-mono uppercase text-slate-500 mb-1">Coaching/Closing Style</label>
                      <select 
                        value={missionStyle} 
                        onChange={(e) => setMissionStyle(e.target.value)}
                        className="w-full bg-black border border-white/10 text-white rounded-lg p-2 text-xs font-mono"
                      >
                        <option value="Professional & Clear">Professional & Value-Driven</option>
                        <option value="Direct Response">Direct Response (Fast Close)</option>
                        <option value="Storytelling">Storytelling (Relationship Builder)</option>
                      </select>
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      setIsPlanningLoading(true);
                      setTimeout(() => {
                        setIsPlanningLoading(false);
                        setPlannedMissionOutput(`🎯 AI WORKLOAD OPTIMIZATION COMPLETE:
• Route Rule: Prioritize ${missionNiche} leads with closing scores above 82%.
• Outreach Target: Dispatched via ${missionChannel} in a "${missionStyle}" tone.
• Recommended Quota: 18 outbound calls, 6 active follow-ups.
• Hourly Plan:
  - 09:00 - 11:00: Hot Leads calling wave (Smart Queue)
  - 11:00 - 13:00: Demo website review & Proposal compiling
  - 14:00 - 16:00: Direct WhatsApp outreach
  - 16:00 - 17:00: Objection handling follow-ups`);
                        addAuditLog(`🧬 [AI PLANNER] Optimized daily workload roadmap for niche vertical '${missionNiche}'.`);
                      }, 1200);
                    }}
                    disabled={isPlanningLoading}
                    className="w-full py-2.5 bg-[#DAA520]/10 hover:bg-[#DAA520]/20 text-[#DAA520] border border-[#DAA520]/30 font-mono font-bold uppercase tracking-wider text-[10px] rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isPlanningLoading ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-[#DAA520] border-t-transparent rounded-full animate-spin" />
                        Analyzing Lead Densities...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-3.5 h-3.5" />
                        Regenerate Optimized Workload
                      </>
                    )}
                  </button>

                  {plannedMissionOutput && (
                    <div className="bg-black/60 border border-white/5 p-3 rounded-xl font-mono text-[10px] text-slate-300 whitespace-pre-line leading-relaxed text-left">
                      {plannedMissionOutput}
                    </div>
                  )}
                </div>
              </div>

              {/* Sales Tips Card */}
              <div className="bg-gradient-to-br from-amber-950/20 to-black border border-amber-500/10 rounded-2xl p-5 text-left space-y-2.5">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#DAA520]" />
                  <h4 className="text-xs font-bold text-[#DAA520] uppercase font-mono tracking-widest">
                    PRO PERSUASION TIP
                  </h4>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed italic">
                  "Dentists and doctors in Lahore are experiencing extreme SSL latency on mobile. When calling, do not pitch web hosting—pitch HIPAA/digital compliance safety to capture attention."
                </p>
              </div>

            </div>
          </div>
        </div>
      )}

        {/* ========================================================== */}
        {/* TAB 1.5: AUTOMATED LIVE AI AGENT SIMULATOR                 */}
        {/* ========================================================== */}
        {activeWorkspace === 'live_agent' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            {/* Left Sidebar: Select active lead & channel */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-5 space-y-4">
                <h3 className="text-xs font-black uppercase tracking-widest font-mono text-slate-400">
                  Select CRM Pipeline Target
                </h3>
                
                <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
                  {leads.map((l) => (
                    <div 
                      key={l.id}
                      onClick={() => setActiveAgentLead(l)}
                      className={`p-3 rounded-xl border transition text-left cursor-pointer flex items-center justify-between gap-2 ${
                        activeAgentLead?.id === l.id 
                          ? 'bg-[#DAA520]/15 border-[#DAA520]/40' 
                          : 'bg-black/40 border-white/5 hover:border-white/15'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{l.name}</p>
                        <p className="text-[10px] text-slate-500 font-mono uppercase truncate">{l.category}</p>
                      </div>
                      {handoffLeads.includes(l.id) && (
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-ping shrink-0" title="Human Handoff Pending" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-5 space-y-4">
                <h3 className="text-xs font-black uppercase tracking-widest font-mono text-slate-400">
                  Outreach Channel
                </h3>
                
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'whatsapp', label: 'WhatsApp', icon: MessageSquare, color: 'text-emerald-400' },
                    { id: 'website_chat', label: 'Website Chat', icon: Layers, color: 'text-cyan-400' },
                    { id: 'voice_call', label: 'Voice Call', icon: Phone, color: 'text-purple-400' },
                    { id: 'mobile_app', label: 'Mobile App', icon: PhoneCall, color: 'text-amber-400' }
                  ].map((ch) => (
                    <button
                      key={ch.id}
                      onClick={() => setActiveAgentChannel(ch.id as any)}
                      className={`p-3 rounded-xl border font-mono text-xs text-center flex flex-col items-center gap-1.5 transition ${
                        activeAgentChannel === ch.id 
                          ? 'bg-white/10 border-white/25 text-white' 
                          : 'bg-black/30 border-white/5 text-slate-400 hover:text-white'
                      }`}
                    >
                      <ch.icon className={`w-4 h-4 ${ch.color}`} />
                      {ch.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Middle: Active Live Simulation chat screen */}
            <div className="lg:col-span-2 space-y-6 flex flex-col">
              <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-5 flex-1 flex flex-col min-h-[500px]">
                
                {/* Chat Header */}
                <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
                  <div className="text-left">
                    <p className="text-[9px] text-[#DAA520] font-mono uppercase tracking-widest">
                      ACTIVE AI OUTREACH MONITOR
                    </p>
                    <h2 className="text-sm font-bold text-white uppercase">
                      {activeAgentLead?.name || 'Loading lead...'}
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${globalAIPaused ? 'bg-red-500' : 'bg-emerald-500 animate-pulse'}`} />
                    <span className="text-[10px] font-mono text-slate-400 uppercase font-black">
                      {globalAIPaused ? 'AI PAUSED' : 'AI ACTIVE'}
                    </span>
                  </div>
                </div>

                {/* Messages feed */}
                <div className="flex-1 overflow-y-auto space-y-3.5 pr-2 max-h-[380px] min-h-[300px]">
                  {agentChatHistory.map((msg, i) => (
                    <div 
                      key={i} 
                      className={`flex ${
                        msg.sender === 'customer' ? 'justify-end' : 
                        msg.sender === 'system' ? 'justify-center' : 'justify-start'
                      }`}
                    >
                      {msg.sender === 'system' ? (
                        <div className="bg-red-500/15 border border-red-500/20 text-red-300 text-[10px] font-mono px-4 py-2.5 rounded-xl max-w-md text-center">
                          {msg.text}
                        </div>
                      ) : (
                        <div className={`max-w-[80%] rounded-xl p-3 text-left space-y-1 ${
                          msg.sender === 'customer' 
                            ? 'bg-cyan-950/40 border border-cyan-800/30 text-slate-200' 
                            : 'bg-slate-950/60 border border-white/5 text-[#DAA520]'
                        }`}>
                          <p className="text-[9px] font-mono text-slate-500">
                            {msg.sender === 'customer' ? 'Prospect (Client)' : 'Conversational AI Representative'} • {msg.timestamp}
                          </p>
                          <p className="text-xs leading-relaxed">{msg.text}</p>
                        </div>
                      )}
                    </div>
                  ))}
                  {agentChatLoading && (
                    <div className="flex justify-start">
                      <div className="bg-slate-950/60 border border-white/5 rounded-xl p-3 text-left flex items-center gap-2">
                        <RefreshCw className="w-3.5 h-3.5 text-[#DAA520] animate-spin" />
                        <span className="text-[10px] font-mono text-slate-400">AI is analyzing objection and drafting response...</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Human Approval / Handoff Control Panel */}
                {agentHandoffActive && (
                  <div className="mt-4 bg-gradient-to-br from-red-950/20 to-black border-2 border-red-500/30 p-4 rounded-xl text-left space-y-3 animate-pulse">
                    <div className="flex items-center gap-2 text-red-400">
                      <AlertTriangle className="w-4 h-4 text-red-500" />
                      <h4 className="text-xs font-bold uppercase font-mono tracking-widest">
                        Human Intervention Required
                      </h4>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed font-mono">
                      Reason: "{agentHandoffReason || 'Commercial terms or custom setup discussed.'}"
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={async () => {
                          setAgentHandoffActive(false);
                          setHandoffLeads(prev => prev.filter(id => id !== activeAgentLead?.id));
                          setAgentChatHistory(prev => [
                            ...prev,
                            { sender: 'customer' as const, text: "[HUMAN REVIEWS CONTRACT: 10% Setup Retainer Discount Approved]", timestamp: new Date().toLocaleTimeString() }
                          ]);
                          // Trigger follow-up API call
                          setAgentChatLoading(true);
                          try {
                            const response = await fetch('/api/sales-os/converse', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                lead: activeAgentLead,
                                channel: activeAgentChannel,
                                text: "I approve the 10% first month discount and will sign the proposal right now.",
                                history: [
                                  ...agentChatHistory.slice(-6).map(h => ({ role: h.sender, content: h.text })),
                                  { role: 'customer', content: "[Approved 10% discount concession by human sales rep]" }
                                ]
                              })
                            });
                            const data = await response.json();
                            if (data.success) {
                              setAgentChatHistory(prev => [
                                ...prev,
                                { sender: 'agent' as const, text: data.reply, timestamp: new Date().toLocaleTimeString() }
                              ]);
                            }
                          } catch (e) {
                            console.error(e);
                          } finally {
                            setAgentChatLoading(false);
                          }
                        }}
                        className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white font-mono text-[10px] font-bold uppercase rounded-lg transition cursor-pointer animate-none"
                      >
                        ✓ Approve 10% Setup Discount
                      </button>
                      <button
                        onClick={async () => {
                          setAgentHandoffActive(false);
                          setHandoffLeads(prev => prev.filter(id => id !== activeAgentLead?.id));
                          setAgentChatHistory(prev => [
                            ...prev,
                            { sender: 'customer' as const, text: "[HUMAN REVIEWS CONTRACT: Free Premium Scheduler Integration Approved]", timestamp: new Date().toLocaleTimeString() }
                          ]);
                          // Trigger follow-up API call
                          setAgentChatLoading(true);
                          try {
                            const response = await fetch('/api/sales-os/converse', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                lead: activeAgentLead,
                                channel: activeAgentChannel,
                                text: "I agree to include the complete interactive online scheduler widget for free.",
                                history: [
                                  ...agentChatHistory.slice(-6).map(h => ({ role: h.sender, content: h.text })),
                                  { role: 'customer', content: "[Approved free premium scheduler integration by human sales rep]" }
                                ]
                              })
                            });
                            const data = await response.json();
                            if (data.success) {
                              setAgentChatHistory(prev => [
                                ...prev,
                                { sender: 'agent' as const, text: data.reply, timestamp: new Date().toLocaleTimeString() }
                              ]);
                            }
                          } catch (e) {
                            console.error(e);
                          } finally {
                            setAgentChatLoading(false);
                          }
                        }}
                        className="px-3 py-1.5 bg-[#DAA520] hover:bg-[#DAA520]/80 text-black font-mono text-[10px] font-bold uppercase rounded-lg transition cursor-pointer animate-none"
                      >
                        ✓ Concede Free Booking Widget
                      </button>
                    </div>
                  </div>
                )}

                {/* Active Chat Input */}
                <div className="mt-4 flex gap-2 border-t border-white/5 pt-4">
                  <input
                    type="text"
                    placeholder={agentHandoffActive ? "Human review required. Click concession option above first..." : "Type custom prospect objection or prompt to test the Conversational AI..."}
                    value={agentChatInput}
                    onChange={(e) => setAgentChatInput(e.target.value)}
                    disabled={agentHandoffActive || agentChatLoading}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSendLiveAgentMessage();
                    }}
                    className="flex-1 bg-black border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:border-[#DAA520] focus:outline-none"
                  />
                  <button
                    onClick={handleSendLiveAgentMessage}
                    disabled={agentHandoffActive || agentChatLoading || !agentChatInput.trim()}
                    className="px-4 py-2 bg-[#DAA520] hover:bg-[#DAA520]/80 disabled:opacity-50 text-black font-mono font-bold uppercase text-[10px] tracking-widest rounded-xl transition cursor-pointer flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    SEND
                  </button>
                </div>
              </div>
            </div>

            {/* Right Panel: Qualification Sheet & Booking Status */}
            <div className="lg:col-span-1 space-y-6">
              
              {/* Meeting Status Card */}
              <div className="bg-gradient-to-br from-[#DAA520]/15 via-black to-black border border-[#DAA520]/30 rounded-2xl p-5 text-left space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-widest font-mono text-[#DAA520] flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#DAA520]" />
                    Booking Status
                  </h3>
                  <span className={`text-[9px] px-2 py-0.5 rounded uppercase font-mono font-bold ${
                    agentMeetingBooked ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-500/10 text-slate-400 border border-white/5'
                  }`}>
                    {agentMeetingBooked ? '✓ CONVERTED' : '◯ OUTBOUND'}
                  </span>
                </div>

                {agentMeetingBooked ? (
                  <div className="space-y-3 font-mono text-xs">
                    <p className="text-emerald-400 font-bold leading-relaxed">
                      🎉 Client agreed to the setup parameters! Demo scheduled successfully.
                    </p>
                    <div className="bg-black/50 border border-white/5 p-3 rounded-xl space-y-2">
                      <p className="text-[9px] text-slate-500 uppercase">Meeting Coordinate</p>
                      <p className="text-white font-bold">{agentMeetingDetails || 'August 5, 2026 at 4:30 PM PST'}</p>
                      <p className="text-[9px] text-[#DAA520] uppercase mt-2">Commission Yield</p>
                      <p className="text-emerald-400 font-bold">Rs. 22,500 pending approval</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 font-mono text-xs">
                    <p className="text-slate-400 leading-relaxed italic">
                      Conversational Sales AI is actively probing for booking leaks and presenting custom digital setups to secure a sales meeting.
                    </p>
                    <div className="bg-black/30 p-3 rounded-lg text-[10px] text-slate-500 border border-white/5">
                      💡 Propose a 5-day setup guarantee or high Maps density scores to speed up conversion.
                    </div>
                  </div>
                )}
              </div>

              {/* CRM Qualification Matrix */}
              <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-5 text-left space-y-4">
                <h3 className="text-xs font-black uppercase tracking-widest font-mono text-slate-400 flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-cyan-400" />
                  BANT Qualification
                </h3>

                <div className="space-y-3 font-mono text-xs">
                  <div>
                    <p className="text-[9px] text-slate-500 uppercase mb-1">Target Timeline</p>
                    <p className="text-white font-bold bg-black/40 px-2.5 py-1.5 rounded border border-white/5">
                      {agentQualificationSummary ? agentQualificationSummary.split('|')[0] || 'Urgent setup (5 days)' : 'Identifying...'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-500 uppercase mb-1">Budget Allocation</p>
                    <p className="text-white font-bold bg-black/40 px-2.5 py-1.5 rounded border border-white/5">
                      {agentQualificationSummary ? agentQualificationSummary.split('|')[1] || 'Starter Pack: Rs. 15,000' : 'Identifying...'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-500 uppercase mb-1">Authority/Decision Maker</p>
                    <p className="text-white font-bold bg-black/40 px-2.5 py-1.5 rounded border border-white/5">
                      {agentQualificationSummary ? agentQualificationSummary.split('|')[2] || 'Lead owner/Manager' : 'Identifying...'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-500 uppercase mb-1">Core Objections Overcome</p>
                    <p className="text-white font-bold bg-black/40 px-2.5 py-1.5 rounded border border-white/5">
                      {agentQualificationSummary ? agentQualificationSummary.split('|')[3] || 'Overcoming cost/maintenance' : 'Identifying...'}
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ========================================================== */}
        {/* TAB 2: SIMULATED CALLING ARENA                             */}
        {/* ========================================================== */}
        {activeWorkspace === 'calling_arena' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Column 1: Active Interactive Calling Interface & Live Assistant Suggestions */}
            <div className="lg:col-span-2 space-y-6">
              
              <div className="bg-slate-950 border border-cyan-500/20 rounded-2xl overflow-hidden shadow-2xl flex flex-col justify-between min-h-[500px]">
                
                {/* Simulated Call Top bar indicator */}
                <div className="p-4 bg-black/60 border-b border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative flex items-center justify-center w-7 h-7">
                      <div className={`absolute inset-0 rounded-full bg-cyan-500/25 ${callActive && callProgressStep === 2 ? 'animate-ping' : ''}`} />
                      <div className="w-4 h-4 rounded-full bg-cyan-500 flex items-center justify-center">
                        <Phone className="w-2.5 h-2.5 text-black" />
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white font-mono">
                        {callProgressStep === 0 && 'SIMULATION DISCONNECTED'}
                        {callProgressStep === 1 && 'CONNECTING ENCRYPTION FEED...'}
                        {callProgressStep === 2 && 'VOICE CHANNEL ACTIVE'}
                        {callProgressStep === 3 && 'CALL COMPLETED SUCCESSFULLY'}
                      </p>
                      {callProgressStep === 2 && (
                        <p className="text-[9px] text-cyan-400 font-mono uppercase tracking-wider animate-pulse">
                          00:{callTimer < 10 ? `0${callTimer}` : callTimer} • Speaking: {simCategory.toUpperCase()} Owner
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => { setIsSimulationVoiceMuted(!isSimulationVoiceMuted); window.speechSynthesis.cancel(); }}
                      className={`p-2 rounded border transition ${
                        !isSimulationVoiceMuted ? 'bg-cyan-500/10 text-cyan-400 border-cyan-400/30' : 'bg-white/5 text-slate-500 border-white/5'
                      }`}
                      title="Toggle Voice Synthesizer"
                    >
                      {!isSimulationVoiceMuted ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    </button>

                    {callActive ? (
                      <button
                        onClick={handleEndSimulatedCall}
                        className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white font-mono font-bold text-[10px] rounded uppercase transition cursor-pointer"
                      >
                        Hang Up
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <select
                          value={simCategory}
                          onChange={(e) => setSimCategory(e.target.value)}
                          className="bg-black border border-white/10 px-2 py-1 text-[10px] rounded font-mono text-white cursor-pointer"
                        >
                          {INDUSTRIES.map(i => (
                            <option key={i.id} value={i.id}>{i.name}</option>
                          ))}
                        </select>
                        <select
                          value={simPersonality}
                          onChange={(e) => setSimPersonality(e.target.value)}
                          className="bg-black border border-white/10 px-2 py-1 text-[10px] rounded font-mono text-white cursor-pointer"
                        >
                          {PERSONALITIES.map(p => (
                            <option key={p.id} value={p.id}>{p.name} {p.emoji}</option>
                          ))}
                        </select>
                        <button
                          onClick={handleStartSimulatedCall}
                          className="px-4 py-1.5 bg-cyan-500 hover:bg-cyan-600 text-black font-mono font-bold text-[10px] rounded uppercase transition cursor-pointer"
                        >
                          Call
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Soundwave indicator visual layer during speech (Module 2) */}
                {callActive && callProgressStep === 2 && (
                  <div className="h-10 bg-black/80 flex items-center justify-center gap-1.5 px-6 border-b border-white/5">
                    <span className="text-[9px] text-slate-500 font-mono uppercase tracking-widest mr-3">
                      Voice Modulation Array:
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((idx) => {
                        const randomHeight = 10 + Math.floor(Math.random() * 26);
                        return (
                          <div 
                            key={idx} 
                            className="w-1 bg-cyan-400/80 rounded-full transition-all duration-300" 
                            style={{ 
                              height: `${randomHeight}px`,
                              animation: `rotating-glow 1.5s infinite alternate`
                            }} 
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Simulated Conversation Log viewport (Module 1 & 2) */}
                <div className="flex-1 p-5 overflow-y-auto space-y-4 max-h-[350px]">
                  {callLog.map((log, idx) => (
                    <div 
                      key={idx}
                      className={`flex flex-col ${
                        log.sender === 'salesperson' ? 'items-end' : log.sender === 'coach' ? 'items-center' : 'items-start'
                      }`}
                    >
                      {log.sender === 'coach' ? (
                        <div className="bg-slate-900/80 border border-[#DAA520]/20 text-[10px] text-[#DAA520] font-mono px-3 py-1.5 rounded-xl text-center max-w-lg">
                          {log.text}
                        </div>
                      ) : (
                        <div className={`p-3.5 rounded-2xl max-w-md text-left text-xs leading-relaxed ${
                          log.sender === 'salesperson' 
                            ? 'bg-gradient-to-r from-cyan-600 to-cyan-700 text-white rounded-br-none' 
                            : 'bg-slate-900/80 border border-white/5 text-slate-100 rounded-bl-none'
                        }`}>
                          <p className="font-bold text-[9px] font-mono uppercase tracking-wider mb-1 text-slate-400">
                            {log.sender === 'salesperson' ? 'You (Sales rep)' : `${simCategory.toUpperCase()} Owner`}
                          </p>
                          <p>{log.text}</p>
                          {log.isInterrupted && (
                            <span className="inline-block mt-2 text-[8px] font-mono font-black uppercase text-red-400 bg-red-400/10 px-1.5 py-0.5 rounded border border-red-500/20">
                              ⚡ PROSPECT INTERRUPTED YOU
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Interactive Dialogue Entry Form */}
                <div className="p-4 bg-black/60 border-t border-white/5 flex gap-3 items-center">
                  <input
                    type="text"
                    disabled={!callActive || callProgressStep !== 2}
                    placeholder={
                      callActive && callProgressStep === 2
                        ? "Enter your verbal pitch dialog here..."
                        : "Click 'Call' to initiate active simulated training session"
                    }
                    value={repDialogueInput}
                    onChange={(e) => setRepDialogueInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendDialogueReply()}
                    className="flex-1 bg-black border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    onClick={handleSendDialogueReply}
                    disabled={!callActive || callProgressStep !== 2 || !repDialogueInput.trim()}
                    className="px-4 py-3 bg-cyan-500 hover:bg-cyan-600 disabled:bg-white/5 text-black rounded-xl transition cursor-pointer flex items-center justify-center"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* CRM Synchronization Panel upon call ending */}
              {callProgressStep === 3 && lastCallResult && (
                <div className="bg-gradient-to-br from-emerald-950/20 to-black border-2 border-emerald-500/30 rounded-2xl p-5 text-left space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-black text-white font-mono uppercase">
                        ✓ SIMULATION RECORDING COMPILED
                      </h4>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                        AUTOMATED REAL-TIME SPEECH TO TEXT REPORT GENERATED
                      </p>
                    </div>
                    <button
                      onClick={handleCRMAutoUpdate}
                      className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-black font-mono font-black uppercase text-[10px] tracking-wider rounded-lg transition cursor-pointer flex items-center gap-1"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Auto-Update CRM (Firestore)
                    </button>
                  </div>

                  <div className="bg-black/50 p-4 rounded-xl space-y-3 font-mono text-xs">
                    <p className="text-slate-300 leading-relaxed">
                      <strong>AI Summary:</strong> {lastCallResult.summary}
                    </p>
                    <div className="grid grid-cols-2 gap-4 text-xs pt-1 border-t border-white/5">
                      <div>
                        <span className="text-slate-500">Customer Mood:</span>
                        <p className="text-emerald-400 font-bold mt-0.5">{lastCallResult.mood}</p>
                      </div>
                      <div>
                        <span className="text-slate-500">Closing Probability:</span>
                        <p className="text-[#DAA520] font-bold mt-0.5">{lastCallResult.closingProb}% Probability</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Column 2: Live AI Sales Assistant Recommendations (Module 5) */}
            <div className="space-y-6 text-left">
              
              <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-widest font-mono text-cyan-400 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    LIVE AI SALES ASSISTANT
                  </h3>
                  <span className="text-[9px] bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded font-mono font-bold animate-pulse">
                    COACH ONLINE
                  </span>
                </div>

                {callActive && callProgressStep === 2 ? (
                  <div className="space-y-4">
                    
                    {/* Simulated Voice Interruption Live Suggestion */}
                    <div className="p-4 bg-cyan-950/20 border border-cyan-500/30 rounded-xl space-y-2">
                      <p className="text-[9px] text-cyan-400 font-mono font-bold uppercase tracking-wider">
                        ★ ACTIVE SALES COACH RECOMMENDATION:
                      </p>
                      <p className="text-xs text-white leading-relaxed font-mono">
                        {suggestedCoachingLine}
                      </p>
                    </div>

                    {/* Objection assistant triggers */}
                    {objectionRaised && (
                      <div className="p-4 bg-red-950/20 border border-red-500/30 rounded-xl space-y-2">
                        <div className="flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-red-400" />
                          <p className="text-[9px] text-red-400 font-mono font-bold uppercase tracking-wider">
                            OBJECTION DETECTED: {objectionRaised.toUpperCase()}
                          </p>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed italic">
                          "They raised the '{objectionRaised}' block. Click standard objection button below to view psychological reframing response."
                        </p>
                      </div>
                    )}

                    {/* Dynamic prompts matching custom live triggers */}
                    <div className="space-y-2 border-t border-white/5 pt-3">
                      <p className="text-[9px] text-slate-500 font-mono uppercase tracking-wider">
                        Quick Objection Response Prompts:
                      </p>
                      <div className="space-y-1.5 max-h-[180px] overflow-y-auto">
                        {liveAssistantPrompts.map((p, idx) => (
                          <div 
                            key={idx}
                            onClick={() => {
                              setRepDialogueInput(p.text);
                              alert(`Live Assistant Suggested Response Copied to dialog entry:\n\n"${p.value}"`);
                            }}
                            className="p-2.5 bg-black/40 border border-white/5 rounded-lg hover:border-cyan-400/30 transition text-left cursor-pointer font-mono text-[10px]"
                          >
                            <p className="font-bold text-slate-300 flex items-center gap-1.5">
                              <p.icon className="w-3.5 h-3.5 text-[#DAA520]" />
                              {p.text}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="py-12 text-center text-slate-500 text-xs font-mono">
                    Awaiting voice session trigger. Once call commences, live coaching cues will formulate dynamically here.
                  </div>
                )}
              </div>

              {/* Smart Negotiation Limits Helper (Module 19) */}
              <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-5 text-left space-y-3 font-mono text-xs">
                <h4 className="text-xs font-bold text-[#DAA520] uppercase tracking-widest flex items-center gap-1">
                  <Sliders className="w-4 h-4 text-[#DAA520]" />
                  AI NEGOTIATION COACH
                </h4>
                <p className="text-[10px] text-slate-400">
                  CRITICAL RULES & CEILINGS TO MAINTAIN AGENCY VALUE:
                </p>
                <div className="space-y-2 text-[10px]">
                  <p className="bg-white/5 p-2 rounded border-l-2 border-amber-500 text-slate-300">
                    <strong>Setup Limit:</strong> Never offer more than 30% discount on initial setup (Minimum floor: Rs. 15,000).
                  </p>
                  <p className="bg-white/5 p-2 rounded border-l-2 border-emerald-500 text-slate-300">
                    <strong>Upsell Target:</strong> Bundle the automated review scheduler for an extra Rs. 4,500/month.
                  </p>
                </div>
              </div>

            </div>

            {/* Column 2: AI Pre-Call Dossier / Real-time Live Sales Copilot (Module 3 & V2.0) */}
            <div className="lg:col-span-1 space-y-6">
              
              {!callActive ? (
                <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-5 text-left space-y-4">
                  {/* Pre-Call Dossier (Call to Call Mode) */}
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black uppercase tracking-widest font-mono text-[#DAA520] flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-[#DAA520]" />
                      Pre-Call Intelligence
                    </h3>
                    <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-mono font-bold uppercase">
                      Call-to-Call V2.0
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed font-mono">
                    Before initiating contact with <strong className="text-white">{targetLead?.name || 'prospect'}</strong>, generate real-time local SEO and smartphone booking penetration dossiers.
                  </p>

                  {isPreCallLoading ? (
                    <div className="py-12 flex flex-col items-center justify-center gap-3 bg-black/40 border border-white/5 rounded-xl">
                      <RefreshCw className="w-6 h-6 text-[#DAA520] animate-spin" />
                      <p className="text-[10px] text-slate-500 font-mono animate-pulse uppercase">🧬 Compiling API dossier matrix...</p>
                    </div>
                  ) : preCallDossier ? (
                    <div className="space-y-4 font-mono text-xs max-h-[450px] overflow-y-auto pr-1">
                      <div className="bg-black/50 p-3 rounded-xl border border-white/5 space-y-2">
                        <span className="text-[#DAA520] font-black uppercase text-[9px] block">🏢 Business Summary & Audit</span>
                        <p className="text-slate-300 text-[11px] leading-relaxed">{preCallDossier.businessSummary}</p>
                        <p className="text-slate-400 text-[10px] border-t border-white/5 pt-2 mt-1 italic">
                          <strong>Website Status:</strong> {preCallDossier.websiteAudit}
                        </p>
                      </div>

                      <div className="bg-black/50 p-3 rounded-xl border border-white/5 space-y-1.5">
                        <span className="text-cyan-400 font-black uppercase text-[9px] block">⚠️ Key Leaks & Pain Points</span>
                        <p className="text-slate-300 text-[11px] leading-relaxed whitespace-pre-line">{preCallDossier.painPoints}</p>
                      </div>

                      <div className="bg-black/50 p-3 rounded-xl border border-white/5 space-y-1.5">
                        <span className="text-purple-400 font-black uppercase text-[9px] block">⚔️ Competitor Analysis</span>
                        <p className="text-slate-300 text-[11px] leading-relaxed">{preCallDossier.competitorAnalysis}</p>
                      </div>

                      <div className="bg-gradient-to-r from-amber-950/20 to-black p-3 rounded-xl border border-amber-500/20 space-y-1.5">
                        <span className="text-amber-400 font-black uppercase text-[9px] block">🔥 Recommended Opening Hook</span>
                        <p className="text-white text-[11px] leading-relaxed italic">"{preCallDossier.recommendedOpening}"</p>
                      </div>

                      <div className="bg-black/50 p-3 rounded-xl border border-white/5 space-y-1.5">
                        <span className="text-emerald-400 font-black uppercase text-[9px] block">🎯 Objection Handling & Close</span>
                        <p className="text-slate-300 text-[11px] leading-relaxed whitespace-pre-line">{preCallDossier.objectionHandling}</p>
                        <p className="text-white text-[10px] bg-emerald-500/10 p-2 rounded mt-2 border border-emerald-500/20">
                          <strong>Suggested Close:</strong> {preCallDossier.recommendedClosing}
                        </p>
                      </div>

                      <div className="border-t border-white/5 pt-3 flex gap-2">
                        <button
                          onClick={() => {
                            if (preCallDossier.recommendedOpening) {
                              setRepDialogueInput(preCallDossier.recommendedOpening);
                            }
                            setSimPersonality(targetLead?.category.toLowerCase().includes('restaurant') ? 'price_sensitive' : 'friendly');
                            handleStartSimulatedCall();
                          }}
                          className="flex-1 py-2 bg-[#DAA520] hover:bg-[#DAA520]/80 text-black font-mono font-bold text-[10px] uppercase rounded-xl transition cursor-pointer"
                        >
                          🚀 Launch Prep Run
                        </button>
                        <button
                          onClick={() => setPreCallDossier(null)}
                          className="px-3 py-2 bg-white/5 hover:bg-white/10 text-slate-400 font-mono font-bold text-[10px] uppercase rounded-xl transition border border-white/10"
                        >
                          Reset
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="py-6 text-center space-y-3">
                      <button
                        onClick={() => {
                          if (targetLead) handleFetchPreCallDossier(targetLead);
                        }}
                        className="w-full py-2.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/25 rounded-xl font-mono font-bold uppercase text-[10px] transition cursor-pointer animate-none"
                      >
                        🔮 Generate Intelligence Dossier
                      </button>
                      <p className="text-[10px] text-slate-500 font-mono">
                        Leverages real Maps density & custom Web audits to optimize opening lines.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-slate-900/60 border border-cyan-500/20 rounded-2xl p-5 text-left space-y-4">
                  {/* Live AI Sales Copilot */}
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black uppercase tracking-widest font-mono text-cyan-400 flex items-center gap-1.5">
                      <Cpu className="w-4 h-4 text-cyan-400 animate-pulse" />
                      Live AI Sales Copilot
                    </h3>
                    <span className="text-[9px] bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded font-mono font-bold uppercase animate-pulse">
                      JARVIS Active
                    </span>
                  </div>

                  {copilotLoading ? (
                    <div className="py-12 flex flex-col items-center justify-center gap-3 bg-black/40 border border-white/5 rounded-xl">
                      <RefreshCw className="w-5 h-5 text-cyan-400 animate-spin" />
                      <p className="text-[10px] text-slate-500 font-mono animate-pulse uppercase">AI is evaluating call sentiment...</p>
                    </div>
                  ) : copilotAnalysis ? (
                    <div className="space-y-4 font-mono text-xs max-h-[450px] overflow-y-auto pr-1">
                      
                      {/* Sentiment & Urgency Meter */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-black/50 p-2.5 border border-white/5 rounded-xl">
                          <span className="text-slate-500 text-[9px] uppercase">Client Sentiment</span>
                          <p className="text-white font-bold text-xs mt-1 uppercase flex items-center gap-1">
                            🎭 {copilotAnalysis.sentiment}
                          </p>
                        </div>
                        <div className="bg-black/50 p-2.5 border border-white/5 rounded-xl">
                          <span className="text-slate-500 text-[9px] uppercase">Urgency Score</span>
                          <p className="text-cyan-400 font-bold text-xs mt-1">
                            ⚡ {copilotAnalysis.urgencyScore}%
                          </p>
                        </div>
                      </div>

                      {/* Buying Signals list */}
                      {copilotAnalysis.buyingSignals?.length > 0 && (
                        <div className="bg-black/50 p-3 rounded-xl border border-white/5 space-y-1.5">
                          <span className="text-emerald-400 font-black uppercase text-[9px] block">🎯 Buying Signals Detected</span>
                          <div className="space-y-1">
                            {copilotAnalysis.buyingSignals.map((sig, i) => (
                              <p key={i} className="text-[10px] text-slate-300 flex items-center gap-1.5">
                                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> {sig}
                              </p>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Real-time Objection Suggestions */}
                      {copilotAnalysis.objectionSuggestions && (
                        <div className="bg-red-500/5 p-3 rounded-xl border border-red-500/20 space-y-1">
                          <span className="text-red-400 font-black uppercase text-[9px] block">🛡️ Tactical Rebuttals</span>
                          <p className="text-slate-300 text-[11px] leading-relaxed whitespace-pre-line">{copilotAnalysis.objectionSuggestions}</p>
                        </div>
                      )}

                      {/* Recommended Response scripting */}
                      {copilotAnalysis.recommendedResponses?.length > 0 && (
                        <div className="bg-cyan-500/5 p-3 rounded-xl border border-cyan-500/20 space-y-1.5">
                          <span className="text-cyan-400 font-black uppercase text-[9px] block">💡 Recommended Scripting</span>
                          <div className="space-y-1.5">
                            {copilotAnalysis.recommendedResponses.map((resp, i) => (
                              <div 
                                key={i}
                                onClick={() => {
                                  setRepDialogueInput(resp);
                                  alert("✓ Recommended copilot response copied directly to dialogue input!");
                                }}
                                className="p-2 bg-black/60 rounded border border-white/5 hover:border-cyan-400/40 transition cursor-pointer text-left text-slate-300 hover:text-white"
                              >
                                {resp}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Closing Strategy */}
                      {copilotAnalysis.closingSuggestions && (
                        <div className="bg-gradient-to-r from-amber-950/20 to-black p-3 rounded-xl border border-amber-500/20 space-y-1">
                          <span className="text-amber-400 font-black uppercase text-[9px] block">🏁 Closing Recommendation</span>
                          <p className="text-white text-[11px] italic">{copilotAnalysis.closingSuggestions}</p>
                        </div>
                      )}

                    </div>
                  ) : (
                    <div className="py-12 text-center text-slate-500 font-mono text-[10px]">
                      🎧 Voice session active. Say something or type custom dialogue to trigger real-time AI copilot analysis...
                    </div>
                  )}
                </div>
              )}

              {/* V3 Additions: Smart Call Queue & Sequential Dialer (Module 15) */}
              <div className="bg-[#0C0C0C]/90 border border-white/10 rounded-2xl p-5 text-left space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h4 className="text-xs font-black uppercase tracking-widest font-mono text-cyan-400 flex items-center gap-1.5">
                    <ListCollapse className="w-4 h-4 text-cyan-400" />
                    SMART CALL QUEUE DIALER
                  </h4>
                  <span className="text-[9px] bg-[#DAA520]/10 text-[#DAA520] px-2 py-0.5 rounded font-mono font-bold uppercase">
                    Queue: {activeQueueIndex + 1}/{queuedLeads.length || leads.length}
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <p className="text-[10px] text-slate-400 font-mono">
                    Automatically step through qualified dental & medical prospects sequentially to minimize idle prep-times.
                  </p>

                  {/* Current Active Queue Lead card */}
                  <div className="bg-black/40 border border-[#DAA520]/30 p-3 rounded-xl space-y-1">
                    <span className="text-[#DAA520] font-bold text-[8px] uppercase tracking-widest block font-mono">
                      🎯 Currently Loaded Queue Target
                    </span>
                    <p className="text-white font-bold text-xs font-mono">
                      {(queuedLeads[activeQueueIndex] || targetLead || leads[0])?.name}
                    </p>
                    <p className="text-slate-400 text-[10px] font-mono">
                      Category: {(queuedLeads[activeQueueIndex] || targetLead || leads[0])?.category} • Score: {(queuedLeads[activeQueueIndex] || targetLead || leads[0])?.leadQualityScore || 85}% Close Prob
                    </p>
                  </div>

                  {/* Smart Queue Controls */}
                  <div className="grid grid-cols-2 gap-2 font-mono text-[10px]">
                    <button 
                      onClick={() => {
                        const qList = queuedLeads.length > 0 ? queuedLeads : leads;
                        const nextIdx = (activeQueueIndex + 1) % qList.length;
                        setActiveQueueIndex(nextIdx);
                        setTargetLead(qList[nextIdx]);
                        addAuditLog(`⏭️ [QUEUE] Skipped to next queue position (${nextIdx + 1}) - Loaded "${qList[nextIdx].name}".`);
                      }}
                      className="py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 rounded-lg transition font-bold uppercase flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                      Skip Lead
                    </button>

                    <button 
                      onClick={() => {
                        const qList = queuedLeads.length > 0 ? queuedLeads : leads;
                        const current = qList[activeQueueIndex] || targetLead || leads[0];
                        setTargetLead(current);
                        addAuditLog(`📞 [QUEUE] Auto-dialing next sequence target: "${current.name}".`);
                        handleStartSimulatedCall();
                      }}
                      className="py-2.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 rounded-lg transition font-bold uppercase flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Auto-Dial Next
                    </button>
                  </div>

                  {/* Reroute / Load niche preset shortcuts */}
                  <div className="flex gap-1.5 pt-1">
                    <button 
                      onClick={() => {
                        const list = leads.filter(l => l.category.toLowerCase().includes('dent') || l.category.toLowerCase().includes('clinic'));
                        setQueuedLeads(list.length > 0 ? list : leads);
                        setActiveQueueIndex(0);
                        if (list.length > 0) setTargetLead(list[0]);
                        addAuditLog(`🧬 [QUEUE] Loaded Dentists & Clinics Preset Queue (${list.length} leads).`);
                      }}
                      className="flex-1 py-1 bg-black border border-white/5 text-[8px] text-slate-400 rounded hover:text-white transition font-mono uppercase"
                    >
                      🦷 Dental Preset
                    </button>
                    <button 
                      onClick={() => {
                        const list = leads.filter(l => l.category.toLowerCase().includes('restaurant') || l.category.toLowerCase().includes('dine'));
                        setQueuedLeads(list.length > 0 ? list : leads);
                        setActiveQueueIndex(0);
                        if (list.length > 0) setTargetLead(list[0]);
                        addAuditLog(`🧬 [QUEUE] Loaded Diners & Restaurants Preset Queue (${list.length} leads).`);
                      }}
                      className="flex-1 py-1 bg-black border border-white/5 text-[8px] text-slate-400 rounded hover:text-white transition font-mono uppercase"
                    >
                      🍔 Diner Preset
                    </button>
                    <button 
                      onClick={() => {
                        setQueuedLeads(leads);
                        setActiveQueueIndex(0);
                        setTargetLead(leads[0]);
                        addAuditLog(`🧬 [QUEUE] Reset dialer queue to show all standard synchronized Map leads.`);
                      }}
                      className="flex-1 py-1 bg-black border border-white/5 text-[8px] text-slate-400 rounded hover:text-white transition font-mono uppercase"
                    >
                      🔄 Reset All
                    </button>
                  </div>

                  {/* Upcoming list display (staggered) */}
                  <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                    <p className="text-[8px] text-slate-500 uppercase tracking-widest font-mono">Current Sequence List Lineup</p>
                    {(queuedLeads.length > 0 ? queuedLeads : leads).map((l, i) => (
                      <div 
                        key={l.id} 
                        onClick={() => {
                          setActiveQueueIndex(i);
                          setTargetLead(l);
                        }}
                        className={`p-2 rounded-lg text-[10px] font-mono flex items-center justify-between cursor-pointer transition ${
                          i === activeQueueIndex 
                            ? 'bg-[#DAA520]/10 border border-[#DAA520]/20 text-white font-bold' 
                            : 'bg-black/20 border border-white/5 text-slate-400 hover:text-white hover:bg-black/40'
                        }`}
                      >
                        <span className="truncate max-w-[150px]">{l.name}</span>
                        <span className="text-[9px] text-[#DAA520]">{l.leadQualityScore || 85}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ========================================================== */}
        {/* TAB 3: PERFORMANCE AUDIT & COACHING                        */}
        {/* ========================================================== */}
        {activeWorkspace === 'coaching_vault' && (
          <div className="space-y-6 text-left">
            
            {lastCallResult ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Visual Radar Core Score Panel (Module 8) */}
                <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-6 space-y-6">
                  
                  {coachReportCard ? (
                    <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3 text-center mb-2">
                      <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest font-mono">
                        🤖 DEEP NLP AI AUDIT ACTIVE
                      </p>
                      <p className="text-[9px] text-slate-400 font-mono mt-0.5 leading-relaxed">
                        These scores were generated in real-time by analyzing your dialogue with Gemini.
                      </p>
                    </div>
                  ) : (
                    <div className="bg-slate-950/80 border border-white/5 rounded-xl p-3 text-center mb-2 space-y-2">
                      <p className="text-[9px] text-slate-400 font-mono uppercase tracking-widest">
                        NLP Audit Offline
                      </p>
                      <button
                        onClick={() => handleFetchCoachReportCard(callLog)}
                        disabled={isCoachLoading}
                        className="w-full py-1.5 bg-[#DAA520] hover:bg-[#DAA520]/80 disabled:opacity-50 text-black font-mono font-bold text-[9px] uppercase rounded transition cursor-pointer"
                      >
                        {isCoachLoading ? '🧬 Parsing dialogue NLP...' : '🔮 Run Live Gemini NLP Audit'}
                      </button>
                    </div>
                  )}

                  <div className="text-center space-y-1">
                    <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">OVERALL DISCIPLINE SCORE</p>
                    <div className="text-4xl font-black text-[#DAA520] font-mono tracking-tight flex items-center justify-center gap-1">
                      {coachReportCard ? Math.round((coachReportCard.confidence + coachReportCard.communication + coachReportCard.listening + coachReportCard.questionQuality + coachReportCard.objectionHandling + coachReportCard.closing + coachReportCard.professionalism) / 7) : lastCallResult.performance.overall}%
                      <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-bold uppercase">
                        {(coachReportCard ? Math.round((coachReportCard.confidence + coachReportCard.communication + coachReportCard.listening + coachReportCard.questionQuality + coachReportCard.objectionHandling + coachReportCard.closing + coachReportCard.professionalism) / 7) : lastCallResult.performance.overall) >= 80 ? 'ELITE' : 'GROWING'}
                      </span>
                    </div>
                  </div>

                  {/* 13 Core discipline bar sliders (Module 8) */}
                  <div className="space-y-3 font-mono text-[10px]">
                    
                    <div>
                      <div className="flex justify-between text-slate-400 mb-0.5 uppercase font-bold">
                        <span>Confidence & Energy</span>
                        <span>{coachReportCard ? coachReportCard.confidence : lastCallResult.performance.confidence}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-black rounded-full overflow-hidden border border-white/5">
                        <div className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full" style={{ width: `${coachReportCard ? coachReportCard.confidence : lastCallResult.performance.confidence}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-400 mb-0.5 uppercase font-bold">
                        <span>Communication Pitch</span>
                        <span>{coachReportCard ? coachReportCard.communication : lastCallResult.performance.communication}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-black rounded-full overflow-hidden border border-white/5">
                        <div className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full" style={{ width: `${coachReportCard ? coachReportCard.communication : lastCallResult.performance.communication}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-400 mb-0.5 uppercase font-bold">
                        <span>Active Listening</span>
                        <span>{coachReportCard ? coachReportCard.listening : lastCallResult.performance.listening}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-black rounded-full overflow-hidden border border-white/5">
                        <div className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full" style={{ width: `${coachReportCard ? coachReportCard.listening : lastCallResult.performance.listening}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-400 mb-0.5 uppercase font-bold">
                        <span>Professionalism</span>
                        <span>{coachReportCard ? coachReportCard.professionalism : lastCallResult.performance.professionalism}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-black rounded-full overflow-hidden border border-white/5">
                        <div className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full" style={{ width: `${coachReportCard ? coachReportCard.professionalism : lastCallResult.performance.professionalism}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-400 mb-0.5 uppercase font-bold">
                        <span>Discovery Questions</span>
                        <span>{coachReportCard ? coachReportCard.questionQuality : lastCallResult.performance.discovery}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-black rounded-full overflow-hidden border border-white/5">
                        <div className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full" style={{ width: `${coachReportCard ? coachReportCard.questionQuality : lastCallResult.performance.discovery}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-400 mb-0.5 uppercase font-bold">
                        <span>Objection Handling</span>
                        <span>{coachReportCard ? coachReportCard.objectionHandling : lastCallResult.performance.objectionHandling}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-black rounded-full overflow-hidden border border-white/5">
                        <div className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full" style={{ width: `${coachReportCard ? coachReportCard.objectionHandling : lastCallResult.performance.objectionHandling}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-400 mb-0.5 uppercase font-bold">
                        <span>Negotiation Strategy</span>
                        <span>{lastCallResult.performance.negotiation}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-black rounded-full overflow-hidden border border-white/5">
                        <div className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full" style={{ width: `${lastCallResult.performance.negotiation}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-400 mb-0.5 uppercase font-bold">
                        <span>Closing Skills</span>
                        <span>{coachReportCard ? coachReportCard.closing : lastCallResult.performance.closing}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-black rounded-full overflow-hidden border border-white/5">
                        <div className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full" style={{ width: `${coachReportCard ? coachReportCard.closing : lastCallResult.performance.closing}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-400 mb-0.5 uppercase font-bold">
                        <span>Empathy & Connection</span>
                        <span>{lastCallResult.performance.empathy}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-black rounded-full overflow-hidden border border-white/5">
                        <div className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full" style={{ width: `${lastCallResult.performance.empathy}%` }} />
                      </div>
                    </div>

                  </div>
                </div>

                {/* AI Coaching Tips & Direct Recommendations (Module 9, 10) */}
                <div className="lg:col-span-2 space-y-6">
                  
                  {/* Practical Coaching report (Module 9) */}
                  <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-5 space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-widest font-mono text-[#DAA520] flex items-center gap-1.5">
                      <Cpu className="w-4 h-4 text-[#DAA520]" />
                      AI COACHING FEEDBACK REPORT
                    </h3>

                    <div className="space-y-3 font-mono text-xs">
                      {(coachReportCard ? coachReportCard.improvementSuggestions : lastCallResult.coachingTips).map((tip, idx) => (
                        <div key={idx} className="bg-black/40 border border-white/5 p-3 rounded-xl flex items-start gap-2.5">
                          {idx === 1 ? (
                            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          )}
                          <p className="text-slate-200">{tip}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Follow-up Campaign Sequencer (Module 10) */}
                  <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-5 space-y-4">
                    <div>
                      <h3 className="text-xs font-black uppercase tracking-widest font-mono text-cyan-400">
                        ✉️ AI AUTOMATED FOLLOW-UP CAMPAIGN
                      </h3>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase">
                        USER APPROVAL REQUIRED BEFORE SENDING AUTOMATIONS
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      {/* WhatsApp Box */}
                      <div className="bg-black/50 p-4 border border-white/5 rounded-xl space-y-3 font-mono text-xs flex flex-col justify-between">
                        <div>
                          <span className="text-[#DAA520] font-bold text-[9px] uppercase">WhatsApp Pitch</span>
                          <p className="text-slate-300 mt-1.5 line-clamp-4 text-[11px] leading-relaxed">
                            {lastCallResult.followUpKit.whatsapp}
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(lastCallResult.followUpKit.whatsapp);
                            alert("Copied WhatsApp draft! Send now to target client.");
                          }}
                          className="w-full py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 rounded font-bold uppercase text-[9px] transition cursor-pointer"
                        >
                          Approve & Copy Draft
                        </button>
                      </div>

                      {/* Email Box */}
                      <div className="bg-black/50 p-4 border border-white/5 rounded-xl space-y-3 font-mono text-xs flex flex-col justify-between">
                        <div>
                          <span className="text-[#DAA520] font-bold text-[9px] uppercase">Email Pitch</span>
                          <p className="text-slate-300 mt-1.5 line-clamp-4 text-[11px] leading-relaxed">
                            {lastCallResult.followUpKit.email}
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(lastCallResult.followUpKit.email);
                            alert("Copied Email proposal draft! Send to client inbox now.");
                          }}
                          className="w-full py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 rounded font-bold uppercase text-[9px] transition cursor-pointer"
                        >
                          Approve & Copy Email
                        </button>
                      </div>

                    </div>
                  </div>

                </div>
              </div>
            ) : (
              <div className="bg-slate-900/30 border border-white/10 rounded-2xl p-8 text-center py-16 space-y-3">
                <AlertTriangle className="w-8 h-8 text-slate-500 mx-auto" />
                <p className="text-slate-400 text-xs font-mono">
                  No active performance records loaded. Please complete a practice call in the Simulated Call Arena to generate feedback metrics.
                </p>
              </div>
            )}

            {/* V3 Additions: Objection Predictor & Follow-up Scheduler (Module 15) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 text-left">
              
              {/* AI Objection Predictor & Closing Coach Playground */}
              <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-6 space-y-5">
                <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                  <Zap className="w-5 h-5 text-red-400" />
                  <div>
                    <h3 className="text-sm font-black uppercase font-mono tracking-wide text-white">
                      AI OBJECTION PREDICTOR & PLAYGROUND
                    </h3>
                    <p className="text-[10px] text-slate-400 font-mono">Anticipate pushbacks & rehearse counter-tactics</p>
                  </div>
                </div>

                <div className="space-y-4 text-xs font-mono">
                  <div>
                    <label className="block text-[9px] uppercase text-slate-500 mb-1">Select Target Prospect</label>
                    <select 
                      value={playgroundLead?.id || ''} 
                      onChange={(e) => {
                        const selected = leads.find(l => l.id === e.target.value);
                        if (selected) setPlaygroundLead(selected);
                      }}
                      className="w-full bg-black border border-white/10 text-white rounded-lg p-2"
                    >
                      {leads.map(l => (
                        <option key={l.id} value={l.id}>{l.name} ({l.category})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] uppercase text-slate-500 mb-1">Predicted Objection Type</label>
                    <select 
                      value={playgroundObjection} 
                      onChange={(e) => setPlaygroundObjection(e.target.value)}
                      className="w-full bg-black border border-white/10 text-white rounded-lg p-2"
                    >
                      <option value="no_budget">No Budget / Price is too high</option>
                      <option value="already_have_site">We already have an active website</option>
                      <option value="not_interested">Not interested in marketing services</option>
                      <option value="send_email_instead">Just send me an email, too busy</option>
                    </select>
                  </div>

                  <button 
                    onClick={() => {
                      setIsPlaygroundLoading(true);
                      setTimeout(() => {
                        setIsPlaygroundLoading(false);
                        const tactics: Record<string, string> = {
                          no_budget: `🚨 [AI Closing Coach Counter-Strategy]
• Core Angle: "We aren't a cost, we are a margin expansion asset."
• Talk Track Script: "I completely understand budget constraints. However, our beta pricing of Rs. 45,000 is fully subsidized if we capture just 2 high-ticket clients for you in month one. Let's do a zero-risk 14-day trial."
• Psychological Trigger: Loss Aversion (show them the cost of doing nothing).`,
                          already_have_site: `🚨 [AI Closing Coach Counter-Strategy]
• Core Angle: "A beautiful brochure is useless if it's invisible on mobile."
• Talk Track Script: "That's fantastic that you have a site! My NLP analyzer noticed it takes 5.8 seconds to load on mobile, which loses 50% of Lahore's 4G traffic. Let's patch just your mobile speed for free, then talk."
• Psychological Trigger: Technical Authority & Reciprocity.`,
                          not_interested: `🚨 [AI Closing Coach Counter-Strategy]
• Core Angle: "We don't pitch ads. We solve patient leakage."
• Talk Track Script: "Fair enough! Most doctors say that until they see their competitors running 35 localized Google Ads daily. I've prepared a 3-minute video analysis of where your patient leads are currently going."
• Psychological Trigger: FOMO (Fear Of Missing Out) & competitor comparison.`,
                          send_email_instead: `🚨 [AI Closing Coach Counter-Strategy]
• Core Angle: "Emails get lost in spam. Live reviews take 90 seconds."
• Talk Track Script: "Will do! But honestly, looking at your Google Maps reviews, you have 4 negative comments unanswered. This ruins your local SEO rank. I can teach you the 1-click answer rule right now."
• Psychological Trigger: Urgent Social Proof Repair.`
                        };
                        setPlaygroundCoachingOutput(tactics[playgroundObjection] || "Strategy formulated successfully.");
                        addAuditLog(`🔮 [OBJECTION PREDICTOR] Ran closing strategy simulation for objection: '${playgroundObjection}'`);
                      }, 1000);
                    }}
                    disabled={isPlaygroundLoading}
                    className="w-full py-2.5 bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-400 font-bold uppercase rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isPlaygroundLoading ? 'Generating Counter-Strategy...' : 'Analyze Objection & Generate Script'}
                  </button>

                  {playgroundCoachingOutput && (
                    <div className="bg-black/60 border border-white/5 p-4 rounded-xl text-xs text-slate-300 leading-relaxed whitespace-pre-line font-mono border-l-2 border-red-500">
                      {playgroundCoachingOutput}
                    </div>
                  )}
                </div>
              </div>

              {/* AI Follow-up & Meeting Scheduler */}
              <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-6 space-y-5">
                <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                  <Calendar className="w-5 h-5 text-cyan-400" />
                  <div>
                    <h3 className="text-sm font-black uppercase font-mono tracking-wide text-white">
                      AI FOLLOW-UP & MEETING SCHEDULER
                    </h3>
                    <p className="text-[10px] text-slate-400 font-mono">Book demos & schedule CRM follow-up pipelines</p>
                  </div>
                </div>

                <div className="space-y-4 text-xs font-mono">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] uppercase text-slate-500 mb-1">Prospect Name</label>
                      <input 
                        type="text" 
                        value={scheduleClientName}
                        onChange={(e) => setScheduleClientName(e.target.value)}
                        placeholder="e.g. Faisal Dental Clinic"
                        className="w-full bg-black border border-white/10 text-white rounded-lg p-2"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase text-slate-500 mb-1">Meeting Channel</label>
                      <select 
                        value={scheduleChannel} 
                        onChange={(e) => setScheduleChannel(e.target.value)}
                        className="w-full bg-black border border-white/10 text-white rounded-lg p-2"
                      >
                        <option value="WhatsApp Call">WhatsApp Audio Call</option>
                        <option value="Zoom Meeting">Zoom Demo Share</option>
                        <option value="In-Person Lahore">In-Person Office Lahore</option>
                        <option value="Standard Mobile">Direct Phone Call</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] uppercase text-slate-500 mb-1">Schedule Date</label>
                      <input 
                        type="date" 
                        value={scheduleDate}
                        onChange={(e) => setScheduleDate(e.target.value)}
                        className="w-full bg-black border border-white/10 text-white rounded-lg p-2"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase text-slate-500 mb-1">Schedule Time</label>
                      <input 
                        type="time" 
                        value={scheduleTime}
                        onChange={(e) => setScheduleTime(e.target.value)}
                        className="w-full bg-black border border-white/10 text-white rounded-lg p-2"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] uppercase text-slate-500 mb-1">Agenda / Memo</label>
                    <input 
                      type="text" 
                      value={scheduleTitle}
                      onChange={(e) => setScheduleTitle(e.target.value)}
                      placeholder="e.g. Present mobile pitch & review live site latency metrics"
                      className="w-full bg-black border border-white/10 text-white rounded-lg p-2"
                    />
                  </div>

                  <button 
                    onClick={() => {
                      if (!scheduleClientName) return;
                      const newEvent = {
                        id: Math.random().toString(),
                        clientName: scheduleClientName,
                        eventTitle: scheduleTitle || 'B2B Demo Pitch',
                        date: scheduleDate,
                        time: scheduleTime,
                        channel: scheduleChannel
                      };
                      setScheduledEvents(prev => [...prev, newEvent]);
                      setTodayMeetings(prev => prev + 1);
                      addAuditLog(`📅 [SCHEDULER] Booked new sales meeting with "${scheduleClientName}" on ${scheduleDate} via ${scheduleChannel}.`);
                      setScheduleClientName('');
                      setScheduleTitle('');
                    }}
                    className="w-full py-2.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 font-bold uppercase rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Calendar className="w-4 h-4" />
                    Lock Scheduled Meeting Target
                  </button>

                  <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                    <p className="text-[9px] text-slate-500 uppercase tracking-widest">Active Scheduled Agenda Calendar</p>
                    {scheduledEvents.length === 0 ? (
                      <p className="text-[10px] text-slate-600 italic">No scheduled meetings for today yet.</p>
                    ) : (
                      scheduledEvents.map(ev => (
                        <div key={ev.id} className="bg-black/40 border border-white/5 p-2.5 rounded-lg flex items-center justify-between gap-2 text-[11px]">
                          <div className="space-y-0.5">
                            <p className="text-white font-bold">{ev.clientName}</p>
                            <p className="text-slate-400 text-[10px]">{ev.eventTitle} • <span className="text-cyan-400">{ev.channel}</span></p>
                          </div>
                          <div className="text-right font-mono text-[9px] text-slate-500 shrink-0">
                            <p>{ev.date}</p>
                            <p>{ev.time}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ========================================================== */}
        {/* TAB 4: SALES KIT & OBJECTION LIBRARY                       */}
        {/* ========================================================== */}
        {activeWorkspace === 'sales_kit' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
            
            {/* Column 1: Core AI Sales Kit (Module 4) */}
            <div className="lg:col-span-2 space-y-6">
              
              <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-6 space-y-5">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest font-mono text-[#DAA520]">
                    🌐 PRE-GENERATED B2B SALES KIT
                  </h3>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase">
                    COMPILING REAL DEMO ASSETS BEFORE CALLING REAL CLIENTS
                  </p>
                </div>

                {targetLead ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Demo Website Mockup Card */}
                    <div className="bg-black/50 border border-white/5 rounded-xl p-4 space-y-3 font-mono text-xs text-left">
                      <span className="text-cyan-400 text-[10px] font-bold uppercase tracking-wider">
                        Personalized Demo Site (Instant View)
                      </span>
                      <div className="aspect-video w-full bg-slate-950 border border-white/5 rounded-lg flex flex-col justify-between p-3 relative overflow-hidden">
                        <div className="absolute top-1 left-1 bg-emerald-500/10 text-emerald-400 text-[8px] px-1.5 rounded">
                          Live Active Mockup
                        </div>
                        <div className="text-center py-4">
                          <h4 className="text-white font-bold text-[10px] truncate">{targetLead.name}</h4>
                          <p className="text-[7.5px] text-slate-500 uppercase mt-0.5">Custom Appointment Booking Site</p>
                        </div>
                        <div className="flex justify-between items-center text-[7px] text-slate-400">
                          <span>https://leadhunter.pro/demo</span>
                          <span className="bg-cyan-500 text-black px-1 rounded uppercase font-bold">Redesign Ready</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => alert(`Launching interactive mock editing engine in AI Agency OS for: "${targetLead.name}"`)}
                        className="w-full py-1.5 bg-cyan-500 text-black font-bold uppercase text-[9px] rounded transition cursor-pointer"
                      >
                        Customize Layout
                      </button>
                    </div>

                    {/* PDF Proposal Generator */}
                    <div className="bg-black/50 border border-white/5 rounded-xl p-4 space-y-3 font-mono text-xs flex flex-col justify-between">
                      <div>
                        <span className="text-cyan-400 text-[10px] font-bold uppercase tracking-wider">
                          PDF Corporate Pitch & Contract Proposal
                        </span>
                        <p className="text-slate-400 text-[10.5px] leading-relaxed mt-2">
                          Includes estimated leaks audit, target package specs, ROI simulator tables, and final guarantee clause.
                        </p>
                      </div>
                      <button 
                        onClick={handleExportPDFProposal}
                        className="w-full py-1.5 bg-white/5 hover:bg-white/10 text-white border border-white/10 font-bold uppercase text-[9px] rounded transition cursor-pointer flex items-center justify-center gap-1"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Download PDF Proposal
                      </button>
                    </div>

                    {/* Pre-call Business Improvement Report */}
                    <div className="bg-black/50 border border-white/5 rounded-xl p-4 space-y-3 font-mono text-xs flex flex-col justify-between col-span-1 md:col-span-2">
                      <div>
                        <span className="text-cyan-400 text-[10px] font-bold uppercase tracking-wider">
                          Business Improvement Report
                        </span>
                        <div className="mt-2 space-y-1.5 text-[10px] text-slate-300">
                          <p>• <strong>SSL Vulnerability:</strong> Patient details are sent over non-encrypted channels. Massive liability.</p>
                          <p>• <strong>Load Friction:</strong> Mobile landing latency currently clocks at 4.5 seconds.</p>
                        </div>
                      </div>
                    </div>

                  </div>
                ) : (
                  <p className="text-slate-500 text-xs">Please load standard LeadHunter leads to compile personalized assets.</p>
                )}
              </div>

            </div>

            {/* Column 2: Objection Library (Module 6) */}
            <div className="space-y-6">
              
              <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-5 space-y-4">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest font-mono text-cyan-400">
                    🛡️ AI OBJECTION LIBRARY ({OBJECTIONS_LIBRARY.length} Cases mapped)
                  </h3>
                  <p className="text-[9px] text-slate-500 font-mono mt-0.5 uppercase">
                    UNDERSTAND BUYER PSYCHOLOGY INSTANTLY
                  </p>
                </div>

                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search objection topics..."
                    value={objectionSearch}
                    onChange={(e) => setObjectionSearch(e.target.value)}
                    className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 font-mono focus:outline-none"
                  />
                </div>

                <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                  {OBJECTIONS_LIBRARY.filter(obj => 
                    obj.title.toLowerCase().includes(objectionSearch.toLowerCase()) ||
                    obj.reason.toLowerCase().includes(objectionSearch.toLowerCase())
                  ).map((obj) => (
                    <div 
                      key={obj.id}
                      className="p-3.5 bg-black/40 border border-white/5 rounded-xl hover:border-white/10 transition space-y-2.5 font-mono text-xs"
                    >
                      <p className="font-bold text-[#DAA520]">{obj.title}</p>
                      
                      <div className="space-y-1.5 text-[10px] text-slate-400 leading-relaxed">
                        <p>
                          <strong>Reason:</strong> {obj.reason}
                        </p>
                        <p className="bg-white/5 p-2 rounded text-slate-200">
                          <strong>Response:</strong> "{obj.recommendedResponse}"
                        </p>
                        <p>
                          <strong>Psychology:</strong> {obj.psychology}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ========================================================== */}
        {/* TAB 5: ACADEMY & LEADERBOARDS                              */}
        {/* ========================================================== */}
        {activeWorkspace === 'academy_hub' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
            
            {/* Column 1: Daily Training Modules & Interactive Certification (Module 13) */}
            <div className="lg:col-span-2 space-y-6">
              
              <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-6 space-y-5">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest font-mono text-[#DAA520] flex items-center gap-1.5">
                    <GraduationCap className="w-5 h-5 text-[#DAA520]" />
                    AI SALES PERFORMANCE ACADEMY
                  </h3>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase">
                    DAILY INTERACTIVE TRAINING FOR ELITE CLOSER BADGES
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {ACADEMY_COURSES.map((course) => (
                    <div 
                      key={course.id}
                      onClick={() => {
                        setSelectedCourse(course);
                        setCourseQuizSelectedOption(null);
                        setQuizSubmitted(false);
                      }}
                      className={`p-4 rounded-xl border text-left cursor-pointer transition flex flex-col justify-between gap-3 ${
                        selectedCourse?.id === course.id 
                          ? 'bg-[#DAA520]/10 border-[#DAA520]/40' 
                          : 'bg-black/40 border-white/5 hover:border-white/15'
                      }`}
                    >
                      <div className="space-y-1">
                        <span className="text-[8px] bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded font-mono font-bold uppercase">
                          {course.category}
                        </span>
                        <h4 className="text-xs font-bold text-white leading-snug mt-1.5">{course.title}</h4>
                        <p className="text-[10px] text-slate-400 line-clamp-3 leading-relaxed mt-1">
                          {course.summary}
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-[9px] font-mono text-slate-500 border-t border-white/5 pt-2">
                        <span>⏱️ {course.duration}</span>
                        <span className="text-[#DAA520]">🏆 +{course.xp} XP</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Selected Lesson Interactive Quiz Platform (Module 13) */}
                {selectedCourse && (
                  <div className="p-5 bg-black/60 border border-white/5 rounded-2xl space-y-4 font-mono text-xs text-left">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-white uppercase text-xs">
                        🎓 Course Challenge: {selectedCourse.title}
                      </h4>
                      <span className="text-[9px] bg-[#DAA520]/20 text-[#DAA520] px-2 py-0.5 rounded uppercase">
                        {selectedCourse.difficulty} Quiz
                      </span>
                    </div>

                    <div className="space-y-3">
                      <p className="text-slate-300 font-medium">
                        {selectedCourse.quiz.question}
                      </p>

                      <div className="space-y-2">
                        {selectedCourse.quiz.options.map((opt, idx) => (
                          <div 
                            key={idx}
                            onClick={() => {
                              if (!quizSubmitted) {
                                setCourseQuizSelectedOption(idx);
                              }
                            }}
                            className={`p-3 rounded-lg border text-left cursor-pointer transition text-[11px] ${
                              quizSubmitted 
                                ? idx === selectedCourse.quiz.correctAnswer
                                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 font-bold'
                                  : courseQuizSelectedOption === idx
                                    ? 'bg-red-500/15 border-red-500/40 text-red-400'
                                    : 'bg-black/20 border-white/5 text-slate-500'
                                : courseQuizSelectedOption === idx
                                  ? 'bg-cyan-500/10 border-cyan-400'
                                  : 'bg-black/40 border-white/5 hover:border-white/10'
                            }`}
                          >
                            {opt}
                          </div>
                        ))}
                      </div>

                      {!quizSubmitted ? (
                        <button
                          disabled={courseQuizSelectedOption === null}
                          onClick={handleSubmitAcademyQuiz}
                          className="w-full py-2 bg-cyan-500 disabled:bg-white/5 text-black font-bold uppercase text-[10px] rounded transition cursor-pointer"
                        >
                          Submit Answer
                        </button>
                      ) : (
                        <div className="p-3.5 bg-slate-900 rounded-xl space-y-2">
                          <p className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                            {courseQuizSelectedOption === selectedCourse.quiz.correctAnswer ? (
                              <span className="text-emerald-400">✓ Correct Answer!</span>
                            ) : (
                              <span className="text-red-400">✗ Incorrect Attempt</span>
                            )}
                          </p>
                          <p className="text-[10px] text-slate-400 leading-relaxed">
                            {selectedCourse.quiz.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Founder Clone Trainer Panel (Module 14 - Founder Mode Only) */}
              {currentUser?.email?.toLowerCase() === 'szsolutions254@gmail.com' && (
                <div className="bg-gradient-to-br from-amber-950/20 to-black border-2 border-amber-500/30 rounded-2xl p-5 text-left space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
                    <div>
                      <h3 className="text-xs font-black uppercase tracking-widest font-mono text-amber-500 flex items-center gap-1.5">
                        <Shield className="w-4 h-4 text-amber-500 animate-pulse" />
                        👑 FOUNDER CLONE TRAINER
                      </h3>
                      <p className="text-[9px] text-slate-400 font-mono uppercase mt-0.5">
                        REUSABLE FOUNDER METHODOLOGY FOR SALES REPRESENTATIVES
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 text-xs font-mono">
                        <span className="text-slate-400 text-[10px]">Methodology Active:</span>
                        <input
                          type="checkbox"
                          checked={founderMethodologyActive}
                          onChange={(e) => setFounderMethodologyActive(e.target.checked)}
                          className="w-4 h-4 rounded border-amber-500/40 text-amber-500 accent-amber-500"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-black/60 p-4 border border-white/5 rounded-xl space-y-2.5 font-mono text-xs">
                      <p className="font-bold text-white uppercase tracking-wider">Provenance Metrics:</p>
                      <div className="space-y-1 text-[10px] text-slate-300">
                        <p>• <strong>Tone of voice:</strong> Soft pattern interrupts</p>
                        <p>• <strong>Speaking cadence:</strong> {founderVoiceSpeedMultiplier}x rate multiplier</p>
                        <p>• <strong>Closing anchor:</strong> Redesign bundles with SSL hosting</p>
                      </div>
                      <div className="pt-2">
                        <p className="text-[9px] text-slate-500">Cadence Tuning Slider:</p>
                        <input
                          type="range"
                          min="0.8"
                          max="1.5"
                          step="0.05"
                          value={founderVoiceSpeedMultiplier}
                          onChange={(e) => setFounderVoiceSpeedMultiplier(parseFloat(e.target.value))}
                          className="w-full accent-[#DAA520]"
                        />
                      </div>
                    </div>

                    <div className="bg-black/60 p-4 border border-white/5 rounded-xl space-y-2.5 font-mono text-[10px]">
                      <p className="font-bold text-white uppercase tracking-wider text-xs">Proven recordings feed:</p>
                      <div className="space-y-1.5">
                        {founderCallRecordings.map((rec) => (
                          <div key={rec.id} className="p-2 bg-white/5 border border-white/5 rounded">
                            <p className="font-bold text-white">{rec.name}</p>
                            <p className="text-slate-500 text-[9px] mt-0.5">{rec.date} • {rec.duration}</p>
                            <p className="text-[#DAA520] text-[9.5px] mt-1 leading-relaxed italic">"{rec.analysis}"</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Column 2: Leaderboards & Manager Reports (Module 12 & 16) */}
            <div className="space-y-6">
              
              <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-widest font-mono text-cyan-400 flex items-center gap-1.5">
                    <Trophy className="w-4 h-4 text-cyan-400" />
                    AI AGENT LEADERBOARD
                  </h3>
                  <span className="text-[10px] bg-white/5 text-slate-400 px-2.5 py-0.5 rounded font-mono font-bold uppercase">
                    Weekly
                  </span>
                </div>

                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {LEADERBOARD_REPS.map((rep, idx) => (
                    <div 
                      key={idx}
                      className="p-3 bg-black/40 border border-white/5 rounded-xl flex items-center justify-between font-mono text-xs"
                    >
                      <div className="space-y-0.5 text-left">
                        <p className="font-bold text-white">
                          #{idx + 1} {rep.name}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {rep.deals} Deals Won • {rep.rate} Close Rate
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="font-black text-emerald-400">
                          Rs. {rep.revenue.toLocaleString()}
                        </p>
                        <p className="text-[9px] text-slate-500 uppercase">
                          Revenue Yield
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Sales Manager report (Module 16) */}
              <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-5 text-left space-y-3 font-mono text-xs">
                <h4 className="text-xs font-bold text-[#DAA520] uppercase tracking-widest">
                  AI SALES MANAGER LOG
                </h4>
                <div className="space-y-2 text-[10px] text-slate-300">
                  <p className="bg-white/5 p-2 rounded">
                    <strong>Weekly Bonus candidate:</strong> Sajid M. is top closer candidate with 34% conversions.
                  </p>
                  <p className="bg-white/5 p-2 rounded">
                    <strong>Training recommend:</strong> Bilal A. missed 3 key booking upsell pitches; assign Objections Course.
                  </p>
                </div>
              </div>

            </div>
          </div>
        )}

      </div>

    </div>
  );
}

// Minimal local fallback icons to prevent imports errors
function FacebookIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}
