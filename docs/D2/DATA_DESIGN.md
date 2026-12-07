# データ設計

## 1. 基本方針

- メタデータと検索対象はSQLiteに保存する。
- 音声、動画、字幕、画像、JSON成果物はファイルに保存する。
- すべての成果物はID、バージョン、ハッシュ、作成日時、スキーマバージョンを持つ。
- 成果物は作成後に変更せず、再生成では新しいバージョンを作る。
- SQLiteのレコードはファイルのパスとハッシュを持つ。
- IDはULIDを使う。ULIDは作成順で並べられる。

## 2. エンティティ

| エンティティ | 内容 | 主な項目 |
| --- | --- | --- |
| Episode | 1つの話題を扱う制作単位。 | episode_id, title, status, created_at |
| Episode Specification | エピソードの制作仕様。 | episode_id, brief_id, profile_ids, asset_ids |
| Topic Seed | 話題の候補。 | seed_id, source_url, entity, status |
| Topic Pool Entry | Topic Poolの候補とスコア。 | seed_id, score, coverage, status |
| Topic Template | 話題の切り口。 | template_id, question_pattern, fields |
| Conversation Template | 会話の展開パターン。 | structure_id, beats, suitable_fields |
| Topic Brief | 主題。 | brief_id, core_question, sub_questions, scope |
| Research Dossier | 調査資料。 | dossier_id, plan, claims, cultural_notes |
| Claim | 出典付きの主張。 | claim_id, text, source_url, confidence |
| Plot | 会話の展開設計。 | plot_id, structure_id, beats, total_duration |
| Beat | プロットの構成単位。 | beat_id, purpose, claim_ids, duration |
| Script | 台本。 | script_id, utterances, language_profile_id |
| Utterance | 発話。 | utterance_id, speaker, text, function |
| Asset | BGM、環境音、背景画像。 | asset_id, type, mood, license |
| Profile | 言語、音声、映像、ホストの設定。 | profile_id, type, version, values |
| Publishing Template | タイトルと概要欄の形式。 | template_id, title_pattern, description_pattern |
| Pipeline Run | パイプラインの実行。 | run_id, episode_id, started_at, status |
| Step Run | ステップの実行。 | step_id, run_id, input_hash, status |
| Artifact | 成果物のファイル。 | artifact_id, step_id, path, hash |
| Approval | 人間の承認。 | approval_id, episode_id, target, result |
| Quality Check | 品質検査の結果。 | check_id, episode_id, target, result, details |
| Expression Usage | 学習表現の使用履歴。 | usage_id, expression, episode_id, script_id |
| Field Usage | 分野の使用履歴。 | usage_id, field, episode_id, used_at |
| Topic Template Usage | 話題テンプレートの使用履歴。 | usage_id, template_id, episode_id, used_at |
| Conversation Template Usage | 会話構造テンプレートの使用履歴。 | usage_id, structure_id, episode_id, used_at |
| Seed Usage | 種の使用履歴。 | usage_id, seed_id, episode_id, used_at |
| Source Usage | 情報源の使用履歴。 | usage_id, url, domain, episode_id, used_at |
| Skill Run | skillの実行履歴。 | run_id, skill_name, skill_version, model, episode_id, status |
| Publication | 公開情報。 | publication_id, episode_id, published_at, visibility |

## 3. 関係

- EpisodeはEpisode Specificationを1つ持つ。
- EpisodeはTopic Brief、Research Dossier、Plot、Scriptをそれぞれ1つ持つ。
- Research DossierはClaimを複数持つ。
- PlotはBeatを複数持つ。
- ScriptはUtteranceを複数持つ。
- EpisodeはProfileとAssetを複数参照する。
- Pipeline RunはStep Runを複数持つ。
- Step RunはArtifactを複数持つ。
- EpisodeはApprovalを複数持つ。
- EpisodeはQuality Checkを複数持つ。
- EpisodeはExpression Usageを複数持つ。
- EpisodeはField Usageを1つ持つ。
- EpisodeはTopic Template Usageを1つ持つ。
- EpisodeはConversation Template Usageを1つ持つ。
- EpisodeはSeed Usageを1つ持つ。
- EpisodeはSource Usageを複数持つ。
- EpisodeはSkill Runを複数持つ。
- EpisodeはPublicationを0個または1個持つ。
- Topic SeedはTopic Pool Entryを0個または1個持つ。

