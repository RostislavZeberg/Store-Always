// src\components\Header\BtnBurgerSearch.tsx
"use client";
import { useDispatch, useSelector } from "react-redux";
import { toggleBurger } from "../../store/slices/burgerSlice";
import type { RootState } from "../../store/store";
import styles from "./header.module.scss";

export const BtnBurgerSearch = () => {
  const dispatch = useDispatch();
  const isOpenSearchDetailed = useSelector(
    (state: RootState) => state.burgerSlice.isOpenSearchDetailed,
  );

  return (
    <button
      type="button"
      className={`${styles.burger__search} ${isOpenSearchDetailed ? styles.isClose : ""} btn-reset`}
      onClick={() => dispatch(toggleBurger())}
      aria-label="Детальный поиск"
      aria-expanded={isOpenSearchDetailed}
    >
      <span className={styles.burger__line}></span>
      <span className={styles.burger__line}></span>
      <span className={styles.burger__line}></span>
    </button>
  );
};
