// 旧環境（PostgreSQL + S3）の記事を、D1 用の SQL と R2 用の画像ファイルに書き出す。
// 旧環境は読み取るだけで、変更しない。
//
//   DATABASE_URL=postgresql://... AWS_IMAGE_STORE_URL=https://... node scripts/export-postgres.mjs
//
// psql コマンドが必要。出力先は migration-data/。
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";

const { DATABASE_URL, AWS_IMAGE_STORE_URL } = process.env;
if (!DATABASE_URL || !AWS_IMAGE_STORE_URL) {
  console.error("DATABASE_URL と AWS_IMAGE_STORE_URL を設定してください");
  process.exit(1);
}

const OUT = "migration-data";
const IMAGES = join(OUT, "images");
// D1 は1つの SQL 文を100KBまでに制限しているので、長い本文は分けて追記する
const CONTENT_CHUNK = 20_000;

const query = (sql) =>
  JSON.parse(
    execFileSync(
      "psql",
      [
        DATABASE_URL,
        "-XAtq",
        "-v",
        "ON_ERROR_STOP=1",
        "-c",
        `select coalesce(json_agg(t), '[]') from (${sql}) t`,
      ],
      {
        encoding: "utf8",
        maxBuffer: 1024 ** 3,
        env: { ...process.env, PGCLIENTENCODING: "UTF8" },
      }
    )
  );

const text = (value) => `'${value.replaceAll("'", "''")}'`;
const number = (value) => {
  if (!Number.isSafeInteger(value)) throw new Error(`数値ではありません: ${value}`);
  return String(value);
};

const chunks = (value) => {
  const chars = Array.from(value);
  const result = [];
  for (let i = 0; i < chars.length; i += CONTENT_CHUNK) {
    result.push(chars.slice(i, i + CONTENT_CHUNK).join(""));
  }
  return result;
};

const articles = query(`
  select id, title, img, tag, view, content,
         (extract(epoch from post) * 1000)::bigint as post,
         (extract(epoch from updated) * 1000)::bigint as updated
  from article order by id`);
const tags = query("select id, name from tag order by id");
const tagIds = new Set(tags.map((tag) => tag.id));

const base = AWS_IMAGE_STORE_URL.replace(/\/+$/, "") + "/";
const escapedBase = base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const imageUrl = new RegExp(`${escapedBase}([\\w-]+\\.\\w+)`, "g");
const imageNames = new Set();
const rewrite = (value) =>
  value.replace(imageUrl, (_, name) => {
    imageNames.add(name);
    return `/images/${name}`;
  });

const sql = [];
for (const tag of tags) {
  sql.push(`INSERT INTO tag (id, name) VALUES (${number(tag.id)}, ${text(tag.name)});`);
}
for (const article of articles) {
  const id = number(article.id);
  const [first = "", ...rest] = chunks(rewrite(article.content));
  const values = [
    id,
    text(article.title),
    text(rewrite(article.img)),
    number(article.view),
    number(article.post),
    number(article.updated),
    text(first),
  ];
  sql.push(
    `INSERT INTO article (id, title, img, view, post, updated, content) VALUES (${values.join(", ")});`
  );
  for (const chunk of rest) {
    sql.push(`UPDATE article SET content = content || ${text(chunk)} WHERE id = ${id};`);
  }
  [...new Set(article.tag)]
    .filter((tagId) => tagIds.has(tagId))
    .forEach((tagId, position) => {
      sql.push(
        `INSERT INTO article_tag (article_id, tag_id, position) VALUES (${id}, ${number(tagId)}, ${position});`
      );
    });
}

mkdirSync(IMAGES, { recursive: true });
writeFileSync(join(OUT, "import.sql"), sql.join("\n") + "\n");

const failed = [];
for (const name of imageNames) {
  try {
    const response = await fetch(base + name);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    writeFileSync(
      join(IMAGES, basename(name)),
      Buffer.from(await response.arrayBuffer())
    );
  } catch (error) {
    failed.push(`${name}: ${error.message}`);
  }
}

console.log(`記事 ${articles.length}件、タグ ${tags.length}件を ${OUT}/import.sql に書き出しました`);
console.log(`画像 ${imageNames.size - failed.length}/${imageNames.size}件を ${IMAGES}/ に保存しました`);
if (failed.length > 0) {
  console.error("取得できなかった画像:\n" + failed.join("\n"));
  process.exitCode = 1;
}
