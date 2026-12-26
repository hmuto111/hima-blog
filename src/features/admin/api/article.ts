import { fetch } from "void/client";
import { EditArticleType } from "../types/edit-article";

const toFormData = (article: EditArticleType) => {
  const form = new FormData();
  form.append("title", article.title);
  form.append("content", article.content);
  form.append("tag", JSON.stringify(article.tag));
  if (article.img) form.append("img", article.img);
  return form;
};

export const createArticle = (article: EditArticleType) =>
  fetch("/api/v1/admin/article", {
    method: "POST",
    body: toFormData(article),
  });

export const updateArticle = (id: string, article: EditArticleType) =>
  fetch("/api/v1/admin/article/[id]", {
    method: "PUT",
    params: { id },
    body: toFormData(article),
  });

export const deleteArticle = (id: string) =>
  fetch("/api/v1/admin/article/[id]", { method: "DELETE", params: { id } });

export const uploadImage = (file: File) => {
  const form = new FormData();
  form.append("file", file);
  return fetch("/api/v1/admin/image", { method: "POST", body: form });
};
