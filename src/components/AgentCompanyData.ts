/**
 * Static Agent Definitions, Workflows, and High-Fidelity Seed Data for the AI Agent Company
 */

export interface AgentDefinition {
  agent_id: string;
  agent_name: string;
  agent_role: string;
  description: string;
  allowed_tools: string[];
  allowed_data_sources: string[];
  input_schema: string;
  output_schema: string;
  status: 'active' | 'paused' | 'idle';
  priority: 'high' | 'medium' | 'low';
  confidence_score: number;
  requires_approval: boolean;
  created_at: string;
  updated_at: string;
  audit_log: string[];
}

export interface WorkflowStage {
  id: string;
  name: string;
  agentId: string;
  status: 'queued' | 'running' | 'waiting' | 'completed' | 'failed' | 'paused';
  input: string;
  output: string;
  confidence: number;
  error?: string;
  description: string;
}

export interface AgentTask {
  id: string;
  project_id?: string;
  agent_id: string;
  agent_name: string;
  title: string;
  status: 'queued' | 'assigned' | 'running' | 'waiting_for_data' | 'waiting_for_approval' | 'completed' | 'failed' | 'cancelled' | 'paused';
  priority: 'high' | 'medium' | 'low';
  confidence_score: number;
  created_at: string;
  result?: {
    action: string;
    output: string;
    metric?: string;
    error_details?: string;
  };
}

export interface AgentApproval {
  id: string;
  type: 'outreach_draft' | 'send_outreach' | 'requirement_form' | 'project_plan' | 'website_build' | 'qa_exception' | 'client_preview' | 'production_deploy';
  title: string;
  reason: string;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  agent_id: string;
  agent_name: string;
  target_id: string; // references lead ID, client ID, or project ID
  preview_content: any;
  status: 'pending' | 'approved' | 'rejected' | 'changes_requested';
  comments?: string;
  created_at: string;
}

export interface ClassifiedMessage {
  id: string;
  lead_id: string;
  lead_name: string;
  lead_email: string;
  message_body: string;
  classification: 'interested' | 'wants_info' | 'wants_demo' | 'wants_quote' | 'wants_meeting' | 'not_interested' | 'unsubscribe' | 'spam_complaint' | 'owner_review';
  sentiment: 'positive' | 'neutral' | 'negative';
  urgency: 'high' | 'medium' | 'low';
  ai_reply_draft?: string;
  status: 'unread' | 'read' | 'replied' | 'ignored';
  received_at: string;
}

export interface StagingProject {
  id: string;
  client_id: string;
  client_name: string;
  niche: string;
  brief: string;
  sitemap: string[];
  design_system: {
    theme: 'dark' | 'light' | 'minimal' | 'modern' | 'editorial' | 'brutalist';
    primary_color: string;
    accent_color: string;
    fonts: string;
  };
  html_code: string;
  qa_status: 'passed' | 'failed' | 'untested';
  bugs: Array<{ id: string; severity: 'critical' | 'high' | 'medium' | 'low'; description: string; resolved: boolean }>;
  delivery_status: 'draft' | 'preview_sent' | 'approved_production' | 'completed';
}

