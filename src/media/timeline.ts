import fs from "node:fs";
import path from "node:path";
import type { Config } from "../config.js";
import type { Script } from "../schemas/script.js";
import { writeJson } from "../util/json.js";
import { episodeDir } from "../util/paths.js";
import type { UtteranceAudio } from "./ttsStep.js";
import {
  readPcm16Wav,
  silencePcm16,
  writePcm16Wav,
} from "./wav.js";

export interface TimelineEntry {
  utterance_id: string;
  speaker: string;
  voice: string;
  start_sec: number;
  end_sec: number;
  duration_sec: number;
  audio_path: string;
  text_en: string;
  text_ja: string;
}

export interface Timeline {
  schema_version: 1;
  episode_id: string;
  total_duration_sec: number;
  sample_rate: number;
  entries: TimelineEntry[];
}

export function buildTimeline(
  episodeId: string,
  script: Script,
  audios: UtteranceAudio[],
): Timeline {
  if (audios.length !== script.utterances.length) {
    throw new Error("script and audio counts do not match");
  }
  const sampleRate = audios[0]?.sample_rate;
  if (sampleRate === undefined) throw new Error("no audio");
  let cursor = 0;
  let previousSpeaker: string | undefined;
  const entries: TimelineEntry[] = [];
  for (let index = 0; index < script.utterances.length; index += 1) {
    const utterance = script.utterances[index]!;
    const audio = audios[index]!;
    if (audio.sample_rate !== sampleRate) {
      throw new Error("all utterance audio must have the same sample rate");
    }
    const gap = index === 0 ? 0 : utterance.speaker === previousSpeaker ? 0.2 : 0.45;
    const start = cursor + gap;
    const end = start + audio.duration_sec;
    entries.push({
      utterance_id: utterance.utterance_id,
      speaker: utterance.speaker,
      voice: audio.voice,
      start_sec: Number(start.toFixed(3)),
      end_sec: Number(end.toFixed(3)),
      duration_sec: Number(audio.duration_sec.toFixed(3)),
      audio_path: audio.path,
      text_en: utterance.text_en,
      text_ja: utterance.text_ja,
    });
    cursor = end;
    previousSpeaker = utterance.speaker;
  }
  return {
    schema_version: 1,
    episode_id: episodeId,
    total_duration_sec: Number((cursor + 0.5).toFixed(3)),
    sample_rate: sampleRate,
    entries,
  };
}

export function assembleVoiceWav(
  config: Config,
  episodeId: string,
  timeline: Timeline,
): string {
  const parts: Buffer[] = [];
  let previousEnd = 0;
  for (const entry of timeline.entries) {
    const gap = Math.max(0, entry.start_sec - previousEnd);
    parts.push(silencePcm16(timeline.sample_rate, gap));
    const wav = readPcm16Wav(entry.audio_path);
    if (wav.channels !== 1) throw new Error(`expected mono audio: ${entry.audio_path}`);
    parts.push(wav.samples);
    previousEnd = entry.end_sec;
    void config;
  }
  const tail = Math.max(0, timeline.total_duration_sec - previousEnd);
  parts.push(silencePcm16(timeline.sample_rate, tail));
  const outputPath = path.join(episodeDir(config, episodeId), "05_audio", "voice.wav");
  writePcm16Wav(outputPath, {
    sampleRate: timeline.sample_rate,
    channels: 1,
    samples: Buffer.concat(parts),
  });
  return outputPath;
}

export function writeTimeline(config: Config, episodeId: string, timeline: Timeline): string {
  const outputPath = path.join(episodeDir(config, episodeId), "05_audio", "timeline.json");
  writeJson(outputPath, timeline);
  return outputPath;
}
