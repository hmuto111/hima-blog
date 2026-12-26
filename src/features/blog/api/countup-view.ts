import { fetch } from "void/client";

export const countupArticleView = (id: string) =>
  fetch("/api/v1/article/view/[id]", { method: "PATCH", params: { id } });
