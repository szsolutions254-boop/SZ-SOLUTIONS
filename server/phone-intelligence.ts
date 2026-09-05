/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';

const PHONE_DB_FILE = path.join(process.cwd(), 'phone_intelligence_db.json');

// Interface declarations
export interface PhoneValidationLog {
  id: string;
  originalNumber: string;
  normalizedNumber: string;
  internationalNumber: string;
  localFormat: string;
  country: string;
  countryCode: string;
  location: string;
  carrier: string;
  lineType: 'Mobile' | 'Landline' | 'Toll Free' | 'Unknown';
  phoneQuality: number; // 0-100
  validationStatus: 'Verified' | 'Unknown' | 'Invalid';
  validationTimestamp: string;
  providerUsed: string;
  errorMessage?: string;
  isValid?: boolean;
}

export interface PhoneQueueItem {
  id: string;
  phoneNumber: string;
  countryCode?: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  attempts: number;
  maxAttempts: number;
  error?: string;
  result?: PhoneValidationLog;
  createdAt: string;
  processedAt?: string;
}

export interface PhoneIntelligenceDb {
  logs: PhoneValidationLog[];
  queue: PhoneQueueItem[];
}

// Ensure the db file is loaded and structured
export function loadPhoneDb(): PhoneIntelligenceDb {
  try {
    if (fs.existsSync(PHONE_DB_FILE)) {
      const content = fs.readFileSync(PHONE_DB_FILE, 'utf-8');
      return JSON.parse(content);
    }
  } catch (err) {
    console.error('[Phone DB] Failed to parse db file, initializing empty:', err);
  }
  
  const defaultDb: PhoneIntelligenceDb = {
    logs: [],
    queue: []
  };
  savePhoneDb(defaultDb);
  return defaultDb;
}