## 4. 保存先

### 4.1 SQLite

| テーブル | 内容 |
| --- | --- |
| episodes | Episodeの基本情報と状態。 |
| episode_specs | Episode Specification。 |
| topic_seeds | 種。 |
| topic_pool | Topic Poolの候補とスコア。 |
| topic_templates | 話題テンプレート。 |
| conversation_templates | 会話構造テンプレート。 |
| topic_briefs | 主題。 |
| research_dossiers | 調査資料。 |
| claims | 主張と出典。 |
| plots | プロット。 |
| beats | ビート。 |
| scripts | 台本。 |
| utterances | 発話。 |
| assets | 素材のメタデータ。 |
| asset_usages | 素材の使用履歴。 |
| profiles | プロファイル。 |
| publishing_templates | パブリッシングテンプレート。 |
| runs | パイプラインの実行履歴。 |
| steps | ステップの実行履歴。 |
| artifacts | 成果物のパスとハッシュ。 |
| approvals | 承認の履歴。 |
| quality_checks | 品質検査の結果。 |
| expression_usages | 学習表現の使用履歴。 |
| field_usages | 分野の使用履歴。 |
| topic_template_usages | 話題テンプレートの使用履歴。 |
| conversation_template_usages | 会話構造テンプレートの使用履歴。 |
| seed_usages | 種の使用履歴。 |
| source_usages | 情報源の使用履歴。 |
| skill_runs | skillの実行履歴。 |
| publications | 公開情報。 |

### 4.2 ファイル

| パス | 内容 |
| --- | --- |
| `data/pipeline.db` | SQLiteのデータベース。 |
| `data/episodes/<episode_id>/spec.json` | Episode Specification。 |
| `data/episodes/<episode_id>/01_brief/brief.json` | 主題。 |
| `data/episodes/<episode_id>/02_research/dossier.json` | 調査資料。 |
| `data/episodes/<episode_id>/03_plot/plot.json` | プロット。 |
| `data/episodes/<episode_id>/04_script/script.json` | 台本。 |
| `data/episodes/<episode_id>/05_audio/` | `utterances.json`、`timeline.json`、`voice.wav`、`audio_master.wav`。 |
| `data/episodes/<episode_id>/06_subtitles/` | `bilingual.ass`、`bilingual.srt`、`en.srt`、`ja.srt`、`subtitles.json`。 |
| `data/episodes/<episode_id>/07_video/final.mp4` | 完成動画。 |
| `data/episodes/<episode_id>/08_metadata/` | `render-plan.json`、`render-result.json`、公開用メタデータ。 |
| `data/cache/tts/<hash>.wav` | TTS音声のキャッシュ。 |
| `assets/bgm/` | BGMと `catalog.json`、`CREDITS.md`。 |
| `assets/ambient/` | 環境音。 |
| `assets/background/` | 背景画像と `catalog.json`。 |
| `prompts/` | プロンプト。 |
| `data/conversation-structures.json` | 会話構造テンプレートとムーブ。 |
| `skills/content-studio/` | content-studio skillの定義。 |
| `server/` | ローカルTTSサーバー。 |
| `logs/` | 実行ログ。 |

## 5. スキーマ

### 5.1 Episode Specification

| 項目 | 型 | 必須 |
| --- | --- | --- |
| episode_id | string | はい |
| seed_id | string | はい |
| title | string | はい |
| topic | string | はい |
| field | string | はい |
| region | string | いいえ |
| era | string | いいえ |
| topic_template_id | string | はい |
| conversation_structure_id | string | はい |
| host_profile_ids | string[] | はい |
| language_profile_id | string | はい |
| audio_profile_id | string | はい |
| visual_profile_id | string | はい |
| target_duration_min | number | はい |
| target_duration_max | number | はい |
| learning_expressions | string[] | はい |
| mood | string | はい |
| asset_ids | string[] | いいえ |

