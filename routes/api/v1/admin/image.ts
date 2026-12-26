import { defineHandler } from "void";
import { HTTPException } from "hono/http-exception";
import { saveImage } from "../../../../src/server/images";

export const POST = defineHandler(async (c) => {
  const file = (await c.req.formData()).get("file");
  if (!(file instanceof File)) {
    throw new HTTPException(400, { message: "画像データがありません" });
  }
  return saveImage(file);
});