export function savePhoneDb(db: PhoneIntelligenceDb): void {
  try {
    fs.writeFileSync(PHONE_DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('[Phone DB] Failed to save db file:', err);
  }
}

// Abstract Provider Interface
export interface PhoneIntelligenceProvider {
  name: string;
  validate(phoneNumber: string, countryCode?: string): Promise<Partial<PhoneValidationLog>>;
}

// 1. Local Fallback Provider
export class LocalFallbackProvider implements PhoneIntelligenceProvider {
  name = "LeadHunter Local Pattern Analyzer (Offline Fallback)";

  async validate(phoneNumber: string, countryCode?: string): Promise<Partial<PhoneValidationLog>> {
    const raw = phoneNumber.trim();
    // Simple offline normalization and parsing
    const cleanDigits = raw.replace(/[^0-9]/g, '');
    const isPakistan = raw.startsWith('+92') || cleanDigits.startsWith('92') || countryCode?.toLowerCase() === 'pk' || countryCode === '+92';
    
    let normalized = raw;
    let isValid = cleanDigits.length >= 7 && cleanDigits.length <= 15;
    let type: 'Mobile' | 'Landline' | 'Toll Free' | 'Unknown' = 'Unknown';
    let countryName = isPakistan ? 'Pakistan' : 'United States';
    let detectedCountryCode = isPakistan ? 'PK' : 'US';

    if (isValid) {
      if (isPakistan) {
        let pkLocal = cleanDigits;
        if (pkLocal.startsWith('92')) pkLocal = pkLocal.slice(2);
        else if (pkLocal.startsWith('0')) pkLocal = pkLocal.slice(1);

        if (pkLocal.startsWith('3') && pkLocal.length === 10) {
          type = 'Mobile';
          normalized = `+92${pkLocal}`;
        } else if (pkLocal.startsWith('21') || pkLocal.startsWith('42') || pkLocal.startsWith('51')) {
          type = 'Landline';
          normalized = `+92${pkLocal}`;
        } else {
          type = 'Unknown';
          normalized = `+92${pkLocal}`;
        }
      } else {
        // Assume US-style if not PK
        let usLocal = cleanDigits;
        if (usLocal.startsWith('1') && usLocal.length === 11) usLocal = usLocal.slice(1);
        if (usLocal.length === 10) {
          type = /^(800|888|877|866|855|844)/.test(usLocal) ? 'Toll Free' : 'Mobile';
          normalized = `+1${usLocal}`;
        } else {
          type = 'Unknown';
          normalized = `+${cleanDigits}`;
        }
      }
    }

    return {
      isValid,
      originalNumber: raw,
      normalizedNumber: normalized,
      internationalNumber: normalized,
      localFormat: raw,
      country: countryName,
      countryCode: detectedCountryCode,
      location: 'Local Heuristics',
      carrier: 'Unknown Carrier',
      lineType: type,
      validationStatus: isValid ? 'Verified' : 'Invalid',
    };
  }
}

// 2. NumVerify Enterprise Provider
export class NumVerifyProvider implements PhoneIntelligenceProvider {
  name = "NumVerify Enterprise Engine";
  private apiKey: string;

  constructor() {
    // Prefer environment variable
    this.apiKey = process.env.NUMVERIFY_API_KEY || '';
  }

  async validate(phoneNumber: string, countryCode?: string): Promise<Partial<PhoneValidationLog>> {
    if (!this.apiKey) {
      throw new Error("NumVerify API key is missing");
    }

    // Standardize number for NumVerify request (remove +, spaces, brackets)
    const cleanNumber = phoneNumber.replace(/[^0-9]/g, '');
    
    // Construct URL. Since free apilayer keys do not support HTTPS, we use HTTP as required by apilayer.
    let url = `http://apilayer.net/api/validate?access_key=${this.apiKey}&number=${encodeURIComponent(cleanNumber)}`;
    if (countryCode) {
      url += `&country_code=${encodeURIComponent(countryCode.replace(/[^a-zA-Z]/g, ''))}`;
    }

    // Implement retry logic and timeout
    let attempt = 1;
    const maxAttempts = 3;
    let lastError: any = null;

    while (attempt <= maxAttempts) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000); // 8 seconds timeout

      try {
        console.log(`[NumVerify API] Calling endpoint (Attempt ${attempt}/${maxAttempts}):`, url.replace(this.apiKey, '***HIDDEN***'));
        const response = await fetch(url, { signal: controller.signal });
        clearTimeout(timeoutId);

        if (!response.ok) {
          if (response.status === 429) {
            throw new Error(`Rate limit exceeded (429)`);
          }
          throw new Error(`HTTP Error Status: ${response.status}`);
        }

        const data: any = await response.json();
        
        // NumVerify returns errors in success: false format
        if (data.success === false) {
          const errCode = data.error?.code || 'unknown';
          const errInfo = data.error?.info || 'No error details provided';
          throw new Error(`Apilayer API Error [${errCode}]: ${errInfo}`);
        }

        // Successfully parsed
        const lineTypeMapping = (type: string): 'Mobile' | 'Landline' | 'Toll Free' | 'Unknown' => {
          if (!type) return 'Unknown';
          const t = type.toLowerCase().trim();
          if (t.includes('mobile')) return 'Mobile';
          if (t.includes('landline')) return 'Landline';
          if (t.includes('toll')) return 'Toll Free';
          return 'Unknown';
        };

        return {
          isValid: !!data.valid,
          originalNumber: phoneNumber,
          normalizedNumber: data.international_format || `+${data.country_prefix}${data.local_format}` || phoneNumber,
          internationalNumber: data.international_format || phoneNumber,
          localFormat: data.local_format || phoneNumber,
          country: data.country_name || 'Unknown Country',
          countryCode: data.country_code || '',
          location: data.location || 'Unknown Location',
          carrier: data.carrier || 'Unknown Carrier',
          lineType: lineTypeMapping(data.line_type),
          validationStatus: data.valid ? 'Verified' : 'Invalid',
        };

      } catch (err: any) {
        clearTimeout(timeoutId);
        lastError = err;
        
        if (err?.message?.includes('429')) {
          console.info(`[NumVerify API] Standard limit handling activated: falling back to offline pattern analyzer.`);
          break;
        }
        
        console.warn(`[NumVerify API] Attempt ${attempt} failed: ${err?.message || err}`);
        
        if (attempt < maxAttempts) {
          // Exponential backoff
          const delay = Math.pow(2, attempt) * 1000;
          await new Promise(resolve => setTimeout(resolve, delay));
        }
        attempt++;
      }
    }

    // If all attempts failed, throw the error so the controller can handle fallback
    throw lastError || new Error("All attempts to contact NumVerify API failed");
  }
}

// Orchestrator / Pipeline manager
export class PhoneIntelligenceManager {
  private providers: PhoneIntelligenceProvider[] = [];

  constructor() {
    // Register providers
    this.providers.push(new NumVerifyProvider());
    this.providers.push(new LocalFallbackProvider());
  }

  // Calculate Quality Score (0-100)
  calculateQualityScore(log: Partial<PhoneValidationLog>): number {
    if (!log.isValid) return 15; // Low confidence
    
    let score = 40; // Base score for being structurally correct/valid
    
    if (log.country && log.country !== 'Unknown Country' && log.country !== 'Unknown') {
      score += 15;
    }
    if (log.carrier && log.carrier.trim() !== '' && !/unknown/i.test(log.carrier)) {
      score += 15;
    }
    if (log.lineType === 'Mobile') {
      score += 15;
    } else if (log.lineType === 'Landline') {
      score += 5;
    }
    
    // Proper E.164 and starting with +
    if (log.normalizedNumber && log.normalizedNumber.startsWith('+')) {
      score += 15;
    }

    return Math.min(100, Math.max(0, score));
  }

