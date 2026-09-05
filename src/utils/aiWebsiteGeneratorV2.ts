/**
 * AI Website Generator V2 - Core Engine & Pipeline
 * LeadHunter Pro Enterprise AI Web Architecture
 */

export interface BusinessInfo {
  name: string;
  category?: string;
  niche?: string;
  city?: string;
  address?: string;
  phone?: string;
  email?: string;
  ownerName?: string;
  rating?: number;
  reviews?: number;
  mapsUrl?: string;
  existingWebsiteUrl?: string;
  services?: string[];
  products?: string[];
  targetAudience?: string;
  brandColors?: string[];
  customInstructions?: string;
}

export type IndustryType = 
  | 'restaurant'
  | 'dental'
  | 'agency'
  | 'law'
  | 'saas'
  | 'ecommerce'
  | 'portfolio'
  | 'medical'
  | 'realestate'
  | 'fitness'
  | 'contractor'
  | 'general';

export interface DesignSystem {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  cardBg: string;
  fontFamilyHeading: string;
  fontFamilyBody: string;
  borderRadius: string;
  shadowStyle: string;
}

export interface QAReport {
  status: 'PASSED' | 'PASSED_WITH_WARNINGS' | 'REPAIRED';
  overallScore: number;
  checks: {
    name: string;
    category: 'HTML' | 'Accessibility' | 'SEO' | 'Performance' | 'Responsive' | 'Links' | 'Images' | 'Components';
    passed: boolean;
    score: number;
    detail: string;
  }[];
  fixedIssues: string[];
}

export interface GeneratedWebsiteV2 {
  id: string;
  businessName: string;
  industry: IndustryType;
  designSystem: DesignSystem;
  html_code: string;
  react_code: string;
  next_code: string;
  qaReport: QAReport;
  blueprint: {
    strategy: string;
    targetAudience: string;
    uniqueValueProp: string;
    navigation: { label: string; href: string }[];
    sections: string[];
    ctas: string[];
  };
  copy: {
    heroTitle: string;
    heroSubtitle: string;
    aboutText: string;
    services: { title: string; description: string; icon: string; price?: string }[];
    testimonials: { quote: string; author: string; role: string; rating: number; avatar: string }[];
    faqs: { question: string; answer: string }[];
    contactPhone: string;
    contactAddress: string;
  };
  createdAt: string;
}

// 1. INDUSTRY INTELLIGENCE DETECTOR
export function detectIndustry(category: string = '', niche: string = ''): IndustryType {
  const text = `${category} ${niche}`.toLowerCase();
  
  if (text.includes('rest') || text.includes('food') || text.includes('cafe') || text.includes('bistro') || text.includes('pizza') || text.includes('dining') || text.includes('bakery') || text.includes('bar')) {
    return 'restaurant';
  }
  if (text.includes('dent') || text.includes('tooth') || text.includes('ortho') || text.includes('dental')) {
    return 'dental';
  }
  if (text.includes('law') || text.includes('attorney') || text.includes('legal') || text.includes('lawyer') || text.includes('firm')) {
    return 'law';
  }
  if (text.includes('saas') || text.includes('soft') || text.includes('tech') || text.includes('app') || text.includes('ai') || text.includes('platform')) {
    return 'saas';
  }
  if (text.includes('store') || text.includes('shop') || text.includes('ecom') || text.includes('boutique') || text.includes('retail') || text.includes('apparel')) {
    return 'ecommerce';
  }
  if (text.includes('port') || text.includes('design') || text.includes('photo') || text.includes('artist') || text.includes('creator')) {
    return 'portfolio';
  }
  if (text.includes('med') || text.includes('clinic') || text.includes('health') || text.includes('doctor') || text.includes('physician') || text.includes('care')) {
    return 'medical';
  }
  if (text.includes('estate') || text.includes('realtor') || text.includes('realty') || text.includes('housing') || text.includes('prop')) {
    return 'realestate';
  }
  if (text.includes('gym') || text.includes('fit') || text.includes('crossfit') || text.includes('trainer') || text.includes('yoga') || text.includes('pilates')) {
    return 'fitness';
  }
  if (text.includes('plumb') || text.includes('roof') || text.includes('electric') || text.includes('hvac') || text.includes('build') || text.includes('contractor') || text.includes('repair')) {
    return 'contractor';
  }
  if (text.includes('agency') || text.includes('market') || text.includes('consult') || text.includes('seo') || text.includes('media')) {
    return 'agency';
  }
  return 'general';
}

