# テスト戦略

## 1. 方針

- テスト名の先頭に検証する要件IDを書く。
- 外部サービスは既定でモックし、契約テストだけ実APIを使う。
- GPUとRemotionの重いテストは通常のテストから分ける。
- 生成物の内容は自動検査と手動チェックを組み合わせる。
- 純粋なロジックはカバレッジ80%以上を目標にする。

## 2. テストレベル

| レベル | 対象 | ツール | 実行 |
| --- | --- | --- | --- |
| 単体テスト | スコア計算、スキーマ検証、尺計算、字幕整形 | Vitest | 常時 |
| 統合テスト | LLM、SQLite、TTS、Remotionの接続 | Vitest、pytest | 常時 |
| E2Eテスト | 種から短尺動画までの一連のステップ | Vitest | 常時 |
| 手動テスト | 内容、事実、文化配慮、聞き取りやすさ | チェックリスト | エピソードごと |
| 性能テスト | 8分から30分の生成時間とレンダリング時間 | Vitest、計測ログ | 週次 |

## 3. テスト環境

| 要素 | 内容 |
| --- | --- |
| Node.js | TypeScriptのテストとRemotionの検証に使う。 |
| Python | TTSワーカーのテストに使う。 |
| SQLite | テスト用の一時データベースを使う。 |
| GPU | RTX 4070を主に使う。GPUテストは環境変数で有効にする。 |
| FFmpeg | 音声と動画の検証に使う。 |
| Chromium | Remotionのレンダリング検証に使う。 |
| 外部API | 既定はモックし、契約テストだけ実APIを使う。 |
| DSH | content-studio skillの実行に使う。 |

## 4. テストデータ

- 種、主題、調査資料、プロット、台本のフィクスチャを各3件用意する。
- フィクスチャはB1の語彙と8分以上30分以下の尺を満たす。
- TTSの音声は実際の発話を使い、短いサンプルで接続を確認する。
- Remotionの映像は5秒のサンプルを使う。
- 字幕同期の期待値はゴールデンファイルで管理する。
- LLMの応答は記録済みの応答をフィクスチャとして使う。

## 5. 要件とテストの対応

