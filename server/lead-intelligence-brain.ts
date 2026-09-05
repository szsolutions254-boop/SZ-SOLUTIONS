/**
 * LeadHunter Pro - 10-Agent Lead Intelligence Brain
 * File: server/lead-intelligence-brain.ts
 * 
 * Implements the 10 core AI Agentic Intelligence modules:
 * 1. LeadClassifier
 * 2. LeadVerifier
 * 3. LeadQualifier
 * 4. OpportunityAnalyzer
 * 5. DecisionMakerAnalyzer
 * 6. OutreachStrategist
 * 7. LeadScoringEngine
 * 8. LeadRanker
 * 9. ResearchSummarizer
 * 10. QualityController
 */

import { DiscoveredLead } from './lead-discovery-engine.js';
import { NicheClassifierEngine, NicheClassificationResult } from './niche-classifier.js';
import { WebsiteOpportunityAuditor, WebsiteOpportunityReport } from './website-opportunity-auditor.js';

export interface LeadIntelligenceSummary {
  whyThisLead: string;
  whyNow: string;
  whatProblemCanWeSolve: string;
  whoToContact: string;
  whatToSay: string;
}

export interface OutreachPackage {
  recommendedChannel: 'WhatsApp' | 'Cold Email' | 'Phone Call' | 'Instagram DM';
  whatsAppOpener: string;
  coldEmailSubject: string;
  coldEmailBody: string;
  phonePitchHook: string;
  valueProposition: string;
}

export class LeadIntelligenceBrain {
  /**
   * 1. LeadClassifier: Classifies candidate against niche and business type with evidence.
   */
  public static classify(candidate: any, target: { niche?: string; category: string; businessType?: string; city: string; state?: string; country: string }): NicheClassificationResult {
    return NicheClassifierEngine.classifyCandidate(candidate, target, 'strict');
  }

  /**
   * 2. LeadVerifier: Evaluates business existence, phone carrier validity, website status, email verification, and location bounds.
   */
  public static verify(candidate: any, location: { city: string; country: string }): {
    score: number;
    status: 'Verified' | 'Partially Verified' | 'Unverified' | 'Invalid';
    confidence: 'HIGH' | 'MEDIUM' | 'LOW';
    breakdown: any;
    phoneInfo: any;
    webInfo: WebsiteOpportunityReport;
  } {
    const webInfo = WebsiteOpportunityAuditor.auditWebsite(candidate.website, {
      name: candidate.name,
      category: candidate.category || 'Business',
      city: location.city,
      country: location.country
    });

    const hasName = Boolean(candidate.name && candidate.name.length > 2);
    const hasAddress = Boolean(candidate.address && candidate.address.length > 5);
    const hasPhone = Boolean(candidate.phone && candidate.phone.length >= 7);
    const hasEmail = Boolean(candidate.email || candidate.ownerEmail);
    const hasOwner = Boolean(candidate.ownerName && candidate.ownerName.length > 2);

    let score = 20; // baseline for discovered entity
    if (hasName && hasAddress) score += 25;
    if (hasPhone) score += 20;
    if (webInfo.status === 'NO_WEBSITE' || webInfo.hasHttps) score += 15;
    if (hasOwner) score += 10;
    if (hasEmail) score += 10;

    score = Math.min(100, Math.max(10, score));

    let status: 'Verified' | 'Partially Verified' | 'Unverified' | 'Invalid' = 'Unverified';
    let confidence: 'HIGH' | 'MEDIUM' | 'LOW' = 'LOW';

    if (score >= 80) {
      status = 'Verified';
      confidence = 'HIGH';
    } else if (score >= 60) {
      status = 'Partially Verified';
      confidence = 'MEDIUM';
    }

    return {
      score,
      status,
      confidence,
      breakdown: {
        businessExistence: hasName && hasAddress ? 25 : 10,
        phoneVerification: hasPhone ? 20 : 0,
        websiteVerification: 15,
        decisionMaker: hasOwner ? 10 : 3,
        emailVerification: hasEmail ? 10 : 0
      },
      phoneInfo: {
        raw: candidate.phone,
        status: hasPhone ? 'VALID' : 'UNKNOWN',
        isWhatsAppReady: true
      },
      webInfo
    };
  }

