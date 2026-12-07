import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { Config } from "../config.js";

export function openDb(config: Config): DatabaseSync {
  fs.mkdirSync(path.dirname(config.dbPath), { recursive: true });
  const db = new DatabaseSync(config.dbPath);
  db.exec("PRAGMA foreign_keys = ON;");
  initSchema(db);
  return db;
}

export function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS episodes (
      episode_id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      status TEXT NOT NULL,
      seed_id TEXT,
      field TEXT,
      topic_template_id TEXT,
      conversation_structure_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS field_usages (
      usage_id TEXT PRIMARY KEY,
      field TEXT NOT NULL,
      episode_id TEXT NOT NULL REFERENCES episodes(episode_id),
      used_at TEXT NOT NULL,
      note TEXT
    );

    CREATE TABLE IF NOT EXISTS topic_template_usages (
      usage_id TEXT PRIMARY KEY,
      template_id TEXT NOT NULL,
      episode_id TEXT NOT NULL REFERENCES episodes(episode_id),
      used_at TEXT NOT NULL,
      note TEXT
    );

    CREATE TABLE IF NOT EXISTS conversation_template_usages (
      usage_id TEXT PRIMARY KEY,
      structure_id TEXT NOT NULL,
      episode_id TEXT NOT NULL REFERENCES episodes(episode_id),
      used_at TEXT NOT NULL,
      note TEXT
    );

    CREATE TABLE IF NOT EXISTS seed_usages (
      usage_id TEXT PRIMARY KEY,
      seed_id TEXT NOT NULL,
      episode_id TEXT NOT NULL REFERENCES episodes(episode_id),
      used_at TEXT NOT NULL,
      note TEXT
    );

    CREATE TABLE IF NOT EXISTS source_usages (
      usage_id TEXT PRIMARY KEY,
      url TEXT NOT NULL,
      domain TEXT NOT NULL,
      episode_id TEXT NOT NULL REFERENCES episodes(episode_id),
      used_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS topic_seeds (
      seed_id TEXT PRIMARY KEY,
      source_url TEXT NOT NULL,
      title TEXT NOT NULL,
      entity TEXT,
      field TEXT NOT NULL,
      region TEXT,
      era TEXT,
      topic_template_id TEXT,
      hook TEXT,
      quality_score REAL,
      status TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS artifacts (
      artifact_id TEXT PRIMARY KEY,
      episode_id TEXT NOT NULL REFERENCES episodes(episode_id),
      step TEXT NOT NULL,
      path TEXT NOT NULL,
      hash TEXT NOT NULL,
      schema_version INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS skill_runs (
      run_id TEXT PRIMARY KEY,
      episode_id TEXT NOT NULL REFERENCES episodes(episode_id),
      skill_name TEXT NOT NULL,
      skill_version TEXT NOT NULL,
      model TEXT,
      status TEXT NOT NULL,
      started_at TEXT NOT NULL,
      finished_at TEXT
    );

    CREATE TABLE IF NOT EXISTS approvals (
      approval_id TEXT PRIMARY KEY,
      episode_id TEXT NOT NULL REFERENCES episodes(episode_id),
      target TEXT NOT NULL,
      result TEXT NOT NULL,
      approved_at TEXT NOT NULL,
      note TEXT
    );

    CREATE TABLE IF NOT EXISTS publications (
      publication_id TEXT PRIMARY KEY,
      episode_id TEXT NOT NULL REFERENCES episodes(episode_id),
      published_at TEXT NOT NULL,
      visibility TEXT NOT NULL,
      url TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_artifacts_episode ON artifacts(episode_id, step);
    CREATE INDEX IF NOT EXISTS idx_usage_seed ON seed_usages(seed_id);
    CREATE INDEX IF NOT EXISTS idx_usage_source ON source_usages(domain);
  `);
}
