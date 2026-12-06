# LeadHunter Pro — Technical Architecture & System Design

This document details the architectural principles, data flow, microservices, and component hierarchy of **LeadHunter Pro**.

---

## 🏛️ High-Level Architecture Overview

LeadHunter Pro utilizes a unified **Full-Stack Single-Process Architecture** where an Express.js backend server orchestrates Vite client-side rendering during development and serves optimized static assets in production, while maintaining dedicated `/api/*` REST endpoints and real-time background workflows.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                       React 19 SPA Frontend                             │
│  (Tailwind CSS, Lucide Icons, Recharts, D3 Visualizations, Motion FX)    │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ JSON REST Requests / SSE
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                       Express 4 Backend Gateway                         │
│               (Port 3000, Host 0.0.0.0, CORS, Middleware)               │
├────────────────────────────────────┬────────────────────────────────────┤
│ 1. Master Lead Discovery Engine V2 │ 4. Security & Audit Microservice   │
│    • Google Places API (New v1)    │    • VirusTotal v3 Engine          │
│    • OpenStreetMap Overpass        │    • SSL & Header Health Scanners  │
│    • Gemini Search Grounding       │ 5. Voice AI & Outbound Calling     │
│ 2. Apollo.io Sales Intelligence    │    • Bland.ai Voice Bot Dispatcher │
│    • Domain & Org Enrichment       │    • Voicemaker TTS Pitch Audio    │
│    • Decision Maker Discovery      │    • AssemblyAI Transcriptions     │
│ 3. Website Audit & AI Proposals    │ 6. Demo Hosting & Deployment       │
│    • Opportunity Classifier        │    • PIO Host Deployment API       │
│    • AI Website Sales Generator    │    • Secure FTP / Site4Now Engine  │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                    ┌────────────────┴────────────────┐
                    ▼                                 ▼
┌───────────────────────────────────────┐ ┌───────────────────────────────┐
│   PostgreSQL / Google Cloud SQL       │ │    External API Providers     │
│   (Drizzle ORM, Pooled Connections)   │ │  • Gemini 2.5 & Google Search │
│   • users                             │ │  • Google Maps Places API     │
│   • gmail_history                     │ │  • Apollo.io API              │
│   • google_docs_history               │ │  • VirusTotal API v3          │
│   • google_keep_notes                 │ │  • Resend SMTP API            │
│   • google_sheets_history             │ │  • Bland.ai & Voicemaker      │
└───────────────────────────────────────┘ └───────────────────────────────┘
```

---

## 🔄 Lead Engine V2 Pipeline & Lifecycle

```
[User Request (Niche, City, Count N)]
               │
               ▼
[Multi-Query Expansion & Sub-District Geo-Tiling]
               │
               ▼
[Raw Candidate Harvesting (Google Places + OSM + Gemini Grounding)]
               │
               ▼
[4-Tier Deep Deduplication (Place ID, Name+City, Phone, Domain)]
               │
               ▼
[Bulk Verification (Controlled Concurrency)]
               │
               ▼
[Bulk Enrichment (Apollo.io Org Intel + Decision Makers)]
               │
               ▼
[Bulk Qualification (Target Niche & Geo Criteria)]
               │
               ▼
[Dual Scoring Engine (0-100 Quality Score + 0-100 Opportunity Score)]
               │
               ▼
[12-Factor Quality Ranking Hierarchy]
               │
               ▼
[Final Selection: TOP N Qualified Leads (Zero Fabrication)]
```

---

## 🧩 Core Subsystems & Directory Mapping

### 1. Frontend Subsystems (`/src`)
- **`App.tsx`**: Primary UI controller, authentication state listener, view router, and centralized CRM sync.
- **`components/LeadHunter.tsx`**: Primary lead discovery dashboard, multi-filter query builder, bulk operations manager (Bulk Verify, Bulk Enrich, Bulk Qualify, Qualify All), and export tools.
- **`components/LeadHunterHeroV2.tsx`**: Modern high-density lead engine header with dynamic market selectors and opportunity modes.
- **`components/ApolloIntelligencePanel.tsx`**: Deep Apollo.io company intelligence inspector, tech stack browser, and decision-maker contact details.
- **`components/AIDemoWebsiteSandboxV2.tsx`**: Live customizable sandbox to generate, preview, and host custom websites for prospects lacking a web presence.
- **`components/GoogleWorkspaceHub.tsx`**: Full Cloud SQL synchronization terminal for Docs, Sheets, Gmail, and Keep history.
- **`components/SystemGuardianConsole.tsx`**: Real-time server diagnostics, database connection status, and API health monitoring.

### 2. Backend Subsystems (`/server` & `server.ts`)
- **`server/lead-discovery-engine.ts`**: The Master Lead Discovery Engine V2 implementing multi-source discovery, robust pagination, deduplication, verification, enrichment, scoring, and strict limit enforcement.
- **`server/apollo-service.ts`**: Apollo.io integration for organization lookups, employee count, tech stack detection, and decision-maker contact discovery.
- **`server/ai-service.ts`**: Google Gen AI SDK integration (`@google/genai`) providing streaming, function calling, and Search Grounding tools.
- **`server/virustotal-service.ts`**: VirusTotal v3 security analysis for URL reputation, malicious vendor detection, and automated security audit pitches.
- **`server/airforce-orchestrator.ts`**: AI multi-persona orchestrator (Security Analyst, SEO Consultant, Performance Engineer, Sales Pitcher).
- **`server/ftp-deployer.ts`**: Automated FTP/FTPS deployment engine with live socket verification and connection pooling.
- **`server/resend.ts`**: Resend API integration for email verification and transactional message dispatch.

---

## 🛡️ Resilience & Fault-Tolerance Principles

1. **Non-Blocking Fallbacks**: If external providers (Apollo, Google Places, VirusTotal) fail or hit rate limits, the pipeline continues processing remaining leads and marks status as `PARTIAL` or `FALLBACK`.
2. **Lazy Initialization**: Database and external API clients are lazily initialized on request to prevent container startup crashes when specific credentials are unset.
3. **Controlled Concurrency**: Heavy bulk jobs use chunked batching with backoff pauses to prevent overwhelming network sockets or exceeding rate limits.


### 3. Multi-source social discovery (publicly indexed profiles)
- Facebook public business pages, LinkedIn company pages, and Instagram public business profiles are discovered through the configured Firecrawl web-search provider.
- These adapters only accept public indexed profile URLs and preserve the profile URL, source platform, and discovery provenance on each lead.
- They do not authenticate to social networks, access private profiles, or bypass platform controls.
- Social discovery requires a valid `FIRECRAWL_API_KEY`; each platform reports as unconfigured when the provider is unavailable.
- Providers run in bounded parallel batches, then feed the existing normalization, deduplication, niche classification, verification, and opportunity scoring pipeline.
