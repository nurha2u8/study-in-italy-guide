import deadlinesSchemaSql from "../../d1/migrations/0002_university_deadlines.sql?raw";
import { splitSqlStatements } from "./d1-sql";
import { deadlineStatus, daysLeft, dhakaNow, type CallRow, type DeadlineStatus } from "./deadlines";

export interface DeadlinesD1Statement {
  bind(...values: unknown[]): DeadlinesD1Statement;
  run(): Promise<{ meta?: { changes?: number } }>;
  all<T>(): Promise<{ results?: T[] }>;
  first<T>(): Promise<T | null>;
}

export interface DeadlinesD1 {
  prepare(query: string): DeadlinesD1Statement;
  batch(statements: DeadlinesD1Statement[]): Promise<unknown>;
}

/** One admission call, normalised for storage. Dates are ISO or null. */
export interface DeadlineRecord {
  id: string;
  university_slug: string;
  university_name: string;
  call_label: string;
  degree_level: string | null;
  open_date: string | null;
  close_date: string | null;
  raw_date_text: string;
  application_fee: string | null;
  english_requirement: string | null;
  moi_accepted: boolean;
  status: DeadlineStatus;
  source_url: string;
  portal_url: string | null;
  /** Non-stored extras used by the legacy CallRow contract. */
  open_date_str?: string | null;
  deadline_str?: string | null;
  tutorial_url?: string | null;
}

export interface DeadlineRow {
  id: string;
  university_slug: string;
  university_name: string;
  call_label: string;
  degree_level: string | null;
  open_date: string | null;
  close_date: string | null;
  raw_date_text: string;
  application_fee: string | null;
  english_requirement: string | null;
  moi_accepted: number;
  status: string;
  source_url: string;
  portal_url: string | null;
  updated_at: string;
}

export interface SyncLogRow {
  synced_at: string;
  universities_count: number;
  calls_count: number;
  status: string;
  error_message: string | null;
}

export interface DeadlinesSnapshot {
  rows: DeadlineRow[];
  lastSuccess: SyncLogRow | null;
  lastAttempt: SyncLogRow | null;
}

const UPSERT_SQL = `INSERT INTO university_deadlines (
    id, university_slug, university_name, call_label, degree_level, open_date, close_date,
    raw_date_text, application_fee, english_requirement, moi_accepted, status, source_url,
    portal_url, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    university_slug = excluded.university_slug,
    university_name = excluded.university_name,
    call_label = excluded.call_label,
    degree_level = excluded.degree_level,
    open_date = excluded.open_date,
    close_date = excluded.close_date,
    raw_date_text = excluded.raw_date_text,
    application_fee = excluded.application_fee,
    english_requirement = excluded.english_requirement,
    moi_accepted = excluded.moi_accepted,
    status = excluded.status,
    source_url = excluded.source_url,
    portal_url = excluded.portal_url,
    updated_at = excluded.updated_at`;

const BATCH_SIZE = 40;
let schemaReady = false;

export function resetDeadlinesStoreForTest(): void {
  schemaReady = false;
}

export async function ensureDeadlinesSchema(db: DeadlinesD1): Promise<void> {
  if (schemaReady) return;
  await db.batch(splitSqlStatements(deadlinesSchemaSql).map((sql) => db.prepare(sql)));
  schemaReady = true;
}

export async function appendSyncLog(
  db: DeadlinesD1,
  entry: { syncedAt: string; universities: number; calls: number; status: "ok" | "error"; error?: string | null },
): Promise<void> {
  await db
    .prepare(
      "INSERT INTO deadline_sync_logs (synced_at, universities_count, calls_count, status, error_message) VALUES (?, ?, ?, ?, ?)",
    )
    .bind(entry.syncedAt, entry.universities, entry.calls, entry.status, entry.error ?? null)
    .run();
}

/**
 * Write a successfully parsed dataset. Every row is upserted with the same
 * `syncedAt` stamp, then rows that were not in this run are removed. Callers
 * must only reach this after the parse guard passed.
 */
export async function replaceDeadlines(
  db: DeadlinesD1,
  records: DeadlineRecord[],
  syncedAt: string,
): Promise<void> {
  const upserts = records.map((r) =>
    db.prepare(UPSERT_SQL).bind(
      r.id,
      r.university_slug,
      r.university_name,
      r.call_label,
      r.degree_level,
      r.open_date,
      r.close_date,
      r.raw_date_text,
      r.application_fee,
      r.english_requirement,
      r.moi_accepted ? 1 : 0,
      r.status,
      r.source_url,
      r.portal_url,
      syncedAt,
    ),
  );
  for (let i = 0; i < upserts.length; i += BATCH_SIZE) {
    await db.batch(upserts.slice(i, i + BATCH_SIZE));
  }
  await db
    .prepare("DELETE FROM university_deadlines WHERE updated_at < ?")
    .bind(syncedAt)
    .run();
}

export async function readDeadlinesSnapshot(db: DeadlinesD1): Promise<DeadlinesSnapshot> {
  await ensureDeadlinesSchema(db);
  const [rows, success, attempt] = await Promise.all([
    db
      .prepare(
        "SELECT id, university_slug, university_name, call_label, degree_level, open_date, close_date, raw_date_text, application_fee, english_requirement, moi_accepted, status, source_url, portal_url, updated_at FROM university_deadlines ORDER BY university_name COLLATE NOCASE, call_label, id",
      )
      .all<DeadlineRow>(),
    db
      .prepare(
        "SELECT synced_at, universities_count, calls_count, status, error_message FROM deadline_sync_logs WHERE status = 'ok' ORDER BY id DESC LIMIT 1",
      )
      .first<SyncLogRow>(),
    db
      .prepare(
        "SELECT synced_at, universities_count, calls_count, status, error_message FROM deadline_sync_logs ORDER BY id DESC LIMIT 1",
      )
      .first<SyncLogRow>(),
  ]);
  return { rows: rows.results ?? [], lastSuccess: success, lastAttempt: attempt };
}

/** Status and countdown recomputed at read time so they never go stale between syncs. */
export function liveStatus(row: Pick<DeadlineRow, "open_date" | "close_date">, now: Date = dhakaNow()): DeadlineStatus {
  return deadlineStatus(row.open_date, row.close_date, now);
}

function callDisplayName(callLabel: string): string {
  return callLabel.replace(/\bcall$/i, "Call");
}

/** Legacy CallRow shape, so existing UI and wacrm consumers keep working. */
export function rowToCallRow(row: DeadlineRow, now: Date = dhakaNow()): CallRow & { status: DeadlineStatus } {
  const status = liveStatus(row, now);
  const rawParts = row.raw_date_text.split(" → ");
  return {
    id: row.id,
    university_slug: row.university_slug,
    university_name: row.university_name,
    call_name: callDisplayName(row.call_label),
    level: row.degree_level ?? "All",
    open_date: row.open_date,
    close_date: row.close_date,
    open_date_str: rawParts[0] ?? null,
    deadline_str: rawParts[1] ?? null,
    fee: row.application_fee,
    portal_url: row.portal_url,
    notes: null,
    verified: true,
    source_url: row.source_url,
    certificate: row.english_requirement,
    status,
    days_left: daysLeft(row.close_date, now),
  };
}
