import { defineHandler } from "void";
import { z } from "zod";
import { searchByTag, searchByWords } from "../../../../src/server/articles";

export const POST = defineHandler.withValidator({
  body: z.union([
    z.object({ word: z.string().max(200) }),
    z.object({ tag: z.string().max(100) }),
  ]),
})((_c, { body }) =>
  "word" in body ? searchByWords(body.word) : searchByTag(body.tag)
);
