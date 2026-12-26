import type { DataSource } from "../app/data";
import {
  getArticle,
  listArticles,
  listTags,
  searchByTag,
  searchByWords,
} from "./articles";

export const serverDataSource: DataSource = {
  listArticles,
  listTags,
  searchArticles: (condition) =>
    "word" in condition
      ? searchByWords(condition.word)
      : searchByTag(condition.tag),
  getArticle: async (id) =>
    /^[1-9]\d{0,14}$/.test(id) ? getArticle(Number(id)) : null,
};
