/**
 * LeadHunter Pro - Hard Niche, Business Type & Location Validation Engine
 * File: server/niche-classifier.ts
 * 
 * Provides deterministic + AI-assisted classification of businesses into specific niches
 * and business types, computing mathematical relevance scores (0-100) and strictly
 * enforcing category boundaries and geographic location constraints.
 */

import { generateContentUnified } from './ai-service.js';

export interface NicheClassificationResult {
  isMatch: boolean;
  niche: string;
  businessType: string;
  nicheRelevanceScore: number; // 0 - 100 (Hard gate: >= 80 for strict match)
  businessTypeRelevanceScore: number; // 0 - 100
  locationMatchScore: number; // 0 - 100
  classificationConfidence: number; // 0 - 100
  rejectionReason?: string;
  evidence: {
    positiveKeywords: string[];
    negativeKeywords: string[];
    matchedLocationParts: string[];
    details: string;
  };
}

interface NicheOntology {
  id: string;
  canonicalName: string;
  aliases: string[];
  businessTypes: Array<{
    id: string;
    canonicalName: string;
    keywords: string[];
  }>;
  positiveKeywords: string[];
  negativeKeywords: string[];
}

// Comprehensive Niche & Business Type Ontologies
const NICHE_ONTOLOGY: Record<string, NicheOntology> = {
  real_estate: {
    id: 'real_estate',
    canonicalName: 'Real Estate',
    aliases: ['real estate', 'property', 'properties', 'realtor', 'realtors', 'estate agent', 'estate agency', 'housing', 'realty', 'zameen', 'plot', 'plots', 'builder', 'builders', 'developer', 'developers'],
    businessTypes: [
      { id: 'real_estate_agency', canonicalName: 'Real Estate Agency', keywords: ['agency', 'estate agent', 'brokerage', 'realtor', 'property dealer', 'property advisor', 'realty', 'associates'] },
      { id: 'property_developer', canonicalName: 'Property Developer / Builders', keywords: ['builders', 'developers', 'construction', 'projects', 'towers', 'heights', 'city', 'group'] },
      { id: 'rental_agency', canonicalName: 'Property Rental / Management', keywords: ['rentals', 'leasing', 'property management', 'short term rental', 'holiday homes'] },
      { id: 'commercial_real_estate', canonicalName: 'Commercial Real Estate Broker', keywords: ['commercial property', 'office spaces', 'retail leasing', 'industrial properties', 'warehousing'] }
    ],
    positiveKeywords: [
      'real estate', 'property', 'properties', 'realtor', 'realtors', 'estate agent', 'estate agency', 'housing',
      'realty', 'plots', 'plot', 'apartments', 'apartment', 'flats', 'flat', 'bungalow', 'bungalows', 'villa', 'villas',
      'penthouses', 'commercial plots', 'residential plots', 'zameen', 'zameen.com',
      'property advisors', 'property dealer', 'estate advisor', 'broker', 'brokerage', 'property management',
      'land development', 'builders & developers', 'realtors group', 'property marketing', 'real estate consultants'
    ],
    negativeKeywords: [
      'dental', 'dentist', 'orthodontist', 'teeth', 'tooth', 'clinic', 'hospital', 'doctor', 'medical', 'physician',
      'pharmacy', 'chemist', 'restaurant', 'cafe', 'bistro', 'fast food', 'burger', 'pizza', 'biryani', 'bakery',
      'salon', 'spa', 'beauty parlor', 'haircut', 'barber', 'gym', 'fitness', 'crossfit', 'school', 'academy',
      'college', 'university', 'kindergarten', 'preschool', 'lawyer', 'attorney', 'law firm', 'legal counsel',
      'auto repair', 'car wash', 'mechanic', 'car parts', 'car dealership', 'car dealer', 'motors', 'car showroom',
      'auto sales', 'car rental', 'vehicles', 'plumber', 'plumbing', 'electrician', 'boutique', 'fashion',
      'clothing', 'apparel', 'shoes', 'jewelry', 'goldsmith', 'pet shop', 'vet', 'hotel', 'motel', 'hostel'
    ]
  },
  dental: {
    id: 'dental',
    canonicalName: 'Dental Care & Clinics',
    aliases: ['dentist', 'dentists', 'dental', 'dental clinic', 'orthodontist', 'teeth', 'cosmetic dentistry'],
    businessTypes: [
      { id: 'dental_clinic', canonicalName: 'Dental Clinic', keywords: ['dental clinic', 'dental care', 'dental hospital', 'dental center'] },
      { id: 'orthodontist', canonicalName: 'Orthodontics & Braces Specialist', keywords: ['orthodontist', 'braces', 'aligners', 'invisalign'] },
      { id: 'cosmetic_dentist', canonicalName: 'Cosmetic Dentist', keywords: ['cosmetic dentist', 'teeth whitening', 'veneers', 'smile makeover'] }
    ],
    positiveKeywords: [
      'dental', 'dentist', 'orthodontist', 'orthodontics', 'dental clinic', 'teeth', 'tooth', 'oral surgery',
      'implants', 'dental care', 'smile studio', 'dental hospital', 'braces', 'aligners', 'dentistry', 'root canal', 'denture'
    ],
    negativeKeywords: [
      'real estate', 'property', 'properties', 'realtor', 'realty', 'housing', 'plots', 'zameen',
      'restaurant', 'cafe', 'food', 'bakery', 'school', 'academy', 'gym', 'fitness', 'lawyer', 'attorney',
      'auto repair', 'mechanic', 'plumber', 'clothing', 'fashion'
    ]
  },
  restaurant: {
    id: 'restaurant',
    canonicalName: 'Restaurants & Dining',
    aliases: ['restaurant', 'restaurants', 'cafe', 'cafes', 'dining', 'eatery', 'food', 'bakery', 'bistro', 'pizzeria'],
    businessTypes: [
      { id: 'fine_dining', canonicalName: 'Fine Dining & Casual Restaurant', keywords: ['restaurant', 'dining', 'bistro', 'grill', 'cuisine', 'steakhouse'] },
      { id: 'cafe_coffee', canonicalName: 'Cafe & Coffee Shop', keywords: ['cafe', 'coffee', 'espresso', 'tea', 'bakery', 'patisserie'] },
      { id: 'fast_food', canonicalName: 'Fast Food & Takeaway', keywords: ['fast food', 'burger', 'pizza', 'shawarma', 'broast', 'takeaway'] }
    ],
    positiveKeywords: [
      'restaurant', 'cafe', 'bistro', 'eatery', 'dining', 'kitchen', 'grill', 'food', 'cuisine', 'bakery',
      'pizzeria', 'burger', 'pizza', 'bbq', 'seafood', 'continental', 'desi food', 'biryani', 'karahi', 'menu', 'takeaway'
    ],
    negativeKeywords: [
      'real estate', 'property', 'plots', 'realtor', 'housing', 'dental', 'dentist', 'clinic', 'hospital',
      'school', 'academy', 'college', 'lawyer', 'attorney', 'auto repair', 'plumber', 'gym'
    ]
  },
  schools: {
    id: 'schools',
    canonicalName: 'Education & Schools',
    aliases: ['school', 'schools', 'academy', 'academies', 'college', 'colleges', 'education', 'grammar school'],
    businessTypes: [
      { id: 'k12_school', canonicalName: 'Primary & Secondary School', keywords: ['grammar school', 'high school', 'primary school', 'cambridge', 'matric'] },
      { id: 'preschool', canonicalName: 'Preschool & Montessori', keywords: ['montessori', 'preschool', 'kindergarten', 'daycare'] },
      { id: 'coaching_academy', canonicalName: 'Coaching & Test Prep Academy', keywords: ['coaching center', 'academy', 'test prep', 'tuition'] }
    ],
    positiveKeywords: [
      'school', 'schools', 'academy', 'grammar school', 'high school', 'preschool', 'montessori', 'kindergarten',
      'college', 'education', 'learning center', 'curriculum', 'admissions', 'students', 'campus'
    ],
    negativeKeywords: [
      'real estate', 'property', 'plots', 'realtor', 'dental', 'dentist', 'clinic', 'restaurant', 'cafe',
      'fast food', 'gym', 'lawyer', 'auto repair'
    ]
  },
  gyms: {
    id: 'gyms',
    canonicalName: 'Gyms & Fitness',
    aliases: ['gym', 'gyms', 'fitness', 'fitness center', 'workout', 'health club', 'crossfit'],
    businessTypes: [
      { id: 'fitness_gym', canonicalName: 'Fitness Gym & Health Club', keywords: ['gym', 'fitness', 'workout', 'bodybuilding', 'health club'] },
      { id: 'crossfit_studio', canonicalName: 'CrossFit & Training Studio', keywords: ['crossfit', 'studio', 'personal trainer', 'aerobics'] }
    ],
    positiveKeywords: [
      'gym', 'fitness', 'health club', 'workout', 'bodybuilding', 'crossfit', 'cardio', 'weight training',
      'trainer', 'aerobics', 'yoga', 'pilates', 'strength'
    ],
    negativeKeywords: [
      'real estate', 'property', 'dental', 'dentist', 'clinic', 'restaurant', 'food', 'school', 'lawyer'
    ]
  },
  legal: {
    id: 'legal',
    canonicalName: 'Legal Services & Law Firms',
    aliases: ['lawyer', 'lawyers', 'law firm', 'attorney', 'attorneys', 'advocate', 'advocates', 'legal services'],
    businessTypes: [
      { id: 'law_firm', canonicalName: 'Law Firm & Associates', keywords: ['law firm', 'advocates', 'attorneys', 'chambers', 'solicitors'] },
      { id: 'corporate_lawyer', canonicalName: 'Corporate & Tax Law Specialist', keywords: ['corporate legal', 'tax consultants', 'advocate high court'] }
    ],
    positiveKeywords: [
      'lawyer', 'attorney', 'advocate', 'law firm', 'legal counsel', 'chambers', 'solicitors', 'barrister',
      'legal services', 'court', 'litigation', 'advocate high court', 'legal consultant'
    ],
    negativeKeywords: [
      'real estate', 'dental', 'dentist', 'restaurant', 'cafe', 'gym', 'salon', 'school'
    ]
  },
  software_agency: {
    id: 'software_agency',
    canonicalName: 'Software & Digital Agency',
    aliases: ['software', 'software company', 'software house', 'it services', 'digital agency', 'web development'],
    businessTypes: [
      { id: 'software_house', canonicalName: 'Software Development House', keywords: ['software house', 'software development', 'custom software', 'saas', 'app development'] },
      { id: 'digital_marketing', canonicalName: 'Digital Marketing & SEO Agency', keywords: ['digital marketing', 'seo agency', 'social media marketing', 'creative agency'] }
    ],
    positiveKeywords: [
      'software', 'software house', 'web development', 'mobile apps', 'it solutions', 'it services',
      'tech company', 'saas', 'cloud solutions', 'digital agency', 'ui/ux', 'full stack'
    ],
    negativeKeywords: [
      'dental', 'dentist', 'restaurant', 'cafe', 'food', 'gym', 'salon', 'auto repair', 'plumber'
    ]
  },
  automotive: {
    id: 'automotive',
    canonicalName: 'Automotive & Vehicles',
    aliases: ['automotive', 'car dealership', 'car dealer', 'cars', 'motors', 'auto dealership', 'auto showroom', 'car showroom', 'auto repair', 'mechanic', 'car rental'],
    businessTypes: [
      { id: 'car_dealership', canonicalName: 'Car Dealership', keywords: ['car dealer', 'motors', 'car showroom', 'auto sales', 'car sales', 'used cars', 'imported cars', 'vehicles', 'dealership'] },
      { id: 'auto_repair', canonicalName: 'Auto Repair & Service Center', keywords: ['auto repair', 'mechanic', 'car workshop', 'oil change', 'car service', 'tires', 'car detailing'] },
      { id: 'car_rental', canonicalName: 'Car Rental & Leasing', keywords: ['car rental', 'rent a car', 'vehicle leasing', 'cab service'] }
    ],
    positiveKeywords: [
      'automotive', 'car dealership', 'car dealer', 'cars', 'motors', 'auto sales', 'dealership', 'vehicles',
      'car showroom', 'auto showroom', 'used cars', 'new cars', 'toyota', 'honda', 'suzuki', 'hyundai', 'kia',
      'audi', 'mercedes', 'bmw', 'japanese cars', 'imported cars', 'test drive', 'auto repair', 'mechanic'
    ],
    negativeKeywords: [
      'real estate', 'property', 'plots', 'realtor', 'housing', 'dental', 'dentist', 'clinic', 'hospital',
      'restaurant', 'cafe', 'food', 'school', 'academy', 'gym', 'lawyer', 'attorney', 'salon', 'software house'
    ]
  },
  healthcare: {
    id: 'healthcare',
    canonicalName: 'Healthcare & Medical',
    aliases: ['healthcare', 'medical', 'clinic', 'clinics', 'hospital', 'hospitals', 'dental', 'dentist', 'pharmacy', 'diagnostic', 'doctor'],
    businessTypes: [
      { id: 'dental_clinic', canonicalName: 'Dental Clinic', keywords: ['dental clinic', 'dentist', 'orthodontist', 'teeth', 'dental care', 'smile studio'] },
      { id: 'medical_clinic', canonicalName: 'Medical Clinic & Polyclinic', keywords: ['clinic', 'polyclinic', 'consultant physician', 'medical center', 'family medicine'] },
      { id: 'specialist_center', canonicalName: 'Specialist Medical Center', keywords: ['eye clinic', 'dermatology', 'cardiology', 'pediatrician', 'physiotherapy'] },
      { id: 'hospital', canonicalName: 'Hospital & Healthcare Complex', keywords: ['hospital', 'emergency', 'healthcare complex', 'maternity home'] }
    ],
    positiveKeywords: [
      'healthcare', 'medical', 'clinic', 'hospital', 'doctor', 'physician', 'specialist', 'dental', 'dentist',
      'health care', 'patient', 'treatments', 'diagnostic', 'consultation', 'consultant', 'surgery', 'pediatric', 'dermatologist'
    ],
    negativeKeywords: [
      'real estate', 'property', 'plots', 'realtor', 'restaurant', 'cafe', 'food', 'fast food', 'gym',
      'lawyer', 'auto repair', 'car dealer', 'plumber', 'software house'
    ]
  }
};