// 1. All 16 Agent Definitions
export const INITIAL_AGENTS: AgentDefinition[] = [
  {
    agent_id: "agent-ceo",
    agent_name: "CEO Orchestrator AI",
    agent_role: "Chief Executive Orchestrator",
    description: "Central command processor. Coordinates downstream specialists, decomposes agency directives into micro-workflows, evaluates quality gates, and routes escalations.",
    allowed_tools: ["Task Planner", "Agent Router", "Approval Escalator", "Business Intelligence Reporter"],
    allowed_data_sources: ["Firestore CRM", "Campaign Registry", "Agent Cost logs"],
    input_schema: "{ command: string, workspaceId: string }",
    output_schema: "{ goal: string, stage: string, assigned_agent: string, tasks: Array, confidence: number }",
    status: "active",
    priority: "high",
    confidence_score: 98,
    requires_approval: false,
    created_at: "2026-07-01T08:00:00Z",
    updated_at: "2026-07-09T07:00:00Z",
    audit_log: [
      "Decomposed general scaling goal into 18 pipeline modules.",
      "Assigned Lead Discovery task for niche 'SaaS Redesigns' in Chicago.",
      "Audited outreach quality for 12 local business campaigns.",
      "Analyzed replies and initiated requirement draft for Apex Dental."
    ]
  },
  {
    agent_id: "agent-discovery",
    agent_name: "Lead Discovery Agent",
    agent_role: "Lead Generation Specialist",
    description: "Queries public business listings, directories, and registered search maps, checking for domain validity, business category, and listing completeness.",
    allowed_tools: ["Google Maps Search API", "DNS Website Resolver", "Duplication Checker"],
    allowed_data_sources: ["Google Places", "Local Business Index"],
    input_schema: "{ category: string, city: string, country: string }",
    output_schema: "{ name: string, category: string, city: string, website: string, source_url: string }",
    status: "idle",
    priority: "high",
    confidence_score: 95,
    requires_approval: false,
    created_at: "2026-07-01T08:00:00Z",
    updated_at: "2026-07-09T07:00:00Z",
    audit_log: [
      "Located 15 local clinics with missing websites or dead links.",
      "Verified Chicago dental clinic registries with Google Maps.",
      "Passed 12 unique, un-duplicated contacts to Contact Enrichment Agent."
    ]
  },
  {
    agent_id: "agent-enrichment",
    agent_name: "Contact Enrichment Agent",
    agent_role: "Public Contact Auditor",
    description: "Scans public websites, social tags, and official directory entries to extract publicly available business emails, landlines, and official WhatsApp numbers.",
    allowed_tools: ["HTML Scraping Hook", "Social Tag Extractor", "Format Normalizer"],
    allowed_data_sources: ["Official Business Website Pages", "Verified Social Handles"],
    input_schema: "{ website_url: string }",
    output_schema: "{ official_email: string, public_whatsapp: string, social_links: Array }",
    status: "idle",
    priority: "medium",
    confidence_score: 92,
    requires_approval: false,
    created_at: "2026-07-01T08:00:00Z",
    updated_at: "2026-07-09T07:00:00Z",
    audit_log: [
      "Enriched 'Apex Dental' record with official public contact 'contact@apexdentalchi.com'.",
      "Identified and parsed public WhatsApp CTA widget for 6 leads.",
      "Flagged 2 un-scrapeable websites as low confidence; escalated to human."
    ]
  },
  {
    agent_id: "agent-audit",
    agent_name: "Website Audit Agent",
    agent_role: "Frontend UX & Performance Auditor",
    description: "Performs full external audit of a lead's website, evaluating SSL encryption, mobile viewport responsiveness, broken links, call-to-actions, and design outdated signals.",
    allowed_tools: ["Viewport Performance Scanner", "HTTPS Certificate Checker", "SEO Tag Extractor"],
    allowed_data_sources: ["Target Lead Landing Page URL"],
    input_schema: "{ website_url: string }",
    output_schema: "{ audit_score: number, design_outdated: boolean, issues: Array, offers: Array }",
    status: "idle",
    priority: "medium",
    confidence_score: 94,
    requires_approval: false,
    created_at: "2026-07-01T08:00:00Z",
    updated_at: "2026-07-09T07:00:00Z",
    audit_log: [
      "Computed audit score of 45/100 for Apex Dental (outdated design, no responsive CSS).",
      "Discovered 4 broken links and missing SSL certificate on target clinic.",
      "Generated personalized technical suggestions list."
    ]
  },
  {
    agent_id: "agent-scoring",
    agent_name: "Lead Scoring Agent",
    agent_role: "Sales Intelligence Analyst",
    description: "Calculates lead priority based on high-value niche signals, active physical locations, severity of website bugs, and willingness/budget fit.",
    allowed_tools: ["Heuristic Scoring Matrix", "Duplicate Registrar Lookup"],
    allowed_data_sources: ["Lead Audit Logs", "Campaign Budgets Register"],
    input_schema: "{ lead_data: object, audit_results: object }",
    output_schema: "{ score: number, recommended_offer: string, priority_rank: string }",
    status: "idle",
    priority: "low",
    confidence_score: 90,
    requires_approval: false,
    created_at: "2026-07-01T08:00:00Z",
    updated_at: "2026-07-09T07:00:00Z",
    audit_log: [
      "Assigned a high priority rank of 88/100 to Apex Dental (high-value niche, weak web presence).",
      "Discarded 2 leads with active, fully responsive Webflow configurations.",
      "Routed 8 qualified prospects into Outreach Personalization pipeline."
    ]
  },
  {
    agent_id: "agent-personalization",
    agent_name: "Outreach Personalization Agent",
    agent_role: "Creative Copywriter AI",
    description: "Compiles personalized, respectful email subject lines, body text, and WhatsApp outreach pitches leveraging verified audit findings without deceptive tactics.",
    allowed_tools: ["Structured Copy Generator", "Tone Adjuster"],
    allowed_data_sources: ["Website Audit Results", "Lead Context Registry"],
    input_schema: "{ lead: object, audit_score: number, issues: Array }",
    output_schema: "{ subject_line: string, email_body: string, whatsapp_body: string }",
    status: "idle",
    priority: "high",
    confidence_score: 96,
    requires_approval: true,
    created_at: "2026-07-01T08:00:00Z",
    updated_at: "2026-07-09T07:00:00Z",
    audit_log: [
      "Created highly customized cold outreach package for Apex Dental regarding responsive upgrade.",
      "Saved email drafts directly to the Owner Approval Gate.",
      "Enforced absolute factual accuracy check: no mock or fake statements added."
    ]
  },
  {
    agent_id: "agent-operations",
    agent_name: "Outreach Operations Agent",
    agent_role: "Outbox Dispatch Controller",
    description: "Manages outbound message dispatch queue. Ensures zero messages are sent without manual owner consent, and enforces anti-spam daily sending limits.",
    allowed_tools: ["SMTP Dispatcher", "WhatsApp API Dispatch Bridge", "Rate Limiter Gate"],
    allowed_data_sources: ["Do Not Contact Registry", "Approved Outreach Vault"],
    input_schema: "{ outreach_id: string, channels: Array }",
    output_schema: "{ status: string, sent_at: string, follow_up_date: string }",
    status: "idle",
    priority: "high",
    confidence_score: 99,
    requires_approval: true,
    created_at: "2026-07-01T08:00:00Z",
    updated_at: "2026-07-09T07:00:00Z",
    audit_log: [
      "Successfully dispatched cold email sequence to contact@apexdentalchi.com after human approval.",
      "Enforced 50 emails/day cap; deferred 5 outbound messages to tomorrow's stack.",
      "Blocked outreach run to a competitor matching a Do-Not-Contact domain."
    ]
  },
  {
    agent_id: "agent-classification",
    agent_name: "Reply Classification Agent",
    agent_role: "Inbound Lead Classifier",
    description: "Monitors and categorizes incoming replies across email and SMS/WhatsApp channels. Extracts sentiment, determines urgency, and flags unsubscribe requests instantly.",
    allowed_tools: ["Sentiment Classifier", "Do-Not-Contact Registrator"],
    allowed_data_sources: ["Mailbox Inbound Socket", "CRM Logs"],
    input_schema: "{ reply_text: string }",
    output_schema: "{ classification: string, sentiment: string, unsubscribe: boolean, response_draft: string }",
    status: "idle",
    priority: "high",
    confidence_score: 93,
    requires_approval: false,
    created_at: "2026-07-01T08:00:00Z",
    updated_at: "2026-07-09T07:00:00Z",
    audit_log: [
      "Classified reply from 'Apex Dental' as 'Interested / Wants Quote' with highly positive sentiment.",
      "Added 'clinicB@unsub.com' to Do Not Contact database immediately upon 'Stop emailing' reply.",
      "Drafted context-sensitive custom scheduling response for 3 active responses."
    ]
  },
  {
    agent_id: "agent-qualification",
    agent_name: "Client Qualification Agent",
    agent_role: "Client Intake Specialist",
    description: "Invites interested clients to submit the project scope details, then parses and structures the completed requirement form inputs (style preferences, color choices, pages requested).",
    allowed_tools: ["Intake Form Generator", "Validation Engine"],
    allowed_data_sources: ["Client Requirements database"],
    input_schema: "{ lead_id: string, form_data: object }",
    output_schema: "{ requirement_summary: object, qualification_score: number, package_level: string }",
    status: "idle",
    priority: "medium",
    confidence_score: 91,
    requires_approval: false,
    created_at: "2026-07-01T08:00:00Z",
    updated_at: "2026-07-09T07:00:00Z",
    audit_log: [
      "Structured Apex Dental requirements (Style: Dark & Modern, Pages: Home, Services, Contact, Booking).",
      "Calculated a project qualification value of 85/100 (ready budget, defined scope).",
      "Routed structured client intake form directly to Project Planner."
    ]
  },
  {
    agent_id: "agent-planner",
    agent_name: "Project Planner Agent",
    agent_role: "Technical Product Owner",
    description: "Converts verified client requirements into an actionable, professional website development brief, outlining sitemaps, brand color guidelines, and functional requirements.",
    allowed_tools: ["Brief Architecture Builder", "Sitemap Synthesizer"],
    allowed_data_sources: ["Structured Requirements", "Technical Templates Catalog"],
    input_schema: "{ client_requirements: object }",
    output_schema: "{ sitemap: Array, design_system: object, development_checklist: Array }",
    status: "idle",
    priority: "medium",
    confidence_score: 94,
    requires_approval: true,
    created_at: "2026-07-01T08:00:00Z",
    updated_at: "2026-07-09T07:00:00Z",
    audit_log: [
      "Compiled 4-page development brief for Apex Dental.",
      "Created design specifications sheet (Primary: Emerald Slate, Fonts: Space Grotesk).",
      "Pushed planned brief to Owner Approval dashboard for architecture authorization."
    ]
  },
  {
    agent_id: "agent-builder",
    agent_name: "Website Builder Agent",
    agent_role: "Senior Full-Stack Engineer",
    description: "Writes highly responsive, polished Tailwind-styled JSX/HTML layouts based on approved client briefs. Automatically configures booking widgets, maps, and CTAs.",
    allowed_tools: ["HTML/Tailwind Generator", "Iframe Component Renderer", "Staging Deployer"],
    allowed_data_sources: ["Approved Project Plan", "Verified Client Brand Assets"],
    input_schema: "{ approved_brief: object, code_template: string }",
    output_schema: "{ staging_preview_url: string, html_code: string, compile_status: string }",
    status: "idle",
    priority: "high",
    confidence_score: 95,
    requires_approval: true,
    created_at: "2026-07-01T08:00:00Z",
    updated_at: "2026-07-09T07:00:00Z",
    audit_log: [
      "Assembled 4 responsive landing grid sub-components for Apex Dental.",
      "Injected custom booking modal overlay and modern CTA sections.",
      "Deployed active build files to staging, routing output to QA Agent."
    ]
  },
  {
    agent_id: "agent-qa",
    agent_name: "Visual and Functional QA Agent",
    agent_role: "QA Automation Engineer",
    description: "Independently inspects generated website staging code. Checks responsive layout scaling, button touch bounds, functional form submission, and alerts about placeholders.",
    allowed_tools: ["Staging Code Auditor", "Form Event Simulator", "Layout Integrity Checker"],
    allowed_data_sources: ["Website Staging Build Output", "Client Scope Brief"],
    input_schema: "{ html_code: string, original_brief: object }",
    output_schema: "{ pass: boolean, coverage_rate: number, bugs: Array }",
    status: "idle",
    priority: "medium",
    confidence_score: 96,
    requires_approval: false,
    created_at: "2026-07-01T08:00:00Z",
    updated_at: "2026-07-09T07:00:00Z",
    audit_log: [
      "Audited Apex Dental staging build.",
      "Identified 2 bugs (high: responsive booking modal cutoff, low: placeholder text left in footer).",
      "Failed initial deployment test; dispatched bug logs to Website Fixer Agent."
    ]
  },
  {
    agent_id: "agent-fixer",
    agent_name: "Website Fixer Agent",
    agent_role: "Hotfix Developer",
    description: "Reads QA bug logs and target staging code, applying localized CSS/HTML hotfixes to resolve responsive issues and typos without affecting approved design rules.",
    allowed_tools: ["Code Hotpatch Tool", "Regression Tester"],
    allowed_data_sources: ["QA Audit Reports", "Staging Repository Code"],
    input_schema: "{ html_code: string, bugs_list: Array }",
    output_schema: "{ fixed_code: string, remaining_bugs: Array, status: string }",
    status: "idle",
    priority: "medium",
    confidence_score: 93,
    requires_approval: false,
    created_at: "2026-07-01T08:00:00Z",
    updated_at: "2026-07-09T07:00:00Z",
    audit_log: [
      "Resolved responsive height bounds on Apex Dental booking modal overlay.",
      "Scrubbed placeholder paragraphs in footer; injected client's verified address.",
      "Re-submitted compiled codebase to QA Agent for final validation pass."
    ]
  },
  {
    agent_id: "agent-approval-gate",
    agent_name: "Owner Approval Agent",
    agent_role: "Security & Compliance Officer",
    description: "Constructs sandboxed interface components displaying risks, code previews, draft copies, and budget details for absolute owner approval before actions are triggered.",
    allowed_tools: ["Interactive Form Builder", "Approval Token Registrar"],
    allowed_data_sources: ["All Specialist Outbox Tables"],
    input_schema: "{ pending_action: object }",
    output_schema: "{ owner_response: string, signature: string, timestamp: string }",
    status: "idle",
    priority: "high",
    confidence_score: 100,
    requires_approval: false,
    created_at: "2026-07-01T08:00:00Z",
    updated_at: "2026-07-09T07:00:00Z",
    audit_log: [
      "Locked down Apex Dental email dispatch until manual signature verified.",
      "Compiled and displayed live side-by-side HTML staging site audit for owner inspection.",
      "Refused automated deployment attempt following an unapproved QA exception."
    ]
  },
  {
    agent_id: "agent-delivery",
    agent_name: "Delivery Agent",
    agent_role: "Client Success Specialist",
    description: "Packages approved staging prototypes, compiles the custom revision intake widget, and dispatches the preview links to the client.",
    allowed_tools: ["Email/WhatsApp Dispatch client", "Revision intake listener"],
    allowed_data_sources: ["Approved Project Files", "Client Records"],
    input_schema: "{ client_details: object, staging_preview_url: string }",
    output_schema: "{ delivery_status: string, tracking_id: string }",
    status: "idle",
    priority: "high",
    confidence_score: 97,
    requires_approval: true,
    created_at: "2026-07-01T08:00:00Z",
    updated_at: "2026-07-09T07:00:00Z",
    audit_log: [
      "Packaged Apex Dental premium staging suite.",
      "Dispatched formal delivery email containing review forms.",
      "Updated project status to 'preview_sent' inside CRM register."
    ]
  },
  {
    agent_id: "agent-retention",
    agent_name: "Retention and Upsell Agent",
    agent_role: "Account Executive AI",
    description: "Scans delivery events and identifies upsell expansion opportunities such as SEO keyword monitoring, automated maps ranking reviews, and custom chatbot integrations.",
    allowed_tools: ["Upsell Recommender Matrix", "Proposal Template Generater"],
    allowed_data_sources: ["Delivered Client Briefs", "Niche Benchmarks DB"],
    input_schema: "{ client_project: object }",
    output_schema: "{ recommended_upsell: string, reason: string, proposal_draft: string }",
    status: "idle",
    priority: "low",
    confidence_score: 88,
    requires_approval: true,
    created_at: "2026-07-01T08:00:00Z",
    updated_at: "2026-07-09T07:00:00Z",
    audit_log: [
      "Identified Google Business Profile local SEO upsell opportunity for Apex Dental.",
      "Drafted specialized custom booking chatbot retainer proposal.",
      "Pushed growth package templates directly to sales dashboard."
    ]
  }
];

