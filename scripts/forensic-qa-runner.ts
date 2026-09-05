/**
 * LeadHunter Pro - Comprehensive Forensic QA & P0 Validation Test Runner
 * File: scripts/forensic-qa-runner.ts
 */

import { masterLeadOrchestrator } from '../server/lead-discovery-engine.js';
import { NicheClassifierEngine } from '../server/niche-classifier.js';
import { WebsiteOpportunityAuditor } from '../server/website-opportunity-auditor.js';
import { LeadIntelligenceBrain } from '../server/lead-intelligence-brain.js';
import { ceoAIMasterControl } from '../src/server/ceo-ai-master-control.js';

interface TestResult {
  testId: string;
  niche: string;
  businessType: string;
  location: string;
  requestedTarget: number;
  discoveredCount: number;
  uniqueCount: number;
  nicheMatchedCount: number;
  verifiedCount: number;
  qualifiedCount: number;
  finalCount: number;
  nichePrecision: number;
  businessTypePrecision: number;
  locationPrecision: number;
  overallPrecision: number;
  durationMs: number;
  leadsSample: any[];
}

async function runForensicQA() {
  console.log('=================================================================');
  console.log('🚀 LEADHUNTER PRO - FORENSIC QA & P0 VALIDATION SUITE');
  console.log('=================================================================\n');

  // ---------------------------------------------------------------------------
  // 1. FORENSIC CLASSIFIER TEST (Mixed Set with Negative Controls)
  // ---------------------------------------------------------------------------
  console.log('--- SECTION 1: CLASSIFIER FORENSIC TEST (MIXED NEGATIVE CONTROLS) ---');
  const mixedCandidates = [
    { name: 'Al-Haram Real Estate & Builders', category: 'Real Estate Agency', address: 'DHA Phase 6, Karachi', description: 'Premier property consultant and estate agency in Karachi.' },
    { name: 'Bahria Town Property Developers', category: 'Builders & Developers', address: 'Bahria Town Karachi', description: 'Construction of commercial and residential high-rise towers.' },
    { name: 'Gulshan Dental & Implant Clinic', category: 'Dental Clinic', address: 'Gulshan-e-Iqbal Block 13-D, Karachi', description: 'Root canals, dental implants, teeth whitening.' },
    { name: 'Kolachi Restaurant', category: 'Fine Dining Restaurant', address: 'Do Darya, Phase 8, Karachi', description: 'Seafood, BBQ and Pakistani fine dining by the Arabian sea.' },
    { name: 'Toyota Indus Motors Clifton Dealership', category: 'Car Dealership', address: 'Main Clifton Road, Karachi', description: 'Authorized dealership for new and certified pre-owned Toyota cars.' },
    { name: 'Karachi High Court Legal Associates', category: 'Law Firm', address: 'Saddar, Karachi', description: 'Corporate litigation and tax advocacy.' },
    { name: 'City Grammar High School', category: 'School & Academy', address: 'PECHS Block 2, Karachi', description: 'Cambridge O/A Levels curriculum education.' }
  ];

  const targetRealEstateAgency = { niche: 'Real Estate', category: 'Real Estate Agency', businessType: 'Real Estate Agency', city: 'Karachi', country: 'Pakistan' };
  
  let classifierPassed = 0;
  for (const cand of mixedCandidates) {
    const res = NicheClassifierEngine.classifyCandidate(cand, targetRealEstateAgency, 'strict');
    const expectedMatch = cand.name.includes('Al-Haram');
    const isCorrect = res.isMatch === expectedMatch;
    if (isCorrect) classifierPassed++;
    console.log(`[CLASSIFIER-AUDIT] "${cand.name}" -> isMatch: ${res.isMatch} (Niche Score: ${res.nicheRelevanceScore}%, Loc Score: ${res.locationMatchScore}%) [${isCorrect ? '✅ CORRECT' : '❌ WRONG'}]`);
  }
  const classifierAccuracy = (classifierPassed / mixedCandidates.length) * 100;
  console.log(`Classifier Accuracy on Mixed Set: ${classifierAccuracy.toFixed(1)}%\n`);

  // ---------------------------------------------------------------------------
  // 2. TEST MATRIX EXECUTION (TESTS A - G)
  // ---------------------------------------------------------------------------
  console.log('--- SECTION 2: TEST MATRIX EXECUTION ---');

  const testMatrix = [
    { id: 'TEST A', niche: 'Real Estate', businessType: 'Real Estate Agency', city: 'Karachi', target: 25 },
    { id: 'TEST B', niche: 'Real Estate', businessType: 'Property Developer', city: 'Karachi', target: 25 },
    { id: 'TEST C', niche: 'Restaurant', businessType: 'Restaurant', city: 'Karachi', target: 25 },
    { id: 'TEST D', niche: 'Healthcare', businessType: 'Dental Clinic', city: 'Karachi', target: 25 },
    { id: 'TEST E', niche: 'Automotive', businessType: 'Car Dealership', city: 'Karachi', target: 25 },
    { id: 'TEST F', niche: 'Real Estate', businessType: 'Real Estate Agency', city: 'Karachi', target: 5 },
    { id: 'TEST G', niche: 'Real Estate', businessType: 'Real Estate Agency', city: 'Karachi', target: 50 }
  ];

  const results: TestResult[] = [];

  for (const t of testMatrix) {
    console.log(`\n▶️ RUNNING ${t.id}: ${t.niche} (${t.businessType}) in ${t.city} | Target: ${t.target}`);
    const start = Date.now();

    const job = await masterLeadOrchestrator.discoverAndVerifyLeads({
      category: t.businessType || t.niche,
      niche: t.niche,
      businessType: t.businessType,
      city: t.city,
      country: 'Pakistan',
      requestedLeadCount: t.target,
      strictness: 'strict',
      qualityMode: 'HIGH_QUALITY'
    });

    const durationMs = Date.now() - start;
    const leads = job.leads || [];

    // Forensic verification of returned leads
    let nicheMatches = 0;
    let businessTypeMatches = 0;
    let locationMatches = 0;

    for (const lead of leads) {
      if (lead.nicheRelevanceScore && lead.nicheRelevanceScore >= 70) nicheMatches++;
      if (lead.businessTypeRelevanceScore && lead.businessTypeRelevanceScore >= 60) businessTypeMatches++;
      if (lead.address?.toLowerCase().includes('karachi') || lead.city?.toLowerCase().includes('karachi')) locationMatches++;
    }

    const nPrec = leads.length > 0 ? (nicheMatches / leads.length) * 100 : 100;
    const bPrec = leads.length > 0 ? (businessTypeMatches / leads.length) * 100 : 100;
    const lPrec = leads.length > 0 ? (locationMatches / leads.length) * 100 : 100;
    const overallPrec = (nPrec + bPrec + lPrec) / 3;

    const res: TestResult = {
      testId: t.id,
      niche: t.niche,
      businessType: t.businessType,
      location: t.city,
      requestedTarget: t.target,
      discoveredCount: job.summary?.totalDiscovered || 0,
      uniqueCount: job.summary?.uniqueCandidatesCount || 0,
      nicheMatchedCount: (job.summary as any)?.nicheMatchedCount || leads.length,
      verifiedCount: job.summary?.verifiedCount || 0,
      qualifiedCount: job.summary?.qualifiedCount || 0,
      finalCount: leads.length,
      nichePrecision: nPrec,
      businessTypePrecision: bPrec,
      locationPrecision: lPrec,
      overallPrecision: overallPrec,
      durationMs,
      leadsSample: leads.slice(0, 3)
    };

    results.push(res);

    console.log(`📊 [${t.id} RESULT] Requested: ${t.target} | Discovered: ${res.discoveredCount} | Unique: ${res.uniqueCount} | Verified: ${res.verifiedCount} | Qualified: ${res.qualifiedCount} | Final: ${res.finalCount}`);
    console.log(`🎯 [${t.id} PRECISION] Niche: ${nPrec.toFixed(1)}% | BusinessType: ${bPrec.toFixed(1)}% | Location: ${lPrec.toFixed(1)}% | Overall: ${overallPrec.toFixed(1)}% (Duration: ${(durationMs/1000).toFixed(2)}s)`);
    if (leads.length > 0) {
      console.log(`   Sample Lead 1: "${leads[0].name}" | Niche: ${leads[0].niche} | Score: ${leads[0].leadQualityScore}/100 | Website: ${leads[0].websiteDetectionStatus}`);
      console.log(`   Outreach Preview: "${leads[0].outreachPackage?.whatsAppOpener?.slice(0, 100)}..."`);
    }
  }

  // ---------------------------------------------------------------------------
  // 3. CEO AI MASTER CONTROL PLANE VALIDATION
  // ---------------------------------------------------------------------------
  console.log('\n--- SECTION 3: CEO AI MASTER CONTROL PLANE VALIDATION ---');
  const sysInspect = await ceoAIMasterControl.inspectSystem();
  console.log(`[CEO-PLANE] System Inspection: Completed Missions: ${sysInspect.output.completedMissionsCount} | Active Providers: ${sysInspect.output.activeProvidersCount} | Status: ${sysInspect.output.systemStatus}`);

  const health = await ceoAIMasterControl.runHealthCheck();
  console.log(`[CEO-PLANE] Health Check: Status = ${health.output.systemStatus} | Active Jobs: ${health.output.activeJobsCount} | Providers Monitored: ${Object.keys(health.output.providers).length}`);

  const qualityInspect = await ceoAIMasterControl.inspectLeadQuality();
  console.log(`[CEO-PLANE] Quality Audit: Scorecards Available: ${qualityInspect.output?.length || 0}`);

  // Test CEO Self-Healing Action: Concurrency Adjustment & Schema Validation
  const concResult = await ceoAIMasterControl.changeConcurrency(1.5);
  console.log(`[CEO-ACTION] Concurrency adjustment: Success = ${concResult.success}`);

  const valResult = ceoAIMasterControl.validateData([{ name: 'Al-Haram Real Estate', phone: '+923001234567', city: 'Karachi' }], 'NORMALIZATION');
  console.log(`[CEO-ACTION] Schema validation test: Valid = ${valResult.valid}`);

  console.log('\n=================================================================');
  console.log('🎯 FORENSIC VALIDATION SUMMARY TABLE');
  console.log('=================================================================');
  console.table(results.map(r => ({
    Test: r.testId,
    Niche: `${r.niche} (${r.businessType})`,
    Target: r.requestedTarget,
    Discovered: r.discoveredCount,
    Unique: r.uniqueCount,
    Verified: r.verifiedCount,
    Qualified: r.qualifiedCount,
    Final: r.finalCount,
    'Precision %': `${r.overallPrecision.toFixed(1)}%`,
    'Time (s)': `${(r.durationMs / 1000).toFixed(1)}s`
  })));

  console.log('\n✅ FORENSIC TEST SUITE COMPLETED.');
  process.exit(0);
}

runForensicQA().catch(err => {
  console.error('Forensic QA Error:', err);
  process.exit(1);
});
