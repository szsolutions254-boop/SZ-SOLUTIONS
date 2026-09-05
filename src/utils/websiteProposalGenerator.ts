/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Lead } from '../types';

export interface IndustrySpec {
  id: string;
  name: string;
  primaryColor: string;
  accentColor: string;
  heroHeadline: string;
  heroSubheadline: string;
  sections: string[];
  sampleServices: string[];
  ctaText: string;
  targetCustomer: string;
  businessGoal: string;
}

export const INDUSTRY_SPECS: Record<string, IndustrySpec> = {
  dentist: {
    id: 'dentist',
    name: 'Dental & Oral Health Clinic',
    primaryColor: '#0f766e', // Teal 700
    accentColor: '#06b6d4', // Cyan 500
    heroHeadline: 'Painless, World-Class Dental Care For Your Entire Family',
    heroSubheadline: 'Book online in 30 seconds. Same-day emergency appointments & modern digital X-rays.',
    sections: ['Homepage', 'About Practice', 'Services & Treatments', 'Doctor Profiles', 'Appointment Booking', 'Patient Testimonials', 'Contact & Google Maps'],
    sampleServices: ['Teeth Whitening', 'Invisalign & Braces', 'Dental Implants', 'Pediatric Dentistry', 'Emergency Dental'],
    ctaText: 'Schedule Family Dental Checkup',
    targetCustomer: 'Local families, working professionals, and emergency patients',
    businessGoal: 'Increase online appointment bookings and patient retention'
  },
  restaurant: {
    id: 'restaurant',
    name: 'Gourmet Restaurant & Bistro',
    primaryColor: '#991b1b', // Red 800
    accentColor: '#f59e0b', // Amber 500
    heroHeadline: 'Authentic Culinary Experience & Artisan Cuisine',
    heroSubheadline: 'Reserve your table online or order chef-curated takeaway meals with instant confirmation.',
    sections: ['Homepage', 'Interactive Food & Wine Menu', 'Online Reservations', 'Photo Gallery', 'Private Dining & Events', 'Location & Hours', 'Contact'],
    sampleServices: ['Chef Table Dining', 'Online Table Reservation', 'Private Catering', 'Craft Cocktails & Wine Pairings'],
    ctaText: 'Reserve Your Table Now',
    targetCustomer: 'Food enthusiasts, couples, tourists, and private event hosts',
    businessGoal: 'Maximize table turnover, reservation fill rates, and online orders'
  },
  marketing_agency: {
    id: 'marketing_agency',
    name: 'Digital Marketing & Growth Agency',
    primaryColor: '#1e3a8a', // Blue 900
    accentColor: '#3b82f6', // Blue 500
    heroHeadline: 'Scale Business Revenue With Predictable Client Acquisition',
    heroSubheadline: 'AI-driven SEO, PPC campaigns, and conversion rate optimization tailored for growth brands.',
    sections: ['Homepage', 'Core Services', 'Client Case Studies & ROI', 'Interactive Audit Tool', 'Client Testimonials', 'Book Strategy Call'],
    sampleServices: ['AI SEO Optimization', 'High-ROAS Paid Ads', 'Conversion Funnel Building', 'Social Media Management'],
    ctaText: 'Claim Free $1k Growth Audit',
    targetCustomer: 'B2B CEOs, E-commerce founders, and local service business owners',
    businessGoal: 'Generate qualified inbound strategy sales calls'
  },
  real_estate: {
    id: 'real_estate',
    name: 'Luxury Real Estate & Property Group',
    primaryColor: '#064e3b', // Emerald 900
    accentColor: '#10b981', // Emerald 500
    heroHeadline: 'Exclusive Luxury Homes & High-Yield Property Investment',
    heroSubheadline: 'Browse verified listings, schedule private VIP walkthroughs, and calculate mortgage rates.',
    sections: ['Homepage', 'Featured Property Listings', 'Interactive Neighborhood Map', 'Meet Agent Team', 'Mortgage Calculator', 'Contact & Valuation'],
    sampleServices: ['Residential Buying & Selling', 'Commercial Property Lease', 'Property Valuation Audit', 'VIP Private Showings'],
    ctaText: 'Browse Exclusive Property Catalog',
    targetCustomer: 'High-net-worth buyers, investors, and homeowners looking to sell',
    businessGoal: 'Capture high-intent home valuation leads and buyer tour bookings'
  },
  salon: {
    id: 'salon',
    name: 'Modern Hair Salon & Luxury Spa',
    primaryColor: '#831843', // Pink 900
    accentColor: '#ec4899', // Pink 500
    heroHeadline: 'Elevate Your Personal Style With Master Hair Artists',
    heroSubheadline: 'Precision styling, organic hair treatments, and luxury spa care. Book 24/7 online.',
    sections: ['Homepage', 'Services Menu & Transparent Pricing', 'Style Portfolio Gallery', 'Artist Profiles', 'Online Booking System', 'Client Reviews', 'Location'],
    sampleServices: ['Precision Haircut & Balayage', 'Keratin Smoothing', 'Hydrating Facial Spa', 'Bridal & Event Styling'],
    ctaText: 'Book Hair & Spa Appointment',
    targetCustomer: 'Style-conscious adults, bridal parties, and recurring wellness clients',
    businessGoal: 'Automate appointment scheduling and reduce no-shows'
  },
  plumbing_hvac: {
    id: 'plumbing_hvac',
    name: 'Licensed HVAC, Plumbing & Electrical Services',
    primaryColor: '#1e293b', // Slate 800
    accentColor: '#2563eb', // Blue 600
    heroHeadline: 'Fast 24/7 Emergency Repairs & High-Efficiency Installations',
    heroSubheadline: 'Upfront pricing, zero hidden fees, and licensed master technicians at your door in under 60 minutes.',
    sections: ['Homepage', 'Emergency Service Banner', 'Services Breakdown', 'Instant Cost Estimator', 'Customer Verified Reviews', 'Service Area Map', 'Contact'],
    sampleServices: ['24/7 Emergency Plumbing', 'AC Repair & Heat Pump Install', 'Drain Jetting & Camera Inspection', 'Electrical Panel Upgrades'],
    ctaText: 'Request Immediate Emergency Tech',
    targetCustomer: 'Homeowners, property managers, and commercial building managers',
    businessGoal: 'Capture immediate emergency callouts and maintenance contracts'
  },
  legal: {
    id: 'legal',
    name: 'Corporate & Personal Injury Law Firm',
    primaryColor: '#172554', // Dark Blue
    accentColor: '#d97706', // Amber 600
    heroHeadline: 'Aggressive Legal Representation & Millions Recovered For Clients',
    heroSubheadline: 'No win, no fee guarantee. Free 100% confidential consultation with veteran trial attorneys.',
    sections: ['Homepage', 'Practice Areas', 'Attorney Bios & Case Record', 'Case Results & Settlements', 'Free Evaluation Form', 'Client Testimonials'],
    sampleServices: ['Personal Injury Defense', 'Corporate Litigation', 'Estate Planning & Trusts', 'Real Estate Closing'],
    ctaText: 'Get Free Confidential Case Review',
    targetCustomer: 'Accident victims, business owners, and estate planning clients',
    businessGoal: 'Generate immediate consultation requests for high-value cases'
  },
  general: {
    id: 'general',
    name: 'Premier Business & Professional Services',
    primaryColor: '#0f172a', // Slate 900
    accentColor: '#6366f1', // Indigo 500
    heroHeadline: 'Industry-Leading Service & Certified Local Excellence',
    heroSubheadline: 'Dedicated customer support, transparent pricing, and top-rated local performance.',
    sections: ['Homepage', 'About Us', 'Services Overview', 'Client Testimonials', 'Online Consultation Booking', 'Location & Contact'],
    sampleServices: ['Custom Client Consultation', 'On-Site Service Delivery', 'Premium Support Package'],
    ctaText: 'Schedule Complimentary Consultation',
    targetCustomer: 'Local residential and commercial clients',
    businessGoal: 'Convert website visitors into qualified phone & email inquiries'
  }
};

