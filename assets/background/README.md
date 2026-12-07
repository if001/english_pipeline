# Background Visual Library

エピソードの背景画像とレイヤーのライブラリ。映像を見なくても内容を理解できる構成を目指す。

## 方針

- 背景は静止画をストックし、プログラムでゆっくり動かす。
- 背景、アニメーション、番組ロゴ、タイトル、話者表示、波形、字幕を独立したレイヤーとして扱う。
- 色、フォント、レイアウト、動きはVisual Profileで管理する。
- 具体的なデザインはモックで検証してから決める。
- 映像を見なくても内容を理解できるようにする。

## 背景の候補

| 候補 | 内容 | 初期の扱い |
| --- | --- | --- |
| 固定のラジオ空間 | 落ち着いた部屋や抽象的な空間 | 最初のベース候補 |
| 話題に対応したイラスト | 食文化、歴史、科学などの挿絵 | サムネイルや場面転換で使う |
| ジェネラティブアート | グラデーション、粒子、光の動き | プログラムで生成する |
| ポッドキャストプレイヤー風の画面 | 再生バー、波形、タイトル | UI風のレイアウト |

## ムード

| ムード | 色の方向 | 現在の収録 |
| --- | --- | --- |
| Warm / Cozy | 赤、オレンジ、茶色 | `placeholders/warm.png` |
| Curious / Spacious | 青、紫、暗い背景 | `placeholders/curious.png` |
| Reflective / Nostalgic | 灰色、青緑、落ち着いた色 | `placeholders/reflective.png` |
| Light / Modern | 明るいベージュ、白、淡い色 | `placeholders/light.png` |

## フリー画像の候補

| 提供元 | ライセンスの傾向 | 注意 |
| --- | --- | --- |
| [Unsplash](https://unsplash.com/license) | Unsplash License | 商用利用可。最新のライセンスを確認する。 |
| [Pexels](https://www.pexels.com/license/) | Pexels License | 商用利用可。最新のライセンスを確認する。 |
| [Pixabay](https://pixabay.com/service/license-summary/) | Pixabay Content License | 商用利用可。最新のライセンスを確認する。 |
| [Wikimedia Commons](https://commons.wikimedia.org/) | 画像ごとに異なる | パブリックドメインまたはCC BYを選ぶ。 |

## プレースホルダー

`placeholders/` の画像は、パイプライン検証用にFFmpegで生成した抽象的なグラデーションである。本番ではフリー画像またはLLM生成画像に差し替える。

## 追加方法

1. 画像を `assets/background/<source>/` に保存する。
2. `catalog.json` にムード、色、主題、ライセンス、出典を追加する。
3. 1920x1080、30fpsの映像で見切れがないか確認する。
4. ライセンスが確認できない画像は使わない。

## レイヤー

| レイヤー | 内容 | 必須 |
| --- | --- | --- |
| 背景 | 静止画とゆっくりした動き | 必須 |
| ロゴ | 番組ロゴ | 必須 |
| タイトル | エピソードタイトル | 必須 |
| 話者表示 | 話者の名前またはアイコン | 必須 |
| 字幕 | 英語と日本語 | 必須 |
| 波形 | 音声波形 | 任意 |