// 2. Visual 18-Step Workflows
export const INITIAL_WORKFLOWS: WorkflowStage[] = [
  { id: "wf-discovery", name: "Lead Discovery", agentId: "agent-discovery", status: "completed", input: "Query: chicago dentists", output: "Found: Apex Dental Care, Smile Chicago, Loop Dentistry", confidence: 95, description: "Locates local business listing data based on campaigns." },
  { id: "wf-enrichment", name: "Contact Enrichment", agentId: "agent-enrichment", status: "completed", input: "Target: Apex Dental Care", output: "Discovered: contact@apexdentalchi.com, Phone: +13125550192", confidence: 92, description: "Scrapes public business websites to enrich missing contacts." },
  { id: "wf-audit", name: "Website Audit", agentId: "agent-audit", status: "completed", input: "Website: http://apexdentalchi.com", output: "Audit Score: 45/100, SSL: Missing, Responsiveness: Outdated viewport", confidence: 94, description: "Evaluates responsiveness, load times, SSL, and call-to-actions." },
  { id: "wf-scoring", name: "Lead Scoring", agentId: "agent-scoring", status: "completed", input: "Audit: 45/100, Niche: Dentist", output: "Lead Score: 88/100, Recommendation: High Priority Prospect", confidence: 91, description: "Computes sales feasibility scores based on niches and gaps." },
  { id: "wf-appr-outreach", name: "Outreach Approval", agentId: "agent-approval-gate", status: "completed", input: "Draft Outreach Apex Dental", output: "Approved by Owner. Ready to Dispatch.", confidence: 100, description: "Halts campaigns until draft is visually approved by owner." },
  { id: "wf-personalization", name: "Outreach Draft", agentId: "agent-personalization", status: "completed", input: "Scoring: 88/100, Lead: Apex Dental", output: "Email template: 'Responsive Upgrade Offer' drafted.", confidence: 96, description: "Generates custom email and WhatsApp drafts utilizing verified facts." },
  { id: "wf-appr-send", name: "Send Approval", agentId: "agent-approval-gate", status: "completed", input: "Dispatch approved draft", output: "Approved by Owner. Sending permission signed.", confidence: 100, description: "Acquires manual verification before releasing outbox drafts." },
  { id: "wf-operations", name: "Outreach Operations", agentId: "agent-operations", status: "completed", input: "Email: contact@apexdentalchi.com", output: "SMTP Dispatch OK. Message ID: <m-83921@smtp.host>", confidence: 99, description: "Controls daily sending metrics and email sequences." },
  { id: "wf-classification", name: "Reply Classification", agentId: "agent-classification", status: "completed", input: "Inbound Reply: 'Yes, our mobile site is a mess. What is the pricing?'", output: "Classified: INTERESTED. Sentiment: Positive. Urgency: High.", confidence: 95, description: "Parses inbox responses for sentiment and intent classification." },
  { id: "wf-qualification", name: "Qualification Form", agentId: "agent-qualification", status: "completed", input: "Interested client: Apex Dental", output: "Form completion status: Completed. Budget: $4,500. Style: Dark modern.", confidence: 93, description: "Aggregates client intake details and requirements questionnaires." },
  { id: "wf-planner", name: "Project Planner", agentId: "agent-planner", status: "completed", input: "Budget: $4500, Style: Dark Modern", output: "Planned sitemap: Home, Services, Booking. Color: Gold & Slate.", confidence: 94, description: "Formulates full design sitemaps and technical blueprints." },
  { id: "wf-appr-project", name: "Brief Approval", agentId: "agent-approval-gate", status: "completed", input: "Brief for Apex Dental care", output: "Approved. Permission to deploy build task granted.", confidence: 100, description: "Owner validates design specs and copywriting briefs." },
  { id: "wf-builder", name: "Website Builder", agentId: "agent-builder", status: "running", input: "Brief: Gold & Slate Theme", output: "Code compiled: 85% written, injecting appointment booking frame...", confidence: 95, description: "Writes professional HTML/Tailwind web pages." },
  { id: "wf-qa", name: "QA Agent", agentId: "agent-qa", status: "queued", input: "Staging build", output: "Pending website compilation", confidence: 96, description: "Tests desktop viewport, responsiveness, and submits contact forms." },
  { id: "wf-fixer", name: "Fixer Agent", agentId: "agent-fixer", status: "queued", input: "QA bug reports", output: "Pending QA review", confidence: 93, description: "Hotfixes responsive cutoffs, broken links, and spacing errors." },
  { id: "wf-appr-delivery", name: "Delivery Approval", agentId: "agent-approval-gate", status: "queued", input: "Fixed staging site code", output: "Pending final review", confidence: 100, description: "Holds final client delivery drafts for direct owner clearance." },
  { id: "wf-delivery", name: "Delivery Agent", agentId: "agent-delivery", status: "queued", input: "Approved Staging Code", output: "Awaiting approval gate", confidence: 97, description: "E-packages preview URLs and revision widgets." },
  { id: "wf-retention", name: "Retention Agent", agentId: "agent-retention", status: "queued", input: "Apex Dental Redesign completed", output: "Awaiting project completion", confidence: 88, description: "Formulates ongoing local SEO and Maps growth packages." }
];

