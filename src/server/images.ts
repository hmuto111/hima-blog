import { article } from "@schema";
import { HTTPException } from "hono/http-exception";
import { db } from "void/db";
import { storage } from "void/storage";

const PREFIX = "images/";
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const DELETE_BATCH_SIZE = 1000;
/** 編集中でまだ保存されていない画像を消さないための猶予 */
const UNUSED_GRACE_MS = 24 * 60 * 60 * 1000;

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/bmp": "bmp",
  "image/svg+xml": "svg",
};

/** 移行した画像など、R2にContent-Typeがないときに拡張子から決める */
export const contentTypeOf = (fileName: string) => {
  const extension = fileName.split(".").pop()?.toLowerCase().replace("jpeg", "jpg");
  return Object.keys(EXTENSIONS).find((type) => EXTENSIONS[type] === extension);
};

export const imageKey = (fileName: string) => `${PREFIX}${fileName}`;

export const saveImage = async (file: File) => {
  const extension = EXTENSIONS[file.type];
  if (!extension) {
    throw new HTTPException(400, { message: "対応していない画像形式です" });
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new HTTPException(400, { message: "画像は10MBまでです" });
  }

  const fileName = `${crypto.randomUUID()}.${extension}`;
  await storage.put(imageKey(fileName), file, {
    httpMetadata: { contentType: file.type },
  });
  return { url: `/images/${fileName}`, file_name: fileName };
};

/** 本文やカード画像のURLから、このブログが保存した画像のファイル名を取り出す */
export const extractImageNames = (text: string) =>
  [...text.matchAll(/\/images\/([\w-]+\.\w+)/g)].map((match) => match[1]);

const usedImageNames = async () => {
  const rows = await db
    .select({ content: article.content, img: article.img })
    .from(article);
  return new Set(
    rows.flatMap((row) => [
      ...extractImageNames(row.content),
      ...extractImageNames(row.img),
    ])
  );
};

const deleteImages = async (fileNames: string[]) => {
  for (let i = 0; i < fileNames.length; i += DELETE_BATCH_SIZE) {
    await storage.delete(
      fileNames.slice(i, i + DELETE_BATCH_SIZE).map(imageKey)
    );
  }
};

/** 変更前の記事が使っていた画像のうち、どの記事からも参照されなくなったものを消す */
export const deleteOrphanedImages = async (before: {
  content: string;
  img: string;
}) => {
  const candidates = new Set([
    ...extractImageNames(before.content),
    ...extractImageNames(before.img),
  ]);
  if (candidates.size === 0) return;

  const used = await usedImageNames();
  await deleteImages([...candidates].filter((name) => !used.has(name)));
};

/** アップロードされたまま使われていない画像を消す（定期実行用） */
export const cleanupUnusedImages = async (now: number) => {
  // 先に一覧を取る。あとから保存された記事の画像を「未使用」と誤判定しないため。
  const old: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await storage.list({ prefix: PREFIX, cursor });
    for (const object of page.objects) {
      if (now - object.uploaded.getTime() > UNUSED_GRACE_MS) {
        old.push(object.key.slice(PREFIX.length));
      }
    }
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);

  const used = await usedImageNames();
  const unused = old.filter((name) => !used.has(name));
  await deleteImages(unused);
  return unused;
};
