import { z } from "zod";
import { confidenceSchema, schemaVersion, sourceTypeSchema } from "./common.js";

export const claimSchema = z
  .object({
    claim_id: z.string().min(1),
    text: z.string().min(1),
    source_url: z.string().url(),
    domain: z.string().min(1),
    source_type: sourceTypeSchema,
    quote: z.string().optional(),
    supporting_urls: z.array(z.string().url()).default([]),
    confidence: confidenceSchema,
    date: z.string().optional(),
    region: z.string().optional(),
  })
  .passthrough();

export const dossierSchema = z
  .object({
    schema_version: schemaVersion.default(1),
    dossier_id: z.string().min(1),
    research_plan: z.record(z.string(), z.unknown()).default({}),
    claims: z.array(claimSchema).min(1),
    examples: z.array(z.string()).default([]),
    numbers: z.array(z.record(z.string(), z.unknown())).default([]),
    counterpoints: z.array(z.string()).default([]),
    uncertainties: z.array(z.string()).default([]),
    cultural_notes: z.array(z.string()).default([]),
  })
  .passthrough();

export type Claim = z.infer<typeof claimSchema>;
export type Dossier = z.infer<typeof dossierSchema>;
