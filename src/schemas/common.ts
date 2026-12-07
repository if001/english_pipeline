import { z } from "zod";

export const SCHEMA_VERSION = 1;

export const schemaVersion = z.literal(SCHEMA_VERSION);

export const speakerSchema = z.enum(["host_a", "host_b"]);

export const confidenceSchema = z.enum(["high", "medium", "low"]);

export const sourceTypeSchema = z.enum([
  "wikipedia",
  "news",
  "official",
  "academic",
  "museum",
  "government",
  "other",
]);

export const utteranceFunctionSchema = z.enum([
  "question",
  "explanation",
  "example",
  "backchannel",
  "summary",
]);

export const beatPurposeSchema = z.enum([
  "intro",
  "background",
  "example",
  "surprise",
  "summary",
]);

export type SourceType = z.infer<typeof sourceTypeSchema>;

export const conversationMoveSchema = z.enum([
  "open",
  "wonder",
  "probe",
  "reveal",
  "react",
  "connect",
  "contrast",
  "callback",
  "close",
]);

export type ConversationMove = z.infer<typeof conversationMoveSchema>;
