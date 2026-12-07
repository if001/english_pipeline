import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { Config } from "../config.js";
import type { Script } from "../schemas/script.js";
import { writeJson } from "../util/json.js";
import { episodeDir } from "../util/paths.js";
import { readPcm16Wav, wavDurationSec } from "./wav.js";
import { TtsClient } from "./ttsClient.js";

export interface UtteranceAudio {
  utterance_id: string;
  speaker: string;
  voice: string;
  path: string;
  duration_sec: number;
  sample_rate: number;
}

export interface SynthesizeOptions {
  ttsUrl: string;
  speed: number;
}

export async function synthesizeUtterances(
  config: Config,
  episodeId: string,
  script: Script,
  options: SynthesizeOptions,
): Promise<UtteranceAudio[]> {
  const client = new TtsClient(options.ttsUrl);
  const health = await client.health();
  const cacheDir = path.join(config.dataDir, "cache", "tts");
  const episodeAudioDir = path.join(episodeDir(config, episodeId), "05_audio");
  fs.mkdirSync(cacheDir, { recursive: true });
  fs.mkdirSync(episodeAudioDir, { recursive: true });

  const results: UtteranceAudio[] = [];
  for (const utterance of script.utterances) {
    const voice = utterance.speaker;
    const key = crypto
      .createHash("sha256")
      .update(`${health.backend}:${health.model}:${voice}:${options.speed}:${utterance.text_en}`)
      .digest("hex");
    const cachePath = path.join(cacheDir, `${key}.wav`);
    const episodePath = path.join(episodeAudioDir, `${utterance.utterance_id}.wav`);

    if (!fs.existsSync(cachePath)) {
      const result = await client.synthesize({
        text: utterance.text_en,
        voice,
        speed: options.speed,
      });
      fs.writeFileSync(cachePath, result.audio);
    }
    fs.copyFileSync(cachePath, episodePath);
    const wav = readPcm16Wav(episodePath);
    results.push({
      utterance_id: utterance.utterance_id,
      speaker: utterance.speaker,
      voice,
      path: episodePath,
      duration_sec: wavDurationSec(wav),
      sample_rate: wav.sampleRate,
    });
  }

  writeJson(path.join(episodeAudioDir, "utterances.json"), {
    schema_version: 1,
    backend: health.backend,
    model: health.model,
    speed: options.speed,
    utterances: results,
  });
  return results;
}
