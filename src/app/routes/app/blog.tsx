import { useEffect } from "react";
import { useLoaderData } from "react-router";
import type { ArticleData } from "@/app/loaders";
import { Article } from "@/features/blog/components/article/article";
import { TableOfContents } from "@/features/blog/components/table-of-contents/table-of-contents";
import styles from "@/features/blog/styles/blog.module.css";
import { countupArticleView } from "@/features/blog/api/countup-view";
import { excerpt } from "@/features/blog/utils/excerpt";
import { ArticleSEO, PageSEO } from "@/components/SEO";

const VIEW_COUNT_DELAY = 30_000;

const Blog = () => {
  const { article } = useLoaderData<ArticleData>();
  const id = article?.id;

  // 30秒読まれたら閲覧数に数える
  useEffect(() => {
    if (id === undefined) return;
    const timer = setTimeout(() => {
      countupArticleView(String(id)).catch((error) =>
        console.error("ビューカウントエラー:", error)
      );
    }, VIEW_COUNT_DELAY);
    return () => clearTimeout(timer);
  }, [id]);

  if (!article) {
    return (
      <>
        <PageSEO
          title="記事が見つかりません"
          description="お探しの記事は存在しないか、削除された可能性があります。"
          noindex
        />
        <div className={styles.article_container}>
          <div className={styles.article_index}></div>
          <div>記事が見つかりません</div>
        </div>
      </>
    );
  }

  return (
    <>
      <ArticleSEO article={article} description={excerpt(article.content)} />
      <div className={styles.article_container}>
        <div className={styles.article_index}>
          <TableOfContents contents={article.content} />
        </div>
        <Article article={article} />
      </div>
    </>
  );
};

export default Blog;
