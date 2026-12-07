---
created_at: 2026-12-07
status: done
type: feature
plan: [W-6]
requirements: [FR-C-1, FR-C-7, FR-C-8, FR-C-9, FR-C-10, FR-C-11, FR-C-12, FR-C-13, FR-C-14, FR-C-15, FR-C-19, FR-Q-1, FR-Q-2, FR-Q-4, FR-Q-5, FR-Q-6, FR-Q-7, FR-Q-8, FR-Q-9, FR-Q-10, FR-Q-11, FR-Q-12, FR-Q-14, FR-Q-15, FR-Q-16]
requires: agent
---

# 006 検証と引き渡し

元計画：[IMPLEMENTATION_PLAN.md W-6](../docs/D2/IMPLEMENTATION_PLAN.md)

## Background

成果物の品質ゲートを実装し、Episode Specificationを作ってメディアパイプラインへ引き渡す。

## Dependencies

- なし

## Scope

- `content:validate`
- `content:handoff`
- 品質ゲートの実装

## Out of scope

- 実LLMレビュー
- メディア生成

## Implementation notes

- 主題、調査資料、プロット、台本を順に検証する。
- 出典、ドメイン、尺、B1、英日対応、話者バランスを確認する。
- 引き渡し時にEpisode Specificationを作る。

## Acceptance criteria

- [ ] AC-1：種からTopic Briefを作成できる
- [ ] AC-2：出典URLを保存できる
- [ ] AC-3：日本語のPlotと英日のScriptを生成できる
- [ ] AC-4：音声と字幕の同期を確認できる
- [ ] AC-7：人間が承認できる
- [ ] AC-11：Episode Specificationを検証できる
- [ ] AC-12：日本語訳が音声に含まれない
- [ ] AC-13：30分超過を検出できる
- [ ] AC-15：ラウドネスを記録できる
- [ ] AC-19：プロットが日本語で台本が英日対応している
- [ ] AC-20：PlotとScriptが会話ムーブの品質ゲートを満たす

## Tests

- FR-Q-1：事実を出典と照合する
- FR-Q-9：実測尺を記録する
- FR-Q-12：日本語訳が音声に含まれない
- FR-C-19：英日の対応を確認する
- FR-Q-15：Plotに質問・反応・比較・振り返りのムーブがある
- FR-Q-16：Scriptの説明の連続と1発話の長さを検証する
