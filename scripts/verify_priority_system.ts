/**
 * Comprehensive 20-Point Regression & Verification Test Suite
 * LeadHunter Pro — Automated Lead Priority Tagging System
 */

import { 
  LEAD_PRIORITY_THRESHOLDS, 
  PRIORITY_LEAD_LABELS, 
  DEFAULT_LEAD_LABELS,
  getLeadPriority, 
  getPriorityLabelForLead, 
  autoTagLeadWithPriority, 
  autoTagLeadsWithPriority,
  extractLeadNumericScore,
  Lead,
  LeadLabel
} from '../src/types';

let passed = 0;
let failed = 0;

function assert(condition: boolean, testName: string, details?: string) {
  if (condition) {
    console.log(`  ✅ [PASS] ${testName}`);
    passed++;
  } else {
    console.error(`  ❌ [FAIL] ${testName}${details ? ` -> ${details}` : ''}`);
    failed++;
  }
}

console.log('\n===============================================================');
console.log('🚀 RUNNING 20-POINT VERIFICATION CHECKLIST: PRIORITY TAGGING');
console.log('===============================================================\n');

// -------------------------------------------------------------
// CHECK 1: Centralized Thresholds & Constants
// -------------------------------------------------------------
console.log('--- TEST GROUP 1: Centralized Thresholds & Constants ---');
assert(LEAD_PRIORITY_THRESHOLDS.EXTREME_MIN === 90, 'Threshold EXTREME_MIN is exactly 90');
assert(LEAD_PRIORITY_THRESHOLDS.HOT_MIN === 80, 'Threshold HOT_MIN is exactly 80');
assert(LEAD_PRIORITY_THRESHOLDS.HIGH_MIN === 70, 'Threshold HIGH_MIN is exactly 70');
assert(LEAD_PRIORITY_THRESHOLDS.MEDIUM_MIN === 50, 'Threshold MEDIUM_MIN is exactly 50');
assert(LEAD_PRIORITY_THRESHOLDS.LOW_MAX === 49, 'Threshold LOW_MAX is exactly 49');
assert(DEFAULT_LEAD_LABELS.some(l => l.id === 'priority-extreme'), 'DEFAULT_LEAD_LABELS contains Extreme');
assert(DEFAULT_LEAD_LABELS.some(l => l.id === 'priority-hot'), 'DEFAULT_LEAD_LABELS contains Hot');
assert(DEFAULT_LEAD_LABELS.some(l => l.id === 'priority-high'), 'DEFAULT_LEAD_LABELS contains High');
assert(DEFAULT_LEAD_LABELS.some(l => l.id === 'priority-medium'), 'DEFAULT_LEAD_LABELS contains Medium');
assert(DEFAULT_LEAD_LABELS.some(l => l.id === 'priority-low'), 'DEFAULT_LEAD_LABELS contains Low');

// -------------------------------------------------------------
// CHECK 2: Exact Boundary Values (min, max, exact, -1, +1)
// -------------------------------------------------------------
console.log('\n--- TEST GROUP 2: Boundary Score Evaluation ---');

// Extreme (>= 90)
assert(getLeadPriority(100) === 'Extreme', 'Score 100 -> Extreme');
assert(getLeadPriority(95) === 'Extreme', 'Score 95 -> Extreme');
assert(getLeadPriority(91) === 'Extreme', 'Score 91 (+1 above threshold) -> Extreme');
assert(getLeadPriority(90) === 'Extreme', 'Score 90 (exact threshold) -> Extreme');
assert(getLeadPriority(89) === 'Hot', 'Score 89 (-1 below Extreme) -> Hot');

// Hot (80 - 89)
assert(getLeadPriority(85) === 'Hot', 'Score 85 -> Hot');
assert(getLeadPriority(81) === 'Hot', 'Score 81 (+1 above Hot) -> Hot');
assert(getLeadPriority(80) === 'Hot', 'Score 80 (exact threshold) -> Hot');
assert(getLeadPriority(79) === 'High', 'Score 79 (-1 below Hot) -> High');

// High (70 - 79)
assert(getLeadPriority(75) === 'High', 'Score 75 -> High');
assert(getLeadPriority(71) === 'High', 'Score 71 (+1 above High) -> High');
assert(getLeadPriority(70) === 'High', 'Score 70 (exact threshold) -> High');
assert(getLeadPriority(69) === 'Medium', 'Score 69 (-1 below High) -> Medium');

