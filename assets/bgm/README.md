# BGM Library

エピソードのムードに合わせて選ぶBGMのライブラリ。音声、BGM、環境音は独立した素材として保存する。

## 収録方針

- YouTubeで公開・編集・再利用できるライセンスの音源だけを使う。
- 各音源に、タイトル、作者、出典、ライセンス、ムード、エネルギー、長さを付ける。
- 同じ曲を短期間に繰り返さない。
- BGMは音声より12dB以上小さくする。
- エピソード内では原則として同じムードを維持する。

## ムード

| ムード | 音の例 | 現在の収録 |
| --- | --- | --- |
| Warm / Cozy | ソフトピアノ、軽いジャズ | Easy Lemon |
| Curious / Spacious | アンビエント、シンセパッド | Floating Cities |
| Reflective / Nostalgic | 穏やかなピアノ、アコースティック | Air Prelude |
| Light / Modern | 軽いLo-fi、ソフトなビート | Carefree |

## 素材の追加

1. 音源を `assets/bgm/<source>/` に保存する。
2. `catalog.json` にメタデータを追加する。
3. `CREDITS.md` に必要なクレジットを追加する。
4. ライセンスが確認できない音源は使わない。

## フリー音源の候補

| 提供元 | ライセンスの傾向 | 注意 |
| --- | --- | --- |
| [Incompetech](https://incompetech.com/music/royalty-free/) | CC BY | クレジット必須。現在の収録元。 |
| [Free Music Archive](https://freemusicarchive.org/) | CC0、CC BY、CC BY-NCなど | NCとNDは使わない。Content IDの申し立てに注意する。 |
| [Pixabay Music](https://pixabay.com/music/) | Pixabay Content License | 商用利用可。最新のライセンスを確認する。 |
| [YouTube Audio Library](https://www.youtube.com/audiolibrary) | YouTubeの利用条件 | アカウントが必要。曲ごとに条件を確認する。 |
| [Chosic](https://www.chosic.com/free-music/all/) | CC BYなど | 曲ごとにライセンスを確認する。 |

## ファイル

- `catalog.json`: 収録曲のメタデータ。
- `CREDITS.md`: クレジット表記。
- `incompetech/`: ダウンロードした音源。
