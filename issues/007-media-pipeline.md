---
created_at: 2026-12-07
status: done
type: feature
plan: [W-7]
requirements: [FR-M-1, FR-M-2, FR-M-3, FR-M-4, FR-M-5, FR-M-6, FR-M-7, FR-M-8, FR-M-9, FR-M-10, FR-P-1, FR-P-2, FR-P-3, FR-P-4, FR-P-5, FR-P-6, FR-P-7, FR-P-8, NFR-8, NFR-9, NFR-10, NFR-11]
requires: agent
---

# 007 メディア生成パイプライン

元計画：[IMPLEMENTATION_PLAN.md W-7](../docs/D2/IMPLEMENTATION_PLAN.md)

## Background

Episode Specificationと台本から、音声、字幕、BGM、MP4を生成する。TTSはGTX 1070のローカルサーバー、映像はFFmpegで作る。RemotionとYouTube公開は次段階に回す。

## Dependencies

- なし

## Scope

- Kokoroを第一候補にしたTTSサーバー
- TTSクライアントと発話音声のキャッシュ
- 発話間の間とタイムライン
- 英日字幕、SRT、ASS
- BGMの選択とミックス
- 背景画像、ASS字幕、音声からのMP4生成
- `episode:run` の実処理
- メディア出力の検査

## Out of scope

- GTX 1070でのKokoroの音質評価
- 強制アライメント
- Remotion
- YouTubeアップロード

## Implementation notes

- TTSサーバーは `server/tts_server.py` に置く。
- `TTS_BACKEND=kokoro` と `TTS_BACKEND=dummy` を切り替えられる。
- 音声は24kHzで返し、ミックス時に48kHzへ変換する。
- BGMは `assets/bgm/catalog.json` からムードで選ぶ。
- 背景は `assets/background/catalog.json` から選ぶ。
- 字幕は発話内の文単位に分割し、英語と日本語を対応させる。
- MP4は1920x1080、30fps、H.264、AAC。
- `08_metadata/render-result.json` に結果、BGM、FFprobeの情報、警告を保存する。

## Acceptance criteria

- [x] AC-5：1920x1080のMP4を出力できる
- [x] AC-10：元素材から長尺動画を再構成できる（ダミー音声で確認）
- [x] TTSサーバーの `/health` と `/synthesize` が動く
- [x] 発話音声、タイムライン、字幕、BGMミックス、MP4が生成される
- [x] BGMのクレジットが記録される
- [ ] GTX 1070でKokoroの実音声を確認する（次段階）

## Tests

- FR-M-1：TTSサーバーから音声を取得する（`tests/integration/tts-client.test.ts`）
- FR-M-8：MP4を出力する（手動で `episode:run`）
- FR-Q-5：音声と映像の長さをFFprobeで確認する
- NFR-10：1920x1080、30fpsを確認する
- TTSサーバーのダミーテスト（`server/test_server.py`）