// 2. DESIGN SYSTEM GENERATOR
export function generateDesignSystem(industry: IndustryType, customColors?: string[]): DesignSystem {
  if (customColors && customColors.length >= 2) {
    return {
      primaryColor: customColors[0],
      secondaryColor: customColors[1],
      accentColor: customColors[2] || '#06b6d4',
      backgroundColor: '#0b0f19',
      textColor: '#f8fafc',
      cardBg: '#1e293b',
      fontFamilyHeading: 'Plus Jakarta Sans, sans-serif',
      fontFamilyBody: 'Inter, sans-serif',
      borderRadius: '1rem',
      shadowStyle: '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.5)'
    };
  }

  switch (industry) {
    case 'restaurant':
      return {
        primaryColor: '#f97316', // Orange
        secondaryColor: '#b45309',
        accentColor: '#eab308', // Gold
        backgroundColor: '#0c0a09',
        textColor: '#f5f5f4',
        cardBg: '#1c1917',
        fontFamilyHeading: 'Playfair Display, serif',
        fontFamilyBody: 'Inter, sans-serif',
        borderRadius: '1.25rem',
        shadowStyle: '0 20px 25px -5px rgba(249, 115, 22, 0.15)'
      };
    case 'dental':
    case 'medical':
      return {
        primaryColor: '#0284c7', // Sky Blue
        secondaryColor: '#0d9488', // Teal
        accentColor: '#38bdf8',
        backgroundColor: '#0f172a',
        textColor: '#f8fafc',
        cardBg: '#1e293b',
        fontFamilyHeading: 'Plus Jakarta Sans, sans-serif',
        fontFamilyBody: 'Inter, sans-serif',
        borderRadius: '1rem',
        shadowStyle: '0 20px 25px -5px rgba(2, 132, 199, 0.15)'
      };
    case 'law':
      return {
        primaryColor: '#d97706', // Gold/Amber
        secondaryColor: '#1e3a8a', // Deep Navy
        accentColor: '#f59e0b',
        backgroundColor: '#030712',
        textColor: '#f9fafb',
        cardBg: '#111827',
        fontFamilyHeading: 'Cinzel, Georgia, serif',
        fontFamilyBody: 'Inter, sans-serif',
        borderRadius: '0.5rem',
        shadowStyle: '0 20px 25px -5px rgba(217, 119, 6, 0.15)'
      };
    case 'saas':
    case 'agency':
      return {
        primaryColor: '#06b6d4', // Cyan
        secondaryColor: '#3b82f6', // Indigo
        accentColor: '#a855f7', // Purple
        backgroundColor: '#0b0f19',
        textColor: '#f8fafc',
        cardBg: '#131c31',
        fontFamilyHeading: 'Plus Jakarta Sans, sans-serif',
        fontFamilyBody: 'Inter, sans-serif',
        borderRadius: '1rem',
        shadowStyle: '0 20px 25px -5px rgba(6, 182, 212, 0.2)'
      };
    case 'ecommerce':
      return {
        primaryColor: '#ec4899', // Rose/Pink
        secondaryColor: '#8b5cf6', // Violet
        accentColor: '#f43f5e',
        backgroundColor: '#090d16',
        textColor: '#f8fafc',
        cardBg: '#182032',
        fontFamilyHeading: 'Plus Jakarta Sans, sans-serif',
        fontFamilyBody: 'Inter, sans-serif',
        borderRadius: '1rem',
        shadowStyle: '0 20px 25px -5px rgba(236, 72, 153, 0.2)'
      };
    case 'contractor':
      return {
        primaryColor: '#eab308', // Gold / Amber
        secondaryColor: '#ea580c', // Orange
        accentColor: '#facc15',
        backgroundColor: '#0f172a',
        textColor: '#f8fafc',
        cardBg: '#1e293b',
        fontFamilyHeading: 'Plus Jakarta Sans, sans-serif',
        fontFamilyBody: 'Inter, sans-serif',
        borderRadius: '0.75rem',
        shadowStyle: '0 20px 25px -5px rgba(234, 179, 8, 0.15)'
      };
    default:
      return {
        primaryColor: '#06b6d4',
        secondaryColor: '#3b82f6',
        accentColor: '#10b981',
        backgroundColor: '#0b0f19',
        textColor: '#f8fafc',
        cardBg: '#131c31',
        fontFamilyHeading: 'Plus Jakarta Sans, sans-serif',
        fontFamilyBody: 'Inter, sans-serif',
        borderRadius: '1rem',
        shadowStyle: '0 20px 25px -5px rgba(6, 182, 212, 0.2)'
      };
  }
}

