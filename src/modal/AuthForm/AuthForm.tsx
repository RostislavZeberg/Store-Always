// src\modal\AuthForm\AuthForm.tsx
"use client";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { useAppDispatch } from "@/store/hooks";
import { toggleAuthForm } from "@/store/slices/authFormSlice";
import { toggleBackground } from "@/store/slices/backgroundSlice";
import { LoginForm } from "./LoginForm";
import { RegisterForm } from "./RegisterForm";
import { Logo } from "@/components/Logo";
import styles from "./autorisation.module.scss";

export const AuthForm = () => {
  const dispatch = useAppDispatch();
  const isAuthForm = useSelector(
    (state: RootState) => state.authFormSlice.isAuthForm,
  );
  const [authType, setAuthType] = useState(false);
  const authFormRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isAuthForm && authFormRef.current) {
      gsap.fromTo(
        authFormRef.current,
        { opacity: 0, scale: 0.9, y: 20 },
        { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: "power2.out" },
      );
    }
  }, [isAuthForm]);

  if (!isAuthForm) return null;

  return (
    <div ref={authFormRef} className={styles.autorisation}>
      <button
        type="button"
        className={`btn-closed btn-reset ${styles["btn-closed--autorisation"]}`}
        onClick={() => {
          dispatch(toggleAuthForm());
          dispatch(toggleBackground());
        }}
        aria-label="Закрыть форму"
      />

      <Logo width={160} height={40} className={styles.logo} />

      {authType ? (
        <LoginForm setAuthType={setAuthType} />
      ) : (
        <RegisterForm setAuthType={setAuthType} />
      )}
    </div>
  );
};