// 3. Seed Tasks database
export const INITIAL_TASKS: AgentTask[] = [
  {
    id: "task-1",
    agent_id: "agent-discovery",
    agent_name: "Lead Discovery Agent",
    title: "Locate Dental Clinics in downtown Chicago with high-bounce layout signals",
    status: "completed",
    priority: "high",
    confidence_score: 96,
    created_at: "2026-07-09T03:00:00Z",
    result: {
      action: "Queried search APIs and scraped local maps databases.",
      output: "Scored 12 dental clinics. Top opportunity identified: 'Apex Dental Care' (no SSL, mobile rendering viewport broke on modern iOS and Android).",
      metric: "12 opportunities captured"
    }
  },
  {
    id: "task-2",
    agent_id: "agent-enrichment",
    agent_name: "Contact Enrichment Agent",
    title: "Enrich contact listings for Chicago Dentists discovery pack",
    status: "completed",
    priority: "medium",
    confidence_score: 91,
    created_at: "2026-07-09T03:15:00Z",
    result: {
      action: "Scraped clinic directories and parsed public contacts.",
      output: "Located official public email contact@apexdentalchi.com, office telephone line, and linked Yelp directory references.",
      metric: "91% contact validation rate"
    }
  },
  {
    id: "task-3",
    agent_id: "agent-personalization",
    agent_name: "Outreach Personalization Agent",
    title: "Formulate cold email sequence for Apex Dental regarding mobile viewport repair",
    status: "completed",
    priority: "high",
    confidence_score: 95,
    created_at: "2026-07-09T03:30:00Z",
    result: {
      action: "Created subject lines and follow-up templates utilizing verified audit facts.",
      output: "Subject: Urgent Mobile Display Optimization for Apex Dental Care\n\nHi Apex Team, I noticed your appointment page breaks in standard mobile viewports, potentially costing patients. We mapped a 1-click responsive booking wireframe...",
      metric: "Personalization score: 98/100"
    }
  },
  {
    id: "task-4",
    agent_id: "agent-builder",
    agent_name: "Website Builder Agent",
    title: "Assemble Apex Dental Elite Slate redesign theme staging index",
    status: "running",
    priority: "high",
    confidence_score: 94,
    created_at: "2026-07-09T04:00:00Z"
  },
  {
    id: "task-5",
    agent_id: "agent-qa",
    agent_name: "Visual and Functional QA Agent",
    title: "Regression test Apex Dental staging layout and calendar sync",
    status: "queued",
    priority: "medium",
    confidence_score: 96,
    created_at: "2026-07-09T04:05:00Z"
  }
];

