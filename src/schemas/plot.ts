import { z } from "zod";
import { beatPurposeSchema, conversationMoveSchema, schemaVersion, speakerSchema } from "./common.js";


export const plotMoveSchema = z
  .object({
    move_id: z.string().min(1),
    speaker: speakerSchema,
    move: conversationMoveSchema,
    goal: z.string().min(1),
    expected_response: z.string().optional(),
    claim_ids: z.array(z.string().min(1)).default([]),
    target_expressions: z.array(z.string().min(1)).default([]),
    estimated_duration_sec: z.number().min(1),
  })
  .passthrough();

export const beatSchema = z
  .object({
    beat_id: z.string().min(1),
    purpose: beatPurposeSchema,
    claim_ids: z.array(z.string().min(1)).default([]),
    target_expressions: z.array(z.string().min(1)).default([]),
    duration_sec: z.number().min(1),
    moves: z.array(plotMoveSchema).min(1),
  })
  .passthrough();

export const plotSchema = z
  .object({
    schema_version: schemaVersion.default(1),
    plot_id: z.string().min(1),
    conversation_structure_id: z.string().min(1),
    language: z.literal("ja"),
    covered_sub_questions: z.array(z.string().min(1)).min(1),
    beats: z.array(beatSchema).min(1),
    total_duration_sec: z.number().min(480).max(1800),
  })
  .passthrough();

export type PlotMove = z.infer<typeof plotMoveSchema>;
export type Beat = z.infer<typeof beatSchema>;
export type Plot = z.infer<typeof plotSchema>;
