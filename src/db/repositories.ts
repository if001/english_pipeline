import type { DatabaseSync } from "node:sqlite";
import { newId, nowIso } from "../util/ids.js";

export type UsageKind = "field" | "topic_template" | "conversation_structure" | "seed" | "source";

export interface EpisodeRow {
  episode_id: string;
  title: string;
  status: string;
  seed_id: string | null;
  field: string | null;
  topic_template_id: string | null;
  conversation_structure_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface SeedRow {
  seed_id: string;
  source_url: string;
  title: string;
  entity: string | null;
  field: string;
  region: string | null;
  era: string | null;
  topic_template_id: string | null;
  hook: string | null;
  quality_score: number | null;
  status: string;
}

export function createEpisode(
  db: DatabaseSync,
  input: { episodeId: string; title: string },
): EpisodeRow {
  const now = nowIso();
  db.prepare(
    `INSERT INTO episodes (episode_id, title, status, created_at, updated_at)
     VALUES (?, ?, 'planned', ?, ?)`,
  ).run(input.episodeId, input.title, now, now);
  return getEpisode(db, input.episodeId)!;
}

export function getEpisode(db: DatabaseSync, episodeId: string): EpisodeRow | undefined {
  return db
    .prepare("SELECT * FROM episodes WHERE episode_id = ?")
    .get(episodeId) as EpisodeRow | undefined;
}

export function listEpisodes(db: DatabaseSync): EpisodeRow[] {
  return db
    .prepare("SELECT * FROM episodes ORDER BY created_at DESC")
    .all() as unknown as EpisodeRow[];
}

export function updateEpisode(
  db: DatabaseSync,
  episodeId: string,
  patch: {
    title?: string;
    status?: string;
    seed_id?: string;
    field?: string;
    topic_template_id?: string;
    conversation_structure_id?: string;
  },
): EpisodeRow {
  const current = getEpisode(db, episodeId);
  if (!current) throw new Error(`episode not found: ${episodeId}`);
  db.prepare(
    `UPDATE episodes
     SET title = ?, status = ?, seed_id = ?, field = ?, topic_template_id = ?,
         conversation_structure_id = ?, updated_at = ?
     WHERE episode_id = ?`,
  ).run(
    patch.title ?? current.title,
    patch.status ?? current.status,
    patch.seed_id ?? current.seed_id,
    patch.field ?? current.field,
    patch.topic_template_id ?? current.topic_template_id,
    patch.conversation_structure_id ?? current.conversation_structure_id,
    nowIso(),
    episodeId,
  );
  return getEpisode(db, episodeId)!;
}

export function recordUsage(
  db: DatabaseSync,
  kind: UsageKind,
  key: string,
  episodeId: string,
  options: { domain?: string; note?: string } = {},
): void {
  const usageId = newId("usage");
  const usedAt = nowIso();
  if (kind === "field") {
    db.prepare(
      "INSERT INTO field_usages (usage_id, field, episode_id, used_at, note) VALUES (?, ?, ?, ?, ?)",
    ).run(usageId, key, episodeId, usedAt, options.note ?? null);
    return;
  }
  if (kind === "topic_template") {
    db.prepare(
      "INSERT INTO topic_template_usages (usage_id, template_id, episode_id, used_at, note) VALUES (?, ?, ?, ?, ?)",
    ).run(usageId, key, episodeId, usedAt, options.note ?? null);
    return;
  }
  if (kind === "conversation_structure") {
    db.prepare(
      "INSERT INTO conversation_template_usages (usage_id, structure_id, episode_id, used_at, note) VALUES (?, ?, ?, ?, ?)",
    ).run(usageId, key, episodeId, usedAt, options.note ?? null);
    return;
  }
  if (kind === "seed") {
    db.prepare(
      "INSERT INTO seed_usages (usage_id, seed_id, episode_id, used_at, note) VALUES (?, ?, ?, ?, ?)",
    ).run(usageId, key, episodeId, usedAt, options.note ?? null);
    return;
  }
  db.prepare(
    "INSERT INTO source_usages (usage_id, url, domain, episode_id, used_at) VALUES (?, ?, ?, ?, ?)",
  ).run(usageId, key, options.domain ?? "", episodeId, usedAt);
}

export function getCoverage(db: DatabaseSync) {
  return {
    fields: db
      .prepare(
        "SELECT field AS key, COUNT(*) AS count, MAX(used_at) AS last_used FROM field_usages GROUP BY field",
      )
      .all(),
    topic_templates: db
      .prepare(
        "SELECT template_id AS key, COUNT(*) AS count, MAX(used_at) AS last_used FROM topic_template_usages GROUP BY template_id",
      )
      .all(),
    conversation_structures: db
      .prepare(
        "SELECT structure_id AS key, COUNT(*) AS count, MAX(used_at) AS last_used FROM conversation_template_usages GROUP BY structure_id",
      )
      .all(),
    seeds: db
      .prepare(
        "SELECT seed_id AS key, COUNT(*) AS count, MAX(used_at) AS last_used FROM seed_usages GROUP BY seed_id",
      )
      .all(),
    sources: db
      .prepare(
        "SELECT domain AS key, COUNT(*) AS count, MAX(used_at) AS last_used FROM source_usages GROUP BY domain",
      )
      .all(),
    recent: db
      .prepare(
        `SELECT 'field' AS kind, field AS key, episode_id, used_at FROM field_usages
         UNION ALL
         SELECT 'topic_template' AS kind, template_id AS key, episode_id, used_at FROM topic_template_usages
         UNION ALL
         SELECT 'conversation_structure' AS kind, structure_id AS key, episode_id, used_at FROM conversation_template_usages
         UNION ALL
         SELECT 'seed' AS kind, seed_id AS key, episode_id, used_at FROM seed_usages
         UNION ALL
         SELECT 'source' AS kind, domain AS key, episode_id, used_at FROM source_usages
         ORDER BY used_at DESC LIMIT 20`,
      )
      .all(),
  };
}

export function upsertSeeds(db: DatabaseSync, seeds: SeedRow[]): void {
  const statement = db.prepare(
    `INSERT INTO topic_seeds
       (seed_id, source_url, title, entity, field, region, era, topic_template_id, hook, quality_score, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(seed_id) DO UPDATE SET
       source_url = excluded.source_url,
       title = excluded.title,
       entity = excluded.entity,
       field = excluded.field,
       region = excluded.region,
       era = excluded.era,
       topic_template_id = excluded.topic_template_id,
       hook = excluded.hook,
       quality_score = excluded.quality_score,
       status = excluded.status`,
  );
  for (const seed of seeds) {
    statement.run(
      seed.seed_id,
      seed.source_url,
      seed.title,
      seed.entity ?? null,
      seed.field,
      seed.region ?? null,
      seed.era ?? null,
      seed.topic_template_id ?? null,
      seed.hook ?? null,
      seed.quality_score ?? null,
      seed.status,
    );
  }
}

export function listSeeds(db: DatabaseSync): SeedRow[] {
  return db.prepare("SELECT * FROM topic_seeds ORDER BY seed_id").all() as unknown as SeedRow[];
}

export function markSeedUsed(db: DatabaseSync, seedId: string): void {
  db.prepare("UPDATE topic_seeds SET status = 'used' WHERE seed_id = ?").run(seedId);
}

export function recordArtifact(
  db: DatabaseSync,
  input: {
    episodeId: string;
    step: string;
    path: string;
    hash: string;
    schemaVersion: number;
  },
): string {
  const artifactId = newId("artifact");
  db.prepare(
    `INSERT INTO artifacts (artifact_id, episode_id, step, path, hash, schema_version, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    artifactId,
    input.episodeId,
    input.step,
    input.path,
    input.hash,
    input.schemaVersion,
    nowIso(),
  );
  return artifactId;
}

export function listArtifacts(db: DatabaseSync, episodeId: string) {
  return db
    .prepare("SELECT * FROM artifacts WHERE episode_id = ? ORDER BY created_at DESC")
    .all(episodeId);
}

export function recordSkillRun(
  db: DatabaseSync,
  input: {
    episodeId: string;
    skillName: string;
    skillVersion: string;
    model?: string;
    status: string;
  },
): string {
  const runId = newId("skillrun");
  db.prepare(
    `INSERT INTO skill_runs
       (run_id, episode_id, skill_name, skill_version, model, status, started_at, finished_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    runId,
    input.episodeId,
    input.skillName,
    input.skillVersion,
    input.model ?? null,
    input.status,
    nowIso(),
    input.status === "finished" ? nowIso() : null,
  );
  return runId;
}

export function recordApproval(
  db: DatabaseSync,
  input: { episodeId: string; target: string; result: string; note?: string },
): string {
  const approvalId = newId("approval");
  db.prepare(
    `INSERT INTO approvals (approval_id, episode_id, target, result, approved_at, note)
     VALUES (?, ?, ?, ?, ?, ?)`,
  ).run(approvalId, input.episodeId, input.target, input.result, nowIso(), input.note ?? null);
  return approvalId;
}

export function getUsedSeedIds(db: DatabaseSync): Set<string> {
  const rows = db.prepare("SELECT DISTINCT seed_id FROM seed_usages").all() as Array<{
    seed_id: string;
  }>;
  return new Set(rows.map((row) => row.seed_id));
}