| 要件ID | 検証方法 | テストファイル |
| --- | --- | --- |
| FR-T-1, FR-T-2, FR-T-3 | 統合テスト | `tests/integration/topic/seed.test.ts` |
| FR-T-4, FR-T-5, FR-T-8 | 単体テスト | `tests/unit/topic/coverage.test.ts` |
| FR-T-9, FR-T-10, FR-T-11, FR-T-12, FR-T-13 | 統合テスト | `tests/integration/content-skill/topic.test.ts` |
| FR-C-1, FR-C-2 | 統合テスト | `tests/integration/content/brief.test.ts` |
| FR-C-3, FR-C-5, FR-C-6 | 手動テスト | `tests/manual/research.md` |
| FR-C-4, FR-C-22, FR-C-23 | 単体テスト | `tests/unit/schemas.test.ts` |
| FR-C-7, FR-C-8 | 統合テスト | `tests/integration/content/plot.test.ts` |
| FR-C-9, FR-C-10, FR-C-13, FR-C-15 | 統合テスト | `tests/integration/content/script.test.ts` |
| FR-C-20, FR-C-21, FR-C-24 | 統合テスト | `tests/integration/content-skill/workflow.test.ts` |
| FR-C-11, FR-C-19 | 統合テスト | `tests/integration/content/translation.test.ts` |
| FR-C-12, FR-C-14 | 単体テスト | `tests/unit/content/utterance.test.ts` |
| FR-C-16, FR-C-17, FR-C-18 | 単体テスト | `tests/unit/content/specification.test.ts` |
| FR-Q-1, FR-Q-2 | 統合テスト | `tests/integration/quality/fact.test.ts` |
| FR-Q-3, FR-Q-4, FR-Q-9, FR-Q-13 | 単体テスト | `tests/unit/quality/duration.test.ts` |
| FR-Q-5, FR-Q-6, FR-Q-12, FR-Q-14 | 統合テスト | `tests/integration/quality/media.test.ts` |
| FR-Q-7, FR-Q-8 | 手動テスト | `tests/manual/approval.md` |
| FR-Q-10, FR-Q-11 | 統合テスト | `tests/integration/quality/video.test.ts` |
| FR-Q-15, FR-Q-16 | 単体テスト | `tests/unit/schemas.test.ts` |
| FR-M-1, FR-M-2, FR-M-3 | 統合テスト | `tests/integration/tts-client.test.ts` |
| FR-M-4, FR-M-9 | 単体テスト | `tests/unit/media.test.ts` |
| FR-M-5, FR-M-6 | 単体テスト | `tests/unit/media.test.ts` |
| FR-M-8 | 手動テスト | `tests/manual/media-pipeline.md` |
| FR-M-7 | 手動テスト | `tests/manual/media-pipeline.md` |
| FR-M-10 | 単体テスト | `tests/unit/assets.test.ts` |
| FR-D-1, FR-D-2, FR-D-3 | 統合テスト | `tests/integration/data/artifact.test.ts` |
| FR-D-4, FR-D-8, FR-D-9, FR-D-10 | 統合テスト | `tests/integration/data/registry.test.ts` |
| FR-D-5, FR-D-11, FR-D-14 | 単体テスト | `tests/unit/data/asset.test.ts` |
| FR-D-6, FR-D-12, FR-D-13, FR-D-16 | 単体テスト | `tests/unit/data/specification.test.ts` |
| FR-D-7, FR-D-15 | 統合テスト | `tests/integration/data/run.test.ts` |
| FR-O-1, FR-O-2, FR-O-4 | E2Eテスト | `tests/e2e/cli.test.ts` |
| FR-O-3 | 統合テスト | `tests/integration/operations/resume.test.ts` |
| FR-O-5 | 単体テスト | `tests/unit/operations/preflight.test.ts` |
| FR-O-6 | 手動テスト | `tests/manual/prototype.md` |
| FR-P-1, FR-P-5, FR-P-6 | 統合テスト | `tests/integration/publishing/longform.test.ts` |
| FR-P-2, FR-P-3, FR-P-8 | 単体テスト | `tests/unit/publishing/metadata.test.ts` |
| FR-P-4 | 手動テスト | `tests/manual/upload.md` |
| FR-P-7 | 統合テスト | `tests/integration/publishing/profile.test.ts` |
| NFR-1, NFR-2 | 手動テスト | `tests/manual/environment.md` |
| NFR-3, NFR-11 | 性能テスト | `tests/performance/episode.test.ts` |
| NFR-10 | 手動テスト | `tests/manual/media-pipeline.md` |
| NFR-4, NFR-15 | 統合テスト | `tests/integration/reproducibility.test.ts` |
| NFR-16, NFR-17 | 統合テスト | `tests/integration/content-skill/runtime.test.ts` |
| NFR-5 | 手動テスト | `tests/manual/cost.md` |
| NFR-6 | 単体テスト | `tests/unit/assets.test.ts` |
| NFR-7 | 統合テスト | `tests/integration/language.test.ts` |
| NFR-8, NFR-9 | 手動テスト | `tests/manual/media-pipeline.md` |
| NFR-12 | 単体テスト | `tests/unit/config.test.ts` |
| NFR-13 | 統合テスト | `tests/integration/retry.test.ts` |
| NFR-14 | 統合テスト | `tests/integration/registry-scale.test.ts` |

### 5.1 skillのテスト

