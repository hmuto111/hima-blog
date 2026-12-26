import { HTTPException } from "hono/http-exception";

export const articleNotFound = () =>
  new HTTPException(404, { message: "記事が見つかりません" });

/** URLの記事ID。正の整数でなければ404にする */
export const parseId = (value: string | undefined) => {
  if (!value || !/^[1-9]\d{0,14}$/.test(value)) throw articleNotFound();
  return Number(value);
};