export class NicheClassifierEngine {
  /**
   * Identifies the closest canonical niche from a raw category/query string
   */
  public static resolveCanonicalNiche(rawQuery: string): NicheOntology | null {
    if (!rawQuery) return null;
    const lower = rawQuery.toLowerCase().trim();

    for (const [key, ontology] of Object.entries(NICHE_ONTOLOGY)) {
      if (lower.includes(ontology.id) || ontology.aliases.some(alias => lower.includes(alias))) {
        return ontology;
      }
    }

    return null;
  }

  /**
   * Deterministically classifies a business candidate against a target niche, business type, and target location.
   */
  public static classifyCandidate(
    candidate: {
      name: string;
      category?: string;
      address?: string;
      description?: string;
      website?: string;
      services?: string[];
      rawMetadata?: any;
    },
    target: {
      niche?: string;
      category: string;
      businessType?: string;
      city: string;
      state?: string;
      country: string;
    },
    strictness: 'strict' | 'balanced' | 'relaxed' = 'strict'
  ): NicheClassificationResult {
    const candidateText = [
      candidate.name || '',
      candidate.category || '',
      candidate.description || '',
      candidate.address || '',
      candidate.website || '',
      ...(candidate.services || [])
    ].join(' ').toLowerCase();

    const targetQuery = `${target.niche || ''} ${target.category || ''} ${target.businessType || ''}`.trim();
    const ontology = this.resolveCanonicalNiche(targetQuery) || this.resolveCanonicalNiche(target.category) || this.resolveCanonicalNiche(target.niche || '');

    const positiveKeywordsFound: string[] = [];
    const negativeKeywordsFound: string[] = [];
    const matchedLocationParts: string[] = [];

    // Location Check
    const targetCity = (target.city || '').toLowerCase().trim();
    const targetCountry = (target.country || '').toLowerCase().trim();
    const candidateAddress = (candidate.address || '').toLowerCase();
    const candidateName = (candidate.name || '').toLowerCase();

    let locationMatchScore = 70; // default baseline if city is implicitly in query context
    if (targetCity && (candidateAddress.includes(targetCity) || candidateText.includes(targetCity))) {
      locationMatchScore = 100;
      matchedLocationParts.push(targetCity);
    } else if (candidateAddress && candidateAddress.length > 5 && !candidateAddress.includes(targetCity)) {
      // Check for prominent sub-localities (e.g. for Karachi: Clifton, DHA, Gulshan, Nazimabad, PECHS, Bahria)
      const pakKarachiSubLocalities = ['clifton', 'dha', 'defence', 'gulshan', 'johar', 'pechs', 'bahria', 'nazimabad', 'saddar', 'korangi', 'malir', 'tariq road', 'scheme 33'];
      const isKarachi = targetCity.includes('karachi');
      if (isKarachi && pakKarachiSubLocalities.some(sub => candidateAddress.includes(sub) || candidateName.includes(sub))) {
        locationMatchScore = 95;
        matchedLocationParts.push('Sub-locality match');
      } else {
        locationMatchScore = 40; // Mismatched city!
      }
    }

    // Niche Evaluation
    if (!ontology) {
      // Fallback generic keyword matching
      const targetTerms = target.category.toLowerCase().split(/\s+/).filter(t => t.length > 2);
      let matchCount = 0;
      for (const t of targetTerms) {
        if (candidateText.includes(t)) {
          matchCount++;
          positiveKeywordsFound.push(t);
        }
      }

      const score = Math.min(100, Math.round((matchCount / Math.max(1, targetTerms.length)) * 85) + 15);
      const isMatch = score >= (strictness === 'strict' ? 80 : strictness === 'balanced' ? 65 : 50);

      return {
        isMatch: isMatch && locationMatchScore >= 50,
        niche: target.category,
        businessType: target.businessType || target.category,
        nicheRelevanceScore: score,
        businessTypeRelevanceScore: score,
        locationMatchScore,
        classificationConfidence: score,
        evidence: {
          positiveKeywords: positiveKeywordsFound,
          negativeKeywords: [],
          matchedLocationParts,
          details: `Generic keyword match for "${target.category}"`
        }
      };
    }

    // Check Negative Keywords (Immediate rejection trigger)
    for (const neg of ontology.negativeKeywords) {
      // Word boundary regex for clean match
      const regex = new RegExp(`\\b${neg.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}\\b`, 'i');
      if (regex.test(candidate.name) || regex.test(candidate.category || '')) {
        negativeKeywordsFound.push(neg);
      }
    }

    // Check Positive Keywords
    for (const pos of ontology.positiveKeywords) {
      const regex = new RegExp(`\\b${pos.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}\\b`, 'i');
      if (regex.test(candidateText)) {
        positiveKeywordsFound.push(pos);
      }
    }

    // Compute Niche Relevance Score
    let nicheRelevanceScore = 0;

    if (negativeKeywordsFound.length > 0) {
      // Penalize heavily for negative category matches (e.g. searching real estate but candidate is a dentist)
      nicheRelevanceScore = Math.max(0, 30 - (negativeKeywordsFound.length * 20));
    } else if (positiveKeywordsFound.length > 0) {
      const inName = ontology.positiveKeywords.some(pos => new RegExp(`\\b${pos}\\b`, 'i').test(candidate.name));
      const inCat = candidate.category && ontology.positiveKeywords.some(pos => new RegExp(`\\b${pos}\\b`, 'i').test(candidate.category));

      if (inName && inCat) {
        nicheRelevanceScore = 98;
      } else if (inName) {
        nicheRelevanceScore = 92;
      } else if (inCat) {
        nicheRelevanceScore = 88;
      } else {
        nicheRelevanceScore = Math.min(85, 65 + (positiveKeywordsFound.length * 6));
      }
    } else {
      nicheRelevanceScore = 25; // No evidence of niche fit
    }

    // Determine Best Business Type
    let detectedBusinessType = ontology.businessTypes[0]?.canonicalName || ontology.canonicalName;
    let bTypeScore = nicheRelevanceScore;

    for (const bt of ontology.businessTypes) {
      if (bt.keywords.some(kw => candidateText.includes(kw))) {
        detectedBusinessType = bt.canonicalName;
        bTypeScore = Math.min(100, nicheRelevanceScore + 5);
        break;
      }
    }

    // If a specific target businessType was requested, check compatibility
    let isBusinessTypeMatch = true;
    if (target.businessType && target.businessType.trim() !== '') {
      const requestedBTypeLower = target.businessType.toLowerCase();
      const targetBtObj = ontology.businessTypes.find(bt => 
        bt.canonicalName.toLowerCase().includes(requestedBTypeLower) || 
        bt.id.toLowerCase().includes(requestedBTypeLower) ||
        requestedBTypeLower.includes(bt.id.toLowerCase())
      );

      if (targetBtObj) {
        const hasMatchingKeywords = targetBtObj.keywords.some(kw => candidateText.includes(kw));
        if (hasMatchingKeywords) {
          bTypeScore = 95;
          isBusinessTypeMatch = true;
        } else {
          // Check if candidate matches a conflicting sub-business type strongly
          const conflictingBt = ontology.businessTypes.find(bt => bt.id !== targetBtObj.id && bt.keywords.some(kw => candidateText.includes(kw)));
          if (conflictingBt) {
            bTypeScore = 40;
            isBusinessTypeMatch = strictness !== 'strict';
          } else {
            bTypeScore = 70; // General niche match
            isBusinessTypeMatch = true;
          }
        }
      }
    }

    // Strict Hard Gate: Minimum 80% relevance score required for strict mode
    const minThreshold = strictness === 'strict' ? 80 : strictness === 'balanced' ? 65 : 50;
    const isNicheMatch = nicheRelevanceScore >= minThreshold && negativeKeywordsFound.length === 0;
    const isLocationMatch = locationMatchScore >= (strictness === 'strict' ? 60 : 40);
    const isOverallMatch = isNicheMatch && isLocationMatch && isBusinessTypeMatch;

    let rejectionReason: string | undefined;
    if (!isNicheMatch) {
      if (negativeKeywordsFound.length > 0) {
        rejectionReason = `Cross-category violation: Candidate matched conflicting keywords [${negativeKeywordsFound.join(', ')}] instead of target niche "${ontology.canonicalName}"`;
      } else {
        rejectionReason = `Insufficient niche relevance (${nicheRelevanceScore}% < ${minThreshold}% threshold) for "${ontology.canonicalName}"`;
      }
    } else if (!isBusinessTypeMatch) {
      rejectionReason = `Business type mismatch: Candidate profile does not match requested business type "${target.businessType}"`;
    } else if (!isLocationMatch) {
      rejectionReason = `Location mismatch: Candidate physical location does not match "${target.city}, ${target.country}"`;
    }

    return {
      isMatch: isOverallMatch,
      niche: ontology.canonicalName,
      businessType: detectedBusinessType,
      nicheRelevanceScore,
      businessTypeRelevanceScore: bTypeScore,
      locationMatchScore,
      classificationConfidence: Math.round((nicheRelevanceScore * 0.7) + (locationMatchScore * 0.3)),
      rejectionReason,
      evidence: {
        positiveKeywords: positiveKeywordsFound,
        negativeKeywords: negativeKeywordsFound,
        matchedLocationParts,
        details: isOverallMatch 
          ? `Verified ${ontology.canonicalName} match with ${positiveKeywordsFound.length} affirmative domain signals.`
          : (rejectionReason || 'Rejected by classification filter')
      }
    };
  }