- 契約テストでは、固定の入力からJSON成果物がスキーマに合うことを確認する。
- 回帰テストでは、固定の調査資料から主要な判断が変わらないことを確認する。
- 履歴テストでは、使用済みの分野・テンプレート・種が避けられることを確認する。
- 調査テストでは、3ドメイン以上、2種類以上の情報源があることを確認する。
- 会話テストでは、質問・反応・比較・振り返りのムーブと説明の連続を確認する。
- 失敗テストでは、不正なJSON、情報源不足、履歴不足の扱いを確認する。
- 手動テストでは、内容の面白さと調査の質を確認する。

## 6. 受け入れ条件の検証

| ID | 検証方法 | テスト |
| --- | --- | --- |
| AC-1 | 統合テスト | `tests/integration/content/brief.test.ts` |
| AC-2 | 統合テスト | `tests/integration/content/research.test.ts` |
| AC-3 | 統合テスト | `tests/integration/content/plot.test.ts` |
| AC-4 | 単体テスト | `tests/unit/media.test.ts` |
| AC-5 | 手動テスト | `tests/manual/media-pipeline.md` |
| AC-6 | 統合テスト | `tests/integration/operations/resume.test.ts` |
| AC-7 | 手動テスト | `tests/manual/approval.md` |
| AC-8 | 統合テスト | `tests/integration/reproducibility.test.ts` |
| AC-9 | 単体テスト | `tests/unit/license.test.ts` |
| AC-10 | 手動テスト | `tests/manual/media-pipeline.md` |
| AC-11 | 単体テスト | `tests/unit/content/specification.test.ts` |
| AC-12 | 統合テスト | `tests/integration/quality/media.test.ts` |
| AC-13 | 単体テスト | `tests/unit/quality/duration.test.ts` |
| AC-14 | 手動テスト | `tests/manual/prototype.md` |
| AC-15 | 統合テスト | `tests/integration/media/audio.test.ts` |
| AC-16 | 統合テスト | `tests/integration/content-skill/workflow.test.ts` |
| AC-17 | 統合テスト | `tests/integration/content-skill/topic.test.ts` |
| AC-18 | 統合テスト | `tests/integration/content-skill/research.test.ts` |
| AC-19 | 統合テスト | `tests/integration/content/script.test.ts` |
| AC-20 | 単体テスト | `tests/unit/schemas.test.ts` |

## 7. 手動チェック

| チェック | 内容 | 合格条件 |
| --- | --- | --- |
| 内容 | 話が面白いか、10分以上聞けるか。 | 5段階で3以上。 |
| 事実 | 主張と出典が対応しているか。 | 出典のない主張が0件。 |
| 英語 | 自然でB1に合っているか。 | 不自然な表現が5件以下。 |
| 文化 | 地域差と時代差に配慮しているか。 | 重大な誤解が0件。 |
| 音声 | 聞き取りやすく、BGMが邪魔でないか。 | 5段階で3以上。 |
| 字幕 | 読みやすく、音声と合っているか。 | ずれが0.3秒以内。 |
| 映像 | 見切れや不快な点滅がないか。 | 重大な問題が0件。 |
| skill | 分野・テンプレート・種の選定理由が妥当か。 | 理由が記録されている。 |
| 調査 | 情報源が多様で、主張と出典が対応しているか。 | 3ドメイン以上、2種類以上。 |

## 8. カバレッジと完了条件

- 純粋なロジックのカバレッジは80%以上にする。
- すべてのFRに、自動テストまたは手動チェックを対応させる。
- すべてのACを検証する。
- E2Eテストは5秒の動画で通す。
- 8分以上の動画は手動テストで確認する。
- テストに失敗した要件は、実装完了としない。

## 9. リスクと未検証領域

- LLMとDSHエージェントの非決定性により、生成内容の完全な再現は難しい。
- skillのバージョン変更は判断を変えることがある。
- Web検索の結果の変動は調査資料を変えることがある。
- TTSの品質は主観評価に依存する。
- 長尺動画とレベル別シリーズはMVPでは検証しない。
- 実際のYouTube公開と収益化は検証しない。
- 文化配慮と会話の自然さの判断は人間のレビューに依存する。
