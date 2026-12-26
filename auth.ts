import { APIError, createAuthMiddleware } from "better-auth/api";
import { defineAuth } from "void/auth";

const SIGN_UP_PATH = "/sign-up/email";

// ログインできるユーザー = 管理者。登録は ADMIN_SETUP_TOKEN を知っている人だけに許可する。
export default defineAuth(({ defaults, env }) => ({
  ...defaults,
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== SIGN_UP_PATH) return;

      const expected = env.ADMIN_SETUP_TOKEN;
      if (!expected || ctx.headers?.get("x-admin-setup-token") !== expected) {
        throw new APIError("FORBIDDEN", { message: "新規登録はできません" });
      }
    }),
  },
}));
