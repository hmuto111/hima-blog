import { useLoaderData } from "react-router";
import type { ArticlesData } from "@/app/loaders";
import { Card } from "@/features/blog/components/card/card";
import styles from "@/features/blog/styles/home.module.css";
import { PageSEO } from "@/components/SEO";

const Home = () => {
  const { articles, message } = useLoaderData<ArticlesData>();

  return (
    <>
      <PageSEO
        title="Hima Blog"
        description="@hmuto111が暇なときに技術的な知見や日々の学びを共有するブログサイトです。"
        path="/"
        tags={["@hmuto111", "ブログ", "技術", "プログラミング", "IT", "Hima Blog"]}
        // 検索結果は一覧と内容が重なるので、検索エンジンには載せない
        noindex={message !== null}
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
};

export default Home;
