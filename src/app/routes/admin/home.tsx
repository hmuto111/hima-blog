import { useLoaderData, useNavigate } from "react-router";
import type { ArticlesData } from "@/app/loaders";
import { Card } from "@/features/blog/components/card/card";
import { TbPencilPlus } from "react-icons/tb";
import styles from "@/features/admin/styles/home.module.css";
import { useAuth } from "@/features/admin/hooks/useAuth";
import { paths } from "@/config/paths";

const AdminHome = () => {
  const navigate = useNavigate();
  const { articles, message } = useLoaderData<ArticlesData>();

  useAuth();

  return (
    <div className={styles.container_wrap}>
      <title>管理者ホーム - Hima Blog</title>
      {message && <p className={styles.search_message}>{message}</p>}
      <div className={styles.content_wrap}>
        <div className={styles.card_container}>
          {articles.map((article) => (
            <Card key={article.id} path={"admin/edit"} article={article} />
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
};

export default AdminHome;
