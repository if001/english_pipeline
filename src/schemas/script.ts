import { z } from "zod";
import { conversationMoveSchema, schemaVersion, speakerSchema, utteranceFunctionSchema } from "./common.js";

export const utteranceSchema = z
  .object({
    utterance_id: z.string().min(1),
    speaker: speakerSchema,
    text_en: z.string().min(1),
    text_ja: z.string().min(1),
    function: utteranceFunctionSchema,
    move: conversationMoveSchema,
    target_expressions: z.array(z.string().min(1)).default([]),
    estimated_duration_sec: z.number().min(1),
  })
  .passthrough();

export const scriptSchema = z
  .object({
    schema_version: schemaVersion.default(1),
    script_id: z.string().min(1),
    language_profile_id: z.string().min(1),
    utterances: z.array(utteranceSchema).min(1),
    total_duration_sec: z.number().min(480).max(1800).optional(),
  })
  .passthrough();

export type Utterance = z.infer<typeof utteranceSchema>;
export type Script = z.infer<typeof scriptSchema>;
