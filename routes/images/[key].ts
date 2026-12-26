import { defineHandler } from "void";
import { storage } from "void/storage";
import { contentTypeOf, imageKey } from "../../src/server/images";

export const GET = defineHandler(async (c) => {
  const fileName = c.req.param("key") ?? "";
  const object = await storage.get(imageKey(fileName));
  if (!object) return c.json({ error: "画像が見つかりません" }, 404);

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  if (!headers.has("content-type")) {
    headers.set(
      "content-type",
      contentTypeOf(fileName) ?? "application/octet-stream"
    );
  }
  headers.set("etag", object.httpEtag);
  // ファイル名はアップロードごとに変わるので、長くキャッシュしてよい
  headers.set("Cache-Control", "public, max-age=31536000, immutable");
  // SVGを直接開いたときに、中のスクリプトを実行させない
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set(
    "Content-Security-Policy",
    "default-src 'none'; style-src 'unsafe-inline'; sandbox"
  );
  return new Response(object.body, { headers });
});
