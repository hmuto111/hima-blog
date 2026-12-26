import { article, articleTag, tag } from "@schema";
import { and, asc, db, desc, eq, sql } from "void/db";
import type { SQL } from "void/db";

export type ArticleInput = {
  title: string;
  content: string;
  tags: string[];
  /** undefined のときは既存のカード画像を変えない */
  img?: string;
};

const MAX_SEARCH_WORDS = 10;

const dateFormat = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

// Workers のタイムゾーンは UTC なので、日本時間を明示する
const formatDate = (date: Date) => dateFormat.format(date);

// D1 の LIKE はパターンが50バイトまでなので instr を使う
const containsText = (column: SQL | typeof article.title, word: string) =>
  sql`instr(lower(${column}), lower(${word})) > 0`;

const tagsByArticle = async (articleId?: number) => {
  const rows = await db
    .select({ articleId: articleTag.articleId, name: tag.name })
    .from(articleTag)
    .innerJoin(tag, eq(tag.id, articleTag.tagId))
    .where(
      articleId === undefined ? undefined : eq(articleTag.articleId, articleId)
    )
    .orderBy(asc(articleTag.position));

  const result = new Map<number, string[]>();
  for (const row of rows) {
    const names = result.get(row.articleId);
    if (names) names.push(row.name);
    else result.set(row.articleId, [row.name]);
  }
  return result;
};

const listWhere = async (where?: SQL) => {
  const [rows, tags] = await Promise.all([
    db
      .select({
        id: article.id,
        title: article.title,
        img: article.img,
        view: article.view,
        post: article.post,
      })
      .from(article)
      .where(where)
      .orderBy(desc(article.post), desc(article.id)),
    tagsByArticle(),
  ]);

  return rows.map((row) => ({
    ...row,
    tag: tags.get(row.id) ?? [],
    post: formatDate(row.post),
  }));
};

export const listArticles = () => listWhere();

export const searchByWords = (input: string) => {
  const words = input
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, MAX_SEARCH_WORDS);
  if (words.length === 0) return Promise.resolve([]);

  return listWhere(
    and(
      ...words.map(
        (word) =>
          sql`(${containsText(article.title, word)} or ${containsText(sql`${article.content}`, word)})`
      )
    )
  );
};

export const searchByTag = (name: string) =>
  listWhere(
    sql`${article.id} in (
      select ${articleTag.articleId} from ${articleTag}
      inner join ${tag} on ${tag.id} = ${articleTag.tagId}
      where ${tag.name} = ${name}
    )`
  );

export const getArticle = async (id: number) => {
  const [[row], tags] = await Promise.all([
    db.select().from(article).where(eq(article.id, id)),
    tagsByArticle(id),
  ]);
  if (!row) return null;

  return {
    ...row,
    tag: tags.get(id) ?? [],
    post: formatDate(row.post),
    updated: formatDate(row.updated),
  };
};

/** サイトマップ用。新しい順 */
export const listArticleUpdates = () =>
  db
    .select({ id: article.id, updated: article.updated })
    .from(article)
    .orderBy(desc(article.post), desc(article.id));

/** 使われているタグと、そのタグが付いた記事の数 */
export const listTags = () =>
  db
    .select({
      name: tag.name,
      used: sql<number>`count(*)`,
    })
    .from(tag)
    .innerJoin(articleTag, eq(articleTag.tagId, tag.id))
    .groupBy(tag.id)
    .orderBy(asc(tag.id));

export const incrementView = async (id: number) => {
  const rows = await db
    .update(article)
    .set({ view: sql`${article.view} + 1` })
    .where(eq(article.id, id))
    .returning({ id: article.id });
  return rows.length > 0;
};

const ensureTags = async (names: string[]) => {
  const unique = [...new Set(names)];
  for (const name of unique) {
    await db.insert(tag).values({ name }).onConflictDoNothing();
  }
  return unique;
};

const linkTag = (articleId: number, name: string, position: number) =>
  db.insert(articleTag).values({
    articleId,
    tagId: sql`(select ${tag.id} from ${tag} where ${tag.name} = ${name})`,
    position,
  });

export const createArticle = async (input: ArticleInput) => {
  const names = await ensureTags(input.tags);
  const now = new Date();
  const [created] = await db
    .insert(article)
    .values({
      title: input.title,
      content: input.content,
      img: input.img ?? "",
      post: now,
      updated: now,
    })
    .returning({ id: article.id });

  try {
    const [first, ...rest] = names.map((name, i) =>
      linkTag(created.id, name, i)
    );
    if (first) await db.batch([first, ...rest]);
  } catch (error) {
    await db.delete(article).where(eq(article.id, created.id));
    throw error;
  }
  return created.id;
};

/** 更新前の行を返す。記事がなければ null */
export const updateArticle = async (id: number, input: ArticleInput) => {
  const [before] = await db.select().from(article).where(eq(article.id, id));
  if (!before) return null;

  const names = await ensureTags(input.tags);
  await db.batch([
    db
      .update(article)
      .set({
        title: input.title,
        content: input.content,
        updated: new Date(),
        ...(input.img === undefined ? {} : { img: input.img }),
      })
      .where(eq(article.id, id)),
    db.delete(articleTag).where(eq(articleTag.articleId, id)),
    ...names.map((name, i) => linkTag(id, name, i)),
  ]);
  return before;
};

/** 削除した行を返す。記事がなければ null */
export const deleteArticle = async (id: number) => {
  const [deleted] = await db
    .delete(article)
    .where(eq(article.id, id))
    .returning();
  return deleted ?? null;
};