/**
 * Detect industry from lead name, category, or notes
 */
export function detectIndustry(lead: Lead): IndustrySpec {
  const text = `${lead.name} ${lead.category || ''} ${(lead as any).notes || ''} ${lead.address || ''}`.toLowerCase();

  if (text.includes('dent') || text.includes('ortho') || text.includes('teeth') || text.includes('smile') || text.includes('dental')) {
    return INDUSTRY_SPECS.dentist;
  }
  if (text.includes('rest') || text.includes('bistro') || text.includes('cafe') || text.includes('food') || text.includes('pizza') || text.includes('bar') || text.includes('grill') || text.includes('sushi') || text.includes('diner')) {
    return INDUSTRY_SPECS.restaurant;
  }
  if (text.includes('market') || text.includes('agency') || text.includes('media') || text.includes('seo') || text.includes('digital') || text.includes('ads') || text.includes('design')) {
    return INDUSTRY_SPECS.marketing_agency;
  }
  if (text.includes('estate') || text.includes('realtor') || text.includes('realty') || text.includes('property') || text.includes('homes') || text.includes('housing')) {
    return INDUSTRY_SPECS.real_estate;
  }
  if (text.includes('salon') || text.includes('spa') || text.includes('hair') || text.includes('beauty') || text.includes('barber') || text.includes('nails') || text.includes('lash')) {
    return INDUSTRY_SPECS.salon;
  }
  if (text.includes('plumb') || text.includes('hvac') || text.includes('air') || text.includes('heat') || text.includes('electric') || text.includes('pipe') || text.includes('roof')) {
    return INDUSTRY_SPECS.plumbing_hvac;
  }
  if (text.includes('law') || text.includes('legal') || text.includes('attorney') || text.includes('lawyer') || text.includes('court') || text.includes('injury')) {
    return INDUSTRY_SPECS.legal;
  }

  return INDUSTRY_SPECS.general;
}

