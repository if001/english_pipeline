import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import type { Config } from "../config.js";
import { readJson } from "../util/json.js";
import { episodeDir } from "../util/paths.js";
import type { Timeline } from "./timeline.js";

export interface BgmAsset {
  asset_id: string;
  title: string;
  artist: string;
  path: string;
  mood: string;
  license: string;
  attribution: string;
}

export interface AudioMixResult {
  audioPath: string;
  bgm?: BgmAsset;
}

function selectBgm(mood: string, bgmId?: string): BgmAsset | undefined {
  const catalogPath = path.resolve("assets/bgm/catalog.json");
  if (!fs.existsSync(catalogPath)) return undefined;
  const catalog = readJson<BgmAsset[]>(catalogPath);
  if (bgmId) return catalog.find((asset) => asset.asset_id === bgmId);
  return catalog.find((asset) => asset.mood === mood) ?? catalog[0];
}

export function mixAudio(
  config: Config,
  episodeId: string,
  timeline: Timeline,
  options: { mood: string; bgmId?: string },
): AudioMixResult {
  const audioDir = path.join(episodeDir(config, episodeId), "05_audio");
  const voicePath = path.join(audioDir, "voice.wav");
  const outputPath = path.join(audioDir, "audio_master.wav");
  const bgm = selectBgm(options.mood, options.bgmId);
  const duration = timeline.total_duration_sec.toFixed(3);

  if (!bgm) {
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-i",
        voicePath,
        "-af",
        "loudnorm=I=-16:TP=-1.5:LRA=11",
        "-t",
        duration,
        "-ar",
        "48000",
        "-ac",
        "2",
        outputPath,
      ],
      { stdio: ["ignore", "ignore", "pipe"] },
    );
    return { audioPath: outputPath };
  }

  const fadeOutStart = Math.max(0, timeline.total_duration_sec - 3).toFixed(3);
  const filter = [
    `[1:a]volume=0.18,afade=t=in:st=0:d=3,afade=t=out:st=${fadeOutStart}:d=3[bgm]`,
    `[0:a][bgm]amix=inputs=2:duration=first:dropout_transition=0,loudnorm=I=-16:TP=-1.5:LRA=11[out]`,
  ].join(";");
  try {
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-i",
        voicePath,
        "-stream_loop",
        "-1",
        "-i",
        path.resolve(bgm.path),
        "-filter_complex",
        filter,
        "-map",
        "[out]",
        "-t",
        duration,
        "-ar",
        "48000",
        "-ac",
        "2",
        outputPath,
      ],
      { stdio: ["ignore", "ignore", "pipe"] },
    );
  } catch (error) {
    const stderr = (error as { stderr?: Buffer }).stderr?.toString() ?? String(error);
    throw new Error(`ffmpeg audio mix failed: ${stderr}`);
  }
  return { audioPath: outputPath, bgm };
}
