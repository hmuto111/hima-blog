import { defineHandler } from "void";
import { listArticleUpdates } from "../src/server/articles";

export const GET = defineHandler(async (c) => {
  const { origin } = new URL(c.req.url);
  const articles = await listArticleUpdates();
  const urls = [
    `<url><loc>${origin}/</loc></url>`,
    ...articles.map(
      ({ id, updated }) =>
        `<url><loc>${origin}/blog/${id}</loc><lastmod>${updated.toISOString()}</lastmod></url>`
    ),
  ];
  return c.body(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
    200,
    { "content-type": "application/xml; charset=utf-8" }
  );
});
