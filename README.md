# LeadHunter Pro — Enterprise AI Lead Intelligence & Acquisition OS

> **LeadHunter Pro** is a full-stack, enterprise-grade AI Lead Intelligence, Opportunity Discovery, Business Audit, Outreach Automation, and Client Acquisition platform built for modern agencies, consultancies, and growth teams.

---

## 🌟 Overview & Core Value Proposition

LeadHunter Pro bridges the gap between raw web data and qualified, closed deals:
- **Master Lead Engine V2**: User enters a requested number $N$ $\rightarrow$ System over-discovers, verifies, enriches, scores, qualifies, ranks, and returns the top qualified leads up to $N$ with zero fabrication.
- **Multi-Engine Sourcing**: Deep integration with Google Places v1 (continuous pagination & backoff), OpenStreetMap Overpass geo-nodes, and Gemini AI Search Grounding.
- **Decision-Maker & Apollo Intel**: Direct owner identification, role extraction, verified email/phone discovery, and multi-channel outreach routing (WhatsApp, Cold Email, LinkedIn, Phone).
- **Automated Opportunity Analysis & AI Website Sales Engine**: Instant scanning of domain/web presence (No Website, Insecure, Broken, Outdated, Social-Only) with automated pitch and customized AI website proposal generation.
- **Unified Security & Compliance Audits**: Integrated VirusTotal v3 and SSL/Header security audits to arm sales teams with high-converting diagnostic pitches.
- **Voice AI & Multi-Channel Calling**: Bland.ai, Voicemaker TTS, and AssemblyAI speech-to-text integration for automated voice discovery and cold call scripts.
- **Complete Agency CRM & Kanban OS**: Lead stages, revenue tracking, pipeline management, and direct integration with Google Workspace (Docs, Sheets, Gmail, Keep).

---

## 📁 Repository Structure

```
.
├── server.ts                       # Full-Stack Express Server & Core API Gateway
├── server/                         # Backend Microservices & AI Engines
│   ├── ai-service.ts               # Google Gemini Unified AI & Grounding Layer
│   ├── airforce-orchestrator.ts    # Multi-Agent Website Health & Pitch Generator
│   ├── apollo-service.ts           # Apollo.io Sales Intelligence & Contact Discovery
│   ├── ftp-deployer.ts             # FTP / Site4Now Automated Demo Website Deployment
│   ├── lead-discovery-engine.ts    # LeadHunter Pro Master Lead Engine V2
│   ├── phone-intelligence.ts       # Pakistan & International Phone Normalization
│   ├── resend.ts                   # Resend Transactional Email Engine
│   └── virustotal-service.ts       # VirusTotal v3 Cybersecurity & Domain Reputation
├── src/
│   ├── main.tsx                    # React 19 Client Entry Point
│   ├── App.tsx                     # Main Application Controller & State Engine
│   ├── types.ts                    # Global TypeScript Types, Interfaces, & Enums
│   ├── index.css                   # Tailwind CSS Styling Entry
│   ├── firebase.ts                 # Firebase Authentication Client Configuration
│   ├── db/                         # Database Configuration & ORM
│   │   ├── drizzle.config.ts       # Drizzle ORM Config
│   │   ├── index.ts                # PostgreSQL / Cloud SQL Pool & Query Manager
│   │   └── schema.ts               # Drizzle PostgreSQL Database Schemas
│   └── components/                 # 45+ Production-Ready React Views & Subsystems
│       ├── LeadHunter.tsx          # Main Lead Discovery, Filtering & Bulk Engine
│       ├── LeadHunterHeroV2.tsx    # V2 Search & Opportunity Terminal
│       ├── LeadDetail.tsx          # Detailed Lead Inspector & Action Panel
│       ├── Dashboard.tsx           # Agency Revenue & Activity Overview
│       ├── ApolloIntelligencePanel.tsx # Apollo Lead Intelligence & Enrichment View
│       ├── AIDemoWebsiteSandboxV2.tsx  # Live AI Website Preview & Proposal Builder
│       ├── GoogleWorkspaceHub.tsx  # Google Workspace Cloud SQL History Terminal
│       ├── SystemGuardianConsole.tsx # System Health, DB, & Memory Inspector
│       └── ...
├── ARCHITECTURE.md                 # System Architecture & Technical Specifications
├── DATABASE.md                     # Database Schema, Tables, & Query Guide
├── API.md                          # REST API Endpoints & Payloads Reference
├── ENVIRONMENT.md                  # Environment Variables & Configuration Guide
├── SECURITY.md                     # Security Policies & Compliance Standards
├── ANTIGRAVITY_SETUP.md            # Google Antigravity IDE Setup & Dev Instructions
├── package.json                    # Project Dependencies & Scripts
├── tsconfig.json                   # TypeScript Compiler Configuration
└── vite.config.ts                  # Vite Bundler & Dev Middleware Configuration
```

---

## 🚀 Quick Start

### 1. Prerequisites
- **Node.js**: `v20.x` or `v22.x`
- **Package Manager**: `npm` (v10+)
- **Database**: PostgreSQL 15+ / Google Cloud SQL

### 2. Installation
```bash
# Clone the repository
git clone <repo-url> leadhunter-pro
cd leadhunter-pro

# Install dependencies
npm install
```

### 3. Environment Configuration
```bash
# Copy template configuration
cp .env.example .env

# Configure required keys in .env (GEMINI_API_KEY, SQL_HOST, etc.)
```

### 4. Database Setup & Migrations
```bash
# Push Drizzle schema to PostgreSQL / Cloud SQL
npx drizzle-kit push
```

### 5. Running the Application
```bash
# Start Full-Stack Dev Server (Express + Vite)
npm run dev

# App runs on http://localhost:3000
```

---

## 🛠️ Build & Production Deployment

```bash
# Compile Frontend with Vite & Bundle Server with esbuild
npm run build

# Start Production Server
npm start
```

---

## 📄 Documentation Links
- [System Architecture](ARCHITECTURE.md)
- [Database Guide](DATABASE.md)
- [API Reference](API.md)
- [Environment Setup](ENVIRONMENT.md)
- [Security Specifications](SECURITY.md)
- [Google Antigravity IDE Guide](ANTIGRAVITY_SETUP.md)
