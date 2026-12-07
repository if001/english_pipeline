# TTS Server

英語パイプライン用のローカルTTSサーバー。台本の発話をWAVに変換し、TypeScriptのメディアパイプラインへ返す。

## 構成

- `tts_server.py`: FastAPIのサーバー本体
- `KokoroEngine`: Kokoro-82Mによる音声生成
- `DummyEngine`: モデルなしでAPIを試すためのテスト用エンジン
- `requirements-server.txt`: サーバーとテストの依存関係
- `requirements-kokoro.txt`: Kokoroと音声処理の依存関係

## 必要なもの

- Python 3.11
- FFmpeg（音声の再サンプリングと結合に使う）
- `espeak-ng`（Kokoroの音素化に必要）
- NVIDIA GTX 1070（8GB）を想定
- CUDA対応のPyTorch

## セットアップ

```bash
cd server
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-server.txt

# GTX 1070ではCUDA 11.8のPyTorchを使う
pip install torch --index-url https://download.pytorch.org/whl/cu118
pip install -r requirements-kokoro.txt

sudo apt install espeak-ng
```

## 起動

```bash
cd server
source .venv/bin/activate
cp .env.example .env

set -a
source .env
set +a

uvicorn tts_server:app --host 0.0.0.0 --port 8000
```

`python tts_server.py` でも起動できる。

## 環境変数

| 変数 | 既定値 | 内容 |
| --- | --- | --- |
| `TTS_BACKEND` | `kokoro` | `kokoro` または `dummy` |
| `TTS_DEVICE` | 自動 | `cuda` または `cpu` |
| `TTS_HOST` | `127.0.0.1` | 待ち受けホスト |
| `TTS_PORT` | `8000` | 待ち受けポート |
| `KOKORO_REPO` | `hexgrad/Kokoro-82M` | モデルのリポジトリ |
| `KOKORO_LANG` | `a` | アメリカ英語 |
| `HOST_A_VOICE` | `af_heart` | ホストAの声 |
| `HOST_B_VOICE` | `am_michael` | ホストBの声 |

## API

### `GET /health`

```json
{
  "ok": true,
  "backend": "kokoro",
  "model": "hexgrad/Kokoro-82M",
  "device": "cuda",
  "sample_rate": 24000,
  "voices": [
    {"id": "host_a", "name": "af_heart", "description": "Host A"},
    {"id": "host_b", "name": "am_michael", "description": "Host B"}
  ]
}
```

### `GET /voices`

利用できる声の一覧を返す。

### `POST /synthesize`

```json
{
  "text": "Imagine a table covered with small plates.",
  "voice": "host_a",
  "speed": 0.95,
  "seed": 42
}
```

レスポンス:

```json
{
  "audio_base64": "...",
  "format": "wav",
  "sample_rate": 24000,
  "duration_sec": 3.2,
  "voice": "af_heart",
  "backend": "kokoro"
}
```

WAVは24kHz、16bit、モノラル。メディアパイプライン側で48kHzへ再サンプリングする。

## テスト用のダミー起動

モデルを入れずにAPIを確認できる。

```bash
cd server
source .venv/bin/activate
pip install -r requirements-server.txt
TTS_BACKEND=dummy uvicorn tts_server:app --port 8000
```

## テスト

```bash
cd server
source .venv/bin/activate
pytest -q test_server.py
```

## モデルの差し替え

`TTSEngine` と同じ `voices()` と `synthesize()` を実装し、`create_engine()` に追加する。Kokoroの品質が不足する場合は、ChatterboxやDiaなどを別エンジンとして追加できる。

## GTX 1070の注意点

- VRAMは8GB。Kokoro-82Mは小さいため動かしやすい。モデルは初回起動時にHugging Faceから取得する。
- CUDA 11.8のPyTorchを使う。
- `torch.cuda.is_available()` が `True` になることを確認する。
- 複数リクエストを同時に処理するとVRAMが不足する可能性がある。サーバーは逐次処理を前提にする。

## 制限

- Kokoroは単語タイムスタンプを返さない。字幕同期は強制アライメントで行う。
- 声の品質はモデルと話速に依存する。最初に数発話を生成して確認する。
- サーバーに認証はない。ローカルネットワーク内だけで使う。
