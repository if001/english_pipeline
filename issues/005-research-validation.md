---
created_at: 2026-12-07
status: done
type: feature
plan: [W-5]
requirements: [FR-C-3, FR-C-4, FR-C-5, FR-C-6, FR-C-22, FR-C-23]
requires: agent
---

# 005 調査資料の出典検証

元計画：[IMPLEMENTATION_PLAN.md W-5](../docs/D2/IMPLEMENTATION_PLAN.md)

## Background

調査はDSHエージェントがWeb検索ツールで行う。CLIは検索プロバイダーを実装しない。CLIの責務は、調査資料の出典URL、ドメイン、情報源の種類、多様性を検証し、使用履歴に記録することである。

## Dependencies

- 003 SQLite保存と使用履歴
- 002 成果物スキーマと検証

## Scope

- 調査資料のスキーマ検証
- 出典URLとドメインの検証
- 情報源の種類とドメインの多様性の検証
- 調査資料から情報源の使用履歴を記録する

## Out of scope

- Web検索プロバイダーの実装
- 検索APIの選定
- 実際のWeb検索

## Implementation notes

- DSHエージェントが検索と情報源の選定を行う。
- CLIは `dossier.json` を読み、出典の品質ゲートを適用する。
- 3ドメイン以上、2種類以上の情報源を必須にする。
- 重要な主張は2つ以上の情報源で確認するよう警告する。

## Acceptance criteria

- [ ] AC-2：Topic BriefからResearch Dossierを作成し、出典URLを保存できる
- [ ] AC-18：Web全体の情報源から出典付きの調査資料を作れる

## Tests

- FR-C-4：調査計画に基づく調査資料を受け入れる
- FR-C-22：2種類以上の情報源を要求する
- FR-C-23：3つ以上のドメインを要求する
