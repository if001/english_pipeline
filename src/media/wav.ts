import fs from "node:fs";

export interface Pcm16Wav {
  sampleRate: number;
  channels: number;
  samples: Buffer;
}

export function readPcm16Wav(filePath: string): Pcm16Wav {
  const buffer = fs.readFileSync(filePath);
  if (buffer.toString("ascii", 0, 4) !== "RIFF" || buffer.toString("ascii", 8, 12) !== "WAVE") {
    throw new Error(`not a WAV file: ${filePath}`);
  }
  let offset = 12;
  let sampleRate = 0;
  let channels = 0;
  let bitsPerSample = 0;
  let data: Buffer | undefined;
  while (offset + 8 <= buffer.length) {
    const chunkId = buffer.toString("ascii", offset, offset + 4);
    const chunkSize = buffer.readUInt32LE(offset + 4);
    const chunkStart = offset + 8;
    if (chunkId === "fmt ") {
      const audioFormat = buffer.readUInt16LE(chunkStart);
      channels = buffer.readUInt16LE(chunkStart + 2);
      sampleRate = buffer.readUInt32LE(chunkStart + 4);
      bitsPerSample = buffer.readUInt16LE(chunkStart + 14);
      if (audioFormat !== 1 || bitsPerSample !== 16) {
        throw new Error(`unsupported WAV format: ${filePath}`);
      }
    }
    if (chunkId === "data") {
      data = buffer.subarray(chunkStart, chunkStart + chunkSize);
    }
    offset = chunkStart + chunkSize + (chunkSize % 2);
  }
  if (!data) throw new Error(`WAV has no data chunk: ${filePath}`);
  return { sampleRate, channels, samples: data };
}

export function writePcm16Wav(filePath: string, wav: Pcm16Wav): void {
  const header = Buffer.alloc(44);
  const dataSize = wav.samples.length;
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(wav.channels, 22);
  header.writeUInt32LE(wav.sampleRate, 24);
  header.writeUInt32LE(wav.sampleRate * wav.channels * 2, 28);
  header.writeUInt16LE(wav.channels * 2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(dataSize, 40);
  fs.writeFileSync(filePath, Buffer.concat([header, wav.samples]));
}

export function silencePcm16(sampleRate: number, seconds: number, channels = 1): Buffer {
  const frameCount = Math.max(0, Math.round(sampleRate * seconds));
  return Buffer.alloc(frameCount * channels * 2);
}

export function wavDurationSec(wav: Pcm16Wav): number {
  return wav.samples.length / (wav.sampleRate * wav.channels * 2);
}
