# ドキュメント計画

## 1. プロジェクト評価

| 観点 | 評価 | 理由 |
| --- | --- | --- |
| 規模 | 中 | 個人または小規模チームがローカルCLIで300本規模を制作する。 |
| 複雑性 | 高 | DSHエージェントとskillによる5層のコンテンツ生成、TTS、字幕同期、映像合成、Registryを持つ。 |
| リスク | 高 | 事実誤認、TTS品質、字幕同期、著作権、コスト、長期運用が影響する。 |

## 2. 作成する文書

| 順 | 文書 | 目的 | 定義するID | 理由 |
| --- | --- | --- | --- | --- |
| 1 | `docs/D2/GLOSSARY.md` | 用語を統一する。 | なし | Requirementsと同時に作り、文書とコードで同じ語を使う。 |
| 1 | `docs/D2/REQUIREMENTS.md` | 機能、非機能、受入条件を定める。 | FR, NFR, AC | 下流の設計とテストの基準になる。 |
| 2 | `docs/D2/adr/ADR.md` | 主要な技術判断を記録する。 | ADR | 実行形態、TTS、映像、保存方式の判断を先に固定する。 |
| 3 | `docs/D2/ARCHITECTURE.md` | 全体構成と責務を定める。 | なし（ADRを参照） | コンポーネント、データフロー、外部依存を決める。 |
| 4 | `docs/D2/CONTENT_DESIGN.md` | 話題発見と5層変換を設計する。 | なし | 教材の中核であり、品質と多様性を左右する。 |
| 5 | `docs/D2/MEDIA_DESIGN.md` | 音声、字幕、映像を設計する。 | なし | TTS、同期、レイヤー合成が独立した複雑領域である。 |
| 6 | `docs/D2/DATA_DESIGN.md` | データ構造と保存を設計する。 | なし | 成果物、Registry、Profileのスキーマが必要である。 |
| 7 | `docs/D2/TEST_STRATEGY.md` | 要件とリスクの検証方法を定める。 | なし | 自動検査と人間レビューの境界を決める。 |
| 8 | `docs/D2/OPERATIONS_DESIGN.md` | 日常運用と障害対応を定める。 | なし | 毎日の制作、公開、バックアップを継続する。 |

## 3. 作成しない文書

| 文書 | 理由 |
| --- | --- |
| UI_GUIDELINES | 操作画面がない。映像の見た目はMEDIA_DESIGNで扱う。 |
| API_SPEC | 外部公開APIがない。内部インターフェースはARCHITECTUREとDATA_DESIGNで扱う。 |
| SECURITY_DESIGN | 個人情報を扱わない。APIキーとライセンスはOPERATIONS_DESIGNで扱う。 |
| PRIVACY_DESIGN | 利用者の個人情報を保存しない。 |
| SYNC_DESIGN | 同期する画面状態がない。 |
| UX_USER_FLOW | 操作画面がない。運用フローはOPERATIONS_DESIGNで扱う。 |

## 4. IDの定義元

| ID | 定義する文書 | 備考 |
| --- | --- | --- |
| C-NN | `spec/concept-design.md` | 付番済み。 |
| OV-NN | `docs/D1/PROJECT_OVERVIEW.md` | 作成済み。 |
| FR, NFR, AC | `docs/D2/REQUIREMENTS.md` | 要件と受入条件。 |
| ADR-N | `docs/D2/adr/ADR.md` | 技術判断。 |
| UI-N | なし | 画面UIを作らない。 |
| W-N | `docs/D2/IMPLEMENTATION_PLAN.md` | 今回の範囲外。 |

## 5. 作成順と依存

- GLOSSARYとREQUIREMENTSを同時に作る。
- ADRはREQUIREMENTSのFRとNFRを由来にする。
- ARCHITECTUREはADRを参照する。
- CONTENT_DESIGNとMEDIA_DESIGNはARCHITECTUREのコンポーネントに沿う。
- DATA_DESIGNはCONTENT_DESIGNとMEDIA_DESIGNの成果物をスキーマ化する。
- TEST_STRATEGYはREQUIREMENTSと各設計を参照する。
- OPERATIONS_DESIGNはARCHITECTUREとTEST_STRATEGYを参照する。

## 6. 文書ごとの主な決定

| 文書 | 決めたこと |
| --- | --- |
| REQUIREMENTS | 対象ユーザー、レベル、公開範囲、受入条件 |
| ADR | LLM、レンダリング、保存、承認 |
| CONTENT_DESIGN | 分野・テンプレート・種、5層、skill、プロンプト、品質検査 |
| MEDIA_DESIGN | TTS、字幕、映像、長尺の構成 |
| DATA_DESIGN | スキーマ、保存、ID、ライフサイクル |
| TEST_STRATEGY | テストレベル、環境、手動チェック |
| OPERATIONS_DESIGN | 日次、DSHとskill、障害、公開、バックアップ、コスト |

## 7. 進め方

- 各文書は一問一答で決めながら作る。
- 1文書を完成させてから次の文書に進む。
- 文章検査はtextlintと表のセル長検査を使う。
- textlintと表検査は導入済みである。
- コンテンツ制作skillの設計はCONTENT_DESIGNとARCHITECTUREで扱う。

## 8. 実装時に作る成果物

- `skills/content-studio/SKILL.md` の草案は作成済み。実装時にCLIとスキーマを追加する。
- `prompts/` 以下のプロンプト。
- コンテンツツールのCLIコマンド。