### 5.2 Topic Brief

| 項目 | 型 | 必須 |
| --- | --- | --- |
| brief_id | string | はい |
| core_question | string | はい |
| scope_in | string[] | はい |
| scope_out | string[] | はい |
| sub_questions | string[] | はい |
| expected_surprise | string | はい |
| target_duration_min | number | はい |
| target_duration_max | number | はい |
| learning_expressions | string[] | はい |
| cultural_notes | string[] | いいえ |

### 5.3 Research Dossier

| 項目 | 型 | 必須 |
| --- | --- | --- |
| dossier_id | string | はい |
| research_plan | object | はい |
| claims | Claim[] | はい |
| examples | string[] | いいえ |
| numbers | object[] | いいえ |
| counterpoints | string[] | いいえ |
| uncertainties | string[] | いいえ |
| cultural_notes | string[] | いいえ |

### 5.4 Claim

| 項目 | 型 | 必須 |
| --- | --- | --- |
| claim_id | string | はい |
| text | string | はい |
| source_url | string | はい |
| domain | string | はい |
| quote | string | いいえ |
| confidence | high, medium, low | はい |
| date | string | いいえ |
| region | string | いいえ |

### 5.5 PlotとScript

| エンティティ | 主な項目 |
| --- | --- |
| Plot | plot_id, structure_id, language, beats, moves, total_duration_sec |
| Beat | beat_id, purpose, claim_ids, target_expressions, duration_sec |
| Script | script_id, utterances, language_profile_id |
| Utterance | utterance_id, speaker, text_en, text_ja, function, move, target_expressions, estimated_duration_sec |

### 5.6 Asset

| 項目 | 型 | 必須 |
| --- | --- | --- |
| asset_id | string | はい |
| type | bgm, ambient, background | はい |
| path | string | はい |
| mood | string | はい |
| energy | number | いいえ |
| license | string | はい |
| source_url | string | いいえ |
| duration_sec | number | いいえ |

## 6. 検証

- 成果物のJSONはJSON Schemaで検証する。
- SQLiteは外部キー制約と一意制約を使う。
- Claimのsource_urlは空にできない。
- Episode Specificationの必須項目が欠ける場合は保存しない。
- 成果物のハッシュが記録と一致しない場合は再生成する。
- 状態遷移は決められた組み合わせだけにする。

## 7. ライフサイクル

### 7.1 Episodeの状態

| 状態 | 意味 |
| --- | --- |
| planned | 制作対象として登録済み。 |
| generating | ステップを実行中。 |
| review | 人間の承認待ち。 |
| approved | 承認済み。 |
| published | 公開済み。 |
| archived | 保管のみ。 |

### 7.2 成果物の状態

| 状態 | 意味 |
| --- | --- |
| created | 生成済み。 |
| validated | 検証済み。 |
| approved | 承認済み。 |
| superseded | 新しいバージョンに置き換えられた。 |

- 成果物は作成後に変更しない。
- 再生成では新しいバージョンを作り、古い版をsupersededにする。
- 承認済みのEpisodeを再生成した場合は、承認状態をreviewに戻す。

## 8. 移行

- SQLiteのスキーマバージョンを保存する。
- 移行は前方向のみのSQLファイルで行う。
- 成果物のJSONにもスキーマバージョンを保存する。
- 古いスキーマの成果物は読み込み時に変換する。
- 変換できない場合は再生成する。

## 9. 未決事項

- 実行ログ、成果物、使用履歴の保存期間。
- キャッシュの削除方針。
- 長尺動画のデータ構造。
- 複数レベルのEpisodeを関連付ける方法。
- skillの配布方法とバージョン管理。
- 情報源の品質評価の保存方法。
