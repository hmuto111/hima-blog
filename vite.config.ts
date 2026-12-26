import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { voidPlugin } from "void";

export default defineConfig({
  plugins: [voidPlugin(), react()],
  // 管理画面を開いたときに初めて見つかると、途中で再バンドルされて React が二重になる
  optimizeDeps: { include: ["better-auth/react"] },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});
