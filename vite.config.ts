import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { voidPlugin } from "void";

export default defineConfig({
  plugins: [voidPlugin(), react()],
  // index.html がないので、依存を調べる起点を指定する。
  // 指定しないと、画面を開くたびに依存が見つかってページが読み込み直される
  optimizeDeps: {
    entries: ["src/main.client.tsx"],
    include: ["better-auth/react"],
  },
  environments: {
    client: {
      build: {
        rolldownOptions: {
          output: {
            codeSplitting: {
              // 遅延読み込みのページの CSS も最初の HTML に付くよう、1つにまとめる
              groups: [{ name: "styles", test: /\.css$/ }],
            },
          },
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});
