"""Local TTS server for the English pipeline.

The server exposes a small HTTP API so the TypeScript media pipeline can
synthesize utterance audio without depending on a specific TTS library.

Backends:
- kokoro: Kokoro-82M (default, GPU or CPU)
- dummy:  a sine-wave generator for tests and health checks
"""

from __future__ import annotations

import base64
import io
import logging
import math
import os
import struct
import wave
from contextlib import asynccontextmanager
from typing import Protocol

import uvicorn
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("tts_server")


class SynthesizeRequest(BaseModel):
    text: str = Field(min_length=1, max_length=4000)
    voice: str = Field(default="host_a")
    speed: float = Field(default=1.0, ge=0.5, le=2.0)
    seed: int | None = None


class SynthesizeResponse(BaseModel):
    audio_base64: str
    format: str = "wav"
    sample_rate: int
    duration_sec: float
    voice: str
    backend: str


class VoiceInfo(BaseModel):
    id: str
    name: str
    description: str | None = None


class HealthResponse(BaseModel):
    ok: bool
    backend: str
    model: str
    device: str
    sample_rate: int
    voices: list[VoiceInfo]


class TTSEngine(Protocol):
    name: str
    model_name: str
    device: str
    sample_rate: int

    def voices(self) -> list[VoiceInfo]: ...

    def synthesize(
        self,
        text: str,
        voice: str,
        speed: float,
        seed: int | None,
    ) -> tuple[bytes, float, str]: ...


class DummyEngine:
    """A deterministic tone generator, useful for tests without a model."""

    name = "dummy"
    model_name = "tone-generator"
    device = "cpu"
    sample_rate = 24_000

    def voices(self) -> list[VoiceInfo]:
        return [
            VoiceInfo(id="host_a", name="tone_a", description="Dummy host A"),
            VoiceInfo(id="host_b", name="tone_b", description="Dummy host B"),
        ]

    def synthesize(
        self,
        text: str,
        voice: str,
        speed: float,
        seed: int | None,
    ) -> tuple[bytes, float, str]:
        duration = max(0.5, min(10.0, len(text.split()) / 2.5 / speed))
        frames = int(self.sample_rate * duration)
        buffer = io.BytesIO()
        with wave.open(buffer, "wb") as wav:
            wav.setnchannels(1)
            wav.setsampwidth(2)
            wav.setframerate(self.sample_rate)
            payload = bytearray()
            for index in range(frames):
                sample = int(
                    0.1 * 32767 * math.sin(2 * math.pi * 440 * index / self.sample_rate)
                )
                payload += struct.pack("<h", sample)
            wav.writeframes(bytes(payload))
        return buffer.getvalue(), duration, voice


class KokoroEngine:
    """Kokoro-82M via the `kokoro` package."""

    name = "kokoro"
    sample_rate = 24_000

    def __init__(self) -> None:
        import inspect

        import torch
        from kokoro import KPipeline

        self._torch = torch
        self.device = os.getenv("TTS_DEVICE") or (
            "cuda" if torch.cuda.is_available() else "cpu"
        )
        self.model_name = os.getenv("KOKORO_REPO", "hexgrad/Kokoro-82M")
        self.voice_map = {
            "host_a": os.getenv("HOST_A_VOICE", "af_heart"),
            "host_b": os.getenv("HOST_B_VOICE", "am_michael"),
        }
        parameters = inspect.signature(KPipeline).parameters
        kwargs: dict[str, object] = {
            "lang_code": os.getenv("KOKORO_LANG", "a"),
        }
        if "repo_id" in parameters:
            kwargs["repo_id"] = self.model_name
        if "device" in parameters:
            kwargs["device"] = self.device
        self.pipeline = KPipeline(**kwargs)
        logger.info(
            "Kokoro loaded: model=%s device=%s voices=%s",
            self.model_name,
            self.device,
            self.voice_map,
        )

    def voices(self) -> list[VoiceInfo]:
        return [
            VoiceInfo(id="host_a", name=self.voice_map["host_a"], description="Host A"),
            VoiceInfo(id="host_b", name=self.voice_map["host_b"], description="Host B"),
        ]

    def synthesize(
        self,
        text: str,
        voice: str,
        speed: float,
        seed: int | None,
    ) -> tuple[bytes, float, str]:
        import numpy as np
        import soundfile as sf

        voice_id = self.voice_map.get(voice, voice)
        if seed is not None:
            self._torch.manual_seed(seed)
        chunks = []
        for _graphemes, _phonemes, audio in self.pipeline(
            text,
            voice=voice_id,
            speed=speed,
        ):
            chunks.append(audio)
        if not chunks:
            raise RuntimeError("Kokoro returned no audio")
        audio = self._torch.cat(chunks) if len(chunks) > 1 else chunks[0]
        samples = audio.detach().cpu().numpy().astype("float32")
        samples = np.clip(samples, -1.0, 1.0)
        buffer = io.BytesIO()
        sf.write(buffer, samples, self.sample_rate, format="WAV", subtype="PCM_16")
        duration = float(len(samples)) / self.sample_rate
        return buffer.getvalue(), duration, voice_id


def create_engine() -> TTSEngine:
    backend = os.getenv("TTS_BACKEND", "kokoro").lower()
    if backend == "dummy":
        logger.info("Using DummyEngine")
        return DummyEngine()
    if backend == "kokoro":
        logger.info("Using KokoroEngine")
        return KokoroEngine()
    raise RuntimeError(f"unknown TTS_BACKEND: {backend}")


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.engine = create_engine()
    yield


app = FastAPI(title="English Pipeline TTS Server", version="0.1.0", lifespan=lifespan)


def get_engine() -> TTSEngine:
    engine = getattr(app.state, "engine", None)
    if engine is None:
        raise HTTPException(status_code=503, detail="TTS engine is not ready")
    return engine


@app.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    engine = get_engine()
    return HealthResponse(
        ok=True,
        backend=engine.name,
        model=engine.model_name,
        device=engine.device,
        sample_rate=engine.sample_rate,
        voices=engine.voices(),
    )


@app.get("/voices", response_model=list[VoiceInfo])
def voices() -> list[VoiceInfo]:
    return get_engine().voices()


@app.post("/synthesize", response_model=SynthesizeResponse)
def synthesize(request: SynthesizeRequest) -> SynthesizeResponse:
    engine = get_engine()
    try:
        audio, duration, resolved_voice = engine.synthesize(
            request.text,
            request.voice,
            request.speed,
            request.seed,
        )
    except Exception as error:  # noqa: BLE001 - return the underlying message
        logger.exception("synthesis failed")
        raise HTTPException(status_code=500, detail=str(error)) from error
    return SynthesizeResponse(
        audio_base64=base64.b64encode(audio).decode("ascii"),
        sample_rate=engine.sample_rate,
        duration_sec=duration,
        voice=resolved_voice,
        backend=engine.name,
    )


if __name__ == "__main__":
    uvicorn.run(
        "tts_server:app",
        host=os.getenv("TTS_HOST", "127.0.0.1"),
        port=int(os.getenv("TTS_PORT", "8000")),
        log_level="info",
    )