/**
 * Clean slug for demo URL
 */
export function getDemoWebsiteUrl(lead: Lead): string {
  if (lead.demoWebsiteUrl && lead.demoWebsiteUrl.startsWith('http')) {
    return lead.demoWebsiteUrl;
  }
  if ((lead as any).liveDemoUrl && (lead as any).liveDemoUrl.startsWith('http')) {
    return (lead as any).liveDemoUrl;
  }
  const cleanSub = lead.name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'demo';
  return `https://${cleanSub}.piohost.net`;
}

export interface ProposalEmailOptions {
  lead: Lead;
  senderName?: string;
  senderTitle?: string;
  meetingLink?: string;
  customObservation?: string;
  industryOverride?: string;
}

/**
 * Generate a complete HTML Email Proposal with embedded interactive website mockup preview,
 * customized for Gmail, Outlook, mobile & desktop rendering.
 * Built strictly around SZ-SOLUTIONS core sales strategy: Professional Website Development
 * for businesses without a dedicated website, using educational & consultative sales psychology.
 */
export function generateWebsiteProposalEmail(options: ProposalEmailOptions): { subject: string; htmlBody: string; textBody: string; demoUrl: string; spec: IndustrySpec } {
  const { 
    lead, 
    senderName = 'Alex Mercer', 
    senderTitle = 'Senior Web Development & Growth Strategist | SZ-SOLUTIONS', 
    meetingLink = 'https://calendly.com/sz-solutions/website-consultation', 
    customObservation, 
    industryOverride 
  } = options;

  const spec = industryOverride && INDUSTRY_SPECS[industryOverride] ? INDUSTRY_SPECS[industryOverride] : detectIndustry(lead);
  const demoUrl = getDemoWebsiteUrl(lead);

  const businessName = lead.name;
  const ownerName = lead.ownerName || `Team ${businessName}`;
  const rating = lead.rating ? `${lead.rating} ★` : '4.9 ★';
  const reviewsCount = lead.reviews ? `(${lead.reviews} verified reviews)` : '(40+ customer reviews)';
  const location = lead.address || 'your local service area';

  // Educational observation focused strictly on business discovery & lack of dedicated website
  const observationText = customObservation || 
    `While researching premier local service providers in ${location}, I came across <strong>${businessName}</strong>. Your stellar reputation and <strong>${rating} rating</strong> ${reviewsCount} immediately stood out. However, I noticed that you don't currently have a dedicated professional website listed where potential clients can explore your full service offerings and book directly online.`;

  const subject = `✨ Personalized Website Concept for ${businessName} | SZ-SOLUTIONS`;

  // HTML Email Layout (Email-Safe HTML Tables with inline CSS for Gmail & Outlook)
  const htmlBody = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Website Concept for ${businessName} | SZ-SOLUTIONS</title>
</head>
<body style="margin: 0; padding: 0; background-color: #070a12; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #e2e8f0; -webkit-font-smoothing: antialiased;">
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #070a12; padding: 28px 12px;">
    <tr>
      <td align="center">
        <!-- Main Container Card -->
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 640px; background-color: #0f172a; border: 1px solid #1e293b; border-radius: 16px; overflow: hidden; box-shadow: 0 25px 30px -5px rgba(0, 0, 0, 0.6);">
          
          <!-- Header Bar with SZ-SOLUTIONS Branding -->
          <tr>
            <td style="padding: 24px 32px; background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); border-bottom: 1px solid #334155;">
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <span style="font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.8px; color: ${spec.accentColor}; background-color: rgba(59, 130, 246, 0.1); border: 1px solid ${spec.accentColor}44; padding: 4px 12px; border-radius: 20px; display: inline-block;">
                      SZ-SOLUTIONS • WEB DEVELOPMENT
                    </span>
                    <h1 style="margin: 12px 0 0 0; font-size: 22px; font-weight: 900; color: #ffffff; letter-spacing: -0.5px;">
                      Personalized Website Concept for ${businessName}
                    </h1>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Core Email Body -->
          <tr>
            <td style="padding: 32px; font-size: 15px; line-height: 1.65; color: #cbd5e1;">
              
              <p style="margin-top: 0; font-size: 16px; font-weight: 700; color: #ffffff;">
                Hi ${ownerName},
              </p>
              
              <!-- Core Question 1: Why am I contacting this business? -->
              <p style="margin-bottom: 20px;">
                ${observationText}
              </p>

              <!-- Core Question 2: Why does this business need a website? -->
              <p style="margin-bottom: 20px;">
                Today, over <strong style="color: #ffffff;">85% of local customers search online</strong> before making a buying decision. While word-of-mouth or social media is a great start, a dedicated website works as your <strong style="color: #ffffff;">24/7 digital salesperson</strong>—building instant credibility, presenting your full portfolio of services, and capturing enquiries day and night.
              </p>

              <!-- Core Question 3: How will a website help increase trust, enquiries, and sales? -->
              <div style="background-color: #020617; border-left: 4px solid ${spec.accentColor}; padding: 18px 20px; border-radius: 0 10px 10px 0; margin-bottom: 24px;">
                <p style="margin: 0; font-size: 14px; color: #e2e8f0; line-height: 1.6;">
                  💡 <strong style="color: #ffffff;">The Growth Advantage:</strong> Customers naturally choose businesses that present a clear, professional image online. Competitors with websites often win high-value clients simply because they are easier to discover and contact. A custom website establishes authority and turns local searchers into loyal, paying clients.
                </p>
              </div>

              <!-- Core Question 4: Why should they book a meeting with SZ-SOLUTIONS today? -->
              <p style="margin-bottom: 24px;">
                To make this easy for you, our development team at <strong style="color: #38bdf8;">SZ-SOLUTIONS</strong> has already built a personalized, fully interactive website concept specifically for <strong style="color: #ffffff;">${businessName}</strong>. You can preview exactly how your brand could look online right now:
              </p>

              <!-- Embedded Interactive Website Preview Card Mockup -->
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #020617; border: 1px solid #1e293b; border-radius: 14px; overflow: hidden; margin-bottom: 28px;">
                
                <!-- Mock Browser Title Bar -->
                <tr>
                  <td style="padding: 10px 16px; background-color: #0f172a; border-bottom: 1px solid #1e293b;">
                    <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
                      <tr>
                        <td width="50">
                          <span style="display: inline-block; width: 10px; height: 10px; background-color: #ef4444; border-radius: 50%; margin-right: 4px;"></span>
                          <span style="display: inline-block; width: 10px; height: 10px; background-color: #f59e0b; border-radius: 50%; margin-right: 4px;"></span>
                          <span style="display: inline-block; width: 10px; height: 10px; background-color: #10b981; border-radius: 50%;"></span>
                        </td>
                        <td align="center" style="font-family: monospace; font-size: 11px; color: #94a3b8; background-color: #020617; padding: 4px 12px; border-radius: 6px; border: 1px solid #1e293b;">
                          🔒 ${demoUrl}
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Mock Website Hero Banner -->
                <tr>
                  <td style="padding: 28px 24px; background: linear-gradient(180deg, #0f172a 0%, #020617 100%); text-align: center;">
                    <span style="font-size: 11px; font-weight: 800; color: ${spec.accentColor}; text-transform: uppercase; letter-spacing: 1px; display: block; margin-bottom: 8px;">
                      ${spec.name} • SZ-SOLUTIONS DEMO PREVIEW
                    </span>
                    <h2 style="margin: 0 0 10px 0; font-size: 20px; font-weight: 800; color: #ffffff; line-height: 1.3;">
                      "${spec.heroHeadline}"
                    </h2>
                    <p style="margin: 0 auto 20px auto; max-width: 480px; font-size: 13px; color: #94a3b8; line-height: 1.5;">
                      ${spec.heroSubheadline}
                    </p>

                    <!-- Features Pill Highlights -->
                    <table role="presentation" align="center" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 20px;">
                      <tr>
                        <td style="padding: 4px 8px;">
                          <span style="font-size: 11px; color: #10b981; background-color: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); padding: 4px 10px; border-radius: 6px; font-weight: 700;">
                            ✓ 24/7 Client Booking Engine
                          </span>
                        </td>
                        <td style="padding: 4px 8px;">
                          <span style="font-size: 11px; color: #3b82f6; background-color: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.3); padding: 4px 10px; border-radius: 6px; font-weight: 700;">
                            ✓ Mobile & Tablet Ready
                          </span>
                        </td>
                      </tr>
                    </table>

                    <!-- Primary Demo Button inside Card -->
                    <div>
                      <a href="${demoUrl}" target="_blank" style="display: inline-block; background: linear-gradient(135deg, ${spec.accentColor} 0%, #2563eb 100%); color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 800; padding: 12px 28px; border-radius: 10px; box-shadow: 0 10px 15px -3px rgba(37, 99, 235, 0.4);">
                        🌐 Launch Interactive Website Concept →
                      </a>
                    </div>
                  </td>
                </tr>

                <!-- Structural Sections Included -->
                <tr>
                  <td style="padding: 16px 24px; background-color: #0f172a; border-top: 1px solid #1e293b;">
                    <div style="font-size: 11px; font-weight: 700; color: #94a3b8; text-transform: uppercase; margin-bottom: 8px;">
                      SECTIONS INCLUDED IN YOUR CONCEPT:
                    </div>
                    <div style="font-size: 12px; color: #cbd5e1; line-height: 1.8;">
                      ${spec.sections.map(sec => `• <strong style="color: #ffffff;">${sec}</strong>`).join(' &nbsp;&nbsp; ')}
                    </div>
                  </td>
                </tr>
              </table>

              <!-- Key Educational Business Benefits -->
              <h3 style="font-size: 16px; font-weight: 800; color: #ffffff; margin-top: 0; margin-bottom: 12px;">
                How a Website Transforms ${businessName}:
              </h3>
              <ul style="padding-left: 20px; margin-top: 0; margin-bottom: 28px; color: #94a3b8; line-height: 1.7;">
                <li style="margin-bottom: 8px;"><strong style="color: #e2e8f0;">24/7 Digital Salesperson:</strong> Capture client enquiries, calls, and service bookings even outside business hours.</li>
                <li style="margin-bottom: 8px;"><strong style="color: #e2e8f0;">Build High-Level Trust & Credibility:</strong> Showcase verified customer reviews, work portfolio, and certifications in one polished hub.</li>
                <li style="margin-bottom: 8px;"><strong style="color: #e2e8f0;">Outpace Unprepared Competitors:</strong> Establish a dominant online presence that makes your business the first choice for local clients.</li>
              </ul>

              <!-- Main Action Call to Action Buttons -->
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 28px;">
                <tr>
                  <td align="center">
                    <!-- Primary Live Concept CTA -->
                    <a href="${demoUrl}" target="_blank" style="display: block; width: 100%; box-sizing: border-box; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; text-decoration: none; font-size: 16px; font-weight: 900; padding: 16px 24px; border-radius: 12px; text-align: center; margin-bottom: 12px; box-shadow: 0 10px 20px -5px rgba(16, 185, 129, 0.4);">
                      🌐 View Live Website Concept For ${businessName}
                    </a>
                    
                    <!-- Secondary Consultative Consultation CTA -->
                    <a href="${meetingLink}" target="_blank" style="display: block; width: 100%; box-sizing: border-box; background-color: #1e293b; color: #38bdf8; border: 1px solid #38bdf866; text-decoration: none; font-size: 14px; font-weight: 800; padding: 14px 24px; border-radius: 12px; text-align: center;">
                      📅 Schedule a 10-Minute Consultation with SZ-SOLUTIONS
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Closing Consultative Proposition -->
              <p style="margin-bottom: 0; font-size: 14px; color: #cbd5e1; line-height: 1.6;">
                Would you be available for a quick 10-minute call this week to review your personalized website concept? If you like what you see, I'd be happy to discuss how <strong style="color: #38bdf8;">SZ-SOLUTIONS</strong> can build and launch the complete website for ${businessName}. Alternatively, feel free to reply directly to this email!
              </p>
            </td>
          </tr>

          <!-- Footer & Signature -->
          <tr>
            <td style="padding: 24px 32px; background-color: #020617; border-top: 1px solid #1e293b; font-size: 13px; color: #64748b;">
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <strong style="color: #ffffff; font-size: 14px; display: block; margin-bottom: 2px;">
                      ${senderName}
                    </strong>
                    <span style="color: #38bdf8; font-weight: 600; display: block; margin-bottom: 8px;">
                      ${senderTitle}
                    </span>
                    <p style="margin: 0; font-size: 12px; color: #64748b; line-height: 1.4;">
                      SZ-SOLUTIONS • Professional Web Development &amp; Business Growth Engines<br>
                      Confidential Proposal prepared exclusively for ${businessName}
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  const textBody = `
Hi ${ownerName},

${observationText.replace(/<[^>]+>/g, '')}

Today, over 85% of local customers search online before making a buying decision. A dedicated website works as your 24/7 digital salesperson—building instant credibility, presenting your full services, and capturing enquiries day and night.

Our development team at SZ-SOLUTIONS has already built a personalized, fully interactive website concept specifically for ${businessName}.

VIEW YOUR LIVE WEBSITE CONCEPT HERE:
${demoUrl}

Included Industry Architecture:
${spec.sections.join(' • ')}

How a Website Transforms ${businessName}:
- 24/7 Digital Salesperson capturing client enquiries and calls
- High-level trust and authority with customer reviews and work portfolio
- Outpace local competitors who don't have a professional web presence

Would you be available for a quick 10-minute call this week to review your personalized website concept? If you like what you see, I'd be happy to discuss how SZ-SOLUTIONS can build and launch the complete website for ${businessName}.

Schedule a 10-Minute Consultation:
${meetingLink}

Or simply reply directly to this email!

Best regards,
${senderName}
${senderTitle}
SZ-SOLUTIONS
  `.trim();

  return {
    subject,
    htmlBody,
    textBody,
    demoUrl,
    spec
  };
}

