import { defineHandler } from "void";
import { incrementView } from "../../../../../src/server/articles";
import { articleNotFound, parseId } from "../../../../../src/server/params";

export const PATCH = defineHandler(async (c) => {
  const updated = await incrementView(parseId(c.req.param("id")));
  if (!updated) throw articleNotFound();
  return { message: "閲覧数を更新しました" };
});