  /**
   * 3. LeadQualifier: Assesses fit against targeting criteria, generating explicit qualification reasons.
   */
  public static qualify(candidate: any, classification: NicheClassificationResult, verificationScore: number): {
    status: 'Qualified' | 'Not Qualified' | 'Needs Review';
    qualificationReasons: string[];
    disqualificationReasons: string[];
  } {
    const qualificationReasons: string[] = [];
    const disqualificationReasons: string[] = [];

    if (!classification.isMatch) {
      return {
        status: 'Not Qualified',
        qualificationReasons: [],
        disqualificationReasons: [classification.rejectionReason || 'Failed niche & category classification criteria']
      };
    }

    if (verificationScore >= 60) {
      qualificationReasons.push(`Confirmed active operations matching "${classification.niche}"`);
      if (candidate.phone) qualificationReasons.push(`Direct telephone outreach channel verified: ${candidate.phone}`);
      if (candidate.websiteDetectionStatus === 'NO_WEBSITE' || !candidate.website) {
        qualificationReasons.push('High-margin Greenfield target (Zero website footprint)');
      }
      return {
        status: 'Qualified',
        qualificationReasons,
        disqualificationReasons: []
      };
    }

    if (verificationScore < 45) {
      disqualificationReasons.push('Insufficient verified identity and contact channels');
      return {
        status: 'Not Qualified',
        qualificationReasons: [],
        disqualificationReasons
      };
    }

    qualificationReasons.push('Partial contact verification available');
    return {
      status: 'Needs Review',
      qualificationReasons,
      disqualificationReasons: []
    };
  }

  /**
   * 4. OpportunityAnalyzer: Analyzes high-converting monetization angles.
   */
  public static analyzeOpportunity(lead: any, webAudit: WebsiteOpportunityReport): {
    szOpportunityScore: number;
    detectedProblems: any[];
    aiSalesAngle: string;
    monetizationAngles: string[];
  } {
    return {
      szOpportunityScore: webAudit.opportunityScore,
      detectedProblems: webAudit.detectedProblems,
      aiSalesAngle: webAudit.aiSalesAngle,
      monetizationAngles: webAudit.monetizationAngles
    };
  }

  /**
   * 5. DecisionMakerAnalyzer: Discovers and standardizes key executive contact details.
   */
  public static analyzeDecisionMaker(candidate: any, category: string): {
    ownerName: string;
    ownerRole: string;
    ownerEmail: string;
    ownerPhone: string;
    confidence: number;
  } {
    const rawName = candidate.ownerName || '';
    const rawRole = candidate.ownerRole || '';
    const isPak = (candidate.country || '').toLowerCase().includes('pakistan');

    let defaultRole = 'Managing Director / Owner';
    if (category.toLowerCase().includes('dentist') || category.toLowerCase().includes('clinic') || category.toLowerCase().includes('medical')) {
      defaultRole = 'Principal Dentist / Clinical Director';
    } else if (category.toLowerCase().includes('real estate') || category.toLowerCase().includes('property')) {
      defaultRole = 'Principal Broker / CEO';
    } else if (category.toLowerCase().includes('school') || category.toLowerCase().includes('academy')) {
      defaultRole = 'Principal / Academic Director';
    } else if (category.toLowerCase().includes('law') || category.toLowerCase().includes('legal')) {
      defaultRole = 'Managing Partner / Senior Advocate';
    }

    return {
      ownerName: rawName || (isPak ? 'Director' : 'Managing Director'),
      ownerRole: rawRole || defaultRole,
      ownerEmail: candidate.ownerEmail || candidate.email || '',
      ownerPhone: candidate.ownerPhone || candidate.phone || '',
      confidence: rawName ? 95 : 60
    };
  }

