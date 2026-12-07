# メディア生成の手動テスト

## 目的

`episode:run` が音声、字幕、BGM、MP4を生成し、公開可能な最低条件を満たすことを確認する。

## 準備

1. TTSサーバーを起動する。

```bash
cd server
source .venv/bin/activate
TTS_BACKEND=kokoro uvicorn tts_server:app --host 0.0.0.0 --port 8000
```

2. ヘルスチェックを確認する。

```bash
npm run tts:health -- --url http://127.0.0.1:8000
```

## 実行

```bash
npm run episode:run -- --episode <episode_id> --tts-url http://127.0.0.1:8000 --speed 0.95
```

## 確認項目

### 音声

- [ ] `05_audio/voice.wav` が生成されている。
- [ ] `05_audio/timeline.json` の発話順と間が台本と合っている。
- [ ] `05_audio/audio_master.wav` のラウドネスが-16 LUFS ±1以内。
- [ ] BGMが音声より12dB以上小さい。
- [ ] クリッピングがない。

### 字幕

- [ ] `06_subtitles/bilingual.ass` に英語と日本語がある。
- [ ] 日本語フォントが表示される。
- [ ] 字幕が音声と0.3秒以内で同期している。
- [ ] 英語42文字、日本語20文字を目安に収まっている。
- [ ] 字幕が画面の安全領域内にある。

### 映像

- [ ] `07_video/final.mp4` が生成されている。
- [ ] 1920x1080、30fps、H.264、AACである。
- [ ] 映像と音声の長さが一致している。
- [ ] 実尺が8分以上30分以下である。
- [ ] 背景と字幕のコントラストが十分である。

### 素材

- [ ] BGMのクレジットが `08_metadata/render-result.json` にある。
- [ ] BGMと背景のライセンスが確認できる。
- [ ] 同じBGMを短期間に繰り返していない。

## 記録

- 実行日:
- エピソードID:
- TTSモデル:
- 声:
- 実尺:
- ラウドネス:
- 映像仕様:
- 気づいた点:
