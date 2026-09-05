/**
 * LeadHunter Pro - Advanced Search Experience Engine
 * Handles Typo Tolerance, Natural Language Query Parsing, Saved/Recent Searches & Filters
 */

// Simple Levenshtein distance calculator for typo-tolerant string comparisons
export function levenshteinDistance(a: string, b: string): number {
  const tmp: number[][] = [];
  let i: number, j: number;
  for (i = 0; i <= a.length; i++) {
    tmp[i] = [i];
  }
  for (j = 0; j <= b.length; j++) {
    tmp[0][j] = j;
  }
  for (i = 1; i <= a.length; i++) {
    for (j = 1; j <= b.length; j++) {
      tmp[i][j] = Math.min(
        tmp[i - 1][j] + 1, // deletion
        tmp[i][j - 1] + 1, // insertion
        tmp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1) // substitution
      );
    }
  }
  return tmp[a.length][b.length];
}

/**
 * Typo-tolerant substring & word-overlap search matching.
 * Checks if query words are sub-parts or within 1-2 edit distance of words in candidate text.
 */
export function isTypoTolerantMatch(text: string, query: string): boolean {
  if (!query) return true;
  if (!text) return false;

  const cleanText = text.toLowerCase().replace(/[^a-z0-9\s]/g, '');
  const cleanQuery = query.toLowerCase().replace(/[^a-z0-9\s]/g, '');

  const textWords = cleanText.split(/\s+/).filter(Boolean);
  const queryWords = cleanQuery.split(/\s+/).filter(Boolean);

  if (queryWords.length === 0) return true;

  // Every single word of the query must find a tolerant match in the target text
  return queryWords.every(qw => {
    return textWords.some(tw => {
      // 1. Direct contains or matches
      if (tw.includes(qw) || qw.includes(tw)) return true;

      // 2. Levenshtein edit distance for typo tolerance
      if (Math.abs(tw.length - qw.length) <= 2) {
        const dist = levenshteinDistance(tw, qw);
        // Tolerate 1 edit for small words (<= 4 chars) and 2 edits for longer words
        const allowedEdits = qw.length <= 4 ? 1 : 2;
        if (dist <= allowedEdits) return true;
      }
      return false;
    });
  });
}

export interface ParsedSearch {
  category: string;
  city: string;
  state: string;
  noWebsite: boolean;
}

/**
 * Extracts structured search fields from dynamic conversational search query
 * E.g., "schools in Seattle, WA without website" -> category: "Schools", city: "Seattle", state: "WA", noWebsite: true
 */
export function parseNaturalQuery(queryStr: string): ParsedSearch {
  const result: ParsedSearch = {
    category: '',
    city: '',
    state: '',
    noWebsite: false
  };

  if (!queryStr) return result;

  const lowercase = queryStr.toLowerCase().trim();

  // 1. Detect website filters
  if (
    lowercase.includes('no website') || 
    lowercase.includes('without website') || 
    lowercase.includes('no site') || 
    lowercase.includes('without site') || 
    lowercase.includes('web-less') || 
    lowercase.includes('webless')
  ) {
    result.noWebsite = true;
  }

  // Clean the website filter trigger phrases
  let workingStr = lowercase
    .replace(/\b(with no website|without website|no website|no site|without site|web-less|webless)\b/g, '')
    .trim();

  // 2. Locate location indicator prepositional bounds (e.g., "in Seattle", "near Austin TX")
  const locationRegex = /\b(in|near|at|around)\s+([a-z\s]+?)(?:,\s*([a-z]{2}))?\s*$/i;
  const match = workingStr.match(locationRegex);

  if (match) {
    const rawCity = match[2].trim();
    const rawState = match[3] ? match[3].trim().toUpperCase() : '';

    result.city = rawCity.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    result.state = rawState;

    // Category is whatever resides before the preposition
    result.category = workingStr.substring(0, match.index).trim();
  } else {
    // If no preposition found, assume the query represents the category sector
    result.category = workingStr;
  }

  // Standardize the category to known systems
  if (result.category) {
    result.category = result.category
      .split(' ')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ')
      .trim();

    const lowerCat = result.category.toLowerCase();
    if (lowerCat.includes('dentist') || lowerCat.includes('dental')) {
      result.category = 'Dental Clinics';
    } else if (lowerCat.includes('school') || lowerCat.includes('academy') || lowerCat.includes('education')) {
      result.category = 'Schools';
    } else if (lowerCat.includes('gym') || lowerCat.includes('fitness') || lowerCat.includes('workout') || lowerCat.includes('crossfit')) {
      result.category = 'Gyms & Fitness';
    } else if (lowerCat.includes('restaurant') || lowerCat.includes('cafe') || lowerCat.includes('food') || lowerCat.includes('bakery')) {
      result.category = 'Restaurants';
    } else if (lowerCat.includes('plumber') || lowerCat.includes('plumbing')) {
      result.category = 'Plumbers';
    } else if (lowerCat.includes('real estate') || lowerCat.includes('realtor') || lowerCat.includes('housing')) {
      result.category = 'Real Estate';
    } else if (lowerCat.includes('lawyer') || lowerCat.includes('law firm') || lowerCat.includes('attorney')) {
      result.category = 'Legal Services';
    }
  }

  return result;
}

