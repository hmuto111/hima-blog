import { defineHandler } from "void";
import { getArticle } from "../../../../src/server/articles";
import { articleNotFound, parseId } from "../../../../src/server/params";

export const GET = defineHandler(async (c) => {
  const article = await getArticle(parseId(c.req.param("id")));
  if (!article) throw articleNotFound();
  return article;
});
