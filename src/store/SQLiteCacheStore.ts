import type { SQLiteDatabase } from '../db/sqlite.js';

interface CacheRow {
  value: string;
  expires_at: number;
}

export class SQLiteCacheStore {
  constructor(private readonly db: SQLiteDatabase) {}

  get<T>(key: string): T | null {
    const row = this.db
      .prepare('SELECT value, expires_at FROM cache_entries WHERE key = ?')
      .get(key) as CacheRow | undefined;

    if (!row) {
      return null;
    }

    if (row.expires_at <= Date.now()) {
      this.delete(key);
      return null;
    }

    return JSON.parse(row.value) as T;
  }

  set<T>(key: string, value: T, ttlSeconds: number): void {
    const now = Date.now();
    const expiresAt = now + ttlSeconds * 1000;
    this.db
      .prepare(
        `INSERT INTO cache_entries (key, value, expires_at, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET
           value = excluded.value,
           expires_at = excluded.expires_at,
           updated_at = excluded.updated_at`
      )
      .run(key, JSON.stringify(value), expiresAt, now, now);
  }

  delete(key: string): void {
    this.db.prepare('DELETE FROM cache_entries WHERE key = ?').run(key);
  }

  logFetch(endpoint: string, statusCode: number, durationMs: number): void {
    this.db
      .prepare('INSERT INTO fetch_logs (endpoint, status_code, duration_ms, created_at) VALUES (?, ?, ?, ?)')
      .run(endpoint, statusCode, durationMs, Date.now());
  }
}
