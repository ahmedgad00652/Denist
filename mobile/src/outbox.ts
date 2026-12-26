import * as SQLite from 'expo-sqlite';
import { apiRequest, isApiError } from './api';

/**
 * Offline outbox for reception actions taken while the LAN link is down.
 * Every entry stores the full request plus an idempotency key, so a retry
 * can never create a second receipt or a second appointment. The server stays
 * the source of truth: after sync, screens reload from the API.
 */
type OutboxRow = {
  id: number;
  label: string;
  method: string;
  path: string;
  body: string;
  idempotency_key: string;
  created_at: string;
  attempts: number;
  last_error: string | null;
  status: 'pending' | 'synced' | 'failed';
};

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('dentalpro-outbox.db').then(async (db) => {
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS outbox (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          label TEXT NOT NULL,
          method TEXT NOT NULL,
          path TEXT NOT NULL,
          body TEXT NOT NULL,
          idempotency_key TEXT NOT NULL UNIQUE,
          created_at TEXT NOT NULL,
          attempts INTEGER NOT NULL DEFAULT 0,
          last_error TEXT,
          status TEXT NOT NULL DEFAULT 'pending'
        );
      `);
      return db;
    });
  }
  return dbPromise;
}

function newKey(): string {
  return `mob-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function enqueue(label: string, method: string, path: string, body: Record<string, unknown>, idempotencyKey?: string): Promise<string> {
  const db = await getDb();
  const key = idempotencyKey ?? newKey();
  const payload = { ...body, idempotency_key: key };
  await db.runAsync(
    'INSERT OR IGNORE INTO outbox (label, method, path, body, idempotency_key, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    label, method, path, JSON.stringify(payload), key, new Date().toISOString(),
  );
  return key;
}

/**
 * Sends a request now. When the server cannot be reached (status 0), the
 * request is stored in the outbox and reported as queued. Server rejections
 * (4xx) are returned as errors and are never queued.
 */
export async function sendOrQueue(label: string, method: string, path: string, body: Record<string, unknown>): Promise<{ queued: boolean; result?: unknown; error?: string }> {
  const idempotencyKey = newKey();
  const payload = { ...body, idempotency_key: idempotencyKey };
  try {
    const result = await apiRequest(path, { method, body: payload });
    return { queued: false, result };
  } catch (error) {
    if (isApiError(error) && error.status === 0) {
      await enqueue(label, method, path, body, idempotencyKey);
      return { queued: true };
    }
    return { queued: false, error: isApiError(error) ? error.message : 'فشل الطلب.' };
  }
}

export async function pendingCount(): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ c: number }>("SELECT COUNT(*) AS c FROM outbox WHERE status = 'pending'");
  return row?.c ?? 0;
}

export async function listPending(limit = 20): Promise<OutboxRow[]> {
  const db = await getDb();
  return db.getAllAsync<OutboxRow>("SELECT * FROM outbox WHERE status = 'pending' ORDER BY id LIMIT ?", limit);
}

export async function flushOutbox(): Promise<{ synced: number; failed: number; remaining: number }> {
  const db = await getDb();
  const rows = await db.getAllAsync<OutboxRow>("SELECT * FROM outbox WHERE status = 'pending' ORDER BY id");
  let synced = 0;
  let failed = 0;
  for (const row of rows) {
    try {
      await apiRequest(row.path, { method: row.method, body: JSON.parse(row.body) });
      await db.runAsync("UPDATE outbox SET status = 'synced', attempts = attempts + 1, last_error = NULL WHERE id = ?", row.id);
      synced++;
    } catch (error) {
      const status = isApiError(error) ? error.status : 0;
      const message = isApiError(error) ? error.message : 'خطأ غير معروف';
      const attempts = row.attempts + 1;
      if (status === 0 && attempts < 20) {
        // Still offline: keep the entry and stop this flush cycle.
        await db.runAsync('UPDATE outbox SET attempts = ?, last_error = ? WHERE id = ?', attempts, message, row.id);
        break;
      }
      // Permanent rejection (4xx) or too many attempts: mark failed for review.
      await db.runAsync("UPDATE outbox SET status = 'failed', attempts = ?, last_error = ? WHERE id = ?", attempts, message, row.id);
      failed++;
    }
  }
  return { synced, failed, remaining: await pendingCount() };
}