// Medium (50 - 69)
assert(getLeadPriority(60) === 'Medium', 'Score 60 -> Medium');
assert(getLeadPriority(51) === 'Medium', 'Score 51 (+1 above Medium) -> Medium');
assert(getLeadPriority(50) === 'Medium', 'Score 50 (exact threshold) -> Medium');
assert(getLeadPriority(49) === 'Low', 'Score 49 (-1 below Medium) -> Low');

// Low (< 50)
assert(getLeadPriority(25) === 'Low', 'Score 25 -> Low');
assert(getLeadPriority(1) === 'Low', 'Score 1 -> Low');
assert(getLeadPriority(0) === 'Low', 'Score 0 (minimum valid) -> Low');

// -------------------------------------------------------------
// CHECK 3: Null, Undefined, Negative, Invalid & Missing Values
// -------------------------------------------------------------
console.log('\n--- TEST GROUP 3: Edge Cases & Invalid Inputs ---');
assert(getLeadPriority(null as any) === 'Low', 'null score safely defaults to Low');
assert(getLeadPriority(undefined as any) === 'Low', 'undefined score safely defaults to Low');
assert(getLeadPriority(-10) === 'Low', 'Negative score (-10) safely defaults to Low');
assert(getLeadPriority(NaN as any) === 'Low', 'NaN score safely defaults to Low');
assert(getLeadPriority('invalid' as any) === 'Low', 'String non-number safely defaults to Low');

// -------------------------------------------------------------
// CHECK 4: Lead Ingestion Paths & Formats
// -------------------------------------------------------------
console.log('\n--- TEST GROUP 4: Ingestion Paths ---');

// Quick Leads
const mockQuickLead: any = {
  id: 'ql_101',
  name: 'Karachi Dental Practice',
  category: 'Dentist',
  leadScoreValue: 92,
  labels: []
};
const taggedQuickLead = autoTagLeadWithPriority(mockQuickLead);
assert(taggedQuickLead.labels?.[0]?.id === 'priority-extreme', 'Quick Lead (score 92) tagged as Priority: Extreme');

// Local Search with Audit score
const mockLocalLead: any = {
  id: 'loc_202',
  name: 'Metro Roofing Co',
  category: 'Roofing Services',
  websiteOpportunityScore: 84,
  labels: []
};
const taggedLocalLead = autoTagLeadWithPriority(mockLocalLead);
assert(taggedLocalLead.labels?.[0]?.id === 'priority-hot', 'Local Search Lead (score 84) tagged as Priority: Hot');

// Deep Audit Lead with aiOpportunities
const mockDeepAuditLead: any = {
  id: 'audit_303',
  name: 'Bay Area Auto Spa',
  aiOpportunities: {
    score: 76,
    priority: 'High'
  },
  labels: []
};
const taggedAuditLead = autoTagLeadWithPriority(mockDeepAuditLead);
assert(taggedAuditLead.labels?.[0]?.id === 'priority-high', 'Deep Audit Lead (score 76) tagged as Priority: High');

// International Hunter Lead
const mockIntlLead: any = {
  id: 'intl_404',
  name: 'London Apex Systems (London)',
  category: 'IT Services',
  opportunityScore: 58,
  labels: []
};
const taggedIntlLead = autoTagLeadWithPriority(mockIntlLead);
assert(taggedIntlLead.labels?.[0]?.id === 'priority-medium', 'International Hunter Lead (score 58) tagged as Priority: Medium');

// Manual Injected Lead with Low potential
const mockManualLead: any = {
  id: 'manual_505',
  name: 'Local Corner Cafe',
  category: 'Restaurant',
  opportunityScore: 35,
  labels: []
};
const taggedManualLead = autoTagLeadWithPriority(mockManualLead);
assert(taggedManualLead.labels?.[0]?.id === 'priority-low', 'Manual Injected Lead (score 35) tagged as Priority: Low');

// -------------------------------------------------------------
// CHECK 5: Multi-Priority Collision Prevention & Custom Labels
// -------------------------------------------------------------
console.log('\n--- TEST GROUP 5: Single Priority Invariant & Custom Labels ---');

// Lead already has custom tags
const customLabel1: LeadLabel = { id: 'custom-vip', name: 'VIP Client', color: '#ff00ff' };
const customLabel2: LeadLabel = { id: 'meeting-scheduled', name: 'Meeting Scheduled', color: '#10b981' };

const leadWithCustomLabels: any = {
  id: 'lead_custom_001',
  name: 'Test Enterprise Lead',
  leadScoreValue: 95,
  labels: [customLabel1, customLabel2]
};