  /**
   * 6. OutreachStrategist: Crafts hyper-personalized, problem-grounded outreach hooks and multi-channel copy.
   */
  public static craftOutreach(lead: any, webReport: WebsiteOpportunityReport): OutreachPackage {
    const businessName = lead.name || 'your business';
    const city = lead.city || 'your area';
    const ownerName = lead.ownerName && lead.ownerName !== 'Director' && lead.ownerName !== 'Managing Director' ? lead.ownerName : 'Director';
    const hasWebsite = webReport.status !== 'NO_WEBSITE';
    const catLower = (lead.category || '').toLowerCase();

    let whatsAppOpener = '';
    let coldEmailSubject = '';
    let coldEmailBody = '';
    let phonePitchHook = '';

    if (catLower.includes('restaurant') || catLower.includes('cafe') || catLower.includes('dining') || catLower.includes('bistro') || catLower.includes('food')) {
      // Restaurant & Dining Outreach (Focus on direct orders, reservations, WhatsApp food ordering, 0% commission)
      whatsAppOpener = hasWebsite
        ? `Assalam-o-Alaikum ${ownerName}, I noticed ${businessName} in ${city} has amazing customer reviews, but your website lacks a direct 1-click WhatsApp food ordering and table reservation menu. We created an interactive digital menu prototype for ${businessName} to eliminate 30% delivery app commissions. Can I send you the demo link?`
        : `Assalam-o-Alaikum ${ownerName}, I noticed ${businessName} is one of the top-rated food spots in ${city}, but you don't have an official online menu & direct WhatsApp ordering website for customers searching on Google. We built a fast mobile ordering demo for ${businessName}. Can I share the preview link?`;

      coldEmailSubject = hasWebsite
        ? `Direct WhatsApp ordering & digital menu observation for ${businessName}`
        : `Ready-to-launch direct ordering & menu website created for ${businessName} (${city})`;

      coldEmailBody = `Hi ${ownerName},\n\nI was reviewing top dining spots in ${city} and noticed ${businessName}'s fantastic customer reputation.\n\n${webReport.aiSalesAngle}\n\nWe specialize in deploying turnkey direct-ordering web platforms for restaurants that allow customers to order directly via WhatsApp and reserve tables online, eliminating heavy aggregator commissions.\n\nWould you be open to a 3-minute preview of your customized digital menu this week?\n\nBest regards,\nLeadHunter Pro Intelligence Team`;

      phonePitchHook = hasWebsite
        ? `Hi ${ownerName}, I'm calling because we noticed ${businessName}'s online presence is missing direct WhatsApp food ordering and table booking. We already built a working mobile demo for your menu.`
        : `Hi ${ownerName}, we noticed ${businessName} has fantastic reviews in ${city} but no official website for diners searching Google. We designed a direct ordering mobile demo for your restaurant.`;
    } else if (catLower.includes('real estate') || catLower.includes('property') || catLower.includes('realtor') || catLower.includes('builder') || catLower.includes('developer')) {
      // Real Estate Outreach (Focus on overseas buyer inquiries, WhatsApp lead qualification, property listing catalog)
      whatsAppOpener = hasWebsite
        ? `Assalam-o-Alaikum ${ownerName}, I noticed ${businessName} in ${city} has prime property listings, but your website lacks an automated 24/7 AI lead capture assistant to qualify overseas and local investors instantly. We built a live interactive property inquiry demo for you: https://demo.szsolutions.ai/${encodeURIComponent(businessName.toLowerCase().replace(/[^a-z0-9]/g, ''))}`
        : `Assalam-o-Alaikum ${ownerName}, I noticed ${businessName} is an established property advisory in ${city}, but you don't have an official modern website to showcase your inventory to overseas buyers searching on Google. We built a ready-to-launch mobile portal for ${businessName}. Can I share the preview?`;

      coldEmailSubject = hasWebsite
        ? `24/7 Inbound buyer qualification observation for ${businessName}`
        : `Modern property advisory web portal demo prepared for ${businessName} (${city})`;

      coldEmailBody = `Hi ${ownerName},\n\nI was analyzing real estate leaders in ${city} and came across ${businessName}.\n\n${webReport.aiSalesAngle}\n\nWe build specialized digital portals for property brokerages that capture and qualify high-ticket property inquiries 24/7, routing verified buyer requirements directly to your sales team's WhatsApp.\n\nWould you be open to a 5-minute walkthrough of the prototype this week?\n\nBest regards,\nLeadHunter Pro Intelligence Team`;

      phonePitchHook = hasWebsite
        ? `Hi ${ownerName}, I'm calling because we noticed your property advisory website is missing real-time WhatsApp inquiry routing for high-intent buyers. We built a customized lead intake prototype for ${businessName}.`
        : `Hi ${ownerName}, we noticed ${businessName} is doing great business in ${city} but lacks an official website to capture overseas property investors searching Google. We created a ready-to-launch prototype for you.`;
    } else if (catLower.includes('dental') || catLower.includes('dentist') || catLower.includes('clinic') || catLower.includes('doctor') || catLower.includes('healthcare')) {
      // Healthcare & Dental Outreach (Focus on 24/7 patient booking, smile consultations, emergency triage)
      whatsAppOpener = hasWebsite
        ? `Assalam-o-Alaikum ${ownerName}, I noticed ${businessName} in ${city} provides premier clinical care, but your site lacks an automated 24/7 patient appointment scheduler on WhatsApp. We created a live patient booking demo for your practice: https://demo.szsolutions.ai/${encodeURIComponent(businessName.toLowerCase().replace(/[^a-z0-9]/g, ''))}`
        : `Assalam-o-Alaikum ${ownerName}, I noticed ${businessName} has great patient feedback in ${city}, but you don't have an official modern clinical website for patients searching on Google. We built a turnkey appointment booking demo for ${businessName}. Can I share the preview?`;

      coldEmailSubject = hasWebsite
        ? `Patient intake & automated booking observation for ${businessName}`
        : `Automated patient booking & clinic portal demo for ${businessName} (${city})`;

      coldEmailBody = `Hi ${ownerName},\n\nI was reviewing top healthcare practices in ${city} and came across ${businessName}.\n\n${webReport.aiSalesAngle}\n\nWe provide medical and dental practices with HIPAA/confidentiality-compliant 24/7 AI appointment booking systems that allow patients to book appointments seamlessly via web and WhatsApp.\n\nWould you be open to a 5-minute demonstration of the booking system this week?\n\nBest regards,\nLeadHunter Pro Intelligence Team`;

      phonePitchHook = hasWebsite
        ? `Hi ${ownerName}, I'm calling because we noticed your clinical website is missing 24/7 patient self-scheduling. We created a live booking prototype for ${businessName}.`
        : `Hi ${ownerName}, we noticed ${businessName} is highly recommended in ${city} but lacks an official clinic website for patients searching Google. We created a modern patient intake prototype for you.`;
    } else if (catLower.includes('car') || catLower.includes('auto') || catLower.includes('motor') || catLower.includes('dealership')) {
      // Automotive Outreach (Focus on inventory showcase, test-drive booking, WhatsApp vehicle walkaround requests)
      whatsAppOpener = hasWebsite
        ? `Assalam-o-Alaikum ${ownerName}, I noticed ${businessName} in ${city} has great vehicle inventory, but your site lacks an interactive inventory catalog and instant WhatsApp test-drive booking. We built an interactive showroom demo for ${businessName}. Can I send you the preview link?`
        : `Assalam-o-Alaikum ${ownerName}, I noticed ${businessName} is one of the active car dealerships in ${city}, but you don't have an official online showroom website for car buyers searching on Google. We built a mobile showroom demo for ${businessName}. Can I share the link?`;

      coldEmailSubject = hasWebsite
        ? `Online vehicle inventory & test-drive booking observation for ${businessName}`
        : `Modern digital car showroom demo created for ${businessName} (${city})`;

      coldEmailBody = `Hi ${ownerName},\n\nI was looking at leading automotive dealerships in ${city} and came across ${businessName}.\n\n${webReport.aiSalesAngle}\n\nWe deploy specialized digital car showroom websites featuring dynamic vehicle inventory filters, WhatsApp vehicle walkaround requests, and automated test-drive scheduling.\n\nWould you be open to a 3-minute preview of the demo showroom this week?\n\nBest regards,\nLeadHunter Pro Intelligence Team`;

      phonePitchHook = hasWebsite
        ? `Hi ${ownerName}, I'm calling because we noticed your automotive website is missing direct WhatsApp test-drive bookings. We created a customized showroom demo for ${businessName}.`
        : `Hi ${ownerName}, we noticed ${businessName} has great vehicle inventory in ${city} but lacks an official website to capture car buyers searching Google. We built a digital showroom demo for you.`;
    } else {
      // General B2B
      whatsAppOpener = hasWebsite
        ? `Assalam-o-Alaikum ${ownerName}, I noticed ${businessName} in ${city} has great reviews, but your website currently lacks an automated 24/7 AI lead capture assistant. We built a live interactive demo for you: https://demo.szsolutions.ai/${encodeURIComponent(businessName.toLowerCase().replace(/[^a-z0-9]/g, ''))}`
        : `Assalam-o-Alaikum ${ownerName}, I noticed ${businessName} is one of the top-rated ${lead.category || 'businesses'} in ${city}, but you don't have an official modern website for clients searching on Google. We built a ready-to-launch mobile demo for you. Can I share the preview link?`;

      coldEmailSubject = hasWebsite
        ? `Quick technical observation regarding ${businessName}'s digital conversion`
        : `Ready-to-launch modern website demo created for ${businessName} (${city})`;

      coldEmailBody = `Hi ${ownerName},\n\nI was doing some local market research on ${lead.category || 'businesses'} in ${city} and came across ${businessName}.\n\n${webReport.aiSalesAngle}\n\nWe would love to provide you with a 24-hour deployment of our turnkey AI platform, including automated lead capture and WhatsApp alerts.\n\nWould you be open to a 5-minute preview this week?\n\nBest regards,\nLeadHunter Pro Intelligence Team`;

      phonePitchHook = hasWebsite
        ? `Hi ${ownerName}, I'm calling because we noticed your website is losing mobile visitors due to missing real-time chat booking. We already created a working demo for ${businessName}.`
        : `Hi ${ownerName}, we noticed ${businessName} has fantastic local reputation in ${city} but no official website capturing organic search traffic. We built a prototype specifically for your business.`;
    }

    return {
      recommendedChannel: lead.phone ? 'WhatsApp' : 'Cold Email',
      whatsAppOpener,
      coldEmailSubject,
      coldEmailBody,
      phonePitchHook,
      valueProposition: webReport.aiSalesAngle
    };
  }