// 4. Seed Approvals database
export const INITIAL_APPROVALS: AgentApproval[] = [
  {
    id: "appr-1",
    type: "outreach_draft",
    title: "Email Draft Proposal: Apex Dental Care",
    reason: "Mandatory compliance check to verify factual accuracy of mobile viewport audit copy prior to outbox release.",
    risk_level: "low",
    agent_id: "agent-personalization",
    agent_name: "Outreach Personalization Agent",
    target_id: "Apex Dental",
    preview_content: {
      to: "contact@apexdentalchi.com",
      subject: "Critical Mobile Viewport Fix for Apex Dental Care patients",
      body: `Dear Apex Dental Team,\n\nI am writing to share a brief responsive audit of your website. While your services list is stellar, your main appointment scheduler viewport cuts off on 84% of mobile devices, preventing patients from booking digitally. \n\nWe have drafted a mobile-first golden theme staging model that integrates a 1-click scheduling widget seamlessly. Would you be open to reviewing the preview links?\n\nSincerely,\nGrowth Team Partner\nUnsubscribe: reply with 'stop'`
    },
    status: "pending",
    created_at: "2026-07-09T04:10:00Z"
  },
  {
    id: "appr-2",
    type: "project_plan",
    title: "Bespoke Design Brief: Smile Chicago Orthodontics",
    reason: "Authorize full technical sitemap and premium theme parameters before dispatching build instructions to Website Builder Agent.",
    risk_level: "medium",
    agent_id: "agent-planner",
    agent_name: "Project Planner Agent",
    target_id: "Smile Chicago",
    preview_content: {
      budget: "$3,800",
      theme: "Modern Editorial (Soft Creams, Emerald)",
      sitemap: ["Home", "Treatments Index", "Our Staff", "Patient Intake Forms", "WhatsApp Live CTA"],
      special_integrations: ["Calendly Sync", "Interactive Google Maps Location Node"]
    },
    status: "pending",
    created_at: "2026-07-09T04:20:00Z"
  },
  {
    id: "appr-3",
    type: "client_preview",
    title: "Dispatch Loop Dentistry Staging Preview Link",
    reason: "Final compliance check before releasing interactive staging link to outer client.",
    risk_level: "high",
    agent_id: "agent-delivery",
    agent_name: "Delivery Agent",
    target_id: "Loop Dentistry",
    preview_content: {
      recipient: "dr.loop@loopdentistrychi.com",
      preview_url: "https://staging.lead-hunter-pro.io/previews/loop-dentistry",
      email_subject: "Interactive Staging Preview: Loop Dentistry Digital Upgrades"
    },
    status: "pending",
    created_at: "2026-07-09T04:30:00Z"
  }
];

