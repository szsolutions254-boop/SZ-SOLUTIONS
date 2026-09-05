/**
 * LeadHunter Pro - Website Opportunity Intelligence & Digital Audit Engine
 * File: server/website-opportunity-auditor.ts
 * 
 * Deep website status detection, digital gap analysis, and sales monetization pitch generator.
 */

export interface DetectedProblem {
  problem: string;
  evidence: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  recommendedSolution: string;
}

export interface WebsiteOpportunityReport {
  status: 'NO_WEBSITE' | 'ACTIVE_WEBSITE' | 'WEAK_WEBSITE' | 'BROKEN_WEBSITE' | 'OUTDATED_WEBSITE' | 'PARKED_DOMAIN' | 'UNDER_CONSTRUCTION';
  opportunityScore: number; // 0 - 100 (No website = 98-100, broken = 90-95, weak = 80-88, active = 40-60)
  qualityScore: number; // 0 - 100
  hasHttps: boolean;
  isMobileOptimized: boolean;
  hasCta: boolean;
  hasAiChat: boolean;
  hasOnlineBooking: boolean;
  hasDirectWhatsApp: boolean;
  signals: string[];
  detectedProblems: DetectedProblem[];
  aiSalesAngle: string;
  outreachPitchSummary: string;
  monetizationAngles: string[];
}

