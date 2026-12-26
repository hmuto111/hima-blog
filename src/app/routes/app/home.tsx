import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Card } from "@/features/blog/components/card/card";
import Spinner from "@/components/spinner/spinner";
import { ArticleInfo, SearchResult } from "@/features/blog/types/article";
import styles from "@/features/blog/styles/home.module.css";
import { getArticleData } from "@/features/blog/api/get-article";
import { PageSEO } from "@/components/SEO";

const Home = () => {
  const location = useLocation();
  const [articleData, setArticleData] = useState<ArticleInfo[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const searchResult: SearchResult | undefined = location.state?.searchResult;
  const isSearch = Boolean(searchResult);
  const articles = searchResult?.articles ?? articleData;
  const message = searchResult?.message;

  useEffect(() => {
    if (isSearch) return;

    const fetchArticleData = async () => {
      try {
        setIsLoading(true);
        setArticleData(await getArticleData());
      } catch (error) {
        console.error("Error fetching article data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchArticleData();
  }, [isSearch]);

  if (isLoading && !isSearch) {
    return <Spinner size={"large"} />;
  } else {
    return (
      <>
        <PageSEO
          title={"ホーム"}
          description="@hmuto111が暇なときに技術的な知見や日々の学びを共有するブログサイトです."
          tags={[
            "@hmuto111",
            "ブログ",
            "技術",
            "プログラミング",
            "IT",
            "Hima Blog",
          ]}
        />

        <div className={styles.container_wrap}>
          {message && <p className={styles.search_message}>{message}</p>}
          <div className={styles.card_container}>
            {articles.map((article) => (
              <Card key={article.id} path={"blog"} article={article} />
            ))}
          </div>
        </div>
      </>
    );
  }
};

export default Home;