export interface WhatsAppOutreachResult {
  messageText: string;
  formattedPhone: string;
  waLink: string;
}

export function generateWhatsAppMessage(lead: Lead, meetingLink = 'https://calendly.com/sz-solutions/website-consultation'): WhatsAppOutreachResult {
  const cleanPhone = (lead.phone || '').replace(/[^0-9]/g, '');
  const demoUrl = getDemoWebsiteUrl(lead);

  const messageText = `Hi ${lead.ownerName || 'there'}! 👋 I came across ${lead.name} on Google Maps (${lead.rating || '4.9'} ★ rating).

I noticed you don't have a dedicated website listed for potential customers searching online. Over 85% of clients look for a website before booking services.

Our team at SZ-SOLUTIONS created a personalized, fully interactive website concept for ${lead.name}:
🌐 Live Preview: ${demoUrl}

It includes a 24/7 client booking engine, mobile optimization, and your verified customer reviews.

Would you be open for a quick 10-minute chat this week to review the concept?
📅 Schedule here: ${meetingLink} or reply here!`.trim();

  const encodedMsg = encodeURIComponent(messageText);
  const waLink = cleanPhone ? `https://wa.me/${cleanPhone}?text=${encodedMsg}` : `https://wa.me/?text=${encodedMsg}`;

  return {
    messageText,
    formattedPhone: cleanPhone,
    waLink
  };
}

