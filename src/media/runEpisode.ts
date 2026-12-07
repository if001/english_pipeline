import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";
import type { Config } from "../config.js";
import { validateEpisode } from "../content/validateEpisode.js";
import { getEpisode, recordArtifact, updateEpisode } from "../db/repositories.js";
import { readJson, writeJson } from "../util/json.js";
import { episodeDir } from "../util/paths.js";
import type { EpisodeSpec } from "../schemas/spec.js";
import type { Script } from "../schemas/script.js";
import { mixAudio } from "./audioMix.js";
import { renderVideo } from "./render.js";
import { buildSubtitleCues, writeSubtitles } from "./subtitles.js";
import { assembleVoiceWav, buildTimeline, writeTimeline } from "./timeline.js";
import { synthesizeUtterances } from "./ttsStep.js";

export interface RunEpisodeOptions {
  episodeId: string;
  ttsUrl: string;
  speed: number;
  bgmId?: string;
  backgroundPath?: string;
}

export interface RunEpisodeResult {
  ok: boolean;
  episodeId: string;
  paths: {
    voice: string;
    timeline: string;
    subtitles: string;
    audio: string;
    video: string;
  };
  bgm?: { asset_id: string; title: string; artist: string; license: string };
  probe: unknown;
  checks: {
    audio_duration_sec: number;
    video_duration_sec: number;
    width?: number;
    height?: number;
    fps?: string;
    audio_sample_rate?: string;
    audio_channels?: number;
    warnings: string[];
  };
  validation: ReturnType<typeof validateEpisode>;
}

function recordFile(
  db: DatabaseSync,
  episodeId: string,
  step: string,
  filePath: string,
): void {
  const hash = crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
  recordArtifact(db, {
    episodeId,
    step,
    path: filePath,
    hash,
    schemaVersion: 1,
  });
}

export async function runEpisode(
  config: Config,
  db: DatabaseSync,
  options: RunEpisodeOptions,
): Promise<RunEpisodeResult> {
  const validation = validateEpisode(config, options.episodeId, "all");
  if (!validation.ok) {
    throw new Error(`episode validation failed: ${JSON.stringify(validation.errors)}`);
  }
  const episode = getEpisode(db, options.episodeId);
  if (!episode) throw new Error(`episode not found: ${options.episodeId}`);
  const spec = readJson<EpisodeSpec>(
    path.join(episodeDir(config, options.episodeId), "spec.json"),
  );
  const script = readJson<Script>(
    path.join(episodeDir(config, options.episodeId), "04_script", "script.json"),
  );

  const audios = await synthesizeUtterances(config, options.episodeId, script, {
    ttsUrl: options.ttsUrl,
    speed: options.speed,
  });
  const timeline = buildTimeline(options.episodeId, script, audios);
  const voicePath = assembleVoiceWav(config, options.episodeId, timeline);
  const timelinePath = writeTimeline(config, options.episodeId, timeline);
  const cues = buildSubtitleCues(timeline);
  const subtitles = writeSubtitles(config, options.episodeId, cues);
  const mixed = mixAudio(config, options.episodeId, timeline, {
    mood: spec.mood,
    bgmId: options.bgmId,
  });
  const rendered = renderVideo(config, options.episodeId, {
    mood: spec.mood,
    backgroundPath: options.backgroundPath,
  });

  const probe = rendered.probe as {
    format?: { duration?: string };
    streams?: Array<Record<string, unknown>>;
  };
  const videoStream = probe.streams?.find((stream) => stream.codec_type === "video");
  const audioStream = probe.streams?.find((stream) => stream.codec_type === "audio");
  const videoDuration = Number(probe.format?.duration ?? 0);
  const warnings: string[] = [];
  if (videoDuration < 480) {
    warnings.push(
      `actual media duration is ${videoDuration.toFixed(1)}s; target is 8-30 minutes`,
    );
  }
  if (Math.abs(videoDuration - timeline.total_duration_sec) > 2) {
    warnings.push("video duration differs from the audio timeline by more than 2 seconds");
  }
  const result: RunEpisodeResult = {
    ok: true,
    episodeId: options.episodeId,
    paths: {
      voice: voicePath,
      timeline: timelinePath,
      subtitles: subtitles.assPath,
      audio: mixed.audioPath,
      video: rendered.videoPath,
    },
    bgm: mixed.bgm
      ? {
          asset_id: mixed.bgm.asset_id,
          title: mixed.bgm.title,
          artist: mixed.bgm.artist,
          license: mixed.bgm.license,
        }
      : undefined,
    probe: rendered.probe,
    checks: {
      audio_duration_sec: timeline.total_duration_sec,
      video_duration_sec: videoDuration,
      width: videoStream?.width as number | undefined,
      height: videoStream?.height as number | undefined,
      fps: videoStream?.r_frame_rate as string | undefined,
      audio_sample_rate: audioStream?.sample_rate as string | undefined,
      audio_channels: audioStream?.channels as number | undefined,
      warnings,
    },
    validation,
  };
  const resultPath = path.join(
    episodeDir(config, options.episodeId),
    "08_metadata",
    "render-result.json",
  );
  writeJson(resultPath, {
    schema_version: 1,
    ...result,
    bgm_attribution: mixed.bgm?.attribution,
  });

  recordFile(db, options.episodeId, "tts", voicePath);
  recordFile(db, options.episodeId, "timeline", timelinePath);
  recordFile(db, options.episodeId, "subtitles", subtitles.assPath);
  recordFile(db, options.episodeId, "audio_mix", mixed.audioPath);
  recordFile(db, options.episodeId, "video", rendered.videoPath);
  updateEpisode(db, options.episodeId, { status: "media_ready" });
  return result;
}
