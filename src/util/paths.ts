import fs from "node:fs";
import path from "node:path";
import type { Config } from "../config.js";

export const STEP_PATHS = {
  brief: "01_brief/brief.json",
  dossier: "02_research/dossier.json",
  plot: "03_plot/plot.json",
  script: "04_script/script.json",
  spec: "spec.json",
  validation: "validation.json",
  renderPlan: "08_metadata/render-plan.json",
} as const;

export type StepName = keyof typeof STEP_PATHS;

export function episodeDir(config: Config, episodeId: string): string {
  return path.join(config.dataDir, "episodes", episodeId);
}

export function artifactPath(config: Config, episodeId: string, step: StepName): string {
  return path.join(episodeDir(config, episodeId), STEP_PATHS[step]);
}

export function ensureEpisodeDirs(config: Config, episodeId: string): void {
  const base = episodeDir(config, episodeId);
  for (const dir of [
    "01_brief",
    "02_research",
    "03_plot",
    "04_script",
    "05_audio",
    "06_subtitles",
    "07_video",
    "08_metadata",
  ]) {
    fs.mkdirSync(path.join(base, dir), { recursive: true });
  }
}
