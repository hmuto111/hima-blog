import { fetch } from "void/client";
import { ArticleInfo, ArticleContent } from "../types/article";
import { ResponseTag } from "@/types/tag";

export const getArticleData = (): Promise<ArticleInfo[]> =>
  fetch("/api/v1/article");

export const getArticleContent = (id: string): Promise<ArticleContent> =>
  fetch("/api/v1/article/[id]", { params: { id } });

export const getArticleBySearch = (
  condition: { word: string } | { tag: string }
): Promise<ArticleInfo[]> =>
  fetch("/api/v1/article/search", { method: "POST", body: condition });

export const getTags = (): Promise<ResponseTag[]> =>
  fetch("/api/v1/article/tag");
