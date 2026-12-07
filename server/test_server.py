import base64
import os

import pytest

os.environ["TTS_BACKEND"] = "dummy"

from fastapi.testclient import TestClient  # noqa: E402

from tts_server import app  # noqa: E402


@pytest.fixture()
def client():
    with TestClient(app) as test_client:
        yield test_client


def test_health(client: TestClient) -> None:
    response = client.get("/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["ok"] is True
    assert payload["backend"] == "dummy"
    assert len(payload["voices"]) == 2


def test_synthesize_returns_wav(client: TestClient) -> None:
    response = client.post(
        "/synthesize",
        json={"text": "Hello from the test server.", "voice": "host_a"},
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["format"] == "wav"
    assert payload["duration_sec"] > 0
    assert base64.b64decode(payload["audio_base64"]).startswith(b"RIFF")


def test_synthesize_rejects_empty_text(client: TestClient) -> None:
    response = client.post("/synthesize", json={"text": "", "voice": "host_a"})
    assert response.status_code == 422
