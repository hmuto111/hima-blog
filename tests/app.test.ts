import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createTestApp, type TestApp } from "void/testing";

const SETUP_TOKEN = "test-setup-token";
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47]);

let app: TestApp;
let cookie: string;

const signUp = (token?: string) =>
  app.fetch("/api/auth/sign-up/email", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: app.url.origin,
      ...(token ? { "x-admin-setup-token": token } : {}),
    },
    body: JSON.stringify({
      name: "admin",
      email: "admin@example.com",
      password: "correct horse battery",
    }),
  });

const admin = async (path: string, method: string, form?: FormData) => {
  const headers: Record<string, string> = { cookie, origin: app.url.origin };
  // app.fetch は Node の FormData を送れないので、先に multipart へ変換する
  const encoded = form && new Response(form);
  const body = encoded && new Uint8Array(await encoded.arrayBuffer());
  if (encoded) headers["content-type"] = encoded.headers.get("content-type")!;
  return app.fetch(`/api/v1/admin${path}`, { method, body, headers });
};

const articleForm = (
  title: string,
  tags: string[] = [],
  content = "本文",
  img?: File
) => {
  const form = new FormData();
  form.append("title", title);
  form.append("content", content);
  form.append("tag", JSON.stringify(tags));
  if (img) form.append("img", img);
  return form;
};

const png = () => new File([PNG], "a.png", { type: "image/png" });

const post = async (...args: Parameters<typeof articleForm>) => {
  const res = await admin("/article", "POST", articleForm(...args));
  expect(res.status, JSON.stringify(app.logs)).toBe(200);
  return ((await res.json()) as { id: number }).id;
};

const get = async (path: string) =>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (await (await app.fetch(`/api/v1/article${path}`)).json()) as any;

const search = async (body: object) => {
  const res = await app.fetch("/api/v1/article/search", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  expect(res.status, JSON.stringify(app.logs)).toBe(200);
  return ((await res.json()) as { title: string }[]).map((a) => a.title);
};

const upload = async () => {
  const form = new FormData();
  form.append("file", png());
  const res = await admin("/image", "POST", form);
  expect(res.status).toBe(200);
  return ((await res.json()) as { url: string }).url;
};

const imageStatus = async (url: string) => (await app.fetch(url)).status;

beforeAll(async () => {
  app = await createTestApp({ vars: { ADMIN_SETUP_TOKEN: SETUP_TOKEN } });
});
beforeEach(async () => {
  await app.reset();
  const res = await signUp(SETUP_TOKEN);
  expect(res.status, JSON.stringify(app.logs)).toBe(200);
  cookie = res.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");
});
afterAll(() => app.dispose());

describe("認証", () => {
  it("トークンがない、または違うと新規登録できない", async () => {
    expect((await signUp()).status).toBe(403);
    expect((await signUp("wrong")).status).toBe(403);
  });

  it("未ログインでは管理APIを使えない", async () => {
    cookie = "";
    expect((await admin("/article", "POST", articleForm("x"))).status).toBe(401);
    expect((await admin("/article/1", "PUT", articleForm("x"))).status).toBe(401);
    expect((await admin("/article/1", "DELETE")).status).toBe(401);
    expect((await admin("/image", "POST", new FormData())).status).toBe(401);
    expect(await get("")).toEqual([]);
  });
});

describe("記事", () => {
  it("投稿した記事を新しい順に返す", async () => {
    await post("一つ目", ["React", "Hono"]);
    const id = await post("二つ目");

    const list = await get("");
    expect(list.map((a: { title: string }) => a.title)).toEqual([
      "二つ目",
      "一つ目",
    ]);
    expect(list[1].tag).toEqual(["React", "Hono"]);
    expect(list[0].post).toMatch(/^\d{4}\/\d{2}\/\d{2}$/);
    expect(await get(`/${id}`)).toMatchObject({ title: "二つ目", content: "本文" });
  });

  it("ない記事や不正なIDは404、不正な入力は400を返す", async () => {
    expect((await app.fetch("/api/v1/article/999")).status).toBe(404);
    expect((await app.fetch("/api/v1/article/abc")).status).toBe(404);
    expect((await admin("/article/999", "PUT", articleForm("x"))).status).toBe(404);
    expect((await admin("/article/999", "DELETE")).status).toBe(404);
    expect((await admin("/article", "POST", articleForm(""))).status).toBe(400);
  });

  it("タグをすべて入れ替えても、使用数が合う", async () => {
    const id = await post("記事", ["A", "B"]);
    await post("別の記事", ["B"]);
    await admin(`/article/${id}`, "PUT", articleForm("記事", ["C", "D"]));

    expect(await get("/tag")).toEqual([
      { name: "B", used: 1 },
      { name: "C", used: 1 },
      { name: "D", used: 1 },
    ]);
  });

  it("閲覧数を増やしても、更新日は変わらない", async () => {
    const id = await post("記事");
    const updated = () =>
      (app.env.DB as D1Database)
        .prepare("select updated from article where id = ?")
        .bind(id)
        .first("updated");
    const before = await updated();
    const res = await app.fetch(`/api/v1/article/view/${id}`, {
      method: "PATCH",
    });

    expect(res.status).toBe(200);
    expect((await get(`/${id}`)).view).toBe(1);
    expect(await updated()).toBe(before);
  });
});

describe("検索", () => {
  it("複数の単語とタグで探せる", async () => {
    await post("Docker入門", ["Docker"], "コンテナの使い方");
    await post("React入門", ["React"], "100%わかる");

    expect(await search({ word: "docker　コンテナ" })).toEqual(["Docker入門"]);
    expect(await search({ word: "入門" })).toEqual(["React入門", "Docker入門"]);
    // % はワイルドカードとして扱わない
    expect(await search({ word: "%" })).toEqual(["React入門"]);
    expect(await search({ word: "あ".repeat(100) })).toEqual([]);
    expect(await search({ tag: "React" })).toEqual(["React入門"]);
    expect(await search({ tag: "ない" })).toEqual([]);
  });
});

describe("画像", () => {
  it("記事を消すと、ほかの記事が使っていない画像だけ消える", async () => {
    const shared = await upload();
    const own = await upload();
    const id = await post("a", [], `![](${shared}) ![](${own})`, png());
    await post("b", [], `![](${shared})`);
    const card = (await get(`/${id}`)).img;
    expect(await imageStatus(card)).toBe(200);

    expect((await admin(`/article/${id}`, "DELETE")).status).toBe(200);

    await expect.poll(() => imageStatus(own)).toBe(404);
    await expect.poll(() => imageStatus(card)).toBe(404);
    expect(await imageStatus(shared)).toBe(200);
  });

  it("カード画像を選ばずに更新すると、今のカード画像が残る", async () => {
    const id = await post("a", [], "本文", png());
    const { img } = await get(`/${id}`);
    await admin(`/article/${id}`, "PUT", articleForm("b"));

    expect(await get(`/${id}`)).toMatchObject({ title: "b", img });
    expect(await imageStatus(img)).toBe(200);
  });

  it("Content-Typeのない移行済みの画像も、画像として返す", async () => {
    const bucket = app.env.STORAGE as R2Bucket;
    await bucket.put("images/old.jpeg", PNG);
    const res = await app.fetch("/images/old.jpeg");
    expect(res.headers.get("content-type")).toBe("image/jpeg");
  });

  it("画像以外はアップロードできない", async () => {
    const form = new FormData();
    form.append("file", new File(["<script>"], "a.html", { type: "text/html" }));
    expect((await admin("/image", "POST", form)).status).toBe(400);
  });
});
