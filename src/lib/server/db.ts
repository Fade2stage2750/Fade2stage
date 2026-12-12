// The accounts database: one SQLite file, using the SQLite built into Node.js.
// The file is data/fade2stage.db unless DATABASE_PATH says otherwise. It is never committed to git.
// Before hosting on a service with no permanent disk (such as Vercel), replace this with a hosted database.
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export function openDb(path: string): DatabaseSync {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA busy_timeout = 5000;
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
      password_hash TEXT NOT NULL, created_at INTEGER NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS password_resets (
      token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS login_failures (email TEXT NOT NULL, at INTEGER NOT NULL) STRICT;
    CREATE INDEX IF NOT EXISTS login_failures_email ON login_failures (email, at);
  `);
  return db;
}

// Kept on globalThis so hot reloads in development reuse one connection.
const g = globalThis as { __fade2stageDb?: DatabaseSync };
export const getDb = () => (g.__fade2stageDb ??= openDb(resolve(/* turbopackIgnore: true */ process.env.DATABASE_PATH || 'data/fade2stage.db')));
