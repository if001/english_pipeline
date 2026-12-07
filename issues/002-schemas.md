---
created_at: 2026-12-07
status: done
type: feature
plan: [W-2]
requirements: [FR-C-2, FR-C-16, FR-C-17, FR-C-18, FR-Q-3, FR-Q-13, FR-D-6, NFR-4, NFR-15]
requires: agent
---

# 002 成果物スキーマと検証

元計画：[IMPLEMENTATION_PLAN.md W-2](../docs/D2/IMPLEMENTATION_PLAN.md)

## Background

主題、調査資料、プロット、台本、Episode SpecificationのJSON Schemaをzodで定義し、検証関数を用意する。

## Dependencies

- なし

## Scope

- src/schemas/brief.ts
- src/schemas/dossier.ts
- src/schemas/plot.ts
- src/schemas/script.ts
- src/schemas/spec.ts
- src/validation/*.ts

## Out of scope

- 実際のLLM生成
- メディア生成

## Implementation notes

- 各スキーマにschema_versionを持たせる。
- 必須項目、列挙値、配列の長さを検証する。
- 尺の合計が8分以上30分以下かを検証する。
- 不正なJSONはエラー一覧を返す。

## Acceptance criteria

- [ ] AC-11：Episode Specificationを生成し、必須項目を検証できる
- [ ] AC-13：実測尺が30分を超えるScriptを再生成できる

## Tests

- FR-C-2：主題の必須項目を検証する
- FR-Q-3：想定尺を計算する
- FR-Q-13：30分超過を検出する
- NFR-4：同じ入力から再現できる
