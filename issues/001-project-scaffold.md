---
created_at: 2026-12-07
status: done
type: feature
plan: [W-1]
requirements: [NFR-1, NFR-12, FR-O-1]
requires: agent
---

# 001 プロジェクト基盤とCLI

元計画：[IMPLEMENTATION_PLAN.md W-1](../docs/D2/IMPLEMENTATION_PLAN.md)

## Background

TypeScriptのプロジェクト基盤、CLIルーター、設定、データディレクトリ、終了コードを用意する。content-studio skillが呼ぶコマンドの土台になる。

## Dependencies

- なし

## Scope

- package.jsonのscriptsと依存関係
- tsconfig.json
- src/cli.ts
- src/config.ts
- data/ と tests/fixtures/ の初期構成

## Out of scope

- 実TTS、Remotion、YouTube連携
- コンテンツの生成ロジック

## Implementation notes

- `npm run` から各サブコマンドを呼べるようにする。
- 設定は環境変数と `data/config.json` から読む。
- 失敗時は終了コード1を返す。

## Acceptance criteria

- [ ] AC-なし（基盤）

## Tests

- NFR-1：ローカルのTypeScriptプログラムとして動作する
- NFR-12：APIキーを環境変数から読む
- FR-O-1：CLIからエピソード制作を実行できる
