---
created_at: 2026-12-07
status: done
type: feature
plan: [W-3]
requirements: [FR-D-1, FR-D-2, FR-D-3, FR-D-4, FR-D-5, FR-D-7, FR-D-8, FR-D-9, FR-D-10, FR-D-11, FR-D-12, FR-D-13, FR-D-14, FR-D-15, FR-D-16, FR-T-8, FR-T-11, NFR-14]
requires: agent
---

# 003 SQLite保存と使用履歴

元計画：[IMPLEMENTATION_PLAN.md W-3](../docs/D2/IMPLEMENTATION_PLAN.md)

## Background

SQLiteにエピソード、成果物、使用履歴、skill実行、承認を保存する。ファイル成果物のパスとハッシュも保存する。

## Dependencies

- なし

## Scope

- src/db/connection.ts
- src/db/migrations.ts
- src/db/repositories/*.ts
- data/pipeline.dbの初期化

## Out of scope

- 実TTS、Remotion
- クラウドDB

## Implementation notes

- `node:sqlite` を使う。
- 外部キーと一意制約を有効にする。
- 使用履歴は分野、話題テンプレート、会話構造、種、情報源の5種類にする。
- 成果物はID、パス、ハッシュ、schema_versionを持つ。

## Acceptance criteria

- [ ] AC-8：同じ入力から同じ成果物を再生成できる
- [ ] AC-9：素材のライセンス情報を確認できる

## Tests

- FR-D-1：成果物の入出力と設定を保存する
- FR-D-3：成果物に一意のIDを付ける
- FR-T-11：使用履歴を保存する
- NFR-14：300本規模で検索できる
