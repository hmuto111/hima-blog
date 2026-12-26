import { data, type LoaderFunctionArgs } from "react-router";
import type { DataSource, SearchCondition } from "./data";

const MAX_WORD_LENGTH = 200;

const searchCondition = (url: string): SearchCondition | null => {
  const params = new URL(url).searchParams;
  const word = params.get("q")?.trim().slice(0, MAX_WORD_LENGTH);
  if (word) return { word };
  const tag = params.get("tag");
  return tag ? { tag } : null;
};

export const createLoaders = (source: DataSource) => ({
  layout: async () => {
    try {
      return { tags: await source.listTags() };
    } catch (error) {
      // タグが取れなくても、記事は読めるようにする
      console.error("タグの取得に失敗しました:", error);
      return { tags: [] };
    }
  },

  articles: async ({ request }: LoaderFunctionArgs) => {
    const condition = searchCondition(request.url);
    if (!condition) {
      return { articles: await source.listArticles(), message: null };
    }
    const articles = await source.searchArticles(condition);
    return {
      articles,
      message:
        articles.length > 0
          ? `${articles.length}件の記事が見つかりました`
          : "該当する記事が見つかりませんでした",
    };
  },

  article: async ({ params }: LoaderFunctionArgs) => {
    const article = await source.getArticle(params.id ?? "");
    return data({ article }, { status: article ? 200 : 404 });
  },

  notFound: () => data(null, { status: 404 }),
});

type Loaders = ReturnType<typeof createLoaders>;
export type LayoutData = Awaited<ReturnType<Loaders["layout"]>>;
export type ArticlesData = Awaited<ReturnType<Loaders["articles"]>>;
export type ArticleData = Awaited<ReturnType<Loaders["article"]>>["data"];
