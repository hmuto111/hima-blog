import { revalidate } from "void/isr";

/** 記事を変更したら、キャッシュした公開ページを消す。タグは全ページに出るので全部消す */
export const purgePages = async () => {
  try {
    await revalidate({ all: true });
  } catch (error) {
    // 記事の保存は済んでいる。古いページは期限が来れば更新される
    console.error("ページのキャッシュを消せませんでした:", error);
  }
};
