import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Card } from "@/features/blog/components/card/card";
import Spinner from "@/components/spinner/spinner";
import { TbPencilPlus } from "react-icons/tb";
import { ArticleInfo, SearchResult } from "@/features/blog/types/article";
import styles from "@/features/admin/styles/home.module.css";
import { getArticleData } from "@/features/blog/api/get-article";
import { useAuth } from "@/features/admin/hooks/useAuth";
import { paths } from "@/config/paths";

const AdminHome = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [articleData, setArticleData] = useState<ArticleInfo[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useAuth();

  useEffect(() => {
    document.title = "管理者ホーム - Hima Blog";

    return () => {
      document.title = "Hima Blog";
    };
  }, []);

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
      <div className={styles.container_wrap}>
        {message && <p className={styles.search_message}>{message}</p>}
        <div className={styles.content_wrap}>
          <div className={styles.card_container}>
            {articles.map((article) => (
              <Card
                key={article.id}
                path={"admin/edit"}
                article={article}
              />
            ))}
          </div>
          <button
            className={styles.post_button}
            onClick={() => navigate(paths.admin.post.path)}
          >
            <TbPencilPlus size={"2rem"} color={"#777777"} />
          </button>
        </div>
      </div>
    );
  }
};

export default AdminHome;
