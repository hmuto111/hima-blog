import { defineScheduled } from "void";
import { cleanupUnusedImages } from "../src/server/images";

// 毎週月曜 3:00（日本時間）
export const cron = "0 18 * * SUN";

export default defineScheduled(async (controller) => {
  const deleted = await cleanupUnusedImages(controller.scheduledTime);
  console.log(`未使用の画像を${deleted.length}件削除しました`, deleted);
});