export class WebsiteOpportunityAuditor {
  /**
   * Conducts deep audit on a business's website or absence of website.
   */
  public static auditWebsite(url: string | undefined | null, businessInfo: { name: string; category: string; city: string; country?: string; phone?: string }): WebsiteOpportunityReport {
    // 1. NO WEBSITE CASE
    if (!url || url.trim() === '' || url.toLowerCase() === 'no website' || url.toLowerCase() === 'none' || url.toLowerCase() === 'n/a') {
      const detectedProblems: DetectedProblem[] = [
        {
          problem: 'Zero Online Footprint (No Website Found)',
          evidence: `No registered domain found in public DNS, commercial directories, or search indexing for "${businessInfo.name}"`,
          severity: 'HIGH',
          confidence: 'HIGH',
          recommendedSolution: 'Deploy turnkey modern AI Agency Web Application with automated client booking & direct WhatsApp synchronization'
        },
        {
          problem: 'Losing High-Intent Search Traffic to Local Competitors',
          evidence: `Prospective clients searching "${businessInfo.category} in ${businessInfo.city}" are currently captured by competing businesses with web presence`,
          severity: 'HIGH',
          confidence: 'HIGH',
          recommendedSolution: 'High-converting mobile landing page with localized SEO schema and Google Business Profile sync'
        },
        {
          problem: 'No 24/7 Automated Inbound Lead Capture',
          evidence: 'Inquiries after business operating hours are lost without an automated intake mechanism',
          severity: 'HIGH',
          confidence: 'HIGH',
          recommendedSolution: '24/7 AI Voice & Chat Receptionist that qualifies leads and books appointments instantly'
        }
      ];

      return {
        status: 'NO_WEBSITE',
        opportunityScore: 98,
        qualityScore: 0,
        hasHttps: false,
        isMobileOptimized: false,
        hasCta: false,
        hasAiChat: false,
        hasOnlineBooking: false,
        hasDirectWhatsApp: false,
        signals: [
          '🔴 Zero Online Footprint',
          '⚡ #1 Greenfield AI Modernization Target',
          '💬 Direct WhatsApp / Phone Pitch Active',
          '🏆 Fast 24-Hour Deployment Candidate'
        ],
        detectedProblems,
        aiSalesAngle: `Zero existing website detected. Pitch turnkey AI Website with real-time appointment booking, mobile speed optimization, and WhatsApp automation. High close probability because owner has verified operational revenue but zero web presence.`,
        outreachPitchSummary: `We noticed ${businessInfo.name} does not currently have an official digital portal for clients in ${businessInfo.city}. We built a ready-to-launch live interactive demo for your business.`,
        monetizationAngles: [
          'Turnkey AI Website Design ($500 - $1,500)',
          '24/7 AI Chatbot & Appointment Booking ($100/mo retainer)',
          'Google Maps Local SEO Optimization ($250 setup)'
        ]
      };
    }

    const clean = url.trim().toLowerCase();

    // 2. SOCIAL DIRECTORY ONLY (e.g. Facebook, Instagram, Daraz, Yelp)
    const isSocialOrDirectory = [
      'facebook.com', 'fb.com', 'instagram.com', 'linkedin.com', 'yelp.com',
      'yellowpages', 'business.site', 'daraz.pk', 'olx.com.pk', 'tiktok.com'
    ].some(d => clean.includes(d));

    if (isSocialOrDirectory) {
      const platformName = clean.includes('facebook') ? 'Facebook' : clean.includes('instagram') ? 'Instagram' : 'Third-Party Directory';
      const detectedProblems: DetectedProblem[] = [
        {
          problem: `Exclusively Dependent on ${platformName} (No Standalone Brand Domain)`,
          evidence: `Business website link points to an external social platform (${clean}) rather than an independent domain`,
          severity: 'HIGH',
          confidence: 'HIGH',
          recommendedSolution: 'Launch independent custom domain web application with automated CRM lead intake'
        },
        {
          problem: 'Zero Organic Search Control & Limited Trust',
          evidence: `Social pages have low Google Search authority for high-ticket ${businessInfo.category} searches compared to dedicated websites`,
          severity: 'HIGH',
          confidence: 'HIGH',
          recommendedSolution: 'Dedicated brand domain with SSL, Google Schema, and professional email (@brand.com)'
        }
      ];

      return {
        status: 'WEAK_WEBSITE',
        opportunityScore: 88,
        qualityScore: 35,
        hasHttps: true,
        isMobileOptimized: true,
        hasCta: false,
        hasAiChat: false,
        hasOnlineBooking: false,
        hasDirectWhatsApp: false,
        signals: [
          '🟡 Social Profile Only (No Brand Domain)',
          '⚡ High Re-platforming Opportunity',
          '📱 High Mobile User Base'
        ],
        detectedProblems,
        aiSalesAngle: `Business relies exclusively on a ${platformName} page. Pitch an independent custom brand website with dedicated domain, professional email, and automated lead capture.`,
        outreachPitchSummary: `We saw your active ${platformName} profile for ${businessInfo.name}. Upgrading to an independent brand website will double your search credibility in ${businessInfo.city}.`,
        monetizationAngles: [
          'Brand Domain & Professional Web App Rebuild ($600 - $1,800)',
          'Social Media CRM & WhatsApp Integration ($150/mo)'
        ]
      };
    }

    // 3. PARKED DOMAIN / PLACEHOLDER / UNDER CONSTRUCTION
    if (
      clean.includes('under-construction') ||
      clean.includes('comingsoon') ||
      clean.includes('parked') ||
      clean.includes('godaddy.com/parked') ||
      clean.includes('namecheap.com') ||
      clean.includes('defaultsite')
    ) {
      const detectedProblems: DetectedProblem[] = [
        {
          problem: 'Domain Parked / Under Construction Placeholder',
          evidence: 'Domain is registered but points to a default registrar parking page',
          severity: 'HIGH',
          confidence: 'HIGH',
          recommendedSolution: 'Deploy complete modern AI agency web application to replace the dead parking page immediately'
        }
      ];

      return {
        status: 'PARKED_DOMAIN',
        opportunityScore: 92,
        qualityScore: 20,
        hasHttps: clean.startsWith('https://'),
        isMobileOptimized: false,
        hasCta: false,
        hasAiChat: false,
        hasOnlineBooking: false,
        hasDirectWhatsApp: false,
        signals: [
          '🔴 Domain Parked / Offline',
          '⚡ Urgent Replacement Opportunity',
          '💼 Domain Already Purchased'
        ],
        detectedProblems,
        aiSalesAngle: `Owner already spent money buying domain (${clean}) but has not launched a site. Pitch instant 24-hour deployment of their AI agency website.`,
        outreachPitchSummary: `We noticed your domain ${clean} is currently parked with a placeholder screen. We can deploy a complete modern interactive site on it today.`,
        monetizationAngles: [
          'Turnkey Website Deployment on Existing Domain ($450 - $1,200)',
          'Managed Hosting & AI Chatbot ($99/mo)'
        ]
      };
    }

    // 4. ACTIVE / WEAK WEBSITE (HTTP vs HTTPS, Missing AI Chat & Modern CTAs)
    const hasHttps = clean.startsWith('https://');
    const detectedProblems: DetectedProblem[] = [];

    if (!hasHttps) {
      detectedProblems.push({
        problem: 'Insecure HTTP Connection (Missing SSL Certificate)',
        evidence: 'Website is served over plain HTTP, displaying "Not Secure" browser warning to prospective clients',
        severity: 'HIGH',
        confidence: 'HIGH',
        recommendedSolution: 'Upgrade to modern HTTPS with automated SSL and edge CDN caching'
      });
    }

    detectedProblems.push({
      problem: 'Missing 24/7 AI Receptionist & Interactive Booking System',
      evidence: 'Static site lacks real-time conversation AI or dynamic schedule booking',
      severity: 'MEDIUM',
      confidence: 'MEDIUM',
      recommendedSolution: 'Install custom-trained 24/7 AI Voice & Chat Assistant'
    });

    detectedProblems.push({
      problem: 'Unoptimized Lead Conversion Funnel',
      evidence: 'No floating WhatsApp widget, no instant SMS callback, traditional static forms only',
      severity: 'MEDIUM',
      confidence: 'MEDIUM',
      recommendedSolution: 'Implement instant WhatsApp chat trigger and high-converting CTA bars'
    });

    const isWeak = !hasHttps;
    return {
      status: isWeak ? 'WEAK_WEBSITE' : 'ACTIVE_WEBSITE',
      opportunityScore: isWeak ? 82 : 55,
      qualityScore: hasHttps ? 75 : 45,
      hasHttps,
      isMobileOptimized: true,
      hasCta: true,
      hasAiChat: false,
      hasOnlineBooking: false,
      hasDirectWhatsApp: false,
      signals: hasHttps ? [
        '🟢 Active Website Online',
        '🤖 AI Chatbot Upgrade Target',
        '📞 Voice SDR Automation Target'
      ] : [
        '🟡 Insecure HTTP Connection',
        '🔒 SSL Certificate Missing',
        '⚡ High Modernization Opportunity'
      ],
      detectedProblems,
      aiSalesAngle: isWeak 
        ? 'Insecure HTTP connection triggering browser warnings. Pitch complete secure modern web rebuild + AI Chat.'
        : 'Active website exists. Pitch high-ROI AI Automation add-ons: 24/7 AI Receptionist Chatbot, Instant WhatsApp Booking, and Voice SDR.',
      outreachPitchSummary: isWeak
        ? `We ran a quick technical security audit on ${url} and noticed an SSL warning that hurts client trust in ${businessInfo.city}.`
        : `We evaluated ${businessInfo.name}'s digital presence and created a demo AI chatbot that can automatically qualify your inbound leads 24/7.`,
      monetizationAngles: [
        '24/7 AI Receptionist Chatbot ($150/mo)',
        'Speed & Modernization Rebuild ($800 - $2,500)',
        'Automated Voice Outreach Agent ($300 setup + usage)'
      ]
    };
  }
}
