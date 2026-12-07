import { z } from "zod";
import { schemaVersion } from "./common.js";

export const episodeSpecSchema = z
  .object({
    schema_version: schemaVersion.default(1),
    episode_id: z.string().min(1),
    seed_id: z.string().min(1),
    title: z.string().min(1),
    topic: z.string().min(1),
    field: z.string().min(1),
    region: z.string().optional(),
    era: z.string().optional(),
    topic_template_id: z.string().min(1),
    conversation_structure_id: z.string().min(1),
    host_profile_ids: z.array(z.string().min(1)).min(2),
    language_profile_id: z.string().min(1),
    audio_profile_id: z.string().min(1),
    visual_profile_id: z.string().min(1),
    target_duration_min: z.number().min(8).max(30),
    target_duration_max: z.number().min(8).max(30),
    learning_expressions: z.array(z.string().min(1)).min(1),
    mood: z.string().min(1),
    asset_ids: z.array(z.string()).default([]),
  })
  .passthrough();

export type EpisodeSpec = z.infer<typeof episodeSpecSchema>;
