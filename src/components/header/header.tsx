import { Link } from "react-router";
import { Menu } from "../menu/menu";
import type { ResponseTag } from "@/types/tag";
import { paths } from "@/config/paths";
import logoSrc from "@/assets/himajin-logo.png";
import styles from "./header.module.css";

export const Header = ({
  role,
  tags,
}: {
  role?: string;
  tags: ResponseTag[];
}) => {
  return (
    <div className={styles.header}>
      <Link to={paths.app.home.path} className={styles.app_title}>
        <div className={styles.app_logo}>
          <img src={logoSrc} alt="system logo" />
        </div>
        <div className={styles.app_name}>Hima Blog</div>
      </Link>
      <Menu role={role} tags={tags} />
    </div>
  );
};
