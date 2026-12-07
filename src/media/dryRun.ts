import fs from "node:fs";
import type { Config } from "../config.js";
import path from "node:path";
import { artifactPath, episodeDir } from "../util/paths.js";
import { readJson, writeJson } from "../util/json.js";
import { validateEpisode } from "../content/validateEpisode.js";
import type { EpisodeSpec } from "../schemas/spec.js";
import type { Script } from "../schemas/script.js";

export interface RenderPlan {
  schema_version: 1;
  episode_id: string;
  status: "planned";
  inputs: { spec: string; script: string };
  steps: Array<{ step: string; status: "planned" | "skipped"; note: string }>;
  outputs: {
    audio_dir: string;
    subtitles_dir: string;
    video: string;
  };
  warnings: string[];
}

export function buildRenderPlan(
  config: Config,
  episodeId: string,
): { ok: boolean; plan?: RenderPlan; validation: ReturnType<typeof validateEpisode> } {
  const validation = validateEpisode(config, episodeId, "all");
  if (!validation.ok) return { ok: false, validation };

  const spec = readJson<EpisodeSpec>(artifactPath(config, episodeId, "spec"));
  const script = readJson<Script>(artifactPath(config, episodeId, "script"));
  const warnings: string[] = [];
  if (!fs.existsSync(artifactPath(config, episodeId, "script"))) {
    warnings.push("script.json がありません");
  }
  const plan: RenderPlan = {
    schema_version: 1,
    episode_id: episodeId,
    status: "planned",
    inputs: {
      spec: artifactPath(config, episodeId, "spec"),
      script: artifactPath(config, episodeId, "script"),
    },
    steps: [
      { step: "tts", status: "planned", note: "ローカルTTSは未設定" },
      { step: "subtitles", status: "planned", note: "台本から字幕を生成する" },
      { step: "audio_mix", status: "planned", note: "BGMと環境音をミックスする" },
      { step: "render", status: "planned", note: "Remotionは未設定" },
    ],
    outputs: {
      audio_dir: path.join(episodeDir(config, episodeId), "05_audio"),
      subtitles_dir: path.join(episodeDir(config, episodeId), "06_subtitles"),
      video: path.join(episodeDir(config, episodeId), "07_video/final.mp4"),
    },
    warnings: [
      ...warnings,
      `utterances: ${script.utterances.length}`,
      `target_duration: ${spec.target_duration_min}-${spec.target_duration_max} min`,
    ],
  };
  const planPath = artifactPath(config, episodeId, "renderPlan");
  writeJson(planPath, plan);
  return { ok: true, plan, validation };
}