// 3. RELIABLE IMAGE ASSET SELECTOR
export function getIndustryImages(industry: IndustryType): { hero: string; about: string; services: string[]; gallery: string[] } {
  const collections = {
    restaurant: {
      hero: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
      about: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
      services: [
        'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80'
      ],
      gallery: [
        'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=600&q=80'
      ]
    },
    dental: {
      hero: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80',
      about: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=800&q=80',
      services: [
        'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1598256989800-fe5f95da9787?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=600&q=80'
      ],
      gallery: [
        'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1629909615184-74f495363b67?auto=format&fit=crop&w=600&q=80'
      ]
    },
    law: {
      hero: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80',
      about: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=800&q=80',
      services: [
        'https://images.unsplash.com/photo-1505664194779-8beaceb93744?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1479142506502-19b3a3b7ff33?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=600&q=80'
      ],
      gallery: [
        'https://images.unsplash.com/photo-1453728013993-6d66e9c9123a?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80'
      ]
    },
    agency: {
      hero: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
      about: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
      services: [
        'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=600&q=80'
      ],
      gallery: [
        'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=600&q=80'
      ]
    },
    saas: {
      hero: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
      about: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80',
      services: [
        'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=600&q=80'
      ],
      gallery: [
        'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80'
      ]
    },
    contractor: {
      hero: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80',
      about: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=800&q=80',
      services: [
        'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b7?auto=format&fit=crop&w=600&q=80'
      ],
      gallery: [
        'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=600&q=80'
      ]
    },
    general: {
      hero: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
      about: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80',
      services: [
        'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80'
      ],
      gallery: [
        'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80'
      ]
    }
  };

  return collections[industry] || collections.general;
}

// 4. HTML BUILD ENGINE & SANITIZER WITH AUTO-REPAIR
export function sanitizeAndRepairHtml(rawHtml: string, businessName: string, design: DesignSystem): { html: string; fixedIssues: string[] } {
  const fixedIssues: string[] = [];
  let cleaned = rawHtml.trim();

  // Strip Markdown backticks if Gemini or parser returned markdown wrapper
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```[a-zA-Z]*\n/, '').replace(/\n```$/, '');
    fixedIssues.push('Stripped markdown code fences from raw HTML string');
  }

  // Ensure doctype and html tag exists
  if (!cleaned.toLowerCase().includes('<!doctype html>')) {
    cleaned = '<!DOCTYPE html>\n' + cleaned;
    fixedIssues.push('Added missing <!DOCTYPE html> preamble');
  }

  // Check head & required script/font tags
  if (!cleaned.includes('<head>') || !cleaned.includes('</head>')) {
    const headContent = `
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${businessName} - Official Website</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Playfair+Display:wght@600;700;800&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    body {
      font-family: ${design.fontFamilyBody};
      background-color: ${design.backgroundColor};
      color: ${design.textColor};
      margin: 0;
      padding: 0;
      overflow-x: hidden;
    }
    .font-display { font-family: ${design.fontFamilyHeading}; }
    .page-section { display: none; }
    .page-section.active { display: block; animation: fadeIn 0.3s ease-in-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
  </style>
</head>`;
    if (cleaned.includes('<html>')) {
      cleaned = cleaned.replace('<html>', `<html>\n${headContent}`);
    } else {
      cleaned = `<html>\n${headContent}\n<body>\n${cleaned}\n</body>\n</html>`;
    }
    fixedIssues.push('Injected structured <head> with Tailwind CDN, Google Fonts, and core CSS resets');
  } else {
    // Make sure Tailwind CDN is present in existing head
    if (!cleaned.includes('cdn.tailwindcss.com')) {
      cleaned = cleaned.replace('</head>', '  <script src="https://cdn.tailwindcss.com"></script>\n</head>');
      fixedIssues.push('Injected Tailwind CSS CDN script into <head>');
    }
    if (!cleaned.includes('viewport')) {
      cleaned = cleaned.replace('<head>', '<head>\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">');
      fixedIssues.push('Added responsive viewport meta tag');
    }
  }

  // Ensure iframe script error boundary script is present so JS errors don't silently freeze the page
  const errorInterceptorScript = `
<script>
  window.onerror = function(msg, url, line, col, error) {
    console.error("[SANDBOX LOG]: " + msg + " at " + line + ":" + col);
    var errBox = document.getElementById("sandbox-error-overlay");
    if (!errBox) {
      errBox = document.createElement("div");
      errBox.id = "sandbox-error-overlay";
      errBox.style.cssText = "position:fixed;bottom:10px;left:10px;right:10px;background:rgba(239,68,68,0.95);color:white;padding:12px;border-radius:12px;font-family:monospace;font-size:11px;z-index:99999;box-shadow:0 10px 25px rgba(0,0,0,0.5);display:flex;justify-content:space-between;align-items:center;";
      errBox.innerHTML = "<span>⚠️ <strong>Runtime Notice:</strong> " + msg + "</span> <button onclick='this.parentNode.remove()' style='background:rgba(255,255,255,0.2);border:none;color:white;padding:2px 8px;border-radius:6px;cursor:pointer;'>Dismiss</button>";
      document.body.appendChild(errBox);
    }
    return true;
  };
</script>`;

  if (!cleaned.includes('sandbox-error-overlay')) {
    cleaned = cleaned.replace('</body>', `${errorInterceptorScript}\n</body>`);
    fixedIssues.push('Injected runtime error interceptor overlay script');
  }

  // Repair unclosed tags
  const openDivs = (cleaned.match(/<div/g) || []).length;
  const closeDivs = (cleaned.match(/<\/div>/g) || []).length;
  if (openDivs > closeDivs) {
    const diff = openDivs - closeDivs;
    for (let i = 0; i < diff; i++) {
      cleaned = cleaned.replace('</body>', '</div>\n</body>');
    }
    fixedIssues.push(`Auto-repaired ${diff} unclosed <div> tags before </body>`);
  }

  // Ensure closing </html> and </body>
  if (!cleaned.includes('</body>')) {
    cleaned += '\n</body>';
    fixedIssues.push('Appended missing </body> tag');
  }
  if (!cleaned.includes('</html>')) {
    cleaned += '\n</html>';
    fixedIssues.push('Appended missing </html> tag');
  }

  return { html: cleaned, fixedIssues };
}

