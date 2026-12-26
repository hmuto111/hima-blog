import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { getArticleContent } from "@/features/blog/api/get-article";
import {
  createArticle,
  deleteArticle,
  updateArticle,
  uploadImage,
} from "@/features/admin/api/article";

import { MarkdownRender } from "@/features/blog/components/markdown/markdown-render";
import { EditArticle } from "@/features/admin/components/edit-article/edit-article";
import Spinner from "@/components/spinner/spinner";
import { LuImagePlus } from "react-icons/lu";

import { EditArticleType } from "@/features/admin/types/edit-article";

import styles from "@/features/admin/styles/edit.module.css";
import { paths } from "@/config/paths";
import { useAuth } from "@/features/admin/hooks/useAuth";

const Edit = () => {
  const { blogId: id } = useParams<{ blogId: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [article, setArticle] = useState<EditArticleType>({
    title: "",
    tag: [],
    content: "",
  });
  const [activeTab, setActiveTab] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(isEdit);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useAuth();

  useEffect(() => {
    if (isEdit && article.title) {
      document.title = `編集: ${article.title} - Hima Blog`;
    } else if (isEdit) {
      document.title = "記事編集 - Hima Blog";
    } else {
      document.title = "新規投稿 - Hima Blog";
    }

    return () => {
      document.title = "Hima Blog";
    };
  }, [isEdit, article.title]);

  const tabs: {
    id: number;
    label: string;
  }[] = [
    { id: 0, label: "Edit" },
    { id: 1, label: "Preview" },
  ];

  const handleTab = (tabId: number) => {
    setActiveTab(tabId);
  };

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    const fetchArticleContent = async () => {
      try {
        const { title, tag, content } = await getArticleContent(id);
        if (cancelled) return;
        setArticle({ title, tag, content });
        setIsLoading(false);
      } catch (error) {
        // 空の内容で上書きしないよう、編集画面は表示しない
        if (cancelled) return;
        console.error("Error fetching article data:", error);
        alert("記事の取得に失敗しました");
        navigate(paths.admin.home.getHref(), { replace: true });
      }
    };

    fetchArticleContent();
    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  const handleDelete = async () => {
    if (!id || !window.confirm("記事を削除してもよろしいですか？")) return;

    setIsSubmitting(true);
    try {
      const res = await deleteArticle(id);
      navigate(paths.admin.home.getHref());
      alert(res.message);
    } catch (error) {
      console.error("削除に失敗しました", error);
      alert("記事の削除に失敗しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async () => {
    if (!id) return;
    if (!article.title || !article.content) {
      alert("タイトルとコンテンツは必須です");
      return;
    }

    if (!window.confirm("この内容で記事を更新してもよろしいですか？")) return;

    setIsSubmitting(true);
    try {
      const res = await updateArticle(id, article);
      navigate(paths.admin.home.getHref());
      alert(res.message);
    } catch (error) {
      console.error("更新に失敗しました", error);
      alert("記事の更新に失敗しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePost = async () => {
    if (!article.title || !article.content) {
      alert("タイトルとコンテンツは必須です");
      return;
    }

    if (!window.confirm("この内容で記事を投稿してもよろしいですか？")) return;

    setIsSubmitting(true);
    try {
      const res = await createArticle(article);
      navigate(paths.admin.home.getHref());
      alert(res.message);
    } catch (error) {
      console.error("投稿に失敗しました", error);
      alert("記事の投稿に失敗しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const { url } = await uploadImage(file);

      const imgMarkdown = `![${url}](${url})\n`;
      setArticle((prevArticle) => ({
        ...prevArticle,
        content: prevArticle.content + imgMarkdown,
      }));
    } catch (error) {
      console.error("ファイルのアップロードに失敗しました", error);
      alert("画像のアップロードに失敗しました");
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div className={styles.editor}>
      {isSubmitting && (
        <div className={styles.loading_overlay}>
          <div className={styles.spinner_container}>
            <Spinner size="large" />
          </div>
        </div>
      )}
      <div className={styles.features_wrap}>
        <div className={styles.features}>
          <div className={styles.switch_container}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={activeTab === tab.id ? styles.active : ""}
                onClick={() => handleTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className={styles.add_image_wrap}>
            <div
              className={styles.add_image}
              tabIndex={0}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                type="file"
                accept="image/*"
                hidden
                ref={fileInputRef}
                onChange={handleAddFile}
              />
              <LuImagePlus size={"2rem"} color={"#888888"} />
            </div>
          </div>
          <div className={styles.crud_buttons}>
            {isEdit ? (
              <>
                <button onClick={handleDelete} disabled={isSubmitting}>
                  Delete
                </button>
                <button onClick={handleUpdate} disabled={isSubmitting}>
                  Update
                </button>
              </>
            ) : (
              <button onClick={handlePost} disabled={isSubmitting}>
                Post
              </button>
            )}
          </div>
        </div>
      </div>
      {isLoading ? (
        <Spinner size={"large"} />
      ) : (
        <div className={styles.editor_main}>
          {tabs[activeTab].label === "Preview" ? (
            <MarkdownRender content={article.content} />
          ) : (
            <EditArticle article={article} setArticle={setArticle} />
          )}
        </div>
      )}
    </div>
  );
};

export default Edit;
