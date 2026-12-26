import { defineConfig } from "void/config";

export default defineConfig({
  inference: { appType: "void" },
  auth: { providers: ["email"] },
});
