import { z } from "zod";
import { schemaVersion } from "./common.js";

export const briefSchema = z
  .object({
    schema_version: schemaVersion.default(1),
    brief_id: z.string().min(1),
    core_question: z.string().min(1),
    scope_in: z.array(z.string().min(1)).min(1),
    scope_out: z.array(z.string().min(1)).min(1),
    sub_questions: z.array(z.string().min(1)).min(3).max(5),
    expected_surprise: z.string().min(1),
    target_duration_min: z.number().min(8).max(30),
    target_duration_max: z.number().min(8).max(30),
    learning_expressions: z.array(z.string().min(1)).min(1),
    cultural_notes: z.array(z.string()).default([]),
  })
  .passthrough();

export type Brief = z.infer<typeof briefSchema>;
