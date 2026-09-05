# LeadHunter Pro — Environment Variables Audit & Configuration Guide

This document provides a comprehensive audit of all environment variables used throughout **LeadHunter Pro**, including their file locations, requirements, expected formats, and runtime behaviors.

---

## 📋 Comprehensive Environment Variables Audit Table

| Variable | Usage File(s) & Line Context | Required / Optional | Expected Value / Format | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | `server/ai-service.ts` (L145) | **Required / Core** | String (`AIzaSy...`) | Primary Google Gen AI SDK integration for Lead Search Grounding, Opportunity Discovery, AI Pitching, and Website Audits. |
| `DATABASE_URL` | `server.ts` (L8062) | **Optional** | `postgresql://[user]:[password]@[host]:[port]/[db]` | Full PostgreSQL / Google Cloud SQL connection URI. If provided, overrides individual `SQL_*` variables. |
| `SQL_HOST` | `src/db/index.ts` (L8), `src/db/drizzle.config.ts` (L7), `server.ts` (L8062) | **Optional** | Hostname or IP (e.g. `localhost`, `10.x.x.x`, or Cloud SQL instance connection) | PostgreSQL host address for pooled connection and Drizzle migrations. |
| `SQL_PORT` | `src/db/index.ts` (L9), `src/db/drizzle.config.ts` | **Optional** | Number (Default: `5432`) | PostgreSQL connection port. Used by `pg.Pool` and Drizzle ORM. |
| `SQL_USER` / `SQL_ADMIN_USER` | `src/db/index.ts` (L10), `src/db/drizzle.config.ts` (L9) | **Optional** | String (Default: `postgres`) | Database username. |
| `SQL_PASSWORD` / `SQL_ADMIN_PASSWORD` | `src/db/index.ts` (L11), `src/db/drizzle.config.ts` (L10) | **Optional** | String | Database user password. |
| `SQL_DB_NAME` | `src/db/index.ts` (L12), `src/db/drizzle.config.ts` (L8) | **Optional** | String (Default: `cloud_sql_development_database`) | PostgreSQL database name. |
| `GOOGLE_MAPS_PLATFORM_KEY` | `server/lead-discovery-engine.ts` (L946), `server.ts` (L1588), `src/components/LeadHunter.tsx` (L89), `vite.config.ts` (L9) | **Optional** | String (`AIzaSy...`) | Google Places API (New v1) multi-district candidate harvesting with next-page token pagination. Falls back to Gemini Search Grounding when omitted. |
| `APOLLO_API_KEY` | `server/apollo-service.ts` (L115) | **Optional** | String (Apollo API Key) | Apollo.io B2B Sales Intelligence for decision-maker discovery (direct dials, verified emails, LinkedIn) and organizational data. |
| `VIRUSTOTAL_API_KEY` | `server/virustotal-service.ts` (L143) | **Optional** | String (VT API Key) | VirusTotal v3 API for URL/domain cybersecurity scanning, reputation checks, and security audit pitches. |
| `RESEND_API_KEY` | `server/resend.ts` (L252, L747) | **Optional** | String (`re_...`) | Resend API for transactional cold outreach email dispatch. |
| `BLAND_API_KEY` | `server.ts` (L5004, L5106) | **Optional** | String (`sk-bl-...`) | Bland.ai Voice Agent integration for automated phone calls. (Simulated fallback active when unset). |
| `VAPI_API_KEY` | `server.ts` (L5309) | **Optional** | String | Vapi AI Voice integration key. |
| `VOICEMAKER_API_KEY` | `server.ts` (L6222) | **Optional** | String | Voicemaker.in API key for voice audio synthesis. |
| `VOICEMAKER_API_SECRET` | `server.ts` (L6223) | **Optional** | String | Voicemaker.in API secret. |
| `ASSEMBLYAI_API_KEY` | `server.ts` (L6294, L6343, L6414) | **Optional** | String | AssemblyAI speech-to-text transcription engine. |
| `ASSEMBLYAI_REGION` | `server.ts` (L6299, L6353, L6420) | **Optional** | String (Default: `us`) | AssemblyAI server region. |
| `NUMVERIFY_API_KEY` | `server/phone-intelligence.ts` (L151) | **Optional** | String | NumVerify phone carrier validation API. |
| `TWILIO_API_KEY` | `server.ts` (L1356) | **Optional** | String | Carrier line verification indicator. |
| `MESSAGING_VERIFICATION_PROVIDER` | `src/utils/phoneUtils.ts` (L260) | **Optional** | String/Boolean | Messaging verification provider flag. |
| `PIO_HOST_API_KEY` | `server.ts` (L9182) | **Optional** | String | PIO Host demo website deployment API key. |
| `FTP_HOST` | `server/ftp-deployer.ts` (L66) | **Optional** | Hostname | Remote FTP host for demo website uploads (e.g. `win8207.site4now.net`). |
| `FTP_PORT` | `server/ftp-deployer.ts` (L67) | **Optional** | Number (Default: `21`) | FTP connection port. |
| `FTP_USER` | `server/ftp-deployer.ts` (L68) | **Optional** | String | FTP username. |
| `FTP_PASSWORD` | `server/ftp-deployer.ts` (L69) | **Optional** | String | FTP password. |
| `FTP_SECURE` | `server/ftp-deployer.ts` (L70) | **Optional** | Boolean (`true` / `false`) | FTPS secure connection flag. |
| `FTP_BASE_PATH` | `server/ftp-deployer.ts` (L71) | **Optional** | Path (Default: `/demos`) | Root remote directory for demo uploads. |
| `OPENAI_API_KEY` | `server/ai-service.ts` (L255, L1030, L1116), `server.ts` (L8872) | **Optional** | String (`sk-...`) | Secondary fallback AI provider for embeddings and pitch generation. |
| `GROQ_API_KEY` | `server/ai-service.ts` (L179) | **Optional** | String (`gsk_...`) | Secondary ultra-fast inference fallback. |
| `AIRFORCE_API_KEY` | `server/airforce-orchestrator.ts` (L128) | **Optional** | String | Multi-agent AI website audit orchestrator. |
| `ANTHROPIC_API_KEY` | `.env.example` | **Optional / Not Used** | N/A | **Not invoked in application code.** Included only in template for ecosystem completeness. |
| `TELEGRAM_BOT_TOKEN` | `server.ts` (L3370) | **Optional** | String | Telegram bot notification token. |
| `MEDIASTACK_API_KEY` | `server.ts` (L2946) | **Optional** | String | Mediastack real-time news and intelligence feed. |
| `APP_URL` | `server/resend.ts` (L833) | **Optional** | URL (Default: `http://localhost:3000`) | Base public URL for webhooks and callback links. |
| `NODE_ENV` | `server.ts` (L9757) | **Optional** | `development` / `production` | Environment mode for Express asset serving and Vite middleware. |
| `PORT` | `server.ts` (L9776) | **Optional** | `3000` (Platform Fixed) | HTTP listener port. |