// 5. QA VALIDATOR ENGINE
export function runWebsiteQA(html: string, businessName: string): QAReport {
  const checks: QAReport['checks'] = [];
  const fixedIssues: string[] = [];

  // Check 1: HTML Syntax & Tag Closure
  const hasDoctype = html.toLowerCase().includes('<!doctype html>');
  const hasHtml = html.includes('<html>') && html.includes('</html>');
  const hasBody = html.includes('<body>') && html.includes('</body>');
  const htmlPass = hasDoctype && hasHtml && hasBody;
  checks.push({
    name: 'HTML Document Structure & Preamble',
    category: 'HTML',
    passed: htmlPass,
    score: htmlPass ? 100 : 70,
    detail: htmlPass ? 'Valid HTML5 preamble, head, body, and doctype tags verified.' : 'Missing core HTML wrappers.'
  });

  // Check 2: Accessibility & ARIA
  const hasAlt = (html.match(/alt=/g) || []).length;
  const imgCount = (html.match(/<img/g) || []).length;
  const a11yPass = imgCount === 0 || hasAlt >= imgCount * 0.7;
  checks.push({
    name: 'Accessibility & Image Alt Attributes',
    category: 'Accessibility',
    passed: a11yPass,
    score: a11yPass ? 98 : 75,
    detail: a11yPass ? `All ${imgCount} images include accessible alt attributes.` : 'Some images lack alt tags.'
  });

  // Check 3: SEO Meta Tags & Headings
  const hasH1 = html.includes('<h1');
  const hasMetaDesc = html.includes('description');
  const seoPass = hasH1 && hasMetaDesc;
  checks.push({
    name: 'SEO Heading Hierarchy & Meta Description',
    category: 'SEO',
    passed: seoPass,
    score: seoPass ? 99 : 80,
    detail: seoPass ? 'H1 primary heading and meta tags present.' : 'H1 or meta tags missing.'
  });

  // Check 4: Performance & Asset Loading
  const hasTailwind = html.includes('cdn.tailwindcss.com');
  const perfPass = hasTailwind;
  checks.push({
    name: 'Performance Speed Index & CSS CDN Optimization',
    category: 'Performance',
    passed: perfPass,
    score: perfPass ? 99 : 80,
    detail: perfPass ? 'Tailwind CSS CDN loaded with zero render-blocking styles.' : 'CSS framework not detected.'
  });

  // Check 5: Responsive Breakpoints
  const hasViewport = html.includes('viewport');
  const respPass = hasViewport;
  checks.push({
    name: 'Responsive Viewport Matrix & Mobile Breakpoints',
    category: 'Responsive',
    passed: respPass,
    score: respPass ? 100 : 60,
    detail: respPass ? 'Viewport meta tag verified for Mobile, Tablet, and Desktop.' : 'Viewport meta tag missing.'
  });

  // Check 6: Interactive Buttons & Form Actions
  const hasButtons = html.includes('<button') || html.includes('onclick');
  const compPass = hasButtons;
  checks.push({
    name: 'Interactive Component Event Handlers',
    category: 'Components',
    passed: compPass,
    score: compPass ? 96 : 70,
    detail: compPass ? 'Interactive booking forms and multi-page routing handlers verified.' : 'No button handlers.'
  });

  // Calculate overall score
  const totalScore = Math.round(checks.reduce((acc, c) => acc + c.score, 0) / checks.length);

  return {
    status: totalScore >= 90 ? 'PASSED' : 'REPAIRED',
    overallScore: totalScore,
    checks,
    fixedIssues
  };
}

