import { randomUUID } from "node:crypto";
import { chmodSync, mkdirSync } from "node:fs";
import { dirname, isAbsolute } from "node:path";
import type { LeadInput } from "@/lib/leads";

type SQLiteDatabase = import("node:sqlite").DatabaseSync;
type SQLiteModule = typeof import("node:sqlite");

export type StoredLead = {
  id: string;
  createdAt: string;
  processedAt: string | null;
  lead: Omit<LeadInput, "website">;
};

export type LeadStorageStatus = {
  configured: boolean;
  reason: "ready" | "missing_path" | "invalid_path" | "ephemeral_platform";
};

type Environment = Record<string, string | undefined>;

const databases = new Map<string, SQLiteDatabase>();

function isEphemeralServerless(environment: Environment) {
  if (environment.NETLIFY === "true" || environment.AWS_LAMBDA_FUNCTION_NAME || environment.LAMBDA_TASK_ROOT) return true;
  return [environment.URL, environment.DEPLOY_URL, environment.DEPLOY_PRIME_URL].some((value) => {
    if (!value) return false;
    try {
      return new URL(value).hostname.endsWith(".netlify.app");
    } catch {
      return false;
    }
  });
}

export function getLeadStorageStatus(environment: Environment = process.env): LeadStorageStatus {
  if (isEphemeralServerless(environment)) return { configured: false, reason: "ephemeral_platform" };
  const storagePath = environment.LEAD_STORAGE_PATH?.trim();
  if (!storagePath) return { configured: false, reason: "missing_path" };
  if (!isAbsolute(storagePath)) return { configured: false, reason: "invalid_path" };
  return { configured: true, reason: "ready" };
}

function databasePath() {
  const status = getLeadStorageStatus();
  if (!status.configured) throw new Error(`Lead storage unavailable: ${status.reason}`);
  return process.env.LEAD_STORAGE_PATH!.trim();
}

function database() {
  const storagePath = databasePath();
  const cached = databases.get(storagePath);
  if (cached) return cached;

  mkdirSync(dirname(storagePath), { recursive: true, mode: 0o700 });
  const sqlite = process.getBuiltinModule("node:sqlite") as SQLiteModule | undefined;
  if (!sqlite?.DatabaseSync) throw new Error("This Node.js runtime does not provide SQLite");
  const db = new sqlite.DatabaseSync(storagePath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS leads (
      id TEXT PRIMARY KEY,
      submission_id TEXT,
      created_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'processed')),
      processed_at TEXT,
      payload_json TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS leads_status_created_idx ON leads(status, created_at DESC);
  `);
  const columns = db.prepare("PRAGMA table_info(leads)").all() as Array<{ name: string }>;
  if (!columns.some((column) => column.name === "submission_id")) {
    db.exec("ALTER TABLE leads ADD COLUMN submission_id TEXT");
  }
  db.exec("CREATE UNIQUE INDEX IF NOT EXISTS leads_submission_idx ON leads(submission_id) WHERE submission_id IS NOT NULL");
  chmodSync(storagePath, 0o600);
  databases.set(storagePath, db);
  return db;
}

function removeExpiredProcessedLeads(db: SQLiteDatabase) {
  const retentionDays = Number(process.env.LEAD_RETENTION_DAYS || 0);
  if (!Number.isInteger(retentionDays) || retentionDays <= 0) return;

  const cutoff = new Date(Date.now() - retentionDays * 86_400_000).toISOString();
  db.prepare("DELETE FROM leads WHERE status = 'processed' AND processed_at < ?").run(cutoff);
}

export function saveLead(lead: LeadInput): StoredLead {
  const db = database();
  const id = randomUUID();
  const createdAt = new Date().toISOString();
  const { website: _honeypot, ...storedLead } = lead;
  void _honeypot;

  const result = db.prepare(`
    INSERT OR IGNORE INTO leads (id, submission_id, created_at, status, processed_at, payload_json)
    VALUES (?, ?, ?, 'new', NULL, ?)
  `).run(id, lead.submissionId, createdAt, JSON.stringify(storedLead));
  removeExpiredProcessedLeads(db);

  if (result.changes === 0) {
    const existing = db.prepare(`
      SELECT id, created_at, processed_at, payload_json
      FROM leads WHERE submission_id = ?
    `).get(lead.submissionId) as Record<string, string | null> | undefined;
    if (!existing) throw new Error("Duplicate lead could not be resolved");
    return {
      id: existing.id!,
      createdAt: existing.created_at!,
      processedAt: existing.processed_at,
      lead: JSON.parse(existing.payload_json!) as Omit<LeadInput, "website">
    };
  }

  return { id, createdAt, processedAt: null, lead: storedLead };
}

export function listPendingLeads(limit = 100): StoredLead[] {
  const safeLimit = Math.max(1, Math.min(Math.trunc(limit), 200));
  const rows = database().prepare(`
    SELECT id, created_at, processed_at, payload_json
    FROM leads
    WHERE status = 'new'
    ORDER BY created_at ASC
    LIMIT ?
  `).all(safeLimit) as Array<Record<string, string | null>>;

  return rows.flatMap((row) => {
    try {
      return [{
        id: row.id!,
        createdAt: row.created_at!,
        processedAt: row.processed_at,
        lead: JSON.parse(row.payload_json!) as Omit<LeadInput, "website">
      }];
    } catch {
      return [];
    }
  });
}

export function markLeadProcessed(id: string) {
  const processedAt = new Date().toISOString();
  const result = database().prepare(`
    UPDATE leads
    SET status = 'processed', processed_at = ?
    WHERE id = ? AND status = 'new'
  `).run(processedAt, id);
  return result.changes === 1;
}

export function closeLeadStore(storagePath?: string) {
  const targets = storagePath ? [[storagePath, databases.get(storagePath)] as const] : [...databases.entries()];
  for (const [path, db] of targets) {
    db?.close();
    databases.delete(path);
  }
}
