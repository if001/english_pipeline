import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { Script } from "../../src/schemas/script.js";
import { buildSubtitleCues } from "../../src/media/subtitles.js";
import { buildTimeline } from "../../src/media/timeline.js";
import {
  readPcm16Wav,
  silencePcm16,
  wavDurationSec,
  writePcm16Wav,
} from "../../src/media/wav.js";

const tempFiles: string[] = [];

afterEach(() => {
  for (const file of tempFiles.splice(0)) {
    fs.rmSync(file, { force: true });
  }
});

function sampleScript(): Script {
  return {
    schema_version: 1,
    script_id: "script_test",
    language_profile_id: "b1",
    utterances: [
      {
        utterance_id: "u1",
        speaker: "host_a",
        text_en: "One sentence. Two sentences.",
        text_ja: "一つ目です。二つ目です。",
        function: "explanation",
        move: "reveal",
        target_expressions: ["spread"],
        estimated_duration_sec: 5,
      },
      {
        utterance_id: "u2",
        speaker: "host_b",
        text_en: "A short reply.",
        text_ja: "短い返事です。",
        function: "summary",
        move: "close",
        target_expressions: [],
        estimated_duration_sec: 5,
      },
    ],
    total_duration_sec: 10,
  };
}

describe("media helpers", () => {
  it("FR-M-5: writes and reads PCM16 WAV audio", () => {
    const file = path.join("data", "test-wav.tmp.wav");
    tempFiles.push(file);
    const samples = Buffer.alloc(12_000 * 2);
    writePcm16Wav(file, { sampleRate: 24_000, channels: 1, samples });
    const wav = readPcm16Wav(file);
    expect(wav.sampleRate).toBe(24_000);
    expect(wav.channels).toBe(1);
    expect(wavDurationSec(wav)).toBeCloseTo(0.5, 3);
    expect(silencePcm16(24_000, 0.25).length).toBe(12_000);
  });

  it("FR-M-6: builds a timeline with speaker gaps", () => {
    const timeline = buildTimeline("ep_test", sampleScript(), [
      {
        utterance_id: "u1",
        speaker: "host_a",
        voice: "host_a",
        path: "u1.wav",
        duration_sec: 5,
        sample_rate: 24_000,
      },
      {
        utterance_id: "u2",
        speaker: "host_b",
        voice: "host_b",
        path: "u2.wav",
        duration_sec: 5,
        sample_rate: 24_000,
      },
    ]);
    expect(timeline.entries[0]?.start_sec).toBe(0);
    expect(timeline.entries[0]?.end_sec).toBe(5);
    expect(timeline.entries[1]?.start_sec).toBe(5.45);
    expect(timeline.entries[1]?.end_sec).toBe(10.45);
    expect(timeline.total_duration_sec).toBe(10.95);
  });

  it("FR-M-4: splits an utterance into bilingual subtitle cues", () => {
    const cues = buildSubtitleCues({
      schema_version: 1,
      episode_id: "ep_test",
      total_duration_sec: 5,
      sample_rate: 24_000,
      entries: [
        {
          utterance_id: "u1",
          speaker: "host_a",
          voice: "host_a",
          start_sec: 0,
          end_sec: 5,
          duration_sec: 5,
          audio_path: "u1.wav",
          text_en: "One sentence. Two sentences.",
          text_ja: "一つ目です。二つ目です。",
        },
      ],
    });
    expect(cues).toHaveLength(2);
    expect(cues[0]?.text_en).toBe("One sentence.");
    expect(cues[0]?.text_ja).toBe("一つ目です。");
    expect(cues[1]?.start_sec).toBeGreaterThanOrEqual(cues[0]!.end_sec);
    expect(cues[1]?.end_sec).toBeLessThanOrEqual(5);
  });
});
