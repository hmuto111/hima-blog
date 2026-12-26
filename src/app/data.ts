import type { ArticleContent, ArticleInfo } from "@/features/blog/types/article";
import type { ResponseTag } from "@/types/tag";

export type SearchCondition = { word: string } | { tag: string };

/**
 * ページの表示に必要なデータの取得元。
 * サーバーでは DB から、ブラウザでは API から読む。
 */
export type DataSource = {
  listArticles: () => Promise<ArticleInfo[]>;
  searchArticles: (condition: SearchCondition) => Promise<ArticleInfo[]>;
  /** 記事がなければ null */
  getArticle: (id: string) => Promise<ArticleContent | null>;
  listTags: () => Promise<ResponseTag[]>;
};
