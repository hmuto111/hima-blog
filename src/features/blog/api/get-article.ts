import { fetch, FetchError } from "void/client";
import type { DataSource } from "@/app/data";
import type { ArticleContent } from "../types/article";

export const getArticleContent = (id: string): Promise<ArticleContent> =>
  fetch("/api/v1/article/[id]", { params: { id } });

export const clientDataSource: DataSource = {
  listArticles: () => fetch("/api/v1/article"),
  listTags: () => fetch("/api/v1/article/tag"),
  searchArticles: (condition) =>
    fetch("/api/v1/article/search", { method: "POST", body: condition }),
  getArticle: async (id) => {
    try {
      return await getArticleContent(id);
    } catch (error) {
      if (error instanceof FetchError && error.status === 404) return null;
      throw error;
    }
  },
};
