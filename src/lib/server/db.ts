// The accounts database, in Postgres.
// Online: the hosted database in DATABASE_URL, or in POSTGRES_URL, which Vercel sets when you connect Supabase.
// On your computer, with neither set: PGlite, a small Postgres that runs inside the app and saves to data/pg (ignored by git).
import { mkdirSync } from 'node:fs';
import { attachDatabasePool } from '@vercel/functions';
import { SUPABASE_CA } from './supabase-ca';

type Row = Record<string, unknown>;
export type Query = <T extends Row = Row>(sql: string, args?: unknown[]) => Promise<T[]>;
/** q runs one query. tx runs several as one step: all of them happen, or none do. */
export type Db = { q: Query; tx: <T>(fn: (q: Query) => Promise<T>) => Promise<T> };

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
    password_hash TEXT NOT NULL, created_at BIGINT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at BIGINT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS password_resets (
    token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at BIGINT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS login_failures (email TEXT NOT NULL, at BIGINT NOT NULL);
  CREATE INDEX IF NOT EXISTS login_failures_email ON login_failures (email, at);
  -- Supabase can open tables to the web through its Data API. Row level security with no policies shuts that door:
  -- only this app, which owns the tables, can read or change them. Every new table needs this line too.
  ALTER TABLE users ENABLE ROW LEVEL SECURITY;
  ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
  ALTER TABLE password_resets ENABLE ROW LEVEL SECURITY;
  ALTER TABLE login_failures ENABLE ROW LEVEL SECURITY;
`;
const TABLES = 4;
const READY = `SELECT count(*)::int AS n FROM pg_class WHERE relnamespace = current_schema()::regnamespace AND relrowsecurity
  AND relname IN ('users', 'sessions', 'password_resets', 'login_failures')`;

/** The built-in local Postgres. Without a folder it lives in memory, for tests. */
export async function openLocalDb(folder?: string): Promise<Db> {
  const { PGlite } = await import('@electric-sql/pglite');
  if (folder) mkdirSync(folder, { recursive: true });
  const pg = folder ? new PGlite(folder) : new PGlite();
  await pg.exec(SCHEMA);
  return {
    q: async <T extends Row>(sql: string, args: unknown[] = []) => (await pg.query<T>(sql, args)).rows,
    tx: async fn => await pg.transaction(t => fn(async <T extends Row>(sql: string, args: unknown[] = []) => (await t.query<T>(sql, args)).rows)),
  };
}

/** Connection settings. Supabase servers are checked against Supabase's own certificates. */
export function connection(url: string): { connectionString: string; ssl?: { ca: string[] } } {
  const u = new URL(url);
  if (!/\.supabase\.(com|co)$/.test(u.hostname)) return { connectionString: url };
  u.searchParams.delete('sslmode'); // would override the ssl setting below
  return { connectionString: u.href, ssl: { ca: SUPABASE_CA } };
}

export async function openHostedDb(url: string): Promise<Db> {
  const { Pool } = await import('pg');
  const pool = new Pool({ ...connection(url), max: 5, idleTimeoutMillis: 5000, connectionTimeoutMillis: 10_000 });
  // A dropped idle connection is replaced on the next query; without this it would crash the server.
  pool.on('error', e => console.error('Database connection lost:', e.message));
  attachDatabasePool(pool);
  const db: Db = {
    q: async <T extends Row>(sql: string, args: unknown[] = []) => (await pool.query<T>(sql, args)).rows,
    tx: async fn => {
      const c = await pool.connect();
      let broken = false;
      try {
        await c.query('BEGIN');
        const out = await fn(async <T extends Row>(sql: string, args: unknown[] = []) => (await c.query<T>(sql, args)).rows);
        await c.query('COMMIT');
        return out;
      } catch (e) {
        await c.query('ROLLBACK').catch(() => { broken = true; });
        throw e;
      } finally { c.release(broken); }
    },
  };
  const ready = async (q: Query) => (await q<{ n: number }>(READY))[0].n === TABLES;
  // Several copies of the app can start at once. The lock lets one create the tables while the others wait.
  if (!await ready(db.q)) await db.tx(async q => { await q('SELECT pg_advisory_xact_lock(2750)'); if (!await ready(q)) await q(SCHEMA); });
  return db;
}

function open(): Promise<Db> {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (url) return openHostedDb(url);
  if (process.env.VERCEL) throw new Error('No database connected: add a Supabase database to this project in Vercel (Storage), then redeploy.');
  return openLocalDb(process.env.LOCAL_DB_FOLDER || 'data/pg');
}

// Kept on globalThis so hot reloads in development reuse one connection.
const g = globalThis as { __fade2stageDb?: Promise<Db> };
export async function getDb(): Promise<Db> {
  try { return await (g.__fade2stageDb ??= open()); }
  catch (e) { g.__fade2stageDb = undefined; throw e; } // try again next time instead of staying broken
}
