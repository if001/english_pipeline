import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import type { Config } from "../config.js";
import { readJson } from "../util/json.js";
import { episodeDir } from "../util/paths.js";

interface BackgroundAsset {
  asset_id: string;
  mood: string;
  path: string;
}

function selectBackground(mood: string, backgroundPath?: string): string {
  if (backgroundPath) return path.resolve(backgroundPath);
  const catalogPath = path.resolve("assets/background/catalog.json");
  if (fs.existsSync(catalogPath)) {
    const catalog = readJson<BackgroundAsset[]>(catalogPath);
    const asset = catalog.find((item) => item.mood === mood);
    if (asset) return path.resolve(asset.path);
  }
  const fallback = path.resolve("assets/background/placeholders/curious.png");
  if (!fs.existsSync(fallback)) throw new Error("no background image available");
  return fallback;
}

export interface RenderResult {
  videoPath: string;
  backgroundPath: string;
  probe: unknown;
}

export function renderVideo(
  config: Config,
  episodeId: string,
  options: { mood: string; backgroundPath?: string },
): RenderResult {
  const dir = episodeDir(config, episodeId);
  const audioPath = path.join(dir, "05_audio", "audio_master.wav");
  const assPath = path.join(dir, "06_subtitles", "bilingual.ass");
  const videoDir = path.join(dir, "07_video");
  const videoPath = path.join(videoDir, "final.mp4");
  fs.mkdirSync(videoDir, { recursive: true });
  const background = selectBackground(options.mood, options.backgroundPath);
  const subtitleFilter = `subtitles=${assPath.replaceAll("\\", "\\\\").replaceAll(":", "\\:")}`;
  try {
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-loop",
        "1",
        "-i",
        background,
        "-i",
        audioPath,
        "-vf",
        `scale=1920:1080,format=yuv420p,${subtitleFilter}`,
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-crf",
        "22",
        "-r",
        "30",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-shortest",
        "-movflags",
        "+faststart",
        videoPath,
      ],
      { stdio: ["ignore", "ignore", "pipe"] },
    );
  } catch (error) {
    const stderr = (error as { stderr?: Buffer }).stderr?.toString() ?? String(error);
    throw new Error(`ffmpeg render failed: ${stderr}`);
  }
  const probe = JSON.parse(
    execFileSync(
      "ffprobe",
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels",
        "-of",
        "json",
        videoPath,
      ],
      { encoding: "utf-8" },
    ),
  );
  return { videoPath, backgroundPath: background, probe };
}
