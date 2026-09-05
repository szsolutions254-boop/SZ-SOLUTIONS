# LeadHunter Pro — Google Antigravity IDE Setup Guide

This guide provides step-by-step instructions for importing, running, and developing **LeadHunter Pro** inside the **Google Antigravity IDE**.

---

## ⚡ Direct Antigravity IDE Migration Steps

### 1. Import Workspace into Google Antigravity IDE
1. Open **Google Antigravity IDE** (`https://ai.studio/build` or your Antigravity development environment).
2. Select **Import Existing Project / Repository**.
3. Point to this project directory or upload the exported archive.
4. Verify that `metadata.json`, `package.json`, `server.ts`, and `src/` are located in the workspace root.

---

### 2. Dependency Installation
Inside the Antigravity Terminal:
```bash
npm install
```

---

### 3. Configure Environment Variables
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. In Google Antigravity IDE, configure secrets via the **Project Settings -> Secrets** menu or directly inside `.env`:
   - `GEMINI_API_KEY`: Required for AI Lead Grounding, Pitch Generation, and Audits.
   - `APOLLO_API_KEY`: (Optional) For Apollo.io Sales Intelligence enrichment.
   - `GOOGLE_MAPS_PLATFORM_KEY`: (Optional) For Google Places New v1 pagination queries.
   - `VIRUSTOTAL_API_KEY`: (Optional) For real-time domain cybersecurity scans.
   - `SQL_HOST` / `DATABASE_URL`: (Optional) For PostgreSQL / Cloud SQL persistence.

---

### 4. Database Setup (Optional if using PostgreSQL)
To synchronize database tables with Cloud SQL / PostgreSQL:
```bash
npx drizzle-kit push
```

---

### 5. Launch the Development Server
```bash
npm run dev
```
- The dev server starts on `http://0.0.0.0:3000`.
- The live preview opens automatically in the Antigravity iframe viewer and can be launched in a new tab.

---

### 6. Verify System Health & Core Workflows

1. **Verify Lead Discovery Engine V2**:
   - Go to the **Lead Discovery** tab.
   - Enter a Category (e.g. `Dentist`), Location (e.g. `Karachi, Pakistan` or `London, UK`), and Target Count (e.g. `25`).
   - Click **Run Discovery**.
   - Verify the engine performs continuous candidate harvesting, 4-tier deduplication, bulk verification, qualification, and dual scoring.
2. **Verify Apollo Intelligence**:
   - Select any lead and click **Apollo Intel** or open the **Apollo Intelligence Panel**.
   - Verify decision-maker discovery and sales script generation.
3. **Verify AI Website Sandbox & Proposal Builder**:
   - Open the **AI Website Sandbox** from the sidebar or from a lead without a website.
   - Test generating dynamic layouts and triggering demo site previews.
4. **Verify System Health Inspector**:
   - Open **System Guardian Console** to check real-time memory usage, API route status, and database pool latency.

---

## 🏗️ Production Build Commands

```bash
# Type check and lint codebase
npm run lint

# Build client SPA and bundle server CJS
npm run build

# Start production server
npm start
```
