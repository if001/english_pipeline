# English Pipeline

英語聞き流しポッドキャストの制作パイプライン。コンテンツ制作はDSHエージェントと `content-studio` skill、メディア生成はTypeScriptが担当する。

## 必要なもの

- Node.js 24以上
- npm
- FFmpeg
- Python 3.11（TTSサーバー用）
- `espeak-ng`（Kokoroの音素化用）
- NVIDIA GTX 1070（TTSサーバー用。CPUでも動作する）

## セットアップ

```bash
npm install
```

TTSサーバーは別途セットアップする。

```bash
cd server
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-server.txt
pip install torch --index-url https://download.pytorch.org/whl/cu118
pip install -r requirements-kokoro.txt
sudo apt install espeak-ng
```

## デモ

サンプルのエピソードを作り、検証、引き渡し、メディアのドライランまで実行する。

```bash
npm run demo:content
```

## コンテンツ制作の流れ

```bash
# 1. エピソードを作る
npm run episode:new -- --title "Why onions make people cry"

# 2. 種を補充する
npm run pool:fill

# 3. 使用履歴を見る
npm run content:coverage

# 4. 分野、テンプレート、会話構造を決め、種の候補を5件出す
npm run content:seed -- --episode <episode_id> --field knowledge --template everyday-science --structure question-answer

# 5. 選んだ種を記録する
npm run content:commit-seed -- --episode <episode_id> --seed <seed_id> --field knowledge --template everyday-science --structure question-answer --reason "..."

# 6. DSHエージェントがWeb検索ツールで調査し、brief.json、dossier.json、plot.json、script.json を書く
# 7. コンテンツ成果物を検証する
npm run content:validate -- --episode <episode_id> --step content

# 8. 引き渡す
npm run content:handoff -- --episode <episode_id> --skill-version 0.1.0 --model <model>

# 9. 最終検証とメディア生成の計画を確認する
npm run content:validate -- --episode <episode_id> --step all
npm run episode:run -- --episode <episode_id> --dry-run

# 10. TTSサーバーを起動する（別ターミナル）
cd server
source .venv/bin/activate
uvicorn tts_server:app --host 0.0.0.0 --port 8000

# 11. 音声、字幕、BGM、MP4を生成する
npm run episode:run -- --episode <episode_id> --tts-url http://127.0.0.1:8000 --speed 0.95
```

## コマンド

| コマンド | 用途 |
| --- | --- |
| `npm run episode:new` | エピソードを作る。 |
| `npm run episode:status` | 状態と成果物を表示する。 |
| `npm run episode:list` | エピソードを一覧表示する。 |
| `npm run episode:run -- --dry-run` | メディア生成の計画を作る。 |
| `npm run episode:run` | TTS、字幕、BGM、MP4を生成する。 |
| `npm run tts:health` | TTSサーバーの状態を確認する。 |
| `npm run tts:synthesize` | 1発話をWAVに変換する。 |
| `npm run pool:fill` | 種をSQLiteに補充する。 |
| `npm run content:coverage` | 使用履歴を表示する。 |
| `npm run content:seed` | 条件に合う種を5件抽出する。 |
| `npm run content:commit-seed` | 選んだ種と使用履歴を記録する。 |
| `npm run content:validate` | 成果物をスキーマと品質ゲートで検証する。 |
| `npm run content:handoff` | Episode Specificationを作り、承認待ちにする。 |
| `npm run db:backup` | SQLiteをバックアップする。 |

## データ

- `data/pipeline.db`: SQLiteのメタデータと使用履歴。
- `data/episodes/<episode_id>/`: エピソードの成果物。
- `data/seeds.json`: 種の初期データ。
- `data/conversation-structures.json`: 会話構造テンプレートと会話ムーブ。
- `data/cache/tts/`: TTS音声のキャッシュ。
- `data/backup/`: バックアップ。
- `assets/bgm/`: BGMとクレジット。`catalog.json` でムード別に管理する。
- `assets/background/`: 背景画像。`placeholders/` はパイプライン検証用。
- `server/`: ローカルTTSサーバー。

## テスト

```bash
npm test
npm run typecheck
```

## メディア生成

`episode:run` は次の順に処理する。

1. 台本の発話をTTSサーバーでWAVに変換する。キャッシュは `data/cache/tts/` に保存する。
2. 発話間に間を入れ、`05_audio/voice.wav` と `05_audio/timeline.json` を作る。
3. 英語と日本語の字幕を `06_subtitles/` に作る。
4. ムードに合うBGMを選び、音声とミックスして `05_audio/audio_master.wav` を作る。
5. 背景画像と字幕から `07_video/final.mp4` を作る。
6. `08_metadata/render-result.json` に結果と警告を保存する。

TTSはKokoro-82Mを第一候補にしている。GTX 1070ではCUDA 11.8のPyTorchを使う。品質が不足する場合は `server/tts_server.py` の `TTSEngine` を実装して差し替える。

## 現在の範囲

- コンテンツCLI、SQLite保存、使用履歴、検証、引き渡し、メディア生成まで実装済み。
- 調査はDSHエージェントのWeb検索ツールで行い、CLIは出典を検証する。
- TTSサーバーはKokoroを実装済み。GTX 1070での音質評価はこれから。
- 背景はプレースホルダー。本番画像の選定とRemotionの導入は次段階。
- YouTube公開は未実装。
- skillは `skills/content-studio/SKILL.md` にある。
