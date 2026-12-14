import { drizzle } from 'drizzle-orm/node-postgres';
import pkg from 'pg';
import * as schema from './schema.ts';

const { Pool } = pkg;

/**
 * Supports managed PostgreSQL providers (including Supabase) through
 * DATABASE_URL, while retaining individual host variables for Cloud SQL.
 * Remote managed databases require TLS; local development can remain plain.
 */
export const createPool = () => {
  const connectionString = process.env.DATABASE_URL?.trim();
  const isRemote = Boolean(connectionString && !/localhost|127\.0\.0\.1/i.test(connectionString));
  const host = process.env.SQL_HOST || process.env.PGHOST || 'localhost';
  const port = Number(process.env.SQL_PORT || process.env.PGPORT || 5432);
  const user = process.env.SQL_USER || process.env.SQL_ADMIN_USER || process.env.PGUSER || 'postgres';
  const password = process.env.SQL_PASSWORD || process.env.SQL_ADMIN_PASSWORD || process.env.PGPASSWORD || '';
  const database = process.env.SQL_DB_NAME || process.env.PGDATABASE || 'cloud_sql_development_database';

  const pool = new Pool({
    ...(connectionString ? { connectionString } : { host, port, user, password, database }),
    // Supabase and other managed PostgreSQL providers require TLS.
    ssl: isRemote ? { rejectUnauthorized: false } : false,
    max: Number(process.env.PGPOOL_MAX || 10),
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
    allowExitOnIdle: false,
  });

  return pool;
};

const pool = createPool();

pool.on('error', (err) => {
  console.error('[PostgreSQL] Unexpected idle-client error:', err);
});

export const db = drizzle(pool, { schema });
export const databasePool = pool;

export async function checkDatabaseConnection() {
  const startedAt = Date.now();
  await pool.query('SELECT 1');
  return { connected: true, responseTimeMs: Date.now() - startedAt };
}
