import { useState, useEffect } from "react";
import Spinner from "@/components/spinner/spinner";
import styles from "@/features/admin/styles/login.module.css";
import { auth } from "void/client/react";
import { useAuth } from "@/features/admin/hooks/useAuth";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useAuth(true);

  useEffect(() => {
    document.title = "管理者ログイン - Hima Blog";

    return () => {
      document.title = "Hima Blog";
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError(null);
    setIsLoading(true);

    try {
      // 成功するとセッションが更新され、useAuth が管理画面へ移動する
      const { error } = await auth.signIn.email({ email, password });
      if (error) {
        setError(
          error.status === 429
            ? "ログイン試行回数が制限を超えました。しばらくしてから再試行してください。"
            : "ログインに失敗しました。再試行してください。"
        );
      }
    } catch (err) {
      console.error("ログインエラー:", err);
      setError("ログインに失敗しました。再試行してください。");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.login_box}>
        <h1 className={styles.title}>管理者ログイン</h1>

        {error && <div className={styles.error_message}>{error}</div>}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.form_group}>
            <label htmlFor="email">メールアドレス</label>
            <input
              type="email"
              id="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading}
              className={styles.input}
            />
          </div>

          <div className={styles.form_group}>
            <label htmlFor="password">パスワード</label>
            <input
              type="password"
              id="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isLoading}
              className={styles.input}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={styles.submit_button}
          >
            {isLoading ? <Spinner size="small" /> : "ログイン"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