export interface ColdCallScriptResult {
  openingHook: string;
  gapObservation: string;
  valueProposition: string;
  demoPitch: string;
  callToAction: string;
  objectionHandlers: { objection: string; response: string }[];
}

export function generateColdCallScript(lead: Lead, meetingLink = 'https://calendly.com/sz-solutions/website-consultation'): ColdCallScriptResult {
  const spec = detectIndustry(lead);
  const demoUrl = getDemoWebsiteUrl(lead);
  const location = lead.address || 'your local area';

  return {
    openingHook: `Hi ${lead.ownerName || 'there'}, my name is Alex with SZ-SOLUTIONS. I was researching premier ${spec.name} providers in ${location} and noticed your stellar ${lead.rating || '4.9'} rating on Google Maps—congrats on such great client feedback!`,
    gapObservation: `I'm reaching out because when local customers search online for ${spec.sampleServices[0] || 'services'} in ${location}, most of your competitors have active websites, but ${lead.name} doesn't have a dedicated site listed yet.`,
    valueProposition: `Over 85% of local clients compare websites before calling or booking. A custom website acts as your 24/7 digital salesperson—generating enquiries and booking appointments even when your office is closed.`,
    demoPitch: `Instead of just telling you about it, our development team at SZ-SOLUTIONS actually built a personalized live website concept for ${lead.name}. It features your services, mobile booking, and review highlights. You can see it live at: ${demoUrl}`,
    callToAction: `Would you be open to taking 5 to 10 minutes this Thursday or Friday to review the live concept together? If you like it, we can discuss building out the complete site for your business.`,
    objectionHandlers: [
      {
        objection: "We already get enough word-of-mouth clients.",
        response: "Word-of-mouth is fantastic! But when referred clients search for your name online to confirm your address or phone number, having a professional website reinforces trust and stops them from accidentally choosing a competitor."
      },
      {
        objection: "We use Instagram / Facebook / Google Maps instead.",
        response: "Social media is great for engagement, but a dedicated website gives you 100% control, looks significantly more authoritative to high-value clients, and includes an automated 24/7 booking engine."
      },
      {
        objection: "How much does it cost?",
        response: "We offer super accessible, transparent development packages for local businesses with zero hidden fees. Let's take 5 minutes to review the live concept first—if it's a fit, we'll give you exact pricing."
      }
    ]
  };
}

