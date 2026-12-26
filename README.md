# Hima Blog

## 概要

HimaBlog は、@hmuto111 の個人的なブログサイトです。主に私が暇なときや気が向いたときに日々の学びや技術的な知見を共有する目的で運用されています。

## 技術スタック

[Void](https://void.cloud) を使い、画面と API を1つの Cloudflare Worker として動かします。

| 役割 | 使うもの |
|---|---|
| 画面 | React、React Router、Vite（公開ページは SSR、管理画面は SPA） |
| API | Void のファイルベースルーティング（Hono） |
| データベース | Cloudflare D1（Drizzle ORM） |
| 画像 | Cloudflare R2 |
| 認証 | Better Auth（メールアドレスとパスワード） |
| 定期実行 | Cron Triggers |

## ディレクトリ構成

```
.
├── routes            # API。ファイルの場所がそのままURLになる
│   ├── api/v1/article   # 一般公開の API
│   ├── api/v1/admin     # 管理者用の API（_middleware.ts でログインを確認する）
│   ├── images           # R2 の画像を返す
│   ├── sitemap.xml.ts   # 記事一覧から作るサイトマップ
│   └── robots.txt.ts
├── crons             # 定期実行（未使用画像の削除）
├── db                # テーブル定義とマイグレーション
├── src
│   ├── main.ssr.tsx     # サーバーで HTML を作る
│   ├── main.client.tsx  # ブラウザで動かし始める
│   ├── server        # API から呼ぶ処理
│   ├── app           # ページとルーティング
│   ├── components    # 共通のコンポーネント
│   └── features      # 機能ごとのモジュール（admin、blog）
├── scripts           # 旧環境からのデータ移行
├── tests
├── auth.ts           # 認証の設定
├── env.ts            # 環境変数の定義
└── void.config.ts    # Void の設定
```

## 開発

Node.js 24.22 以上と pnpm が必要です。D1 と R2 はローカルで動くので、Docker や Cloudflare のアカウントはいりません。

```bash
pnpm install
echo 'ADMIN_SETUP_TOKEN=local-setup-token' > .env
pnpm db:migrate
pnpm dev
```

`http://localhost:5173` で開きます。管理画面は `/admin/login` です。最初に、下の「管理者を作る」の手順で管理者を作ってください。

| コマンド | 内容 |
|---|---|
| `pnpm typecheck` | 型チェック |
| `pnpm lint` | ESLint |
| `pnpm test` | ビルドしてからテストを実行する |
| `pnpm db:generate` | `db/schema.ts` の変更からマイグレーションを作る |

## 描画のしくみ

- 公開ページは、サーバーが本文とメタ情報の入った HTML を返します。データの取得は `src/app/loaders.ts` にあり、サーバーでは DB から、ブラウザでは API から読みます。
- 描画したページは最大10分キャッシュします。記事を投稿、更新、削除すると、キャッシュを消します。ほかの地域のデータセンターには、最大10分は古いページが残ることがあります。閲覧数の表示も最大10分遅れます。
- 管理画面（`/admin`）はブラウザだけで描画し、検索エンジンには載せません。
- `/sitemap.xml` はアクセスのたびに記事一覧から作ります。Google Search Console には、公開後に1回だけ登録してください。
- `VITE_GOOGLE_SITE_VERIFICATION` を設定してビルドすると、Search Console の確認用タグが入ります。

## 管理者を作る

`ADMIN_SETUP_TOKEN` を送った人だけが登録できます。`URL` は対象の環境に合わせてください。

```bash
URL=http://localhost:5173
curl "$URL/api/auth/sign-up/email" \
  -H "content-type: application/json" \
  -H "origin: $URL" \
  -H "x-admin-setup-token: local-setup-token" \
  -d '{"name":"admin","email":"you@example.com","password":"長いパスワード"}'
```

## デプロイ

```bash
pnpm void connect --platform cloudflare   # 初回だけ。ブラウザでログインする
pnpm run deploy
```

`pnpm deploy` は pnpm の別のコマンドなので、`run` を付けてください。D1、R2、Cron Triggers の作成と、マイグレーションの適用も同時に行われます。生成された `void.lock.json` はコミットしてください。

初回のデプロイ後に、管理者を作ります。

1. `pnpm void secret put ADMIN_SETUP_TOKEN` で、推測されにくい長い文字列を設定する
2. 「管理者を作る」の `URL` とトークンを本番のものに変えて実行する
3. `pnpm void secret delete ADMIN_SETUP_TOKEN` で消す。消すと、誰も新規登録できなくなる

## 旧環境（PostgreSQL + S3）からのデータ移行

記事を投稿する前の、空の D1 に対して1回だけ実行します。旧環境は読み取るだけで、変更しません。`psql` が必要です。

```bash
# 1. 記事を migration-data/import.sql に、画像を migration-data/images/ に書き出す
DATABASE_URL='postgresql://...' AWS_IMAGE_STORE_URL='https://...' \
  node scripts/export-postgres.mjs

# 2. D1 に取り込む（--remote を外すとローカルに入る）
pnpm void db execute --remote --file migration-data/import.sql

# 3. R2 に画像を入れる。バケット名は void.lock.json か Cloudflare の画面で確認する
BUCKET=バケット名
for file in migration-data/images/*; do
  npx wrangler r2 object put "$BUCKET/images/$(basename "$file")" --file "$file" --remote
done
```

記事の ID は変わらないので、`/blog/:id` の URL はそのまま使えます。管理者のアカウントは移行されないので、作り直してください。
