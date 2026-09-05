# LeadHunter Pro — Database & Persistence Guide

This document specifies the database schemas, Drizzle ORM configuration, and Cloud SQL / PostgreSQL query practices for **LeadHunter Pro**.

---

## 🗄️ Database Architecture

LeadHunter Pro utilizes **PostgreSQL 15+** via **Google Cloud SQL** managed instances, paired with **Drizzle ORM** for type-safe schema definitions and migration management.

### ORM Configuration (`src/db/drizzle.config.ts`)
```typescript
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    host: process.env.SQL_HOST || 'localhost',
    user: process.env.SQL_USER || process.env.SQL_ADMIN_USER || 'postgres',
    password: process.env.SQL_PASSWORD || process.env.SQL_ADMIN_PASSWORD || '',
    database: process.env.SQL_DB_NAME || 'cloud_sql_development_database',
    port: Number(process.env.SQL_PORT) || 5432,
    ssl: false,
  },
});
```

---

## 📊 Database Schema Definitions (`src/db/schema.ts`)

### 1. `users` Table
Stores authenticated user records synced from Firebase Authentication or local sessions.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `serial` | `PRIMARY KEY` | Internal unique user ID |
| `uid` | `text` | `NOT NULL, UNIQUE` | External auth UID (Firebase / Session) |
| `email` | `text` | `NOT NULL` | User email address |
| `created_at` | `timestamp` | `DEFAULT now()` | Record creation timestamp |

```sql
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  uid TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

### 2. `google_docs_history` Table
Tracks documents generated via the Google Docs & AI Sales Proposal engines.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `serial` | `PRIMARY KEY` | Record ID |
| `user_id` | `integer` | `REFERENCES users(id)` | Author user reference |
| `doc_id` | `text` | `NOT NULL` | Google Drive / Docs Document ID |
| `title` | `text` | `NOT NULL` | Document title |
| `content` | `text` | `NOT NULL` | Generated document markdown/text content |
| `lead_name` | `text` | `NULL` | Associated lead name |
| `created_at` | `timestamp` | `DEFAULT now()` | Creation timestamp |

---

### 3. `gmail_history` Table
Logs outbound cold emails, pitch dispatches, and outreach history.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `serial` | `PRIMARY KEY` | Record ID |
| `user_id` | `integer` | `REFERENCES users(id)` | Sender user reference |
| `message_id` | `text` | `NOT NULL` | Gmail / Resend Message ID |
| `to_email` | `text` | `NOT NULL` | Recipient email address |
| `subject` | `text` | `NOT NULL` | Email subject line |
| `body` | `text` | `NOT NULL` | Email message body |
| `created_at` | `timestamp` | `DEFAULT now()` | Outbound timestamp |

---

### 4. `google_keep_notes` Table
Stores lead notes, scratchpad snippets, and objection-handling battle cards.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `serial` | `PRIMARY KEY` | Record ID |
| `user_id` | `integer` | `REFERENCES users(id)` | Author user reference |
| `note_id` | `text` | `NOT NULL` | Unique note identifier |
| `title` | `text` | `NOT NULL` | Note title |
| `content` | `text` | `NOT NULL` | Note content |
| `created_at` | `timestamp` | `DEFAULT now()` | Note timestamp |

---

### 5. `google_sheets_history` Table
Tracks exported CRM lead batches and Google Sheets synchronization records.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `serial` | `PRIMARY KEY` | Record ID |
| `user_id` | `integer` | `REFERENCES users(id)` | User reference |
| `spreadsheet_id` | `text` | `NOT NULL` | Google Sheets Spreadsheet ID |
| `title` | `text` | `NOT NULL` | Spreadsheet title |
| `lead_name` | `text` | `NULL` | Batch or lead descriptor |
| `row_data_count` | `integer` | `DEFAULT 0` | Number of synced lead rows |
| `created_at` | `timestamp` | `DEFAULT now()` | Sync timestamp |

---

## 🔌 Connection Management (`src/db/index.ts`)

```typescript
import { drizzle } from 'drizzle-orm/node-postgres';
import pkg from 'pg';
import * as schema from './schema.js';

const { Pool } = pkg;

export const createPool = () => {
  const host = process.env.SQL_HOST || process.env.PGHOST || 'localhost';
  const user = process.env.SQL_USER || process.env.SQL_ADMIN_USER || process.env.PGUSER || 'postgres';
  const password = process.env.SQL_PASSWORD || process.env.SQL_ADMIN_PASSWORD || process.env.PGPASSWORD || '';
  const database = process.env.SQL_DB_NAME || process.env.PGDATABASE || 'cloud_sql_development_database';

  return new Pool({
    host,
    user,
    password,
    database,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });
};

export const pool = createPool();
export const db = drizzle(pool, { schema });
```

---

## 🔄 Schema Migration Commands

```bash
# Push schema updates directly to the connected database
npx drizzle-kit push

# Generate migration SQL files
npx drizzle-kit generate

# Inspect tables with Drizzle Studio UI
npx drizzle-kit studio
```
