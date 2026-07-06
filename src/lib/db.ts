/**
 * lib/db.ts
 * Connexion SQLite locale pour Proposal Studio.
 */

import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "proposal-studio.db");

let dbInstance: Database.Database | null = null;

function ensureDataDirectory() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function migrate(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS proposals (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      prospect_name TEXT NOT NULL,
      company_name TEXT NOT NULL,
      sector TEXT NOT NULL,
      source_name TEXT NOT NULL,
      status TEXT NOT NULL,
      raw_text TEXT NOT NULL,
      brief_json TEXT,
      offer_json TEXT,
      proposal_json TEXT,
      review_json TEXT,
      pdf_file_name TEXT,
      pdf_generated_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_proposals_updated_at ON proposals(updated_at);
    CREATE INDEX IF NOT EXISTS idx_proposals_company_name ON proposals(company_name);
    CREATE INDEX IF NOT EXISTS idx_proposals_status ON proposals(status);
  `);
}

export function getDb(): Database.Database {
  if (dbInstance) return dbInstance;

  ensureDataDirectory();
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  migrate(db);

  dbInstance = db;
  return dbInstance;
}

export function getDatabasePath(): string {
  return DB_PATH;
}
