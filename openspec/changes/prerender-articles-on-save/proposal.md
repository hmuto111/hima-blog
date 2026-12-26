# Proposal

## Why

記事ページを開くたびに、サーバーが Markdown の変換とコードの色付けをしている。手元の計測で約12〜84ミリ秒かかり、Workers の無料プランの上限（10ミリ秒）を超える。コードの多い記事が開けなくなるおそれがあるので、公開前に直す。

## What Changes

- 記事を保存するときに一度だけ HTML に変換し、Markdown と一緒に保存する
- 記事ページは、保存済みの HTML を返すだけにする
- 記事ページで、Markdown の変換とコードの色付けのための JavaScript を読み込まない
- 見出しのリンクを、行番号ではなく見出しの文字から作る。以前の行番号のリンク（`#12` など）は使えなくなる
- 変換方法を変えたときに、全記事を変換し直せるようにする
- 旧環境からの移行でも、HTML を一緒に作る

## Capabilities

### New Capabilities

- `article-rendering`: 記事の Markdown を表示用の HTML にし、公開ページで見せるまでの動作

### Modified Capabilities

なし

## Impact

- DB: `article` に列を追加する（マイグレーションあり）
- API: 記事の作成と更新で、変換済みの HTML と目次を受け取る
- 画面: 記事ページ、目次、編集画面のプレビュー
- スクリプト: `scripts/export-postgres.mjs`
