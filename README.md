# moment-board

共有モニター（ラズパイ 4）に出すダッシュボード。表示データは stay-watch-slackbot の `GET /api/board` から取る。

## 開発

```sh
pnpm install
cp .env.example .env   # VITE_USE_MOCK=true でモックデータを使う
pnpm dev
```

## 通知のテスト

通知画面（`public/notice.mp4` の動画を 30 秒流し、5 秒後に下へ情報の帯を重ねる）は、API が通知を返さなくても次の方法で出せる。モックでも実データでも使える。

| 方法 | 動き |
| --- | --- |
| キーボードの `n` | その場でテスト通知を出す |
| URL に `?test-notice` を付ける（例 `http://localhost:4173/?test-notice`） | 読み込みの 3 秒後にテスト通知を出す |

API の通知は 1 日（JST）1 回まで出す（1 日 1 回の判定は slackbot が行い、これは重ねての安全装置）。テスト通知はこの回数に数えない。

テスト通知の「○時から」「おすすめの活動」「参加できそうな人」は、今の表示データの次の時間帯から作る。テスト通知は「出した通知」として記録しない。

## ラズパイでの起動

音つきの動画を自動で流すため、Chromium を次のオプションで起動する。付けないと、動画は音なしで流れ、右上に「音声の自動再生がブロックされています」と出る。

```sh
chromium-browser --kiosk --autoplay-policy=no-user-gesture-required http://localhost:4173/
```

音量は `.env` の `VITE_NOTICE_VOLUME`（0〜1）で変える。モニターにスピーカーがないので、ラズパイの 3.5mm 端子か USB にスピーカーをつなぐ。
