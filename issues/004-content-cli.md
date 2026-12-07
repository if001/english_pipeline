---
created_at: 2026-12-07
status: done
type: feature
plan: [W-4]
requirements: [FR-T-1, FR-T-2, FR-T-3, FR-T-4, FR-T-5, FR-T-9, FR-T-10, FR-T-12, FR-T-13, FR-C-20, FR-C-21, FR-C-24, FR-O-2, FR-O-3, FR-O-4, FR-O-5]
requires: agent
---

# 004 エピソードとコンテンツCLI

元計画：[IMPLEMENTATION_PLAN.md W-4](../docs/D2/IMPLEMENTATION_PLAN.md)

## Background

エピソードの作成、状態表示、一覧、使用履歴の表示、種の抽出と記録を実装する。skillが最初に呼ぶコマンド群になる。

## Dependencies

- なし

## Scope

- `episode:new`
- `episode:status`
- `episode:list`
- `content:coverage`
- `content:seed`
- `content:commit-seed`

## Out of scope

- 台本の生成
- メディア生成

## Implementation notes

- 種はfixtureから抽出し、使用履歴と重複を除外する。
- 分野、テンプレート、会話構造、種の選定理由を記録する。
- 失敗した場合は状態を変えずにエラーを返す。

## Acceptance criteria

- [ ] AC-6：失敗したステップから再開できる
- [ ] AC-16：分野・テンプレート・会話構造・種を選び、台本まで保存できる
- [ ] AC-17：使用履歴から重複しない話題を選べる

## Tests

- FR-T-9：使用履歴から分野とテンプレートを選ぶ
- FR-T-13：会話構造を選ぶ
- FR-O-1：CLIから実行できる
- FR-O-3：失敗したステップから再開できる
