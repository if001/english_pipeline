# 実装計画

## 1. 方針

- 今回は、content-studio skillが呼ぶコンテンツCLIを動く状態にする。
- メディア生成はドライランまでとし、実TTSとRemotionは次段階に分ける。
- TDDで進める。テストはVitestを使う。
- 保存はSQLiteとファイルを使う。SQLiteはNode.js組み込みの `node:sqlite` を使う。
- 外部サービスはインターフェースで分離し、テストではモックを使う。

## 2. 作業

| ID | 作業 | 主な要件 | テスト |
| --- | --- | --- | --- |
| W-1 | プロジェクト基盤とCLI | NFR-1, NFR-12, FR-O-1 | `tests/integration/content-cli.test.ts` |
| W-2 | 成果物スキーマと検証 | FR-C-2, FR-C-16, FR-C-17, FR-C-18, FR-Q-3, FR-Q-13, FR-D-6, NFR-4, NFR-15 | `tests/unit/schemas.test.ts` |
| W-3 | SQLite保存と使用履歴 | FR-D-1, FR-D-2, FR-D-3, FR-D-4, FR-D-5, FR-D-7, FR-D-8, FR-D-9, FR-D-10, FR-D-11, FR-D-12, FR-D-13, FR-D-14, FR-D-15, FR-D-16, FR-T-8, FR-T-11, NFR-14 | `tests/integration/content-cli.test.ts` |
| W-4 | エピソードとコンテンツCLI | FR-T-1, FR-T-2, FR-T-3, FR-T-4, FR-T-5, FR-T-9, FR-T-10, FR-T-12, FR-T-13, FR-C-20, FR-C-21, FR-C-24, FR-O-2, FR-O-3, FR-O-4, FR-O-5 | `tests/integration/content-cli.test.ts` |
| W-5 | 調査資料の出典検証 | FR-C-3, FR-C-4, FR-C-5, FR-C-6, FR-C-22, FR-C-23 | `tests/unit/schemas.test.ts` |
| W-6 | 検証と引き渡し | FR-C-1, FR-C-7, FR-C-8, FR-C-9, FR-C-10, FR-C-11, FR-C-12, FR-C-13, FR-C-14, FR-C-15, FR-C-19, FR-Q-1, FR-Q-2, FR-Q-4, FR-Q-5, FR-Q-6, FR-Q-7, FR-Q-8, FR-Q-9, FR-Q-10, FR-Q-11, FR-Q-12, FR-Q-14, FR-Q-15, FR-Q-16 | `tests/e2e/content-pipeline.test.ts`、`tests/unit/schemas.test.ts` |
| W-7 | メディア生成 | FR-M-1, FR-M-2, FR-M-3, FR-M-4, FR-M-5, FR-M-6, FR-M-7, FR-M-8, FR-M-9, FR-M-10, FR-P-1, FR-P-2, FR-P-3, FR-P-4, FR-P-5, FR-P-6, FR-P-7, FR-P-8, NFR-8, NFR-9, NFR-10, NFR-11 | `tests/integration/tts-client.test.ts`、`server/test_server.py` |
| W-8 | 通しの検証とfixture | FR-O-6, NFR-2, NFR-3, NFR-5, NFR-6, NFR-7, NFR-13, NFR-16, NFR-17 | `tests/e2e/content-pipeline.test.ts` |

## 3. 依存関係

- プロジェクト基盤（W-1）の後に、スキーマ（W-2）と保存（W-3）を進める。
- スキーマ（W-2）と保存（W-3）の後に、コンテンツCLI（W-4）を進める。
- コンテンツCLI（W-4）の後に、出典検証（W-5）と検証（W-6）を進める。
- 検証（W-6）の後に、ドライラン（W-7）を進める。
- 通しの検証（W-8）は、W-4からW-7の後に進める。

## 4. 今回の完了範囲

- プロジェクト基盤（W-1）から検証と引き渡し（W-6）までを完了する。
- メディア生成（W-7）は、TTSサーバー、音声、字幕、BGM、MP4の生成までにする。
- 通しの検証（W-8）はコンテンツパイプラインのE2Eテストを追加する。

## 5. テスト方針

- スキーマと品質ゲートは単体テストで検証する。
- CLIは一時ディレクトリのデータベースとfixtureで統合テストする。
- 調査資料は出典の多様性で検証する。
- 実TTS、Remotion、YouTube公開は今回のテスト対象外とする。

## 6. 未決事項

- 実TTSモデルと声。
- Remotionの構成。
- DSHのWeb検索ツールの使い方。
- DSHへのskillの配布方法。

## 7. 実装状況

| 作業 | ID | 状態 | 内容 |
| --- | --- | --- | --- |
| プロジェクト基盤 | W-1 | 完了 | TypeScript、CLI、設定、データディレクトリ |
| スキーマ | W-2 | 完了 | zodスキーマと品質ゲート |
| 保存 | W-3 | 完了 | SQLite保存と使用履歴 |
| コンテンツCLI | W-4 | 完了 | エピソードとコンテンツCLI |
| 出典検証 | W-5 | 完了 | 調査資料の出典検証 |
| 検証 | W-6 | 完了 | 検証と引き渡し |
| メディア生成 | W-7 | 完了 | TTSサーバー、音声、字幕、BGM、MP4。Kokoroの音質評価は次段階。 |
| 通しの検証 | W-8 | 完了 | コンテンツパイプラインのE2Eテスト |

Kokoroの音質評価、Remotion、YouTube公開は次段階とする。
