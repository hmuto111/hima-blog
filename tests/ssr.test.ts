import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestApp, type TestApp } from "void/testing";

let app: TestApp;

const html = async (path: string) => {
  const res = await app.fetch(path, { headers: { accept: "text/html" } });
  return { status: res.status, headers: res.headers, body: await res.text() };
};

beforeAll(async () => {
  app = await createTestApp();
  const db = app.env.DB as D1Database;
  const day = Date.UTC(2025, 6, 31, 23);
  await db.batch([
    db
      .prepare(
        "insert into article (id, title, img, post, updated, content) values (1, ?, '/images/a.png', ?, ?, ?)"
      )
      .bind(
        "</script><b>題名",
        day,
        day,
        "# 見出し\n\n**本文**の[リンク](https://example.com)です。</script>\n\n```ts\nconst a = 1;\n```\n"
      ),
    db.prepare("insert into tag (id, name) values (1, 'C++ & Go')"),
    db.prepare(
      "insert into article_tag (article_id, tag_id, position) values (1, 1, 0)"
    ),
  ]);
});
afterAll(() => app.dispose());

describe("JavaScript を実行しない状態の HTML", () => {
  it("記事ページに、本文とメタ情報が入っている", async () => {
    const { status, body } = await html("/blog/1");
    const { origin } = app.url;
    const head = body.slice(0, body.indexOf("</head>"));

    expect(status).toBe(200);
    expect(body).toContain("<strong>本文</strong>");
    expect(head).toContain(
      "<title>&lt;/script&gt;&lt;b&gt;題名 - Hima Blog</title>"
    );
    expect(head).toContain('content="見出し 本文のリンクです。&lt;/script&gt;"');
    expect(head).toContain(`href="${origin}/blog/1"`);
    expect(head).toContain(`content="${origin}/images/a.png"`);
    expect(head.match(/<title>/g)).toHaveLength(1);
    expect(head).not.toContain("noindex");
  });

  it("構造化データと受け渡し用データが、本文の </script> で壊れない", async () => {
    const { body } = await html("/blog/1");
    const json = /<script type="application\/ld\+json">(.*?)<\/script>/s.exec(body);
    expect(JSON.parse(json![1])).toMatchObject({
      "@type": "BlogPosting",
      headline: "</script><b>題名",
      datePublished: "2025-08-01",
    });
    const data = /__HYDRATION_DATA__=(.*?)<\/script>/s.exec(body);
    expect(JSON.stringify(JSON.parse(data![1]))).toContain("</script><b>題名");
  });

  it("トップに記事一覧とタグのリンクが入っている", async () => {
    const { status, body } = await html("/");
    expect(status).toBe(200);
    expect(body).toContain('href="/blog/1"');
    expect(body).toContain('href="/?tag=C%2B%2B+%26+Go"');
  });

  it("検索結果を URL で開けるが、検索エンジンには載せない", async () => {
    const found = await html("/?tag=C%2B%2B+%26+Go");
    expect(found.body).toContain("1件の記事が見つかりました");
    expect(found.body).toContain('content="noindex"');
    expect((await html("/?q=ない")).body).toContain(
      "該当する記事が見つかりませんでした"
    );
  });

  it("存在しないページは404を返す", async () => {
    for (const path of ["/blog/999", "/blog/abc", "/nothing"]) {
      const { status, body } = await html(path);
      expect(status, path).toBe(404);
      expect(body).toContain('content="noindex"');
    }
  });

  it("管理画面は中身を描画せず、検索エンジンにも載せない", async () => {
    const { status, headers, body } = await html("/admin/home");
    expect(status).toBe(200);
    expect(headers.get("x-robots-tag")).toBe("noindex");
    expect(body).toContain('<div id="root"></div>');
  });

  it("サイトマップと robots.txt を返す", async () => {
    const sitemap = await html("/sitemap.xml");
    expect(sitemap.headers.get("content-type")).toContain("application/xml");
    expect(sitemap.body).toContain(
      `<loc>${app.url.origin}/blog/1</loc><lastmod>2025-07-31T23:00:00.000Z</lastmod>`
    );
    expect((await html("/robots.txt")).body).toContain(
      `Sitemap: ${app.url.origin}/sitemap.xml`
    );
  });
});