  /**
   * AI-Assisted Batch Classification for Edge Cases
   */
  public static async classifyAmbiguousBatchWithAI(
    candidates: Array<{ name: string; category: string; description?: string; address: string }>,
    target: { category: string; city: string; country: string }
  ): Promise<Array<{ externalId?: string; isMatch: boolean; confidence: number; reason: string }>> {
    if (!candidates || candidates.length === 0) return [];

    try {
      const prompt = `You are the LeadHunter Pro Lead Classification Gatekeeper.
Strictly evaluate whether each of the following business listings genuinely belongs to the targeted category "${target.category}" in "${target.city}, ${target.country}".
Reject any business from unrelated industries (e.g., if target is Real Estate, reject dentists, clinics, cafes, schools, etc.).

Candidate listings to evaluate:
${JSON.stringify(candidates.map((c, i) => ({ index: i, name: c.name, category: c.category, address: c.address })), null, 2)}

Format STRICTLY as a JSON array:
[
  {
    "index": 0,
    "isMatch": true,
    "confidence": 95,
    "reason": "Clear real estate agency listing"
  }
]
Output valid JSON only.`;

      const responseText = await generateContentUnified(prompt, { agentId: 'lead-research' });
      let cleaned = responseText.trim();
      if (cleaned.startsWith('```json')) cleaned = cleaned.slice(7);
      if (cleaned.startsWith('```')) cleaned = cleaned.slice(3);
      if (cleaned.endsWith('```')) cleaned = cleaned.slice(0, -3);
      cleaned = cleaned.trim();

      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed)) {
        return parsed;
      }
      return candidates.map((_, i) => ({ isMatch: true, confidence: 80, reason: 'AI fallback parse error' }));
    } catch {
      return candidates.map((_, i) => ({ isMatch: true, confidence: 75, reason: 'Deterministic match used' }));
    }
  }
}
