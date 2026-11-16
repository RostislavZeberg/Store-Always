// src\modal\AuthForm\LoginForm.tsx
"use client";
import { useState } from "react";
import { useRegisterForm } from "@/hooks/useRegisterForm";
import { useLocalStorageAccount } from "@/hooks/useLocalStorageAccount";
import { LoginFormData, loginSchema } from "@/utils/validationAccountSchema";
import { useAppDispatch } from "@/store/hooks";
import { toggleAuthForm } from "@/store/slices/authFormSlice";
import { toggleBackground } from "@/store/slices/backgroundSlice";
import { toggleEnterLogIn } from "@/store/slices/logInSlice";
import styles from "./autorisation.module.scss";
import type { FC } from "react";

interface LoginFormProps {
  setAuthType: (authType: boolean) => void;
}

const initialFormData: LoginFormData = {
  email: "",
  password: "",
};

interface UserData {
  email: string;
  password: string;
}

export const LoginForm: FC<LoginFormProps> = ({ setAuthType }) => {
  const dispatch = useAppDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const [errorLogin, setErrorLogin] = useState(false);
  const [errorText, setErrorText] = useState("");
  const { formData, errors, handleChange, validateForm, resetForm } =
    useRegisterForm<LoginFormData>(initialFormData, loginSchema);

  const [userData] = useLocalStorageAccount<UserData | null>("userData", null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    if (
      !userData ||
      formData.email !== userData.email ||
      formData.password !== userData.password
    ) {
      setErrorText("Неверный email или пароль");
      setErrorLogin(true);
      resetForm();
      setTimeout(() => setErrorLogin(false), 3000);
      return;
    }

    dispatch(toggleAuthForm());
    dispatch(toggleBackground());
    dispatch(toggleEnterLogIn());
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h2 className={styles.form__title}>Вход в аккаунт</h2>

      <div className={styles["form__item"]}>
        <input
          className={styles["form__input"]}
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Email"
          autoComplete="email"
        />
        {errors.email && <p className="error-text">{errors.email}</p>}
      </div>

      <div className={styles["form__item"]}>
        <input
          className={styles["form__input"]}
          type={showPassword ? "text" : "password"}
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Пароль"
          autoComplete="current-password"
        />
        <span
          className={styles["password-toggle"]}
          onClick={() => setShowPassword(!showPassword)}
          role="button"
          tabIndex={0}
          aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
        >
          {showPassword ? "🙈" : "👁️"}
        </span>
        {errors.password && <p className="error-text">{errors.password}</p>}
      </div>

      {errorLogin && <div className={styles.error}>{errorText}</div>}

      <div className={`${styles["form__item"]} ${styles["form__btn-block"]}`}>
        <button type="submit" className="btn btn-reset">
          Войти
        </button>
        <button
          type="button"
          className={`btn btn-reset ${styles["btn-secondary"]}`}
          onClick={() => setAuthType(false)}
        >
          Зарегистрироваться
        </button>
      </div>
    </form>
  );
};
