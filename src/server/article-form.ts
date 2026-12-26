import { HTTPException } from "hono/http-exception";
import { z } from "zod";
import type { ArticleInput } from "./articles";
import { saveImage } from "./images";

const articleForm = z.object({
  title: z.string().trim().min(1).max(255),
  content: z.string().min(1),
  tag: z
    .string()
    .transform((value, ctx) => {
      try {
        return JSON.parse(value) as unknown;
      } catch {
        ctx.addIssue({ code: "custom", message: "タグの形式が不正です" });
        return z.NEVER;
      }
    })
    .pipe(z.array(z.string().trim().min(1).max(100)).max(50)),
});

/** 入力が不正なら400にする。カード画像があれば保存してURLにする */
export const parseArticleForm = async (
  form: FormData
): Promise<ArticleInput> => {
  const parsed = articleForm.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    throw new HTTPException(400, { message: "入力内容が正しくありません" });
  }

  const file = form.get("img");
  const img =
    file instanceof File && file.size > 0
      ? (await saveImage(file)).url
      : undefined;

  const { title, content, tag } = parsed.data;
  return { title, content, tags: tag, img };
};