const taggedLeadCustom = autoTagLeadWithPriority(leadWithCustomLabels);
assert(taggedLeadCustom.labels.length === 3, 'Lead now has exactly 3 labels (1 priority + 2 custom)');
assert(taggedLeadCustom.labels[0].id === 'priority-extreme', 'Priority label prepended at index 0');
assert(taggedLeadCustom.labels.some(l => l.id === 'custom-vip'), 'Custom VIP label preserved');
assert(taggedLeadCustom.labels.some(l => l.id === 'meeting-scheduled'), 'Custom Meeting Scheduled label preserved');

// Re-tagging an already tagged lead with changed score must NOT duplicate priority tags
const reScoredLead: any = {
  ...taggedLeadCustom,
  leadScoreValue: 62 // drops to Medium
};

const reTaggedLead = autoTagLeadWithPriority(reScoredLead);
const priorityTagCount = reTaggedLead.labels.filter(l => l.id.startsWith('priority-')).length;
assert(priorityTagCount === 1, 'Re-tagged lead has exactly ONE priority tag (no duplicate priority levels)');
assert(reTaggedLead.labels[0].id === 'priority-medium', 'Priority tag correctly updated to priority-medium');
assert(reTaggedLead.labels.some(l => l.id === 'custom-vip'), 'Custom VIP label remains intact after re-tagging');

// -------------------------------------------------------------
// CHECK 6: Array / Batch Tagging Immutability
// -------------------------------------------------------------
console.log('\n--- TEST GROUP 6: Batch Processing & Immutability ---');

const batchLeads: any[] = [
  { id: 'b1', name: 'A', opportunityScore: 92 },
  { id: 'b2', name: 'B', opportunityScore: 82 },
  { id: 'b3', name: 'C', opportunityScore: 72 },
  { id: 'b4', name: 'D', opportunityScore: 52 },
  { id: 'b5', name: 'E', opportunityScore: 32 }
];

const processedBatch = autoTagLeadsWithPriority(batchLeads);
assert(processedBatch.length === 5, 'Processed batch preserves all 5 items');
assert(processedBatch[0].labels[0].id === 'priority-extreme', 'Batch #1 -> Extreme');
assert(processedBatch[1].labels[0].id === 'priority-hot', 'Batch #2 -> Hot');
assert(processedBatch[2].labels[0].id === 'priority-high', 'Batch #3 -> High');
assert(processedBatch[3].labels[0].id === 'priority-medium', 'Batch #4 -> Medium');
assert(processedBatch[4].labels[0].id === 'priority-low', 'Batch #5 -> Low');
assert(batchLeads[0].labels === undefined, 'Original batch array objects were NOT mutated');

// -------------------------------------------------------------
// CHECK 7: Filtering Logic Simulation
// -------------------------------------------------------------
console.log('\n--- TEST GROUP 7: Label Filtering Behavior ---');

const filterByLabel = (leads: any[], selectedFilterIds: string[]) => {
  if (selectedFilterIds.length === 0) return leads;
  return leads.filter(l => {
    if (!l.labels || !Array.isArray(l.labels) || l.labels.length === 0) return false;
    return selectedFilterIds.some(fId => {
      const fLower = fId.toLowerCase().trim();
      return l.labels.some((lbl: LeadLabel) => 
        lbl.id.toLowerCase() === fLower || 
        lbl.name.toLowerCase() === fLower
      );
    });
  });
};

assert(filterByLabel(processedBatch, ['priority-extreme']).length === 1, 'Filter by priority-extreme returns 1 lead');
assert(filterByLabel(processedBatch, ['priority-hot']).length === 1, 'Filter by priority-hot returns 1 lead');
assert(filterByLabel(processedBatch, ['priority-high']).length === 1, 'Filter by priority-high returns 1 lead');
assert(filterByLabel(processedBatch, ['priority-medium']).length === 1, 'Filter by priority-medium returns 1 lead');
assert(filterByLabel(processedBatch, ['priority-low']).length === 1, 'Filter by priority-low returns 1 lead');
assert(filterByLabel(processedBatch, ['priority-extreme', 'priority-hot']).length === 2, 'Multi-filter returns 2 leads');
assert(filterByLabel(processedBatch, []).length === 5, 'Empty filter returns all 5 leads');

console.log('\n===============================================================');
console.log(`VERIFICATION SUMMARY: ${passed} PASSED, ${failed} FAILED`);
console.log('===============================================================\n');

if (failed > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
