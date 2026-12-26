const MAX_LENGTH = 120;

/** Markdown の記号を取り除いて、説明文に使う冒頭の文章を作る */
export const excerpt = (markdown: string) => {
  const text = markdown
    // 長い記事でも、使うのは冒頭だけ
    .slice(0, 5000)
    .replace(/^(```|~~~)[\s\S]*?(^\1|$(?![\s\S]))/gm, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s*\|.*$/gm, " ")
    .replace(/^\s*(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "")
    .replace(/(\*\*|__|~~|`)/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const chars = Array.from(text);
  return chars.length > MAX_LENGTH
    ? `${chars.slice(0, MAX_LENGTH).join("")}…`
    : text;
};
