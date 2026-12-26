import {
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
} from "void/schema-d1";

export const article = sqliteTable(
  "article",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    title: text("title").notNull(),
    img: text("img").notNull().default(""),
    view: integer("view").notNull().default(0),
    post: integer("post", { mode: "timestamp_ms" }).notNull(),
    updated: integer("updated", { mode: "timestamp_ms" }).notNull(),
    content: text("content").notNull(),
  },
  (t) => [index("idx_article_post").on(t.post)]
);

export const tag = sqliteTable("tag", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(),
});

export const articleTag = sqliteTable(
  "article_tag",
  {
    articleId: integer("article_id")
      .notNull()
      .references(() => article.id, { onDelete: "cascade" }),
    tagId: integer("tag_id")
      .notNull()
      .references(() => tag.id, { onDelete: "cascade" }),
    // 入力されたタグの並び順
    position: integer("position").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.articleId, t.tagId] }),
    index("idx_article_tag_tag").on(t.tagId),
  ]
);
