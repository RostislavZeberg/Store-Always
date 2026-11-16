// src\components\Loader\Loader.tsx
import styles from "./loader.module.scss";

export const Loader = () => (
  <div className="loader">
    <div className={styles["loader-item"]}></div>
    <div className={styles["loader-item"]}></div>
    <div className={styles["loader-item"]}></div>
  </div>
);
