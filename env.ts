import { defineEnv, string } from "void/env";

export default defineEnv({
  // 管理者アカウントを作るときだけ設定する。未設定なら新規登録はできない。
  ADMIN_SETUP_TOKEN: string().optional(),
});
