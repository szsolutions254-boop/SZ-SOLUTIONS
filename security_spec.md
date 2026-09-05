# Firestore Security Specification - AI Agent Company & Lead Hunter

This document outlines the attribute-based access control (ABAC) rules, schema validations, and security invariants for all Firestore collections used within this full-stack application.

## 1. Data Invariants & Access Matrix

| Collection | Path | Read Rule | Write Rule | Key Validations |
|------------|------|-----------|------------|-----------------|
| `users` | `/users/{userId}` | `isSignedIn()` (All active partners read directory) | `isOwner(userId) \|\| isAdmin()` | Roles cannot be self-escalated unless the user is an admin or is bootstrapped (`szsolutions254@gmail.com`). |
| `leads` | `/leads/{leadId}` | `isOwner(resource.data.userId)` | `isOwner(incoming().userId)` | `isValidLead(incoming())`. Immutable `userId` and `createdAt`. |
| `settings` | `/settings/{userId}` | `isOwner(userId)` | `isOwner(userId)` | `isValidUserSettings(incoming())`. Immutable `userId`. |
| `agent_company_settings` | `/agent_company_settings/{userId}` | `isOwner(userId)` | `isOwner(userId)` | `isValidAgentCompanySettings(incoming())`. |
| `agent_tasks` | `/agent_tasks/{taskId}` | `isOwner(resource.data.userId)` | `isOwner(incoming().userId)` | `isValidAgentTask(incoming())`. |
| `agent_approvals` | `/agent_approvals/{approvalId}` | `isOwner(resource.data.userId)` | `isOwner(incoming().userId)` | `isValidAgentApproval(incoming())`. |
| `audit_logs` | `/audit_logs/{logId}` | `isAdmin()` | `isSignedIn() && isOwner(incoming().userId)` | `isValidAuditLog(incoming())`. Append-only, writeable on creation, immutable, unreadable by standard users. |
| `announcements` | `/announcements/{announcementId}` | `isSignedIn()` | `isAdmin()` | `isValidAnnouncement(incoming())`. Platform broadcast notices, writeable only by Owner accounts. |

---

## 2. The "Dirty Dozen" Malicious Payloads

The following 12 malicious payloads attempt to break the security properties of Identity, Integrity, and State. All of these MUST be strictly rejected with `PERMISSION_DENIED`.

### Payload 1: Unauthorized Profile Role Escalation (Identity Spoofing)
A standard malicious user attempts to elevate their own platform role to `Super Administrator`.
```json
{
  "uid": "malicious-user-123",
  "email": "malicious@gmail.com",
  "role": "Super Administrator"
}
```

### Payload 2: Lead Owner Hijacking (Resource Stealing)
An authenticated user attempts to write a lead belonging to another user.
```json
{
  "userId": "other-user-999",
  "name": "Hijacked Dental Care",
  "category": "Dentistry",
  "createdAt": "2026-07-11T07:02:31Z"
}
```

### Payload 3: Shadow Update (Ghost Fields Injection)
Malicious payload injecting an unlisted administrative field (`isSystemVerified: true`) to bypass payment locks.
```json
{
  "userId": "user-123",
  "name": "Apex Dental",
  "category": "Dentist",
  "createdAt": "2026-07-11T07:02:31Z",
  "isSystemVerified": true
}
```

### Payload 4: Invalid Types / Denial of Wallet (ID Poisoning)
Malicious actor attempts to inject a 10MB string as the lead name to run up storage costs.
```json
{
  "userId": "user-123",
  "name": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA...(10MB)",
  "category": "Dentist",
  "createdAt": "2026-07-11T07:02:31Z"
}
```

### Payload 5: Spoofed Admin Email Without Verification (Identity Spoofing)
Malicious actor registers a profile with the admin email string but `email_verified` is set to `false`.
```json
{
  "uid": "malicious-123",
  "email": "szsolutions254@gmail.com",
  "email_verified": false,
  "role": "Super Administrator"
}
```

### Payload 6: Modifying Immutable Timestamps (Integrity Breach)
Attempting to tamper with the `createdAt` timestamp of an existing lead during an update.
```json
{
  "userId": "user-123",
  "name": "Apex Dental",
  "category": "Dentist",
  "createdAt": "2020-01-01T00:00:00Z"
}
```

