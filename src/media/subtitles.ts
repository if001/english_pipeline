import fs from "node:fs";
import path from "node:path";
import type { Config } from "../config.js";
import { writeJson } from "../util/json.js";
import { episodeDir } from "../util/paths.js";
import type { Timeline, TimelineEntry } from "./timeline.js";

export interface SubtitleCue {
  index: number;
  start_sec: number;
  end_sec: number;
  speaker: string;
  text_en: string;
  text_ja: string;
}

function splitEnglish(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function splitJapanese(text: string): string[] {
  return text
    .split(/(?<=[。！？])/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function wrapEnglish(text: string, maxChars = 42, maxLines = 2): string {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if (current.length === 0) {
      current = word;
    } else if (`${current} ${word}`.length <= maxChars) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  if (lines.length <= maxLines) return lines.join("\n");
  return `${lines.slice(0, maxLines - 1).join("\n")}\n${lines.slice(maxLines - 1).join(" ")}`;
}

function wrapJapanese(text: string, maxChars = 20, maxLines = 2): string {
  const lines: string[] = [];
  for (let index = 0; index < text.length; index += maxChars) {
    lines.push(text.slice(index, index + maxChars));
  }
  if (lines.length <= maxLines) return lines.join("\n");
  return `${lines.slice(0, maxLines - 1).join("\n")}\n${lines.slice(maxLines - 1).join("")}`;
}

function cuesForEntry(entry: TimelineEntry): SubtitleCue[] {
  const english = splitEnglish(entry.text_en);
  const japanese = splitJapanese(entry.text_ja);
  if (english.length === 0) {
    return [
      {
        index: 0,
        start_sec: entry.start_sec,
        end_sec: entry.end_sec,
        speaker: entry.speaker,
        text_en: entry.text_en,
        text_ja: entry.text_ja,
      },
    ];
  }
  if (english.length !== japanese.length) {
    return [
      {
        index: 0,
        start_sec: entry.start_sec,
        end_sec: entry.end_sec,
        speaker: entry.speaker,
        text_en: entry.text_en,
        text_ja: entry.text_ja,
      },
    ];
  }
  const weights = english.map((sentence) => Math.max(1, sentence.split(/\s+/).length));
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  let cursor = entry.start_sec;
  return english.map((sentence, index) => {
    const share = weights[index]! / totalWeight;
    const duration = Math.max(1.2, entry.duration_sec * share);
    const start = cursor;
    const end = Math.min(entry.end_sec, start + duration);
    cursor = end;
    return {
      index,
      start_sec: Number(start.toFixed(3)),
      end_sec: Number(end.toFixed(3)),
      speaker: entry.speaker,
      text_en: sentence,
      text_ja: japanese[index] ?? "",
    };
  });
}

export function buildSubtitleCues(timeline: Timeline): SubtitleCue[] {
  const cues = timeline.entries.flatMap((entry) => cuesForEntry(entry));
  return cues.map((cue, index) => ({ ...cue, index: index + 1 }));
}

function formatSrtTime(seconds: number): string {
  const ms = Math.round(seconds * 1000);
  const hours = Math.floor(ms / 3_600_000);
  const minutes = Math.floor((ms % 3_600_000) / 60_000);
  const secs = Math.floor((ms % 60_000) / 1000);
  const millis = ms % 1000;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")},${String(millis).padStart(3, "0")}`;
}

function formatAssTime(seconds: number): string {
  const cs = Math.round(seconds * 100);
  const hours = Math.floor(cs / 360_000);
  const minutes = Math.floor((cs % 360_000) / 6000);
  const secs = Math.floor((cs % 6000) / 100);
  const centis = cs % 100;
  return `${hours}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${String(centis).padStart(2, "0")}`;
}

function srtBlock(cue: SubtitleCue, english: boolean, japanese: boolean): string {
  const lines: string[] = [];
  if (english) lines.push(wrapEnglish(cue.text_en));
  if (japanese) lines.push(wrapJapanese(cue.text_ja));
  return `${cue.index}\n${formatSrtTime(cue.start_sec)} --> ${formatSrtTime(cue.end_sec)}\n${lines.join("\n")}\n`;
}

function assEscape(text: string): string {
  return text.replaceAll("\\", "\\\\").replaceAll("{", "｛").replaceAll("}", "｝").replaceAll("\n", "\\N");
}

function assDialogues(cues: SubtitleCue[]): string {
  return cues
    .flatMap((cue) => [
      `Dialogue: 0,${formatAssTime(cue.start_sec)},${formatAssTime(cue.end_sec)},English,,0,0,120,,${assEscape(wrapEnglish(cue.text_en))}`,
      `Dialogue: 1,${formatAssTime(cue.start_sec)},${formatAssTime(cue.end_sec)},Japanese,,0,0,45,,${assEscape(wrapJapanese(cue.text_ja))}`,
    ])
    .join("\n");
}

const ASS_HEADER = `[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: English,Noto Sans JP,44,&H00FFFFFF,&H000000FF,&H00101010,&H80000000,0,0,0,0,100,100,0,0,1,2,1,2,80,80,120,1
Style: Japanese,Noto Sans JP,34,&H00FFFFFF,&H000000FF,&H00101010,&H80000000,0,0,0,0,100,100,0,0,1,2,1,2,80,80,45,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

export function writeSubtitles(
  config: Config,
  episodeId: string,
  cues: SubtitleCue[],
): { assPath: string; srtPath: string; jsonPath: string } {
  const dir = path.join(episodeDir(config, episodeId), "06_subtitles");
  const assPath = path.join(dir, "bilingual.ass");
  const srtPath = path.join(dir, "bilingual.srt");
  const jsonPath = path.join(dir, "subtitles.json");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(assPath, `${ASS_HEADER}${assDialogues(cues)}\n`, "utf-8");
  fs.writeFileSync(srtPath, cues.map((cue) => srtBlock(cue, true, true)).join("\n"), "utf-8");
  fs.writeFileSync(
    path.join(dir, "en.srt"),
    cues.map((cue) => srtBlock(cue, true, false)).join("\n"),
    "utf-8",
  );
  fs.writeFileSync(
    path.join(dir, "ja.srt"),
    cues.map((cue) => srtBlock(cue, false, true)).join("\n"),
    "utf-8",
  );
  writeJson(jsonPath, { schema_version: 1, cues });
  return { assPath, srtPath, jsonPath };
}