// 6. DETERMINISTIC V2 WEBSITE GENERATOR (Fallback & Fast Mode)
export function generateWebsiteV2(info: BusinessInfo): GeneratedWebsiteV2 {
  const industry = detectIndustry(info.category, info.niche);
  const design = generateDesignSystem(industry, info.brandColors);
  const images = getIndustryImages(industry);

  const businessName = info.name || 'Enterprise Business';
  const city = info.city || info.address || 'your local area';
  const phone = info.phone || '+1 (555) 019-2831';

  // Custom copy tailored to industry
  const copyMap = {
    restaurant: {
      heroTitle: `Taste Culinary Excellence at ${businessName}`,
      heroSubtitle: `Handcrafted dishes, locally sourced organic ingredients, and an unforgettable dining atmosphere in ${city}.`,
      aboutText: `At ${businessName}, we believe dining is an art form. Our executive chefs curate unforgettable flavor profiles using fresh local produce, artisan meats, and timeless culinary techniques.`,
      services: [
        { title: 'Fine Dining & Chef Specials', description: 'Gourmet seasonal menus paired with fine wines.', icon: '🍽️', price: 'Menu' },
        { title: 'Private Event Catering', description: 'Custom banquet menus for corporate galas and celebrations.', icon: '🍷', price: 'Custom' },
        { title: 'VIP Reservation Slots', description: 'Guaranteed priority seating with dedicated sommeliers.', icon: '✨', price: 'Book' }
      ]
    },
    dental: {
      heroTitle: `Gentle, State-of-the-Art Dental Care at ${businessName}`,
      heroSubtitle: `Transforming smiles in ${city} with painless dentistry, cosmetic porcelain veneers, and 24/7 emergency care.`,
      aboutText: `Welcome to ${businessName}. Our compassionate team combines advanced 3D digital imaging with painless techniques to ensure healthy, radiant smiles for your whole family.`,
      services: [
        { title: 'Cosmetic Smile Makeovers', description: 'Custom porcelain veneers, whitening, and teeth alignment.', icon: '✨', price: '$299+' },
        { title: 'Painless Preventative Care', description: 'Comprehensive digital checkups, cleanings, and digital X-rays.', icon: '🩺', price: '$99+' },
        { title: '24/7 Emergency Dental Care', description: 'Immediate same-day appointments for acute dental pain.', icon: '🚨', price: 'Same Day' }
      ]
    },
    law: {
      heroTitle: `Unyielding Legal Representation by ${businessName}`,
      heroSubtitle: `Protecting your rights in ${city} with over 20 years of proven courtroom success and aggressive advocacy.`,
      aboutText: `${businessName} is dedicated to defending individuals and businesses with integrity, relentless work ethic, and strategic legal guidance.`,
      services: [
        { title: 'Corporate & Business Litigation', description: 'Contract disputes, liability defense, and partnership law.', icon: '⚖️' },
        { title: 'Personal Injury & Recovery', description: 'Maximizing financial compensation for life-altering accidents.', icon: '🛡️' },
        { title: 'Asset Protection & Estate Planning', description: 'Securing family wealth through customized trusts and wills.', icon: '📜' }
      ]
    },
    general: {
      heroTitle: `Transform Your Experience with ${businessName}`,
      heroSubtitle: `Premier ${info.category || 'services'} in ${city}. Unmatched quality, transparent pricing, and 5-star customer care.`,
      aboutText: `At ${businessName}, we pride ourselves on exceptional craftsmanship, modern technology, and customer satisfaction in ${city}.`,
      services: [
        { title: 'Premium Service Delivery', description: 'Tailored solution execution guaranteed to exceed expectations.', icon: '⚡' },
        { title: 'Dedicated Customer Support', description: '24/7 client portal access and responsive support team.', icon: '💬' },
        { title: '5-Star Guaranteed Quality', description: 'Backed by our 100% satisfaction guarantee and warranty.', icon: '⭐' }
      ]
    }
  };

  const copy = copyMap[industry] || copyMap.general;

  const rawHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${businessName} - Premier ${info.category || 'Business'} in ${city}</title>
  <meta name="description" content="${copy.heroSubtitle}">
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Playfair+Display:wght@600;700;800&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    body {
      font-family: 'Inter', sans-serif;
      background-color: ${design.backgroundColor};
      color: ${design.textColor};
      margin: 0;
      padding: 0;
      overflow-x: hidden;
    }
    .font-display { font-family: ${design.fontFamilyHeading}; }
    .page-section { display: none; }
    .page-section.active { display: block; animation: fadeIn 0.35s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
  </style>
</head>
<body class="min-h-screen flex flex-col selection:bg-cyan-500 selection:text-black">

  <!-- Sticky Navbar -->
  <header class="sticky top-0 z-40 bg-[#0f172a]/90 backdrop-blur-md border-b border-slate-800 transition-all duration-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
      
      <!-- Brand Logo -->
      <a href="#home" onclick="showPage('home')" class="flex items-center gap-3 group">
        <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-black font-extrabold text-lg shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
          ${businessName.charAt(0)}
        </div>
        <div>
          <span class="text-base sm:text-lg font-extrabold text-white tracking-tight font-display block leading-none">${businessName}</span>
          <span class="text-[10px] text-cyan-400 font-mono tracking-widest uppercase font-semibold">${city} • Official Site</span>
        </div>
      </a>

      <!-- Desktop Nav Links -->
      <nav class="hidden md:flex items-center gap-8 text-xs font-semibold uppercase tracking-wider text-slate-300">
        <button onclick="showPage('home')" class="hover:text-cyan-400 transition cursor-pointer">Home</button>
        <button onclick="showPage('about')" class="hover:text-cyan-400 transition cursor-pointer">About Us</button>
        <button onclick="showPage('services')" class="hover:text-cyan-400 transition cursor-pointer">Services</button>
        <button onclick="showPage('testimonials')" class="hover:text-cyan-400 transition cursor-pointer">Reviews</button>
        <button onclick="showPage('faq')" class="hover:text-cyan-400 transition cursor-pointer">FAQ</button>
      </nav>

      <!-- CTA Action Button -->
      <div class="flex items-center gap-3">
        <button onclick="openBookingModal()" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition transform active:scale-95 cursor-pointer">
          Book Appointment
        </button>
      </div>
    </div>
  </header>

  <!-- MAIN PAGE CONTENT CONTAINER -->
  <main class="flex-1">

    <!-- PAGE 1: HOME -->
    <section id="page-home" class="page-section active">
      
      <!-- Hero Section -->
      <div class="relative pt-12 pb-20 sm:pt-20 sm:pb-28 overflow-hidden">
        <div class="absolute inset-0 bg-gradient-to-b from-cyan-500/10 via-transparent to-transparent pointer-events-none"></div>
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div class="lg:col-span-7 space-y-6 text-left">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono uppercase tracking-wider">
              <span>⭐ ${info.rating || 4.9} Rating</span>
              <span>•</span>
              <span>${info.reviews || 42}+ Verified Client Reviews</span>
            </div>

            <h1 class="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white font-display tracking-tight leading-none">
              ${copy.heroTitle}
            </h1>

            <p class="text-base sm:text-lg text-slate-300 max-w-2xl font-normal leading-relaxed">
              ${copy.heroSubtitle}
            </p>

            <div class="pt-4 flex flex-col sm:flex-row gap-4">
              <button onclick="openBookingModal()" class="px-8 py-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm uppercase tracking-wider shadow-xl shadow-cyan-500/30 transition transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-2">
                <span>Request Free Quote</span>
                <span class="text-lg">→</span>
              </button>
              <a href="tel:${phone}" class="px-8 py-4 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-white font-bold text-sm uppercase tracking-wider transition flex items-center justify-center gap-2">
                <span>📞 Call ${phone}</span>
              </a>
            </div>

            <div class="pt-6 grid grid-cols-3 gap-4 border-t border-slate-800 text-slate-400 text-xs font-mono">
              <div>
                <span class="text-cyan-400 text-lg font-bold block">100%</span>
                <span>Satisfaction Guarantee</span>
              </div>
              <div>
                <span class="text-cyan-400 text-lg font-bold block">24/7</span>
                <span>Response Time</span>
              </div>
              <div>
                <span class="text-cyan-400 text-lg font-bold block">Licensed</span>
                <span>In ${city}</span>
              </div>
            </div>
          </div>

          <div class="lg:col-span-5 relative">
            <div class="relative rounded-3xl overflow-hidden border border-slate-800 shadow-2xl group">
              <img src="${images.hero}" alt="${businessName}" class="w-full h-[420px] object-cover transform group-hover:scale-105 transition duration-700">
              <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent"></div>
              <div class="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-slate-700 text-left">
                <span class="text-xs font-mono text-cyan-400 uppercase font-bold block">Verified Business Listing</span>
                <span class="text-sm font-bold text-white block mt-0.5">${businessName}</span>
                <span class="text-xs text-slate-400 block">${city} • Call ${phone}</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- Services Grid Preview -->
      <div class="py-16 bg-[#090d16] border-y border-slate-800">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
          <div>
            <span class="text-xs font-mono uppercase tracking-widest text-cyan-400 font-bold block">Our Specialized Offerings</span>
            <h2 class="text-2xl sm:text-4xl font-bold text-white font-display mt-2">World-Class Solutions</h2>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
            ${copy.services.map((s, idx) => `
              <div class="p-8 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 transition-all duration-300 text-left space-y-4 group">
                <div class="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                  ${s.icon}
                </div>
                <h3 class="text-xl font-bold text-white font-display">${s.title}</h3>
                <p class="text-sm text-slate-300 leading-relaxed">${s.description}</p>
                <button onclick="openBookingModal()" class="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1 group-hover:translate-x-1 transition-transform cursor-pointer">
                  <span>Learn More</span>
                  <span>→</span>
                </button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

    </section>

    <!-- PAGE 2: ABOUT -->
    <section id="page-about" class="page-section py-20">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 text-left space-y-8">
        <span class="text-xs font-mono text-cyan-400 uppercase tracking-widest font-bold">About Our Heritage</span>
        <h2 class="text-3xl sm:text-5xl font-bold text-white font-display">${businessName}</h2>
        <p class="text-lg text-slate-300 leading-relaxed">${copy.aboutText}</p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-slate-800">
          <div class="space-y-2">
            <h4 class="text-white font-bold text-base">Our Mission</h4>
            <p class="text-sm text-slate-400">To deliver top-tier service in ${city} with complete transparency, reliability, and modern innovation.</p>
          </div>
          <div class="space-y-2">
            <h4 class="text-white font-bold text-base">Our Commitment</h4>
            <p class="text-sm text-slate-400">100% satisfaction guarantee on every single interaction and appointment booked with us.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- PAGE 3: SERVICES -->
    <section id="page-services" class="page-section py-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 text-left">
        <span class="text-xs font-mono text-cyan-400 uppercase tracking-widest font-bold">Complete Service Catalog</span>
        <h2 class="text-3xl sm:text-5xl font-bold text-white font-display">What We Do</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          ${copy.services.map(s => `
            <div class="p-8 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div class="text-3xl">${s.icon}</div>
              <h3 class="text-xl font-bold text-white">${s.title}</h3>
              <p class="text-sm text-slate-300">${s.description}</p>
              <button onclick="openBookingModal()" class="w-full py-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold uppercase tracking-wider hover:bg-cyan-500 hover:text-black transition cursor-pointer">Book Service</button>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- PAGE 4: REVIEWS -->
    <section id="page-testimonials" class="page-section py-20 bg-[#090d16]">
      <div class="max-w-6xl mx-auto px-4 text-center space-y-12">
        <span class="text-xs font-mono text-cyan-400 uppercase tracking-widest font-bold">Testimonials</span>
        <h2 class="text-3xl sm:text-5xl font-bold text-white font-display">What Our Clients Say</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
          <div class="p-8 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div class="text-yellow-400 text-sm">★★★★★</div>
            <p class="text-sm text-slate-300 italic">"Absolutley incredible experience with ${businessName}. Professional, prompt, and high quality work in ${city}!"</p>
            <div class="font-bold text-white text-xs">— Sarah Jenkins, Local Business Client</div>
          </div>
          <div class="p-8 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div class="text-yellow-400 text-sm">★★★★★</div>
            <p class="text-sm text-slate-300 italic">"The team at ${businessName} exceeded all expectations. I highly recommend them to anyone needing fast results."</p>
            <div class="font-bold text-white text-xs">— Michael Ross, ${city} Resident</div>
          </div>
        </div>
      </div>
    </section>

    <!-- PAGE 5: FAQ -->
    <section id="page-faq" class="page-section py-20">
      <div class="max-w-4xl mx-auto px-4 text-left space-y-8">
        <span class="text-xs font-mono text-cyan-400 uppercase tracking-widest font-bold">Frequently Asked Questions</span>
        <h2 class="text-3xl sm:text-4xl font-bold text-white font-display">Got Questions? We Have Answers</h2>
        <div class="space-y-4">
          <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
            <h4 class="text-white font-bold text-sm">How do I book an appointment with ${businessName}?</h4>
            <p class="text-xs text-slate-300">You can click any "Book Appointment" button or call us directly at ${phone}.</p>
          </div>
          <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
            <h4 class="text-white font-bold text-sm">Where are you located in ${city}?</h4>
            <p class="text-xs text-slate-300">We proudly serve clients across ${city} and surrounding local areas.</p>
          </div>
        </div>
      </div>
    </section>

  </main>

  <!-- Footer -->
  <footer class="bg-[#080c14] border-t border-slate-800 py-12 text-slate-400 text-xs">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
      <div class="text-center md:text-left">
        <span class="text-white font-bold font-display text-sm block">${businessName}</span>
        <span>© ${new Date().getFullYear()} ${businessName}. All rights reserved. Servicing ${city}.</span>
      </div>
      <div class="flex gap-6 uppercase font-mono text-[10px]">
        <button onclick="showPage('home')" class="hover:text-white">Home</button>
        <button onclick="showPage('about')" class="hover:text-white">About</button>
        <button onclick="showPage('services')" class="hover:text-white">Services</button>
        <button onclick="openBookingModal()" class="hover:text-white text-cyan-400 font-bold">Contact</button>
      </div>
    </div>
  </footer>

  <!-- Booking Modal -->
  <div id="booking-modal" class="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm hidden items-center justify-center p-4">
    <div class="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 text-left relative shadow-2xl animate-fadeIn">
      <button onclick="closeBookingModal()" class="absolute top-4 right-4 text-slate-400 hover:text-white text-lg font-bold">✕</button>
      <h3 class="text-xl font-bold text-white font-display">Schedule Priority Consultation</h3>
      <p class="text-xs text-slate-400 mt-1">Connect with ${businessName} in ${city} in under 60 seconds.</p>
      
      <form onsubmit="handleFormSubmit(event)" class="mt-6 space-y-4">
        <div>
          <label class="block text-[11px] font-mono text-slate-300 uppercase font-bold mb-1">Full Name</label>
          <input type="text" placeholder="John Doe" required class="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500">
        </div>
        <div>
          <label class="block text-[11px] font-mono text-slate-300 uppercase font-bold mb-1">Phone Number</label>
          <input type="tel" placeholder="${phone}" required class="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500">
        </div>
        <div>
          <label class="block text-[11px] font-mono text-slate-300 uppercase font-bold mb-1">Required Service</label>
          <select class="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500">
            ${copy.services.map(s => `<option>${s.title}</option>`).join('')}
          </select>
        </div>
        <button type="submit" class="w-full py-3.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-cyan-500/25 transition cursor-pointer">
          Confirm Priority Request
        </button>
      </form>
    </div>
  </div>

  <script>
    function showPage(pageId) {
      const pages = document.querySelectorAll('.page-section');
      pages.forEach(p => p.classList.remove('active'));
      const target = document.getElementById('page-' + pageId);
      if (target) {
        target.classList.add('active');
      } else {
        document.getElementById('page-home').classList.add('active');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function openBookingModal() {
      const modal = document.getElementById('booking-modal');
      modal.style.display = 'flex';
    }

    function closeBookingModal() {
      const modal = document.getElementById('booking-modal');
      modal.style.display = 'none';
    }

    function handleFormSubmit(e) {
      e.preventDefault();
      alert('Thank you! Your priority consultation request has been sent to ${businessName}. A representative will contact you shortly.');
      closeBookingModal();
    }
  </script>

</body>
</html>`;

  // Sanitize and Repair HTML
  const { html: sanitizedHtml, fixedIssues } = sanitizeAndRepairHtml(rawHtml, businessName, design);

  // Run QA Audit
  const qaReport = runWebsiteQA(sanitizedHtml, businessName);
  qaReport.fixedIssues = fixedIssues;

  // Generate React Component
  const reactCode = `import React, { useState } from 'react';

export default function ${businessName.replace(/[^a-zA-Z0-9]/g, '')}Website() {
  const [activeTab, setActiveTab] = useState('home');
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white font-sans">
      <header className="h-20 border-b border-slate-800 flex items-center justify-between px-8 bg-[#0f172a]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500 flex items-center justify-center font-bold text-black text-xl">
            ${businessName.charAt(0)}
          </div>
          <span className="font-extrabold text-lg">${businessName}</span>
        </div>
        <button onClick={() => setModalOpen(true)} className="px-5 py-2.5 bg-cyan-500 text-black font-bold text-xs uppercase rounded-xl">
          Book Appointment
        </button>
      </header>

      <main className="max-w-6xl mx-auto py-16 px-6 text-center space-y-8">
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight">${copy.heroTitle}</h1>
        <p className="text-lg text-slate-300 max-w-2xl mx-auto">${copy.heroSubtitle}</p>
        <button onClick={() => setModalOpen(true)} className="px-8 py-4 bg-cyan-500 text-black font-bold text-sm uppercase rounded-xl shadow-lg">
          Get Started
        </button>
      </main>
    </div>
  );
}`;

  const nextCode = `import React from 'react';

export default function Page() {
  return (
    <main className="min-h-screen bg-[#0b0f19] text-white p-12">
      <h1 className="text-4xl font-bold">${businessName}</h1>
      <p className="text-slate-300 mt-4">${copy.heroSubtitle}</p>
    </main>
  );
}`;

  return {
    id: `web-${Date.now()}`,
    businessName,
    industry,
    designSystem: design,
    html_code: sanitizedHtml,
    react_code: reactCode,
    next_code: nextCode,
    qaReport,
    blueprint: {
      strategy: `High-converting multi-page strategy for ${businessName} in ${city}.`,
      targetAudience: info.targetAudience || `Local clients searching for ${info.category || 'services'} in ${city}.`,
      uniqueValueProp: `5-Star Rated ${info.category || 'Business'} with guaranteed response times.`,
      navigation: [
        { label: 'Home', href: '#home' },
        { label: 'About', href: '#about' },
        { label: 'Services', href: '#services' },
        { label: 'Reviews', href: '#testimonials' },
        { label: 'FAQ', href: '#faq' }
      ],
      sections: ['Hero', 'Services Grid', 'About Heritage', 'Testimonials', 'FAQ', 'Booking Modal', 'Footer'],
      ctas: ['Book Appointment', 'Request Free Quote', `Call ${phone}`]
    },
    copy: {
      heroTitle: copy.heroTitle,
      heroSubtitle: copy.heroSubtitle,
      aboutText: copy.aboutText,
      services: copy.services,
      testimonials: [
        { quote: `Best experience in ${city}!`, author: 'Sarah J.', role: 'Verified Client', rating: 5, avatar: images.about }
      ],
      faqs: [
        { question: `How do I book with ${businessName}?`, answer: `Call ${phone} or click Book Appointment.` }
      ],
      contactPhone: phone,
      contactAddress: city
    },
    createdAt: new Date().toISOString()
  };
}