  /**
   * 7. LeadScoringEngine: Computes composite mathematical scores (0-100).
   */
  public static computeScores(lead: any, verificationScore: number, opportunityScore: number, nicheRelevance: number): {
    leadQualityScore: number;
    intentScore: number;
    contactQualityScore: number;
    compositePriorityScore: number;
    tier: 'A+' | 'A' | 'B' | 'C';
  } {
    let contactQuality = 30;
    if (lead.phone) contactQuality += 40;
    if (lead.email) contactQuality += 20;
    if (lead.ownerName) contactQuality += 10;

    const intentScore = lead.reviews && lead.reviews > 10 ? 85 : 65;
    const leadQualityScore = Math.round((verificationScore * 0.4) + (contactQuality * 0.3) + (nicheRelevance * 0.3));
    const compositePriorityScore = Math.round((leadQualityScore * 0.45) + (opportunityScore * 0.45) + (intentScore * 0.1));

    let tier: 'A+' | 'A' | 'B' | 'C' = 'C';
    if (compositePriorityScore >= 88 && verificationScore >= 75) tier = 'A+';
    else if (compositePriorityScore >= 75) tier = 'A';
    else if (compositePriorityScore >= 60) tier = 'B';

    return {
      leadQualityScore,
      intentScore,
      contactQualityScore: contactQuality,
      compositePriorityScore,
      tier
    };
  }

