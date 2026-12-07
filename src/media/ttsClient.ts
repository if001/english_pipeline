export interface TtsVoice {
  id: string;
  name: string;
  description?: string;
}

export interface TtsHealth {
  ok: boolean;
  backend: string;
  model: string;
  device: string;
  sample_rate: number;
  voices: TtsVoice[];
}

export interface TtsSynthesizeInput {
  text: string;
  voice: string;
  speed?: number;
  seed?: number;
}

export interface TtsSynthesizeResult {
  audio: Buffer;
  sampleRate: number;
  durationSec: number;
  voice: string;
  backend: string;
}

interface SynthesizeResponse {
  audio_base64: string;
  format: string;
  sample_rate: number;
  duration_sec: number;
  voice: string;
  backend: string;
}

export class TtsClient {
  private readonly baseUrl: string;

  constructor(baseUrl = process.env.TTS_URL ?? "http://127.0.0.1:8000") {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, init);
    if (!response.ok) {
      const body = await response.text();
      throw new Error(`TTS request failed (${response.status}): ${body}`);
    }
    return (await response.json()) as T;
  }

  async health(): Promise<TtsHealth> {
    return this.request<TtsHealth>("/health");
  }

  async voices(): Promise<TtsVoice[]> {
    return this.request<TtsVoice[]>("/voices");
  }

  async synthesize(input: TtsSynthesizeInput): Promise<TtsSynthesizeResult> {
    const data = await this.request<SynthesizeResponse>("/synthesize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: input.text,
        voice: input.voice,
        speed: input.speed ?? 1.0,
        seed: input.seed,
      }),
    });
    return {
      audio: Buffer.from(data.audio_base64, "base64"),
      sampleRate: data.sample_rate,
      durationSec: data.duration_sec,
      voice: data.voice,
      backend: data.backend,
    };
  }
}
