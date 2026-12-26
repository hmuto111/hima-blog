import { defineHandler } from "void";

export const GET = defineHandler((c) =>
  c.text(
    `User-agent: *\nAllow: /\n\nSitemap: ${new URL("/sitemap.xml", c.req.url).href}\n`
  )
);