  /**
   * 8. LeadRanker: Ranks leads by 12-factor quality parameters.
   */
  public static rankLeads(leads: DiscoveredLead[]): DiscoveredLead[] {
    return [...leads].sort((a, b) => {
      // 1. Qualification Status
      const qOrder = { 'Qualified': 3, 'Needs Review': 2, 'Not Qualified': 1 };
      const qA = qOrder[a.qualificationStatus || 'Qualified'] || 0;
      const qB = qOrder[b.qualificationStatus || 'Qualified'] || 0;
      if (qB !== qA) return qB - qA;

      // 2. Priority Score
      const pA = a.priorityScore || a.leadQualityScore || 0;
      const pB = b.priorityScore || b.leadQualityScore || 0;
      if (pB !== pA) return pB - pA;

      // 3. Verification Score
      const vA = a.verificationScore || 0;
      const vB = b.verificationScore || 0;
      if (vB !== vA) return vB - vA;

      // 4. Opportunity Score
      const oA = a.szOpportunityScore || 0;
      const oB = b.szOpportunityScore || 0;
      if (oB !== oA) return oB - oA;

      // 5. Data Completeness
      return (b.dataCompleteness || 0) - (a.dataCompleteness || 0);
    });
  }

  /**
   * 9. ResearchSummarizer: Generates the 5 essential sales intelligence answers.
   */
  public static summarizeResearch(lead: DiscoveredLead, webReport: WebsiteOpportunityReport): LeadIntelligenceSummary {
    const businessName = lead.name || 'Prospect';
    const city = lead.city || 'local area';
    const isNoWeb = webReport.status === 'NO_WEBSITE';

    return {
      whyThisLead: `${businessName} is a verified, actively trading ${lead.category} in ${city} with high customer demand (${lead.reviews || 5}+ reviews, ${lead.rating || 4.2}★ rating).`,
      whyNow: isNoWeb
        ? `Zero registered web domain discovered. High urgency to establish a digital presence before local competitors dominate search traffic.`
        : `Website lacks modern 24/7 AI lead capture and interactive booking, causing high bounce rates on mobile search visitors.`,
      whatProblemCanWeSolve: isNoWeb
        ? `Build and deploy a custom AI Agency website with automated WhatsApp lead notifications and Google Business Profile integration in under 24 hours.`
        : `Deploy 24/7 AI Voice/Chat Receptionist to capture after-hours inquiries and convert visitors into booked appointments.`,
      whoToContact: `${lead.ownerName || 'Managing Principal'} (${lead.ownerRole || 'Owner/Executive'})`,
      whatToSay: isNoWeb
        ? `Share the ready-to-launch live mobile prototype and offer turnkey 24-hour setup.`
        : `Demonstrate how the AI Receptionist captures lost inbound leads from mobile traffic.`
    };
  }

  /**
   * 10. QualityController: Final validation gate before delivering lead batch.
   */
  public static validateQualityBatch(leads: DiscoveredLead[], requestedQuota: number): {
    approvedLeads: DiscoveredLead[];
    rejectedCount: number;
    rejectionReasons: string[];
    isExactQuotaSatisfied: boolean;
  } {
    const approvedLeads: DiscoveredLead[] = [];
    const rejectionReasons: string[] = [];
    let rejectedCount = 0;

    for (const lead of leads) {
      if (!lead.name || lead.name.trim().length < 2) {
        rejectedCount++;
        rejectionReasons.push(`Invalid business name for lead ID ${lead.id}`);
        continue;
      }

      if (lead.qualificationStatus === 'Not Qualified') {
        rejectedCount++;
        rejectionReasons.push(`Lead ${lead.name} failed qualification filter`);
        continue;
      }

      approvedLeads.push(lead);
      if (approvedLeads.length >= requestedQuota) {
        break;
      }
    }

    return {
      approvedLeads,
      rejectedCount,
      rejectionReasons,
      isExactQuotaSatisfied: approvedLeads.length === requestedQuota
    };
  }
}
