import { defineHandler, waitUntil } from "void";
import { purgePages } from "../../../../../src/server/page-cache";
import { deleteArticle, updateArticle } from "../../../../../src/server/articles";
import { parseArticleForm } from "../../../../../src/server/article-form";
import { deleteOrphanedImages } from "../../../../../src/server/images";
import { articleNotFound, parseId } from "../../../../../src/server/params";

export const PUT = defineHandler(async (c) => {
  const id = parseId(c.req.param("id"));
  const input = await parseArticleForm(await c.req.formData());

  const before = await updateArticle(id, input);
  if (!before) throw articleNotFound();

  await purgePages();
  waitUntil(deleteOrphanedImages(before));
  return { message: "記事を更新しました" };
});

export const DELETE = defineHandler(async (c) => {
  const deleted = await deleteArticle(parseId(c.req.param("id")));
  if (!deleted) throw articleNotFound();

  await purgePages();
  waitUntil(deleteOrphanedImages(deleted));
  return { message: "記事を削除しました" };
});
