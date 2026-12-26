import { article } from "@schema";
import { afterAll, beforeAll, expect, it } from "vitest";
import { db } from "void/db";
import { createTestEnv, type TestEnv } from "void/testing";
import { cleanupUnusedImages } from "../src/server/images";

const DAY = 24 * 60 * 60 * 1000;
let t: TestEnv;
beforeAll(async () => {
  t = await createTestEnv();
});
afterAll(() => t.dispose());

it("本文とカード画像を残し、古い未使用の画像だけを消す", async () => {
  const bucket = t.env.STORAGE as R2Bucket;
  for (const name of ["body.png", "card.png", "unused.png"]) {
    await bucket.put(`images/${name}`, "x");
  }
  const now = new Date();
  await t.run(() =>
    db.insert(article).values({
      title: "a",
      content: "![](/images/body.png)",
      img: "/images/card.png",
      post: now,
      updated: now,
    })
  );

  // アップロード直後は、編集中かもしれないので消さない
  expect(await t.run(() => cleanupUnusedImages(Date.now()))).toEqual([]);
  expect(await t.run(() => cleanupUnusedImages(Date.now() + 2 * DAY))).toEqual([
    "unused.png",
  ]);
  const { objects } = await bucket.list();
  expect(objects.map((o) => o.key)).toEqual([
    "images/body.png",
    "images/card.png",
  ]);
});