---

## 🔍 Specific Variable Deep-Dives

### 1. `DATABASE_URL` (Database Provider & Connection Format)
- **Database Provider**: **PostgreSQL 15+** (specifically tested with **Google Cloud SQL PostgreSQL** and local PostgreSQL instances).
- **Required Connection Format**:
  ```
  postgresql://[USERNAME]:[PASSWORD]@[HOST]:[PORT]/[DATABASE_NAME]
  ```
  *Example*: `postgresql://postgres:mysecretpass@127.0.0.1:5432/cloud_sql_development_database`
  *Google Cloud SQL Unix Socket (Cloud Run)*:
  `postgresql://postgres:mysecretpass@/cloud_sql_development_database?host=/cloudsql/[PROJECT_ID]:[REGION]:[INSTANCE_ID]`

### 2. `SQL_PORT` (Application Usage & Expected Value)
- **Actual Usage**: Yes, parsed in `src/db/index.ts` and `src/db/drizzle.config.ts` for building PostgreSQL connection pools (`pg.Pool`).
- **Expected Value**: Standard integer port number for PostgreSQL.
- **Default**: `5432`.

### 3. `ANTHROPIC_API_KEY` (Anthropic Invocation Audit)
- **Application Invocation Audit**: **LeadHunter Pro does NOT call Anthropic / Claude.**
- **Details**: All AI search grounding, opportunity classification, website analysis, copy generation, and multi-agent audits are powered natively by **Google Gemini 2.5** (`@google/genai`), with optional secondary fallbacks to OpenAI, Groq, and API Airforce.
- **Dependency Status**: Anthropic is **NOT** a required dependency.

---

## ⚡ What You MUST Configure After Importing into Google Antigravity

When you import the workspace into **Google Antigravity IDE**, only **ONE** variable is mandatory for core application functionality:

### 🔴 Mandatory (1 Key)
1. **`GEMINI_API_KEY`**: Required for the Master Lead Discovery Engine, Google Search Grounding, Opportunity Analysis, and AI Sales Pitch generation.
   - *How to set*: Set in Antigravity **Project Settings -> Secrets** or in `.env`.

### 🟡 Recommended for Production (Optional)
2. **`GOOGLE_MAPS_PLATFORM_KEY`**: If you want direct Google Places (New v1) API geo-tiling and pagination. *(If omitted, LeadHunter Pro automatically falls back to Gemini Search Grounding)*.
3. **`APOLLO_API_KEY`**: If you want real-time verified decision-maker emails/phones via Apollo.io. *(If omitted, LeadHunter Pro provides local enrichment)*.
4. **`VIRUSTOTAL_API_KEY`**: If you want real-time VirusTotal cybersecurity scans for client domains. *(If omitted, LeadHunter Pro performs local SSL/Header security audits)*.
5. **`SQL_HOST` / `DATABASE_URL`**: If you want persistent PostgreSQL database history for Google Workspace Docs/Sheets. *(If omitted, LeadHunter Pro runs seamlessly with in-memory / local CRM storage)*.
