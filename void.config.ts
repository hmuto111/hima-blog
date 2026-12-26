import { defineConfig } from "void/config";

export default defineConfig({
  inference: { appType: "void" },
  routing: {
    // 描画したページをキャッシュする（秒）。記事を変更すると、API がすぐに消す
    revalidate: { "/": 600, "/blog/*": 600, "*": 0 },
    revalidateQueryAllowlist: { "/": ["q", "tag"] },
  },
  auth: { providers: ["email"] },
});
