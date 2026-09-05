export interface BusinessInfo {
  name: string;
  url?: string;
  type: string;
  industry: string;
  country: string;
  city: string;
  targetServiceArea: string;
  businessStage: 'new' | 'growing' | 'established' | 'struggling';
  teamSize: string;
  monthlyBudget: string;
  currentRevenueRange: string;
  mainOffer: string;
  priceRange: string;
  competitiveAdvantage: string;
  competitors: string;
  currentChannels: string;
  websiteStatus: string;
  socialMediaLinks: string;
  crmSystem: string;
}

export interface TargetAudience {
  idealCustomerType: string;
  customerLocation: string;
  ageRange: string;
  incomeLevel: string;
  painPoints: string;
  desiredOutcome: string;
  objections: string;
  triggers: string;
  decisionMakerRole: string;
  preferredChannel: string;
}

export interface Goals {
  mainGoal: string;
  secondaryGoal: string;
  targetLeads: string;
  targetMeetings: string;
  targetSales: string;
  targetRevenueGoal: string;
  timeline: string;
  priorityLevel: 'Critical' | 'High' | 'Medium' | 'Low';
  biggestProblem: string;
}

export interface MarketingStatus {
  currentLeadSources: string;
  conversionRate: string;
  websiteTraffic: string;
  socialMediaActivity: string;
  adSpend: string;
  emailListSize: string;
  outreachVolume: string;
  salesProcess: string;
  marketingProblems: string;
  alreadyTried: string;
  whatFailed: string;
}

export interface MarketingAnalysis {
  id: string;
  workspace_id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
  status: 'pending' | 'completed' | 'failed';
  version: number;
  source: 'form' | 'terminal';
  confidence_score: number;
  business_info: BusinessInfo;
  target_audience: TargetAudience;
  goals: Goals;
  marketing_status: MarketingStatus;
  audit_logs: string[];
}

export interface MarketingPainPoint {
  id: string;
  analysis_id: string;
  title: string;
  category: string;
  severity: number;
  revenue_impact: number;
  urgency: number;
  ease_of_fixing: number;
  confidence: number;
  priority_score: number;
  priority_level: 'Critical' | 'High' | 'Medium' | 'Low';
  evidence: string;
  root_cause: string;
  financial_cost: string;
  recommended_solution: string;
  implementation_steps: string[];
  tools_required: string[];
  estimated_effort: string;
  estimated_timeline: string;
  kpi: string;
  expected_impact: string;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  owner_approval_required: boolean;
  recommended_action: string;
}

export interface MarketingStrategyFormula {
  id: string;
  analysis_id: string;
  name: string;
  inputs_used: Record<string, any>;
  calculation: string;
  result: any;
  assumptions: string;
  benchmark: string;
  gap: string;
  recommended_action: string;
}

export interface MarketingSolution {
  id: string;
  pain_point_id: string;
  analysis_id: string;
  problem: string;
  root_cause: string;
  best_solution: string;
  why_fits: string;
  action_steps: string[];
  required_tools: string[];
  assigned_agent: string;
  estimated_time: string;
  cost_range: string;
  kpi: string;
  success_condition: string;
  failure_risk: string;
  alternative_solution: string;
}

export interface MarketingCampaign {
  id: string;
  pain_point_id: string;
  analysis_id: string;
  name: string;
  objective: string;
  target_audience: string;
  offer: string;
  core_message: string;
  hook: string;
  cta: string;
  channel: string;
  landing_page_requirement: string;
  content_ideas: string[];
  email_sequence: string[];
  outreach_sequence: string[];
  whatsapp_suggestion: string;
  ad_creative_ideas: string[];
  budget_recommendation: string;
  timeline: string;
  kpis: string;
  funnel_numbers: {
    impressions: string;
    clicks: string;
    leads: string;
    meetings: string;
    sales: string;
    revenue: string;
  };
  risks: string;
  compliance_notes: string;
}

export interface MarketingTask {
  id: string;
  analysis_id: string;
  pain_point_id?: string | null;
  title: string;
  description: string;
  status: 'pending' | 'completed';
  assigned_agent: string;
  created_at: string;
}

export interface MarketingAgentHandoff {
  id: string;
  analysis_id: string;
  pain_point_id?: string | null;
  agent_id: string;
  agent_name: string;
  task_title: string;
  payload: any;
  status: 'sent' | 'processed' | 'failed';
  created_at: string;
}