  // Main entry point for validating a phone number
  async validatePhone(phoneNumber: string, countryHint?: string): Promise<PhoneValidationLog> {
    const raw = phoneNumber.trim();
    if (!raw) {
      throw new Error("Phone number cannot be empty");
    }

    const dbData = loadPhoneDb();

    // Normalization phase to search Cache (removes non-digits except +)
    const cleanDigits = raw.replace(/[^0-9]/g, '');
    const cleanWithPlus = raw.startsWith('+') ? `+${cleanDigits}` : cleanDigits;

    // Check Caching to reduce API calls
    const cachedLog = dbData.logs.find(
      l => l.originalNumber === raw || 
           l.normalizedNumber === cleanWithPlus || 
           l.internationalNumber === cleanWithPlus ||
           l.normalizedNumber.replace(/[^0-9]/g, '') === cleanDigits
    );

    if (cachedLog && cachedLog.validationStatus !== 'Unknown') {
      console.log(`[Phone cache] Cache HIT for number: ${raw}. Returning validated info.`);
      return cachedLog;
    }

    // Run Provider Pipeline
    let logResult: Partial<PhoneValidationLog> = {};
    let chosenProviderName = "";
    let errorLog = "";

    // Try primary providers (NumVerify)
    const primaryProvider = this.providers[0]; // NumVerifyProvider
    try {
      logResult = await primaryProvider.validate(raw, countryHint);
      chosenProviderName = primaryProvider.name;
    } catch (apiErr: any) {
      console.warn(`[Phone Intelligence] Primary provider failed: ${apiErr?.message || apiErr}. Falling back...`);
      errorLog = apiErr?.message || String(apiErr);
      
      // Fallback to local offline pattern engine
      const fallbackProvider = this.providers[1]; // LocalFallbackProvider
      logResult = await fallbackProvider.validate(raw, countryHint);
      chosenProviderName = `${fallbackProvider.name} (API Fail: ${errorLog.slice(0, 50)})`;
    }

    // Post-process the log details
    const timestamp = new Date().toISOString();
    const finalLog: PhoneValidationLog = {
      id: `pvl-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      originalNumber: raw,
      normalizedNumber: logResult.normalizedNumber || raw,
      internationalNumber: logResult.internationalNumber || raw,
      localFormat: logResult.localFormat || raw,
      country: logResult.country || 'Unknown Country',
      countryCode: logResult.countryCode || '',
      location: logResult.location || 'Unknown Location',
      carrier: logResult.carrier || 'Unknown Carrier',
      lineType: logResult.lineType || 'Unknown',
      phoneQuality: 0, // Calculated below
      validationStatus: logResult.validationStatus || 'Unknown',
      validationTimestamp: timestamp,
      providerUsed: chosenProviderName,
      errorMessage: errorLog || undefined
    };

    finalLog.phoneQuality = this.calculateQualityScore(finalLog);

    // Save to Cache Database
    dbData.logs.unshift(finalLog);
    
    // Limit cache size to 5000 items to keep file small
    if (dbData.logs.length > 5000) {
      dbData.logs = dbData.logs.slice(0, 5000);
    }
    
    savePhoneDb(dbData);

    return finalLog;
  }

  // Dashboard Stats calculation
  getDashboardStats() {
    const dbData = loadPhoneDb();
    const total = dbData.logs.length;
    if (total === 0) {
      return {
        totalChecked: 0,
        validCount: 0,
        invalidCount: 0,
        mobileCount: 0,
        landlineCount: 0,
        distinctCountries: 0,
        averageQuality: 0,
        successRate: 0,
        topCarriers: [],
        topCountries: [],
        providersDistribution: {}
      };
    }

    const validLogs = dbData.logs.filter(l => l.validationStatus === 'Verified');
    const invalidLogs = dbData.logs.filter(l => l.validationStatus === 'Invalid');
    
    const mobileCount = dbData.logs.filter(l => l.lineType === 'Mobile').length;
    const landlineCount = dbData.logs.filter(l => l.lineType === 'Landline').length;

    // Quality average
    const totalQuality = dbData.logs.reduce((acc, l) => acc + l.phoneQuality, 0);
    const averageQuality = Math.round(totalQuality / total);

    // Distinct countries
    const countriesMap: Record<string, number> = {};
    const carriersMap: Record<string, number> = {};
    const providersMap: Record<string, number> = {};

    dbData.logs.forEach(l => {
      if (l.country && l.country !== 'Unknown Country') {
        countriesMap[l.country] = (countriesMap[l.country] || 0) + 1;
      }
      if (l.carrier && l.carrier !== 'Unknown Carrier' && l.carrier.trim() !== '') {
        carriersMap[l.carrier] = (carriersMap[l.carrier] || 0) + 1;
      }
      if (l.providerUsed) {
        // clean provider name for presentation
        const cleanProv = l.providerUsed.split(' (API Fail')[0];
        providersMap[cleanProv] = (providersMap[cleanProv] || 0) + 1;
      }
    });

    const topCarriers = Object.entries(carriersMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const topCountries = Object.entries(countriesMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      totalChecked: total,
      validCount: validLogs.length,
      invalidCount: invalidLogs.length,
      mobileCount,
      landlineCount,
      distinctCountries: Object.keys(countriesMap).length,
      averageQuality,
      successRate: Math.round((validLogs.length / total) * 100),
      topCarriers,
      topCountries,
      providersDistribution: providersMap
    };
  }
}

// Background Queue Processor for Bulk Validation
export class BulkQueueProcessor {
  private manager: PhoneIntelligenceManager;
  private isProcessing = false;

  constructor(manager: PhoneIntelligenceManager) {
    this.manager = manager;
  }

  // Add numbers to queue
  enqueue(phoneNumbers: string[], countryHint?: string): string {
    const batchId = `batch-${Date.now()}`;
    const dbData = loadPhoneDb();

    phoneNumbers.forEach(phoneNumber => {
      const item: PhoneQueueItem = {
        id: `qi-${batchId}-${Math.floor(Math.random() * 100000)}`,
        phoneNumber,
        countryCode: countryHint,
        status: 'queued',
        attempts: 0,
        maxAttempts: 3,
        createdAt: new Date().toISOString()
      };
      dbData.queue.push(item);
    });

    savePhoneDb(dbData);
    
    // Fire background queue worker (non-blocking)
    this.startProcessingWorker();

    return batchId;
  }

  // Get status of a batch
  getBatchStatus(batchId: string) {
    const dbData = loadPhoneDb();
    const batchItems = dbData.queue.filter(qi => qi.id.startsWith(`qi-${batchId}`));
    
    const total = batchItems.length;
    if (total === 0) return null;

    const completed = batchItems.filter(qi => qi.status === 'completed').length;
    const failed = batchItems.filter(qi => qi.status === 'failed').length;
    const processing = batchItems.filter(qi => qi.status === 'processing').length;
    const queued = batchItems.filter(qi => qi.status === 'queued').length;

    const results = batchItems
      .filter(qi => qi.status === 'completed' && qi.result)
      .map(qi => qi.result!);

    return {
      batchId,
      total,
      completed,
      failed,
      processing,
      queued,
      progress: Math.round(((completed + failed) / total) * 100),
      results
    };
  }

  // Core worker loop
  private async startProcessingWorker() {
    if (this.isProcessing) return;
    this.isProcessing = true;

    try {
      while (true) {
        const dbData = loadPhoneDb();
        const nextItem = dbData.queue.find(qi => qi.status === 'queued');

        if (!nextItem) {
          break; // Nothing left to process
        }

        // Set status to processing
        nextItem.status = 'processing';
        nextItem.attempts += 1;
        savePhoneDb(dbData);

        try {
          // Validate! (Manager handles caching + fallback retry)
          const result = await this.manager.validatePhone(nextItem.phoneNumber, nextItem.countryCode);
          
          // Load fresh db to save completed item
          const freshDb = loadPhoneDb();
          const freshItem = freshDb.queue.find(qi => qi.id === nextItem.id);
          if (freshItem) {
            freshItem.status = 'completed';
            freshItem.result = result;
            freshItem.processedAt = new Date().toISOString();
          }
          savePhoneDb(freshDb);
        } catch (err: any) {
          const freshDb = loadPhoneDb();
          const freshItem = freshDb.queue.find(qi => qi.id === nextItem.id);
          if (freshItem) {
            if (freshItem.attempts >= freshItem.maxAttempts) {
              freshItem.status = 'failed';
              freshItem.error = err?.message || String(err);
            } else {
              freshItem.status = 'queued'; // Re-queue to retry on next loop
            }
          }
          savePhoneDb(freshDb);
        }

        // Delay to avoid hitting rate limits too aggressively (1.5 seconds)
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
    } catch (queueErr) {
      console.error('[Bulk Queue Worker] Error in worker loop:', queueErr);
    } finally {
      this.isProcessing = false;
    }
  }
}