export interface SavedSearch {
  id: string;
  timestamp: string;
  query: string;
  category: string;
  city: string;
  state: string;
  noWebsite: boolean;
  leadCount?: number;
}

/**
 * Saves a successful search parameters combination into recent searches
 */
export function saveRecentSearch(
  query: string, 
  category: string, 
  city: string, 
  state: string, 
  noWebsite: boolean, 
  leadCount?: number
) {
  try {
    const list = getRecentSearches();
    const cleanQuery = query.trim();
    if (!cleanQuery && !category && !city) return;

    // Prevent duplicate entries
    const filtered = list.filter(item => 
      !(item.category.toLowerCase() === category.toLowerCase() && 
        item.city.toLowerCase() === city.toLowerCase() && 
        item.noWebsite === noWebsite)
    );

    const newItem: SavedSearch = {
      id: `recent_${Date.now()}`,
      timestamp: new Date().toISOString(),
      query: cleanQuery || `${category} in ${city}`,
      category,
      city,
      state,
      noWebsite,
      leadCount
    };

    const updated = [newItem, ...filtered].slice(0, 10);
    localStorage.setItem('lead_hunter_recent_searches', JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save recent search:', e);
  }
}

/**
 * Retrieves list of recent searches from LocalStorage
 */
export function getRecentSearches(): SavedSearch[] {
  try {
    const data = localStorage.getItem('lead_hunter_recent_searches');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

/**
 * Toggles a search entry's "Saved" bookmark status
 * Returns true if now saved, false if removed
 */
export function toggleSaveSearch(item: Omit<SavedSearch, 'id' | 'timestamp'>): boolean {
  try {
    const list = getSavedSearches();
    const existsIdx = list.findIndex(s => 
      s.category.toLowerCase() === item.category.toLowerCase() && 
      s.city.toLowerCase() === item.city.toLowerCase() && 
      s.noWebsite === item.noWebsite
    );
    
    let updated: SavedSearch[];
    let isSavedNow = false;
    
    if (existsIdx > -1) {
      updated = list.filter((_, idx) => idx !== existsIdx);
    } else {
      const newItem: SavedSearch = {
        ...item,
        id: `saved_${Date.now()}`,
        timestamp: new Date().toISOString()
      };
      updated = [newItem, ...list];
      isSavedNow = true;
    }
    
    localStorage.setItem('lead_hunter_saved_searches', JSON.stringify(updated));
    return isSavedNow;
  } catch (e) {
    console.error('Failed to toggle save search:', e);
    return false;
  }
}

/**
 * Checks if a specific search configuration is bookmarked / saved
 */
export function isSearchSaved(category: string, city: string, noWebsite: boolean): boolean {
  try {
    const list = getSavedSearches();
    return list.some(s => 
      s.category.toLowerCase() === category.toLowerCase() && 
      s.city.toLowerCase() === city.toLowerCase() && 
      s.noWebsite === noWebsite
    );
  } catch {
    return false;
  }
}

/**
 * Retrieves saved search bookmarks list
 */
export function getSavedSearches(): SavedSearch[] {
  try {
    const data = localStorage.getItem('lead_hunter_saved_searches');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export interface LeadFilterPreset {
  id: string;
  label: string;
  description: string;
  noWebsiteOnly?: boolean;
  minRating?: number;
  minReviews?: number;
  minOpportunityScore?: number;
  hasPhoneOnly?: boolean;
  hasEmailOnly?: boolean;
}

export function getLeadFilterPresets(): LeadFilterPreset[] {
  return [
    {
      id: 'websiteless_prime',
      label: '🔥 Websiteless Prime Leads',
      description: 'Businesses with no website, prime candidates for instant AI website demos',
      noWebsiteOnly: true
    },
    {
      id: 'high_demand_no_site',
      label: '⭐ Established & Websiteless',
      description: '10+ Google reviews proving active operations but lacking an official website',
      noWebsiteOnly: true,
      minReviews: 10
    },
    {
      id: 'extreme_opportunity',
      label: '🚀 Extreme Opportunity (90+ Score)',
      description: 'Highest conversion potential based on digital gap analysis',
      minOpportunityScore: 90
    },
    {
      id: 'direct_outreach_ready',
      label: '📞 Contact Verified (Phone + Email)',
      description: 'Complete contact profiles ready for automated multi-channel outreach',
      hasPhoneOnly: true,
      hasEmailOnly: true
    }
  ];
}

export interface LeadFilterOptions {
  searchQuery?: string;
  websiteFilter?: 'all' | 'no_website' | 'has_website' | 'broken_website';
  minRating?: number;
  minReviews?: number;
  minScore?: number;
  sortBy?: 'score_desc' | 'rating_desc' | 'reviews_desc' | 'name_asc';
  countryFilter?: string;
}

export function applyLeadFilters(leads: any[], options: LeadFilterOptions): any[] {
  if (!leads || !Array.isArray(leads)) return [];

  let result = [...leads];

  // 1. Text Search Filter (typo tolerant)
  if (options.searchQuery && options.searchQuery.trim()) {
    const q = options.searchQuery.trim();
    result = result.filter(lead => {
      const targetText = `${lead.name || ''} ${lead.category || ''} ${lead.city || ''} ${lead.address || ''} ${lead.website || ''}`;
      return isTypoTolerantMatch(targetText, q);
    });
  }

  // 2. Website Filter
  if (options.websiteFilter && options.websiteFilter !== 'all') {
    if (options.websiteFilter === 'no_website') {
      result = result.filter(l => !l.website || l.website === 'No Website' || l.noWebsiteDetected || l.websiteStatusBadge === 'NO_WEBSITE');
    } else if (options.websiteFilter === 'has_website') {
      result = result.filter(l => l.website && l.website !== 'No Website' && !l.noWebsiteDetected && l.websiteStatusBadge !== 'NO_WEBSITE');
    } else if (options.websiteFilter === 'broken_website') {
      result = result.filter(l => l.websiteStatusBadge === 'BROKEN_WEBSITE' || l.websiteStatusBadge === 'NOT_REACHABLE');
    }
  }

  // 3. Minimum Rating Filter
  if (options.minRating && options.minRating > 0) {
    result = result.filter(l => (l.rating || 0) >= options.minRating!);
  }

  // 4. Minimum Reviews Filter
  if (options.minReviews && options.minReviews > 0) {
    result = result.filter(l => (l.reviews || 0) >= options.minReviews!);
  }

  // 5. Minimum Opportunity Score
  if (options.minScore && options.minScore > 0) {
    result = result.filter(l => (l.priorityScore || l.leadQualityScore || 0) >= options.minScore!);
  }

  // 6. Country Filter
  if (options.countryFilter && options.countryFilter !== 'all') {
    result = result.filter(l => (l.country || '').toLowerCase() === options.countryFilter!.toLowerCase());
  }

  // 7. Sorting
  if (options.sortBy) {
    result.sort((a, b) => {
      if (options.sortBy === 'score_desc') {
        const scoreA = a.priorityScore || a.leadQualityScore || 0;
        const scoreB = b.priorityScore || b.leadQualityScore || 0;
        return scoreB - scoreA;
      }
      if (options.sortBy === 'rating_desc') {
        return (b.rating || 0) - (a.rating || 0);
      }
      if (options.sortBy === 'reviews_desc') {
        return (b.reviews || 0) - (a.reviews || 0);
      }
      if (options.sortBy === 'name_asc') {
        return (a.name || '').localeCompare(b.name || '');
      }
      return 0;
    });
  }

  return result;
}
