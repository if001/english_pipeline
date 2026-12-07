import http from "node:http";
import { afterEach, describe, expect, it } from "vitest";
import { TtsClient } from "../../src/media/ttsClient.js";

let server: http.Server | undefined;

afterEach(async () => {
  if (!server) return;
  await new Promise<void>((resolve, reject) => {
    server?.close((error) => (error ? reject(error) : resolve()));
  });
  server = undefined;
});

async function startMockServer(): Promise<string> {
  server = http.createServer((request, response) => {
    if (request.url === "/health") {
      response.writeHead(200, { "Content-Type": "application/json" });
      response.end(
        JSON.stringify({
          ok: true,
          backend: "dummy",
          model: "tone-generator",
          device: "cpu",
          sample_rate: 24000,
          voices: [{ id: "host_a", name: "tone_a" }],
        }),
      );
      return;
    }
    if (request.url === "/synthesize" && request.method === "POST") {
      let body = "";
      request.on("data", (chunk) => {
        body += chunk;
      });
      request.on("end", () => {
        const parsed = JSON.parse(body) as { text: string };
        response.writeHead(200, { "Content-Type": "application/json" });
        response.end(
          JSON.stringify({
            audio_base64: Buffer.from("RIFFmock-wave").toString("base64"),
            format: "wav",
            sample_rate: 24000,
            duration_sec: 1.5,
            voice: "tone_a",
            backend: "dummy",
            received_text: parsed.text,
          }),
        );
      });
      return;
    }
    response.writeHead(404);
    response.end();
  });
  await new Promise<void>((resolve) => server?.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (address === null || typeof address === "string") {
    throw new Error("failed to bind mock server");
  }
  return `http://127.0.0.1:${address.port}`;
}

describe("TTS client", () => {
  it("FR-M-1: fetches health and synthesized audio from the server", async () => {
    const url = await startMockServer();
    const client = new TtsClient(url);
    const health = await client.health();
    expect(health.backend).toBe("dummy");
    expect(health.voices[0]?.id).toBe("host_a");

    const result = await client.synthesize({
      text: "Hello from the pipeline.",
      voice: "host_a",
    });
    expect(result.audio.toString()).toBe("RIFFmock-wave");
    expect(result.sampleRate).toBe(24000);
    expect(result.durationSec).toBe(1.5);
  });
});
