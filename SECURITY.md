# LeadHunter Pro — Security & Compliance Policies

This document outlines the security architecture, credential governance, API safety, and data protection measures implemented across **LeadHunter Pro**.

---

## 🔒 1. Secrets & Credential Governance

- **Zero Hardcoded Secrets Policy**: All API keys, passwords, and service tokens are injected strictly via runtime environment variables (`process.env.*`).
- **Client-Side Isolation**: The React 19 frontend communicates exclusively with `/api/*` routes. Sensitive credentials for Gemini, Apollo.io, VirusTotal, Resend, and FTP servers are completely hidden from client bundles, browser DevTools, and network tabs.
- **Lazy Service Initialization**: Backend SDK clients are initialized lazily upon request execution. Missing credentials will never cause premature container or server startup crashes.

---

## 🛡️ 2. API & Network Security

- **Single Ingress Port**: In containerized and cloud environments (Cloud Run, Docker), all HTTP/HTTPS traffic is routed strictly through Port 3000.
- **CORS & Request Validation**: API endpoints enforce strict JSON schema checks and reject malformed or oversized payloads.
- **Rate-Limiting & Backoff**: Integrations with external APIs (Google Places, Apollo.io, VirusTotal) feature exponential backoff, request throttling, and in-memory TTL caching (15–30 minutes) to eliminate redundant outbound requests.

---

## 🗄️ 3. Database & SQL Security

- **Parameterized Queries**: All database operations leverage **Drizzle ORM** parameterized queries, preventing SQL injection vulnerabilities.
- **Pool Management**: PostgreSQL client connections use bounded connection pools with idle timeouts to prevent socket leaks and denial-of-service states.
- **Role Separation**: Distinct read/write permissions can be configured between standard application connections and administrator migration tasks.

---

## 🧪 4. Vulnerability Reporting

If you discover a potential security issue within LeadHunter Pro:
1. Do **not** open a public issue.
2. Report vulnerabilities confidentially to the administrative security team at `szsolutions254@gmail.com`.
3. Critical vulnerabilities are acknowledged within 24 hours and patched via immediate hotfix releases.
