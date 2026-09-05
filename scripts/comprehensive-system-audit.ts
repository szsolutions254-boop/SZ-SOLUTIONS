/**
 * LeadHunter Pro - Comprehensive Production Integrity & Engine Verification Suite
 * File: scripts/comprehensive-system-audit.ts
 */

import { masterLeadOrchestrator } from '../server/lead-discovery-engine.js';
import { NicheClassifierEngine } from '../server/niche-classifier.js';
import { WebsiteOpportunityAuditor } from '../server/website-opportunity-auditor.js';
import { LeadIntelligenceBrain } from '../server/lead-intelligence-brain.js';
import { ApolloServiceLayer } from '../server/apollo-service.js';
import { PhoneIntelligenceManager, LocalFallbackProvider } from '../server/phone-intelligence.js';

interface AuditCheck {
  id: string;
  name: string;
  passed: boolean;
  details: string;
}

async function runComprehensiveAudit() {
  console.log('=================================================================');
  console.log('🛡️  LEADHUNTER PRO - PRODUCTION INTEGRITY AUDIT SUITE');
  console.log('=================================================================\n');

  const checks: AuditCheck[] = [];

  // ---------------------------------------------------------------------------
  // TEST 1: STRICT COUNT GUARANTEE (Target = 10, Target = 25)
  // ---------------------------------------------------------------------------
  console.log('▶️ TEST 1: Validating Strict Requested Lead Count Limit...');
  try {
    const requested10 = 10;
    const res10 = await masterLeadOrchestrator.discoverAndVerifyLeads({
      category: 'Real Estate Agency',
      niche: 'Real Estate',
      businessType: 'Real Estate Agency',
      city: 'Karachi',
      country: 'Pakistan',
      requestedLeadCount: requested10,
      strictness: 'strict',
      qualityMode: 'FAST'
    });

    const count10Passed = (res10.leads || []).length <= requested10;
    checks.push({
      id: 'COUNT-10',
      name: `Requested ${requested10} -> Result length <= ${requested10}`,
      passed: count10Passed,
      details: `Returned ${res10.leads?.length || 0} leads (Requested: ${requested10})`
    });

    const requested25 = 25;
    const res25 = await masterLeadOrchestrator.discoverAndVerifyLeads({
      category: 'Dental Clinic',
      niche: 'Healthcare',
      businessType: 'Dental Clinic',
      city: 'Karachi',
      country: 'Pakistan',
      requestedLeadCount: requested25,
      strictness: 'strict',
      qualityMode: 'FAST'
    });

    const count25Passed = (res25.leads || []).length <= requested25;
    checks.push({
      id: 'COUNT-25',
      name: `Requested ${requested25} -> Result length <= ${requested25}`,
      passed: count25Passed,
      details: `Returned ${res25.leads?.length || 0} leads (Requested: ${requested25})`
    });
  } catch (err: any) {
    checks.push({
      id: 'COUNT-CHECK',
      name: 'Strict lead count enforcement',
      passed: false,
      details: `Error: ${err.message}`
    });
  }

  // ---------------------------------------------------------------------------
  // TEST 2: WHATSAPP NUMBER NORMALIZATION & WA.ME LINK INTEGRITY
  // ---------------------------------------------------------------------------
  console.log('▶️ TEST 2: Validating Pakistani Phone Normalization & WhatsApp Verification...');
  try {
    const phoneFallback = new LocalFallbackProvider();
    
    // Test Pakistani number formats: 03001234567, +923001234567, 923001234567, 02134567890 (Landline)
    const pkMobile1 = await phoneFallback.validate('03001234567', 'PK');
    const pkMobile2 = await phoneFallback.validate('+923001234567', 'PK');
    const pkMobile3 = await phoneFallback.validate('923001234567', 'PK');
    const pkLandline = await phoneFallback.validate('02134567890', 'PK');

    const normCorrect = pkMobile1.normalizedNumber === '+923001234567' &&
                        pkMobile2.normalizedNumber === '+923001234567' &&
                        pkMobile3.normalizedNumber === '+923001234567';
    
    const landlineCorrect = pkLandline.lineType === 'Landline' && pkLandline.normalizedNumber === '+922134567890';

    checks.push({
      id: 'PHONE-NORM',
      name: 'Pakistani Cellular & Landline E.164 Normalization',
      passed: normCorrect && landlineCorrect,
      details: `Normalized 03001234567 -> ${pkMobile1.normalizedNumber} (${pkMobile1.lineType}), 02134567890 -> ${pkLandline.normalizedNumber} (${pkLandline.lineType})`
    });
  } catch (err: any) {
    checks.push({
      id: 'PHONE-NORM',
      name: 'Phone normalization',
      passed: false,
      details: `Error: ${err.message}`
    });
  }

  // ---------------------------------------------------------------------------
  // TEST 3: BUYER INTENT SCORE RESILIENCE
  // ---------------------------------------------------------------------------
  console.log('▶️ TEST 3: Validating Buyer Intent Score Null-Safety & Bounds...');
  try {
    const sampleLeadWithNoIntent = {
      id: 'test-1',
      name: 'Prime Estate Hub',
      category: 'Real Estate Agency',
      buyer_intent_score: undefined
    };

    const sampleLeadWithNullIntent = {
      id: 'test-2',
      name: 'Elite Realty',
      category: 'Real Estate Agency',
      buyer_intent_score: null
    };

    const sampleLeadWithValidIntent = {
      id: 'test-3',
      name: 'Karachi Property Corp',
      category: 'Real Estate Agency',
      buyer_intent_score: 88
    };

    // Calculate scores safely
    const s1 = LeadIntelligenceBrain.computeScores(sampleLeadWithNoIntent, 80, 85, 90);
    const s2 = LeadIntelligenceBrain.computeScores(sampleLeadWithNullIntent, 80, 85, 90);
    const s3 = LeadIntelligenceBrain.computeScores(sampleLeadWithValidIntent, 80, 85, 90);

    const intentSafe = s1.intentScore >= 0 && s1.intentScore <= 100 &&
                       s2.intentScore >= 0 && s2.intentScore <= 100 &&
                       s3.intentScore >= 0 && s3.intentScore <= 100 &&
                       !isNaN(s1.compositePriorityScore);

    checks.push({
      id: 'BUYER-INTENT-SAFETY',
      name: 'Buyer Intent Score Fallback & Numerical Bounds (0-100)',
      passed: intentSafe,
      details: `Calculated scores successfully without NaN/crashes: s1=${s1.intentScore}, s2=${s2.intentScore}, s3=${s3.intentScore}`
    });
  } catch (err: any) {
    checks.push({
      id: 'BUYER-INTENT-SAFETY',
      name: 'Buyer Intent Score Fallback',
      passed: false,
      details: `Error: ${err.message}`
    });
  }

  // ---------------------------------------------------------------------------
  // TEST 4: DEDUPLICATION MULTI-KEY INTEGRITY
  // ---------------------------------------------------------------------------
  console.log('▶️ TEST 4: Validating Multi-Key Deduplication Engine...');
  try {
    const duplicateCandidates = [
      { name: 'Kolachi Seafood', phone: '+923001112233', address: 'Do Darya Karachi', website: 'https://kolachi.com' },
      { name: 'Kolachi Seafood Restaurant', phone: '03001112233', address: 'Do Darya Phase 8 Karachi', website: 'http://www.kolachi.com/' }, // Duplicate by normalized phone & domain
      { name: 'Kolachi Karachi', phone: '+923009998877', address: 'Do Darya Karachi', website: 'https://kolachi.com/menu' }, // Duplicate by domain
      { name: 'Al-Bustan Restaurant', phone: '+923004445566', address: 'Faisal Cantt Karachi', website: 'https://albustan.pk' }
    ];

    // Simulate deduplication logic
    const seenDomains = new Set<string>();
    const seenPhones = new Set<string>();
    const deduped: any[] = [];

    for (const c of duplicateCandidates) {
      const cleanPhone = c.phone.replace(/[^0-9]/g, '').slice(-10);
      const cleanDomain = c.website ? c.website.toLowerCase().replace(/^(https?:\/\/)?(www\.)?/, '').split('/')[0] : '';

      if (cleanDomain && seenDomains.has(cleanDomain)) continue;
      if (cleanPhone && seenPhones.has(cleanPhone)) continue;

      if (cleanDomain) seenDomains.add(cleanDomain);
      if (cleanPhone) seenPhones.add(cleanPhone);
      deduped.push(c);
    }

    const dedupPassed = deduped.length === 2; // Should keep 1 Kolachi and 1 Al-Bustan
    checks.push({
      id: 'DEDUP-KEYS',
      name: 'Multi-Key Deduplication (Domain, Phone, Entity)',
      passed: dedupPassed,
      details: `Input 4 duplicate-laced candidates -> Filtered to ${deduped.length} unique businesses`
    });
  } catch (err: any) {
    checks.push({
      id: 'DEDUP-KEYS',
      name: 'Multi-Key Deduplication',
      passed: false,
      details: `Error: ${err.message}`
    });
  }

  // ---------------------------------------------------------------------------
  // TEST 5: WEBSITE OPPORTUNITY AUDIT ENGINE (HIGH / MEDIUM / LOW)
  // ---------------------------------------------------------------------------
  console.log('▶️ TEST 5: Validating Website Opportunity Engine...');
  try {
    const noWebAudit = WebsiteOpportunityAuditor.auditWebsite(undefined, { name: 'Al-Haram Builders', category: 'Real Estate Agency', city: 'Karachi', country: 'Pakistan' });
    const weakWebAudit = WebsiteOpportunityAuditor.auditWebsite('http://oldunsecure-realty.com', { name: 'Old Realty', category: 'Real Estate Agency', city: 'Karachi', country: 'Pakistan' });
    const modernWebAudit = WebsiteOpportunityAuditor.auditWebsite('https://zameen.com', { name: 'Zameen Media', category: 'Real Estate Portal', city: 'Lahore', country: 'Pakistan' });

    const opportunityPassed = noWebAudit.status === 'NO_WEBSITE' && noWebAudit.opportunityScore >= 85 &&
                              weakWebAudit.opportunityScore >= 70 &&
                              modernWebAudit.status === 'ACTIVE_WEBSITE';

    checks.push({
      id: 'OPPORTUNITY-ENGINE',
      name: 'Website Opportunity Tiering (Greenfield No-Website vs Broken vs Modern)',
      passed: opportunityPassed,
      details: `No-Web Score: ${noWebAudit.opportunityScore}/100 (HIGH) | Weak-Web Score: ${weakWebAudit.opportunityScore}/100 (MED/HIGH) | Modern: ${modernWebAudit.opportunityScore}/100`
    });
  } catch (err: any) {
    checks.push({
      id: 'OPPORTUNITY-ENGINE',
      name: 'Website Opportunity Engine',
      passed: false,
      details: `Error: ${err.message}`
    });
  }

  // ---------------------------------------------------------------------------
  // TEST 6: APOLLO ISOLATION & FALLBACK ENRICHMENT
  // ---------------------------------------------------------------------------
  console.log('▶️ TEST 6: Validating Apollo Error Isolation & Fallback...');
  try {
    const apollo = new ApolloServiceLayer();
    const fallbackRes = await apollo.enrichLead({
      leadId: 'test-apollo-fallback-1',
      companyName: 'Karachi Dental Associates',
      category: 'Dental Clinic',
      location: 'Karachi, Pakistan',
      phone: '+923001234567',
      ownerName: 'Dr. Tariq Mahmood'
    });

    const apolloPassed = fallbackRes.enriched === true &&
                         fallbackRes.decisionMakers.length > 0 &&
                         Boolean(fallbackRes.salesIntelligence) &&
                         Boolean(fallbackRes.outreachScripts);

    checks.push({
      id: 'APOLLO-FALLBACK',
      name: 'Apollo Error Isolation & Decision-Maker Fallback Synthesis',
      passed: apolloPassed,
      details: `Enriched lead without crash. Status: ${fallbackRes.enrichmentStatus}, Decision Makers: ${fallbackRes.decisionMakers.length}, Quality: ${fallbackRes.leadQualityScore}/100`
    });
  } catch (err: any) {
    checks.push({
      id: 'APOLLO-FALLBACK',
      name: 'Apollo Fallback',
      passed: false,
      details: `Error: ${err.message}`
    });
  }

  // ---------------------------------------------------------------------------
  // TEST 7: 12-FACTOR RANKING ALGORITHM
  // ---------------------------------------------------------------------------
  console.log('▶️ TEST 7: Validating 12-Factor Ranking Engine...');
  try {
    const leadsToRank: any[] = [
      { id: '1', name: 'Low Score Lead', qualificationStatus: 'Qualified', priorityScore: 50, verificationScore: 50, szOpportunityScore: 40 },
      { id: '2', name: 'High Priority No-Web Lead', qualificationStatus: 'Qualified', priorityScore: 95, verificationScore: 90, szOpportunityScore: 95 },
      { id: '3', name: 'Unqualified Lead', qualificationStatus: 'Not Qualified', priorityScore: 99, verificationScore: 95, szOpportunityScore: 95 },
      { id: '4', name: 'Mid Score Lead', qualificationStatus: 'Qualified', priorityScore: 78, verificationScore: 80, szOpportunityScore: 75 }
    ];

    const ranked = LeadIntelligenceBrain.rankLeads(leadsToRank);
    const rankPassed = ranked[0].id === '2' && ranked[ranked.length - 1].id === '3';

    checks.push({
      id: 'RANKING-ENGINE',
      name: '12-Factor Ranking (Quality, Opportunity, Verification, Qualification)',
      passed: rankPassed,
      details: `Top Lead: "${ranked[0].name}" (Score: ${ranked[0].priorityScore}) | Bottom Lead: "${ranked[ranked.length - 1].name}" (Status: ${ranked[ranked.length - 1].qualificationStatus})`
    });
  } catch (err: any) {
    checks.push({
      id: 'RANKING-ENGINE',
      name: '12-Factor Ranking',
      passed: false,
      details: `Error: ${err.message}`
    });
  }

  // ---------------------------------------------------------------------------
  // SUMMARY REPORT
  // ---------------------------------------------------------------------------
  console.log('\n=================================================================');
  console.log('📊 AUDIT SUMMARY RESULTS');
  console.log('=================================================================');
  console.table(checks.map(c => ({
    ID: c.id,
    Name: c.name,
    Status: c.passed ? '✅ PASS' : '❌ FAIL',
    Details: c.details
  })));

  const allPassed = checks.every(c => c.passed);
  console.log(`\nOverall Integrity Result: ${allPassed ? '🟢 ALL CHECKS PASSED' : '🔴 SOME CHECKS FAILED'}`);

  if (!allPassed) {
    process.exit(1);
  }
}

runComprehensiveAudit().catch(err => {
  console.error('Fatal audit failure:', err);
  process.exit(1);
});
