// src\modal\AuthForm\RegisterForm.tsx
"use client";
import React, { useState, useEffect } from "react";
import { IMaskInput } from "react-imask";
import { useRegisterForm } from "@/hooks/useRegisterForm";
import { useLocalStorageAccount } from "@/hooks/useLocalStorageAccount";
import {
  RegistrationFormData,
  registrationSchema,
} from "@/utils/validationAccountSchema";
import { useAppDispatch } from "@/store/hooks";
import { toggleAuthForm } from "@/store/slices/authFormSlice";
import { toggleBackground } from "@/store/slices/backgroundSlice";
import { toggleEnterLogIn } from "@/store/slices/logInSlice";
import { showToast } from "@/hooks/useToast";
import styles from "./autorisation.module.scss";
import type { FC } from "react";

interface RegisterFormProps {
  setAuthType: (authType: boolean) => void;
}

const initialFormData: RegistrationFormData = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export const RegisterForm: FC<RegisterFormProps> = ({ setAuthType }) => {
  const dispatch = useAppDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isClient, setIsClient] = useState(false);

  const {
    formData,
    errors,
    setFieldValue,
    handleChange,
    validateForm,
    setFormData,
  } = useRegisterForm<RegistrationFormData>(
    initialFormData,
    registrationSchema,
  );

  const [userData, setUserData] = useLocalStorageAccount<RegistrationFormData>(
    "userData",
    {
      firstName: "",
      lastName: "",
      phone: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  );

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handlerShowForm = () => {
    setAuthType(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      setUserData(formData);
      showToast.success("Регистрация прошла успешно!", "Добро пожаловать!");
      dispatch(toggleAuthForm());
      dispatch(toggleBackground());
      dispatch(toggleEnterLogIn());
    }
  };

  const handlePhoneAccept = (value: string) => {
    setFieldValue("phone", value);
  };

  const existingEmail =
    userData && typeof userData === "object" && "email" in userData
      ? userData.email
      : null;

  if (
    isClient &&
    existingEmail &&
    formData.email &&
    formData.email === existingEmail
  ) {
    return (
      <div className={styles["btn-account"]}>
        <p className={styles["btn-account__text"]}>
          Аккаунт с E-mail <strong>{existingEmail}</strong> уже существует
        </p>
        <button onClick={handlerShowForm} className="btn btn-reset">
          Войти в аккаунт
        </button>
        <button
          onClick={() => setFormData((prev) => ({ ...prev, email: "" }))}
          className={`btn btn-reset ${styles["btn-secondary"]}`}
        >
          Вернуться к регистрации
        </button>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h2 className={styles.form__title}>Создать профиль</h2>

      <div className={styles["form__item"]}>
        <input
          className={styles["form__input"]}
          type="text"
          name="firstName"
          value={formData.firstName}
          onChange={handleChange}
          placeholder="Имя"
        />
        {errors.firstName && <p className="error-text">{errors.firstName}</p>}
      </div>

      <div className={styles["form__item"]}>
        <input
          className={styles["form__input"]}
          type="text"
          name="lastName"
          value={formData.lastName}
          onChange={handleChange}
          placeholder="Фамилия"
        />
        {errors.lastName && <p className="error-text">{errors.lastName}</p>}
      </div>

      <div className={styles["form__item"]}>
        <IMaskInput
          className={styles["form__input"]}
          mask="+7-000-000-0000"
          name="phone"
          value={formData.phone}
          onAccept={handlePhoneAccept}
          placeholder="Телефон"
        />
        {errors.phone && <p className="error-text">{errors.phone}</p>}
      </div>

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
          autoComplete="new-password"
        />
        <span
          className={styles["password-toggle"]}
          onClick={() => setShowPassword(!showPassword)}
          role="button"
          tabIndex={0}
        >
          {showPassword ? "🙈" : "👁️"}
        </span>
        {errors.password && <p className="error-text">{errors.password}</p>}
      </div>

      <div className={styles["form__item"]}>
        <input
          className={styles["form__input"]}
          type={showConfirmPassword ? "text" : "password"}
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleChange}
          placeholder="Повторите пароль"
          autoComplete="new-password"
        />
        <span
          className={styles["password-toggle"]}
          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          role="button"
          tabIndex={0}
        >
          {showConfirmPassword ? "🙈" : "👁️"}
        </span>
        {errors.confirmPassword && (
          <p className="error-text">{errors.confirmPassword}</p>
        )}
      </div>

      <div className={`${styles["form__item"]} ${styles["form__btn-block"]}`}>
        <button type="submit" className="btn btn-reset">
          Зарегистрироваться
        </button>
        <button
          type="button"
          className={`btn btn-reset ${styles["btn-secondary"]}`}
          onClick={() => setAuthType(true)}
        >
          У меня уже есть аккаунт
        </button>
      </div>
    </form>
  );
};
