import type { DatabaseSync } from "node:sqlite";
import {
  getEpisode,
  listSeeds,
  markSeedUsed,
  recordUsage,
  updateEpisode,
} from "../db/repositories.js";

export interface CommitSeedInput {
  episodeId: string;
  seedId: string;
  field: string;
  templateId: string;
  conversationStructureId: string;
  reason?: string;
}

export function commitSeed(db: DatabaseSync, input: CommitSeedInput) {
  const episode = getEpisode(db, input.episodeId);
  if (!episode) throw new Error(`episode not found: ${input.episodeId}`);
  const seed = listSeeds(db).find((row) => row.seed_id === input.seedId);
  if (!seed) throw new Error(`seed not found: ${input.seedId}`);

  recordUsage(db, "field", input.field, input.episodeId, {
    note: input.reason,
  });
  recordUsage(db, "topic_template", input.templateId, input.episodeId, {
    note: input.reason,
  });
  recordUsage(db, "conversation_structure", input.conversationStructureId, input.episodeId, {
    note: input.reason,
  });
  recordUsage(db, "seed", input.seedId, input.episodeId, {
    note: input.reason,
  });
  markSeedUsed(db, input.seedId);
  updateEpisode(db, input.episodeId, {
    status: "writing",
    seed_id: input.seedId,
    field: input.field,
    topic_template_id: input.templateId,
    conversation_structure_id: input.conversationStructureId,
  });
  return { episodeId: input.episodeId, seedId: input.seedId, field: input.field };
}
