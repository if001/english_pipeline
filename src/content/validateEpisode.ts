import fs from "node:fs";
import type { Config } from "../config.js";
import { artifactPath, STEP_PATHS, type StepName } from "../util/paths.js";
import { readJson } from "../util/json.js";
import type { Brief } from "../schemas/brief.js";
import { validateBrief, validateDossier, validatePlot, validateScript, validateSpec } from "../validation/content.js";
import { addError, emptyResult, mergeResults, type ValidationResult } from "../validation/result.js";

export type ValidationStep = "brief" | "dossier" | "plot" | "script" | "spec" | "content" | "all";

function readIfExists<T>(filePath: string): T | undefined {
  if (!fs.existsSync(filePath)) return undefined;
  return readJson<T>(filePath);
}

export function validateEpisode(
  config: Config,
  episodeId: string,
  step: ValidationStep,
): ValidationResult {
  const results: ValidationResult[] = [];
  const brief = readIfExists<Brief>(artifactPath(config, episodeId, "brief"));

  const run = (name: Exclude<ValidationStep, "all" | "content">): ValidationResult => {
    const path = artifactPath(config, episodeId, name as StepName);
    if (!fs.existsSync(path)) {
      const result = emptyResult();
      addError(result, "missing_artifact", `${name} が見つかりません`, path);
      return result;
    }
    const data = readJson<unknown>(path);
    if (name === "brief") return validateBrief(data);
    if (name === "dossier") return validateDossier(data);
    if (name === "plot") return validatePlot(data, brief);
    if (name === "script") return validateScript(data, brief);
    return validateSpec(data, episodeId);
  };

  if (step === "all") {
    for (const name of ["brief", "dossier", "plot", "script", "spec"] as const) {
      results.push(run(name));
    }
  } else if (step === "content") {
    for (const name of ["brief", "dossier", "plot", "script"] as const) {
      results.push(run(name));
    }
  } else {
    results.push(run(step));
  }
  return mergeResults(...results);
}

export function artifactStepPath(config: Config, episodeId: string, step: StepName): string {
  return artifactPath(config, episodeId, step);
}

export { STEP_PATHS };
