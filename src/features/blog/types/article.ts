export type ArticleInfo = {
  id: number;
  title: string;
  img: string;
  tag: string[];
  view: number;
  post: string;
};

export type ArticleContent = {
  id: number;
  title: string;
  img: string;
  tag: string[];
  view: number;
  post: string;
  updated: string;
  content: string;
};

/** 検索結果。画面遷移の state で一覧ページに渡す */
export type SearchResult = {
  articles: ArticleInfo[];
  message: string;
};
