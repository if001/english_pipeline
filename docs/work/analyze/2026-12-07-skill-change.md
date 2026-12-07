# 変更レポート：コンテンツ制作のskill化（2026-12-07）

## 変更の理由

- 話題選定、調査、プロット、台本は判断と文章生成が中心で、DSHエージェントの反復的な思考とツール利用が向く。
- メディア生成は決定論的で、TypeScriptのコードで再現性を保つ。
- 分野・テンプレート・種・情報源の使用履歴を保存し、話題の重複を防ぐ。
- 調査をWikipediaに限らずWeb全体に広げる。

## 変更内容

| 領域 | 変更前 | 変更後 |
| --- | --- | --- |
| 実行形態 | コード主体 | コンテンツはDSHエージェントとskill、メディアはTypeScript |
| 話題選定 | 種とテンプレートを独立に選ぶ | 分野、テンプレート、種の順に選ぶ |
| 種の選択 | プログラムが選ぶ | プログラムが5件を抽出し、skillが1件を選ぶ |
| 調査 | Web検索とWikipedia | Wikipedia、ニュース、公式、学術資料を含むWeb全体 |
| 履歴 | 話題、素材、表現 | 分野、テンプレート、種、情報源を追加 |
| skill | 作らない | content-studio skillを作る |
| ADR | ADR-1 | ADR-1を改訂し、ADR-12、ADR-13、ADR-14を追加 |

## 更新した文書

| 文書 | 主な更新 |
| --- | --- |
| [PROJECT_OVERVIEW.md](../../D1/PROJECT_OVERVIEW.md) | OV-56からOV-59を追加し、実行形態と調査を更新した。 |
| [REQUIREMENTS.md](../REQUIREMENTS.md) | FR-T-9からFR-T-12、FR-C-20からFR-C-24、NFR-16、NFR-17、AC-16からAC-18を追加した。 |
| [ADR.md](../adr/ADR.md) | ADR-1を改訂し、ADR-12からADR-14を追加した。 |
| [ARCHITECTURE.md](../ARCHITECTURE.md) | DSHエージェント、content-studio skill、コンテンツツールCLIを追加した。 |
| [CONTENT_DESIGN.md](../CONTENT_DESIGN.md) | 分野、テンプレート、種の流れとskillの契約を追加した。 |
| [DATA_DESIGN.md](../DATA_DESIGN.md) | 分野、テンプレート、種、情報源の使用履歴とskill実行を追加した。 |
| [TEST_STRATEGY.md](../TEST_STRATEGY.md) | skillの契約テスト、回帰テスト、履歴テストを追加した。 |
| [OPERATIONS_DESIGN.md](../OPERATIONS_DESIGN.md) | DSHエージェントとskillの運用手順を追加した。 |
| [GLOSSARY.md](../GLOSSARY.md) | skill、コンテンツスタジオ、使用履歴、情報源、分野を追加した。 |
| [DOCUMENTATION_PLAN.md](../DOCUMENTATION_PLAN.md) | 複雑性と実装時の成果物を更新した。 |

## IDの変化

| ID | 変更前 | 変更後 |
| --- | --- | --- |
| OV | 55 | 59 |
| FR | 79 | 88 |
| NFR | 15 | 17 |
| AC | 15 | 18 |
| ADR | 11 | 14 |
| 用語 | 55 | 60 |

## 成果物

- `skills/content-studio/SKILL.md` の草案を作成した。

## 検証

| 検査 | 結果 |
| --- | --- |
| textlint | 0件 |
| 表のセル長 | 0件 |
| trace_check | ERROR 0件、WARN 0件 |
| FRのテスト対応 | 88件すべてに対応あり |
| NFRのテスト対応 | 17件すべてに対応あり |
| ACのテスト対応 | 18件すべてに対応あり |
| FRの設計対応 | 88件すべてに対応あり |
| NFRの設計対応 | 17件すべてに対応あり |


## 追記（2026-12-07）

- 会話構造テンプレートを分野・話題テンプレートの後に選び、調査前に確定する流れにした。
- プロットは日本語、台本は英語と日本語の対訳にした。
- 上記に合わせてCONTENT_DESIGN、REQUIREMENTS、DATA_DESIGN、MEDIA_DESIGN、ARCHITECTURE、OPERATIONS_DESIGN、GLOSSARY、PROJECT_OVERVIEWを更新した。

## 残る未決事項

- content-studio skillの配布方法とバージョン管理。
- DSHの実行環境とバージョン。
- Ollama Cloudの具体的なモデルとパラメータ。
- ローカルTTSのモデルと2人の声。
- 検索プロバイダーと取得件数。
- 分野とテンプレートの選定スコアの重み。
- 情報源の品質評価の基準。
- 埋め込みモデルと類似度の閾値。
