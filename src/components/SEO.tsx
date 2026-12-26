import { useContext } from "react";
import type { ArticleContent } from "@/features/blog/types/article";
import { SiteUrlContext } from "./site-url";

// <title> や <meta> は、React がサーバーでもブラウザでも <head> に移す

const SITE_NAME = "Hima Blog";
const DEFAULT_IMAGE = "/himajin-logo.png";

type PageSEOProps = {
  title: string;
  description: string;
  /** 正規の URL のパス。省略すると canonical を付けない */
  path?: string;
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  tags?: string[];
  noindex?: boolean;
};

export const PageSEO = ({
  title,
  description,
  path,
  image,
  type = "website",
  publishedTime,
  modifiedTime,
  tags = [],
  noindex = false,
}: PageSEOProps) => {
  const siteUrl = useContext(SiteUrlContext);
  const url = path && new URL(path, siteUrl).href;
  const imageUrl = new URL(image || DEFAULT_IMAGE, siteUrl).href;
  const fullTitle = title === SITE_NAME ? title : `${title} - ${SITE_NAME}`;
  const googleVerification = import.meta.env.VITE_GOOGLE_SITE_VERIFICATION;

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {tags.length > 0 && <meta name="keywords" content={tags.join(",")} />}
      <meta name="author" content="hmuto111" />
      {noindex && <meta name="robots" content="noindex" />}
      {url && !noindex && <link rel="canonical" href={url} />}

      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={type} />
      {url && <meta property="og:url" content={url} />}
      <meta property="og:image" content={imageUrl} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="ja_JP" />
      {publishedTime && (
        <meta property="article:published_time" content={publishedTime} />
      )}
      {modifiedTime && (
        <meta property="article:modified_time" content={modifiedTime} />
      )}

      {/* ロゴは正方形なので、カード画像があるときだけ大きく表示する */}
      <meta
        name="twitter:card"
        content={image ? "summary_large_image" : "summary"}
      />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />

      {googleVerification && (
        <meta name="google-site-verification" content={googleVerification} />
      )}
    </>
  );
};

const isoDate = (date: string) => date.replaceAll("/", "-");

export const ArticleSEO = ({
  article,
  description,
}: {
  article: ArticleContent;
  description: string;
}) => {
  const siteUrl = useContext(SiteUrlContext);
  const path = `/blog/${article.id}`;
  const published = isoDate(article.post);
  const modified = isoDate(article.updated);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description,
    image: new URL(article.img || DEFAULT_IMAGE, siteUrl).href,
    datePublished: published,
    dateModified: modified,
    author: { "@type": "Person", name: "hmuto111" },
    mainEntityOfPage: new URL(path, siteUrl).href,
    keywords: article.tag.join(","),
  };

  return (
    <>
      <PageSEO
        title={article.title}
        description={description}
        path={path}
        type="article"
        image={article.img}
        publishedTime={published}
        modifiedTime={modified}
        tags={article.tag}
      />
      <script
        type="application/ld+json"
        // 記事のタイトルに </script> が含まれていても閉じないようにする
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replaceAll("<", "\\u003c"),
        }}
      />
    </>
  );
};