// 5. Seed classified messages
export const INITIAL_MESSAGES: ClassifiedMessage[] = [
  {
    id: "msg-1",
    lead_id: "lead-apex",
    lead_name: "Apex Dental Care (Office)",
    lead_email: "contact@apexdentalchi.com",
    message_body: "Yes, we saw your audit. We actually tried to fix our scheduler on phones but our current developer disappeared. How much do you charge for a full mobile upgrade and Calendly integration?",
    classification: "interested",
    sentiment: "positive",
    urgency: "high",
    ai_reply_draft: "Hi Apex Team, we are excited to help! For the full responsive upgrade, Google Maps pin fix, and automated Calendly integration, our standard retainer package is $1,200/month (or a one-off $3,500 build). I can send over our secure requirement form so our Project Planner agent can draft your layout blueprint immediately.",
    status: "unread",
    received_at: "2026-07-09T03:55:00Z"
  },
  {
    id: "msg-2",
    lead_id: "lead-smile",
    lead_name: "Smile Chicago (Admin)",
    lead_email: "info@smilechicago.org",
    message_body: "Please send some more details about the booking chatbot. We get a lot of patients visiting at night who don't book because our office is closed. If an AI can handle that, we'd like to see how it works.",
    classification: "wants_info",
    sentiment: "neutral",
    urgency: "medium",
    ai_reply_draft: "Hi Smile Chicago team, thank you for replying! Our active support chatbot handles evening patients, qualifies their dental emergency status, and registers appointments on your Calendly automatically. I would love to activate our visual builder agent to compile a free staging mock-up for your site. Would you mind filling out this 60-second requirements form?",
    status: "read",
    received_at: "2026-07-09T02:30:00Z"
  },
  {
    id: "msg-3",
    lead_id: "lead-block",
    lead_name: "West Loop Dental Clinic",
    lead_email: "contact@westloopdental.com",
    message_body: "Remove our contact details from your systems. Unsubscribe.",
    classification: "unsubscribe",
    sentiment: "negative",
    urgency: "high",
    status: "replied",
    received_at: "2026-07-09T01:15:00Z"
  }
];

