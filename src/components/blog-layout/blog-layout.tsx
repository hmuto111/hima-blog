import { ReactNode } from "react";
import { useNavigation } from "react-router";
import type { ResponseTag } from "@/types/tag";
import { Header } from "../header/header";
import { SearchBlog } from "../search-blog/search-blog";
import { ScrollTop } from "../scroll-top/scroll-top";
import Spinner from "../spinner/spinner";
import styles from "./blog-layout.module.css";

type Props = {
  role?: string;
  tags: ResponseTag[];
  children: ReactNode;
};

export const BlogLayout = ({ role, tags, children }: Props) => {
  const isLoading = useNavigation().state === "loading";

  return (
    <div className={styles.blog_layout}>
      <div className={styles.header_wrap}>
        <Header role={role} tags={tags} />
      </div>
      <div className={styles.content}>
        <div className={styles.main_content}>
          {isLoading ? <Spinner size="large" /> : children}
        </div>
        <div className={styles.search_wrap}>
          <div className={styles.search_container}>
            <SearchBlog role={role} tags={tags} />
          </div>
        </div>
        <ScrollTop />
      </div>
    </div>
  );
};
