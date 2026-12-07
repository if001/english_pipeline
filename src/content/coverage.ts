import type { DatabaseSync } from "node:sqlite";
import { getCoverage } from "../db/repositories.js";

export function buildCoverage(db: DatabaseSync) {
  return getCoverage(db);
}
