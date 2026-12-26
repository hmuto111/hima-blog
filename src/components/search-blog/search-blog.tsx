import React from "react";
import { createSearchParams, Link, useNavigate } from "react-router";
import styles from "./search-blog.module.css";
import searchIcon from "@/assets/search-icon.svg";
import type { ResponseTag } from "@/types/tag";
import { paths } from "@/config/paths";

export const SearchBlog = ({
  role,
  tags,
  onSearch,
}: {
  role?: string;
  tags: ResponseTag[];
  onSearch?: () => void;
}) => {
  const navigate = useNavigate();
  const pathname =
    role === "admin" ? paths.admin.home.path : paths.app.home.path;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // 日本語の変換を確定する Enter では検索しない
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;

    const word = e.currentTarget.value.trim();
    if (!word) return;

    navigate({ pathname, search: `?${createSearchParams({ q: word })}` });
    onSearch?.();
  };

  return (
    <div className={styles.search}>
      <div className={styles.search_blog}>
        <img src={searchIcon} alt="検索" className={styles.search_icon} />
        <input
          type="text"
          className={styles.search_input}
          placeholder="記事を検索..."
          onKeyDown={handleKeyDown}
        />
      </div>
      <div className={styles.tags}>
        {tags.map(({ name, used }) => (
          <Link
            className={styles.tag}
            key={name}
            to={{ pathname, search: `?${createSearchParams({ tag: name })}` }}
            onClick={onSearch}
          >{`${name}   ${used}`}</Link>
        ))}
      </div>
    </div>
  );
};
