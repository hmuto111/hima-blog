import { defineHandler } from "void";
import { purgePages } from "../../../../../src/server/page-cache";
import { createArticle } from "../../../../../src/server/articles";
import { parseArticleForm } from "../../../../../src/server/article-form";

export const POST = defineHandler(async (c) => {
  const id = await createArticle(
    await parseArticleForm(await c.req.formData())
  );
  await purgePages();
  return { id, message: "記事を投稿しました" };
});