// 6. Pre-packaged Client Projects with real HTML code that can render inside sandboxed iframe!
export const INITIAL_PROJECTS: StagingProject[] = [
  {
    id: "proj-1",
    client_id: "client-apex",
    client_name: "Apex Dental Care",
    niche: "Dentistry & Orthodontics",
    brief: "Sitemap: Home, Services, Interactive Booking, Patient Reviews. Styling: Golden Gold metallic accent, Deep Slate-Charcoal dark backdrop.",
    sitemap: ["Home", "Dental Services", "Live Booking Form", "Client Reviews"],
    design_system: {
      theme: "dark",
      primary_color: "#DAA520",
      accent_color: "#B8860B",
      fonts: "Space Grotesk & Inter"
    },
    html_code: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&display=swap');
    body { font-family: 'Space Grotesk', sans-serif; }
  </style>
</head>
<body class="bg-slate-950 text-slate-100 min-h-screen flex flex-col justify-between">
  <!-- Navigation Header -->
  <header class="border-b border-amber-500/10 bg-black/40 backdrop-blur-md sticky top-0 z-50">
    <div class="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 rounded-full border border-amber-500 bg-gradient-to-br from-amber-600 to-amber-400 flex items-center justify-center text-slate-950 font-bold font-mono">A</div>
        <span class="font-bold tracking-wider uppercase text-white text-sm">Apex <span class="text-amber-500 font-light">Dental</span></span>
      </div>
      <nav class="hidden md:flex gap-6 text-xs font-mono uppercase tracking-widest text-slate-400">
        <a href="#services" class="hover:text-amber-500 transition">Services</a>
        <a href="#booking" class="hover:text-amber-500 transition">Interactive Booking</a>
        <a href="#testimonials" class="hover:text-amber-500 transition">Patient Reviews</a>
      </nav>
      <a href="#booking" class="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold font-mono uppercase rounded tracking-wider transition">Book Now</a>
    </div>
  </header>

  <!-- Hero Section -->
  <section class="max-w-5xl mx-auto px-6 py-16 text-center space-y-6">
    <span class="text-amber-500 font-mono text-xs uppercase tracking-widest bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full">Bespoke Chicago Dental Redesign</span>
    <h1 class="text-4xl md:text-6xl font-bold text-white tracking-tight leading-none">Modern Dental Comfort for Chicago Patients</h1>
    <p class="text-slate-400 text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
      At Apex Dental, we combine advanced digital diagnostic equipment with a calming golden-slate setting designed to eliminate anxiety.
    </p>
    <div class="pt-4 flex flex-col sm:flex-row gap-4 justify-center">
      <a href="#booking" class="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 text-sm font-bold font-mono uppercase rounded tracking-wider transition">Schedule Free Intake</a>
      <a href="#services" class="px-6 py-3 border border-white/10 hover:border-amber-500/40 text-white text-sm font-bold font-mono uppercase rounded tracking-wider transition">Explore Services</a>
    </div>
  </section>

  <!-- Quick Services -->
  <section id="services" class="bg-black/20 border-y border-white/5 py-12">
    <div class="max-w-5xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="p-6 bg-slate-900/60 border border-white/5 rounded-xl space-y-2">
        <div class="text-amber-500 text-xl">🦷</div>
        <h3 class="text-lg font-bold text-white">Elite Crowns & Veneers</h3>
        <p class="text-xs text-slate-400 leading-relaxed">Porcelain coatings perfectly shaded to match your organic smile blueprint.</p>
      </div>
      <div class="p-6 bg-slate-900/60 border border-white/5 rounded-xl space-y-2">
        <div class="text-amber-500 text-xl">⚡</div>
        <h3 class="text-lg font-bold text-white">Emergency Restorations</h3>
        <p class="text-xs text-slate-400 leading-relaxed">Active 24/7 client booking pipeline ensures immediate tooth saving fixes.</p>
      </div>
      <div class="p-6 bg-slate-900/60 border border-white/5 rounded-xl space-y-2">
        <div class="text-amber-500 text-xl">✨</div>
        <h3 class="text-lg font-bold text-white">Laser Whitening</h3>
        <p class="text-xs text-slate-400 leading-relaxed">Advanced low-sensitivity laser treatment for instant 8-shade brightening.</p>
      </div>
    </div>
  </section>

  <!-- Booking Interactive Section -->
  <section id="booking" class="max-w-4xl mx-auto px-6 py-16 space-y-8">
    <div class="text-center space-y-2">
      <h2 class="text-2xl md:text-3xl font-bold text-white">1-Click Patient Intake Portal</h2>
      <p class="text-slate-400 text-xs font-mono">Synchronized with Apex Office Calendars</p>
    </div>

    <form class="bg-slate-900/80 border border-amber-500/20 p-6 md:p-8 rounded-2xl space-y-4 shadow-xl" onsubmit="event.preventDefault(); alert('Staging Mode: Form submitted successfully!');">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label class="block text-[10px] font-mono uppercase tracking-widest text-slate-400 mb-1">Full Name</label>
          <input type="text" class="w-full bg-slate-950 border border-white/10 rounded px-3 py-2 text-sm focus:border-amber-500 focus:outline-none" placeholder="John Doe" required>
        </div>
        <div>
          <label class="block text-[10px] font-mono uppercase tracking-widest text-slate-400 mb-1">Preferred Contact Method</label>
          <input type="email" class="w-full bg-slate-950 border border-white/10 rounded px-3 py-2 text-sm focus:border-amber-500 focus:outline-none" placeholder="john@example.com" required>
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label class="block text-[10px] font-mono uppercase tracking-widest text-slate-400 mb-1">Primary Concern</label>
          <select class="w-full bg-slate-950 border border-white/10 rounded px-3 py-2 text-sm focus:border-amber-500 focus:outline-none">
            <option>General Checkup & Teeth Cleaning</option>
            <option>Crowns, Braces & Veneers Consultation</option>
            <option>Emergency Pain Treatment</option>
          </select>
        </div>
        <div>
          <label class="block text-[10px] font-mono uppercase tracking-widest text-slate-400 mb-1">Requested Day</label>
          <input type="date" class="w-full bg-slate-950 border border-white/10 rounded px-3 py-2 text-sm focus:border-amber-500 focus:outline-none" required>
        </div>
      </div>
      <button type="submit" class="w-full py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold font-mono uppercase text-xs rounded tracking-widest transition">Reserve Appointment Slot</button>
    </form>
  </section>

  <!-- Footer -->
  <footer class="border-t border-white/5 bg-black/40 py-8 text-center text-[10px] font-mono text-slate-500">
    <div class="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
      <div class="flex items-center gap-2">
        <span class="text-white text-xs uppercase font-bold tracking-widest">APEX DENTAL CARE</span>
      </div>
      <p>Chicago Center Hub • +1 (312) 555-0192 • Built by Lead Hunter Pro Agency AI</p>
    </div>
  </footer>
</body>
</html>`,
    qa_status: "failed",
    bugs: [
      { id: "bug-1", severity: "high", description: "Mobile booking viewport breaks height bounds on calendar selector", resolved: false },
      { id: "bug-2", severity: "low", description: "Standard default dental placeholder text present on dentist credentials section", resolved: false }
    ],
    delivery_status: "draft"
  },
  {
    id: "proj-2",
    client_id: "client-smile",
    client_name: "Smile Chicago",
    niche: "Local Orthodontics Clinic",
    brief: "Sitemap: Home, Treatments, Meet Doctor, Scheduling. Style: Cream Warm Editorial.",
    sitemap: ["Home", "Treatments Catalog", "Dr. Sarah Bio", "Patient Portals"],
    design_system: {
      theme: "light",
      primary_color: "#E2725B",
      accent_color: "#FAF0E6",
      fonts: "Playfair Display & Inter"
    },
    html_code: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-[#FAF0E6] text-amber-950 font-sans min-h-screen p-8 text-center flex flex-col justify-center">
  <span class="text-xs uppercase font-mono tracking-widest text-[#E2725B]">Staging Prototype</span>
  <h1 class="text-3xl font-serif mt-2">Smile Chicago Orthodontics</h1>
  <p class="text-xs text-amber-900/70 max-w-md mx-auto mt-2">
    Bespoke premium landing designed for downtown Orthodontics consults. Integrating interactive Calendly overlays.
  </p>
</body>
</html>`,
    qa_status: "passed",
    bugs: [],
    delivery_status: "preview_sent"
  }
];
