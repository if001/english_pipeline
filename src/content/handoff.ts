import crypto from "node:crypto";
import fs from "node:fs";
import type { DatabaseSync } from "node:sqlite";
import type { Config } from "../config.js";
import type { Brief } from "../schemas/brief.js";
import type { Dossier } from "../schemas/dossier.js";
import type { EpisodeSpec } from "../schemas/spec.js";
import { artifactPath } from "../util/paths.js";
import { readJson, writeJson } from "../util/json.js";
import {
  getEpisode,
  recordArtifact,
  recordSkillRun,
  recordUsage,
  updateEpisode,
} from "../db/repositories.js";
import { validateSpec } from "../validation/content.js";
import { mergeResults } from "../validation/result.js";
import { validateEpisode } from "./validateEpisode.js";

export interface HandoffInput {
  episodeId: string;
  skillVersion: string;
  model?: string;
}

export function handoff(
  config: Config,
  db: DatabaseSync,
  input: HandoffInput,
): {
  ok: boolean;
  validation: ReturnType<typeof validateEpisode>;
  spec?: EpisodeSpec;
  specPath?: string;
} {
  const validation = mergeResults(
    validateEpisode(config, input.episodeId, "brief"),
    validateEpisode(config, input.episodeId, "dossier"),
    validateEpisode(config, input.episodeId, "plot"),
    validateEpisode(config, input.episodeId, "script"),
  );
  if (!validation.ok) {
    return { ok: false, validation };
  }
  const episode = getEpisode(db, input.episodeId);
  if (!episode) {
    return {
      ok: false,
      validation: {
        ok: false,
        errors: [{ code: "episode", message: `episode not found: ${input.episodeId}` }],
        warnings: [],
      },
    };
  }
  if (
    !episode.seed_id ||
    !episode.field ||
    !episode.topic_template_id ||
    !episode.conversation_structure_id
  ) {
    return {
      ok: false,
      validation: {
        ok: false,
        errors: [
          {
            code: "episode_context",
            message: "分野、テンプレート、会話構造、種が記録されていません",
          },
        ],
        warnings: [],
      },
    };
  }
  const brief = readJson<Brief>(artifactPath(config, input.episodeId, "brief"));
  const dossier = readJson<Dossier>(artifactPath(config, input.episodeId, "dossier"));
  const spec: EpisodeSpec = {
    schema_version: 1,
    episode_id: input.episodeId,
    seed_id: episode.seed_id,
    title: episode.title || brief.core_question,
    topic: brief.core_question,
    field: episode.field,
    topic_template_id: episode.topic_template_id,
    conversation_structure_id: episode.conversation_structure_id,
    host_profile_ids: ["host-a", "host-b"],
    language_profile_id: "b1",
    audio_profile_id: "default",
    visual_profile_id: "default",
    target_duration_min: brief.target_duration_min,
    target_duration_max: brief.target_duration_max,
    learning_expressions: brief.learning_expressions,
    mood: "curious",
    asset_ids: [],
  };
  const specValidation = validateSpec(spec, input.episodeId);
  if (!specValidation.ok) {
    return { ok: false, validation: specValidation };
  }
  recordContentArtifacts(db, config, input.episodeId);
  const specPath = artifactPath(config, input.episodeId, "spec");
  writeJson(specPath, spec);
  const hash = crypto
    .createHash("sha256")
    .update(JSON.stringify(spec))
    .digest("hex");
  recordArtifact(db, {
    episodeId: input.episodeId,
    step: "spec",
    path: specPath,
    hash,
    schemaVersion: 1,
  });
  for (const claim of dossier.claims) {
    recordUsage(db, "source", claim.source_url, input.episodeId, {
      domain: claim.domain,
    });
  }
  updateEpisode(db, input.episodeId, { status: "review" });
  recordSkillRun(db, {
    episodeId: input.episodeId,
    skillName: "content-studio",
    skillVersion: input.skillVersion,
    model: input.model,
    status: "finished",
  });
  return { ok: true, validation, spec, specPath };
}

export function recordContentArtifacts(
  db: DatabaseSync,
  config: Config,
  episodeId: string,
): void {
  const steps = [
    ["brief", artifactPath(config, episodeId, "brief")],
    ["dossier", artifactPath(config, episodeId, "dossier")],
    ["plot", artifactPath(config, episodeId, "plot")],
    ["script", artifactPath(config, episodeId, "script")],
  ] as const;
  for (const [step, path] of steps) {
    if (!fs.existsSync(path)) continue;
    const data = readJson<unknown>(path);
    const hash = crypto.createHash("sha256").update(JSON.stringify(data)).digest("hex");
    recordArtifact(db, { episodeId, step, path, hash, schemaVersion: 1 });
  }
}
