import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "void/client/react";
import { paths } from "@/config/paths";

/** 管理画面では未ログインならログイン画面へ、ログイン画面ではログイン済みなら管理画面へ移動する */
export const useAuth = (isLogin = false) => {
  const navigate = useNavigate();
  const { data: session, isPending, error } = auth.useSession();
  const isLoggedIn = Boolean(session);

  useEffect(() => {
    // 通信エラーのときに編集中の画面から追い出さない
    if (isPending || error || isLoggedIn !== isLogin) return;
    navigate(isLogin ? paths.admin.home.path : paths.admin.login.path, {
      replace: true,
    });
  }, [navigate, isLogin, isPending, error, isLoggedIn]);
};
