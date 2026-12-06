# LeadHunter Pro — REST API Reference

All backend API routes are prefixed with `/api/*` and return standard JSON responses with HTTP status codes.

---

## 🔍 1. Lead Intelligence & Discovery Engine

### `POST /api/leads/discover`
Discovers, verifies, enriches, qualifies, scores, and ranks leads using the Master Lead Engine V2.

#### Request Body
```json
{
  "category": "Dentist",
  "niche": "Orthodontics",
  "city": "Karachi",
  "country": "Pakistan",
  "requestedLeadCount": 25,
  "opportunityMode": "all_opportunities",
  "noWebsiteOnly": false,
  "bypassCache": false
}
```

#### Response (`200 OK`)
```json
{
  "success": true,
  "leads": [
    {
      "id": "lead_1724089200_0",
      "name": "Dr. Sarah Dental Clinic",
      "category": "Dental Clinic",
      "address": "Khayaban-e-Shahbaz, DHA Phase 6, Karachi, Pakistan",
      "phone": "+92 321 8492019",
      "website": "",
      "rating": 4.8,
      "reviews": 32,
      "mapsUrl": "https://www.google.com/maps/search/?api=1&query=...",
      "ownerName": "Dr. Sarah Ahmed",
      "ownerEmail": "contact@drsarahdental.com",
      "ownerPhone": "+92 321 8492019",
      "ownerRole": "Clinical Director / Owner",
      "verificationStatus": "Verified",
      "verificationConfidence": 95,
      "enrichmentStatus": "Enriched",
      "qualificationStatus": "Qualified",
      "qualificationReasons": [
        "Matches target category \"Dentist\"",
        "Verified in target location \"Karachi\"",
        "Direct contact line verified"
      ],
      "leadQualityScore": 92,
      "leadQualityTier": "Very High",
      "szOpportunityScore": 96,
      "opportunitySignals": [
        "No Website Detected",
        "Zero Search Indexing",
        "Greenfield AI Website Opportunity"
      ],
      "websiteDetectionStatus": "NO_WEBSITE",
      "websiteOpportunityScore": 96,
      "priorityLevel": "Extreme",
      "source": "google_places_v1",
      "createdAt": "2026-08-19T16:00:00.000Z"
    }
  ],
  "summary": {
    "requestedLeadCount": 25,
    "acceptedLeadsCount": 25,
    "totalDiscovered": 62,
    "uniqueCandidatesCount": 58,
    "verifiedCount": 54,
    "enrichedCount": 48,
    "qualifiedCount": 42,
    "noWebsiteCount": 18,
    "weakWebsiteCount": 7,
    "strongWebsiteExcludedCount": 17,
    "duplicatesRemovedCount": 4,
    "isExhausted": false,
    "explanation": "25 top-quality verified leads returned out of 42 qualified matches.",
    "executionTimeMs": 2840
  },
  "liveLogs": [
    "[16:00:01] Pipeline Initialized | Requested Limit: 25...",
    "[16:00:03] Bulk Verification completed on 58 unique candidates."
  ],
  "marketInfo": {
    "city": "Karachi",
    "country": "Pakistan",
    "marketLabel": "Pakistan Local Market (PKR / Cellular High-Conversion)",
    "isPakistan": true,
    "isWestern": false,
    "isGCC": false,
    "currency": "PKR",
    "phoneCode": "+92"
  }
}
```

---

## 🏢 2. Apollo.io Sales Intelligence

### `POST /api/apollo/enrich`
Enriches a business lead with real Apollo.io organizational data and verified decision makers.

#### Request Body
```json
{
  "leadId": "lead_12345",
  "companyName": "Apex Healthcare Solutions",
  "companyDomain": "apexhealthcare.com",
  "location": "London, UK",
  "category": "Healthcare"
}
```

#### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "leadId": "lead_12345",
    "companyName": "Apex Healthcare Solutions",
    "companyDomain": "apexhealthcare.com",
    "companySize": "51-200 employees",
    "industry": "Hospital & Health Care",
    "employeeCount": 120,
    "decisionMakers": [
      {
        "name": "Marcus Vance",
        "role": "Chief Technology Officer",
        "email": "m.vance@apexhealthcare.com",
        "phone": "+44 20 7946 0912",
        "linkedin": "https://linkedin.com/in/marcusvance",
        "contactQuality": 95,
        "bestContactMethod": "Cold Email",
        "verifiedStatus": "Verified"
      }
    ],
    "salesIntelligence": {
      "businessOverview": "Regional healthcare tech provider...",
      "painPoints": ["Legacy patient intake forms", "Missing mobile booking"],
      "recommendedOffer": "AI Patient Triage Bot + React Mobile Booking App",
      "bestContactMethod": "Cold Email"
    },
    "leadQualityScore": 94,
    "enrichmentStatus": "SUCCESS"
  }
}
```

---

## 🛡️ 3. Cybersecurity & VirusTotal Audits

### `POST /api/virustotal/audit`
Executes an in-depth security scan using VirusTotal v3 and SSL/Header security analyzers.

#### Request Body
```json
{
  "target": "example-client.com"
}
```

#### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "domain": "example-client.com",
    "score": 68,
    "grade": "C",
    "riskLevel": "MODERATE",
    "virusTotal": {
      "reputation": 0,
      "detectionRatio": "0/92",
      "isMalicious": false,
      "isSuspicious": false
    },
    "ssl": {
      "valid": true,
      "issuer": "Let's Encrypt",
      "daysRemaining": 42
    },
    "headers": [
      {
        "name": "Strict-Transport-Security",
        "present": false,
        "status": "WARN",
        "recommendation": "Enable HSTS to prevent downgrade attacks."
      }
    ]
  }
}
```

---

## 🌐 4. Demo Website Sandbox & FTP Deployment

### `POST /api/ftp/deploy`
Automates live static demo website uploads to remote hosting via FTP/FTPS.

#### Request Body
```json
{
  "host": "win8207.site4now.net",
  "port": 21,
  "user": "agency-ftp-user",
  "password": "ftp-password",
  "remoteFolder": "/site4now/demos/client-101",
  "files": [
    {
      "name": "index.html",
      "content": "<!DOCTYPE html><html><body><h1>Demo Site</h1></body></html>"
    }
  ]
}
```

#### Response (`200 OK`)
```json
{
  "success": true,
  "publicUrl": "https://agency-client-101.site4now.net",
  "uploadedFilesCount": 1,
  "message": "Demo website successfully deployed to remote server."
}
```

---

## 🤖 5. Voice AI & Outbound Calling

### `POST /api/voice/call`
Dispatches an autonomous Bland.ai Voice Bot call to a prospect.

#### Request Body
```json
{
  "phoneNumber": "+14155552671",
  "businessName": "Bay Area Auto Care",
  "scriptPrompt": "Introduce agency website redesign offer politely...",
  "voiceId": "maya"
}
```

---

## 📧 6. Email Dispatch & Outreach

### `POST /api/email/send`
Dispatches tailored cold email campaigns via Resend API.

#### Request Body
```json
{
  "to": "owner@targetclinic.com",
  "subject": "Quick question regarding patient booking for Dr. Sarah Dental",
  "html": "<p>Hi Dr. Sarah, noticed your clinic currently has no direct online booking...</p>"
}
```


---

## 7. Multi-source social discovery

The `POST /api/leads/discover` endpoint now includes public social profile discovery providers when `FIRECRAWL_API_KEY` is configured.

Supported indexed profile types:
- Facebook public business pages
- LinkedIn company pages (`/company/` profiles)
- Instagram public business profiles (content, reels, login, and discovery URLs are excluded)

Each returned lead may include:

```json
{
  "socialProfiles": [
    {
      "platform": "linkedin",
      "url": "https://www.linkedin.com/company/example",
      "source": "firecrawl_public_search"
    }
  ]
}
```

Social profile URLs are discovery evidence, not proof of ownership or contact verification. Private/authenticated content is not accessed. Social discovery depends on the Firecrawl key and the search engine's public index coverage.