### Payload 7: Cross-Tenant Settings Hijack (Information Disclosure)
User attempts to read or overwrite the global sheet integration settings of another active user.
```json
{
  "userId": "victim-user-id",
  "spreadsheetId": "stolen-sheet-id",
  "automationEnabled": true
}
```

### Payload 8: Value Poisoning in Agent Task Priority
Malicious agent/client writes a task with an invalid priority string like `critical_destroy_db` instead of `high`, `medium`, or `low`.
```json
{
  "userId": "user-123",
  "agent_id": "agent-discovery",
  "agent_name": "Lead Discovery Agent",
  "title": "Nefarious query",
  "status": "queued",
  "priority": "critical_destroy_db",
  "created_at": "2026-07-11T07:02:31Z"
}
```

### Payload 9: Orphaned Task Without Valid User Link (State Invariant Violation)
Malicious actor attempts to insert an agent task without providing a valid `userId` reference.
```json
{
  "agent_id": "agent-builder",
  "agent_name": "Website Builder",
  "title": "Orphaned Build Task",
  "status": "queued"
}
```

### Payload 10: Bypass Approval Risk Isolation
Malicious client updates an approval's `risk_level` from `low` to `critical` without authorization.
```json
{
  "userId": "user-123",
  "id": "appr-1",
  "type": "outreach_draft",
  "title": "Stolen campaign approval",
  "risk_level": "critical",
  "status": "approved"
}
```

### Payload 11: System-Only Configuration Override
Attempting to force-inject an unapproved AI provider configuration via standard client routes.
```json
{
  "providerConfig": {
    "openAiKey": "malicious-stolen-key",
    "openAiModel": "gpt-4o"
  }
}
```

### Payload 12: Blank Email Digest Recipient List
Attempting to save an email digest schedule with an invalid format or empty string in recipient fields.
```json
{
  "digestConfig": {
    "enabled": true,
    "frequency": "daily",
    "recipientEmail": ""
  }
}
```

---

## 3. Security Unit Test Runner (`firestore.rules.test.ts`)

```typescript
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { readFileSync } from "fs";

let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: "ai-studio-1fa5f9dd-9fe1-473d-8fc9-0455e9ec9852",
    firestore: {
      rules: readFileSync("firestore.rules", "utf8"),
      host: "localhost",
      port: 8080,
    },
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

describe("AI Agent Company - Firestore Security Rules TDD", () => {
  it("Pillar 1/2: Prevents role escalation by non-admin", async () => {
    const context = testEnv.authenticatedContext("user-123", {
      email: "attacker@gmail.com",
    });
    const db = context.firestore();
    
    // Attacker profile self-creation with elevated role should fail
    await assertFails(
      db.collection("users").doc("user-123").set({
        uid: "user-123",
        email: "attacker@gmail.com",
        role: "Super Administrator",
      })
    );
  });

  it("Pillar 3/8: Blocks cross-tenant lead modification", async () => {
    const victimContext = testEnv.authenticatedContext("victim-999");
    const attackerContext = testEnv.authenticatedContext("attacker-666");
    
    const victimDb = victimContext.firestore();
    const attackerDb = attackerContext.firestore();

    // Create a lead securely as the victim
    await assertSucceeds(
      victimDb.collection("leads").doc("lead-1").set({
        userId: "victim-999",
        name: "Victim Dental",
        category: "Dentist",
        createdAt: new Date().toISOString(),
      })
    );

    // Attacker tries to read the lead -> must fail
    await assertFails(attackerDb.collection("leads").doc("lead-1").get());

    // Attacker tries to hijack the lead -> must fail
    await assertFails(
      attackerDb.collection("leads").doc("lead-1").update({
        userId: "attacker-666",
      })
    );
  });

  it("Pillar 4/12: Blocks invalid types and oversized payloads (Denial of Wallet)", async () => {
    const context = testEnv.authenticatedContext("user-123");
    const db = context.firestore();

    // Oversized name string should fail schema checks
    const longName = "A".repeat(500);
    await assertFails(
      db.collection("leads").doc("lead-oversized").set({
        userId: "user-123",
        name: longName,
        category: "Dentist",
        createdAt: new Date().toISOString(),
      })
    );
  });
});
```