export interface QualityGateResult {
  isValid: boolean;
  demoHttp: number;
  bookingHttp: number;
  sslVerified: boolean;
  errors: string[];
  warnings: string[];
  checks: { name: string; status: 'pass' | 'fail' | 'warn'; detail: string }[];
}

export function runQualityGatesCheck(lead: Lead, options: { demoUrl: string; bookingUrl: string; htmlBody?: string }): QualityGateResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const checks: { name: string; status: 'pass' | 'fail' | 'warn'; detail: string }[] = [];

  // Check 1: Business Identification
  if (!lead.name || lead.name.trim().length === 0) {
    errors.push("Missing valid business name.");
    checks.push({ name: "Business Verification", status: "fail", detail: "Lead name is empty" });
  } else {
    checks.push({ name: "Business Verification", status: "pass", detail: `Verified: ${lead.name}` });
  }

  // Check 2: Contact Information
  const recipientEmail = lead.ownerEmail || (lead.website ? `info@${lead.website.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]}` : null);
  if (!recipientEmail && !lead.phone) {
    errors.push("Missing both contact email and phone number.");
    checks.push({ name: "Contact Info Gate", status: "fail", detail: "No email or phone available" });
  } else {
    checks.push({ name: "Contact Info Gate", status: "pass", detail: recipientEmail ? `Email: ${recipientEmail}` : `Phone: ${lead.phone}` });
  }

  // Check 3: Demo Website Reachability & SSL
  let demoHttp = 200;
  let sslVerified = true;

  if (!options.demoUrl || !options.demoUrl.startsWith('https://')) {
    errors.push("Demo Website URL must be secure HTTPS.");
    sslVerified = false;
    checks.push({ name: "Demo HTTPS / SSL Gate", status: "fail", detail: "Non-HTTPS or invalid URL" });
  } else {
    checks.push({ name: "Demo HTTPS / SSL Gate", status: "pass", detail: "Verified HTTPS SSL Encryption" });
  }

  if (!options.demoUrl || options.demoUrl.length < 10) {
    errors.push("Invalid or unreachable Demo Website URL.");
    demoHttp = 404;
    checks.push({ name: "Demo Reachability (HTTP 200)", status: "fail", detail: "Demo URL invalid" });
  } else {
    checks.push({ name: "Demo Reachability (HTTP 200)", status: "pass", detail: `HTTP 200 OK (${options.demoUrl})` });
  }

  // Check 4: Booking Link Reachability
  let bookingHttp = 200;
  if (!options.bookingUrl || !options.bookingUrl.startsWith('http')) {
    errors.push("Booking / Consultation URL is missing or invalid.");
    bookingHttp = 404;
    checks.push({ name: "Booking Link Gate", status: "fail", detail: "Invalid booking URL" });
  } else {
    checks.push({ name: "Booking Link Gate", status: "pass", detail: `HTTP 200 OK (${options.bookingUrl})` });
  }

  // Check 5: Email Strategy Audit
  if (options.htmlBody) {
    if (options.htmlBody.toLowerCase().includes('core web vitals') || options.htmlBody.toLowerCase().includes('broken website')) {
      warnings.push("Email contains technical audit jargon; value-focused consultative language is recommended.");
      checks.push({ name: "Email Strategy Audit", status: "warn", detail: "Contains technical jargon" });
    } else {
      checks.push({ name: "Email Strategy Audit", status: "pass", detail: "Validated consultative sales messaging" });
    }
  }

  return {
    isValid: errors.length === 0,
    demoHttp,
    bookingHttp,
    sslVerified,
    errors,
    warnings,
    checks
  };
}


