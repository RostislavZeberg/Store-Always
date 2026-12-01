// src\components\Profile\UserPreferences.tsx
"use client";

import { useState, useEffect } from "react";
import { useTheme } from "@/context/ThemeContext";
import styles from "./profile.module.scss";

export const UserPreferences = () => {
  const { theme, setTheme } = useTheme();

  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    smsNotifications: false,
    marketingEmails: false,
    language: "ru",
    currency: "RUB",
  });

  useEffect(() => {
    const saved = localStorage.getItem("userPreferences");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Загружаем только нетематические настройки, тема управляется через useTheme
        setPreferences({
          emailNotifications: parsed.emailNotifications ?? true,
          smsNotifications: parsed.smsNotifications ?? false,
          marketingEmails: parsed.marketingEmails ?? false,
          language: parsed.language ?? "ru",
          currency: parsed.currency ?? "RUB",
        });
      } catch (e) {
        console.error("Failed to parse preferences", e);
      }
    }
  }, []);

  const handleToggle = (key: keyof typeof preferences) => {
    const updated = { ...preferences, [key]: !preferences[key] };
    setPreferences(updated);

    // Сохраняем всё вместе с текущей темой из контекста
    localStorage.setItem(
      "userPreferences",
      JSON.stringify({ ...updated, theme }),
    );
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    const updated = { ...preferences, [name]: value };
    setPreferences(updated);

    localStorage.setItem(
      "userPreferences",
      JSON.stringify({ ...updated, theme }),
    );
  };

  const handleThemeChange = (newTheme: "dark" | "light" | "auto") => {
    setTheme(newTheme);
    // useTheme сам обновит localStorage, но для синхронности с другими полями:
    localStorage.setItem(
      "userPreferences",
      JSON.stringify({ ...preferences, theme: newTheme }),
    );
  };

  return (
    <div className={styles.userPreferences}>
      <h2>Настройки</h2>

      <div className={styles.preferencesSection}>
        <h3>Уведомления</h3>

        <div className={styles.preferenceItem}>
          <div>
            <h4>Email уведомления</h4>
            <p>Получать уведомления о заказах на email</p>
          </div>
          <label className={styles.switch}>
            <input
              type="checkbox"
              checked={preferences.emailNotifications}
              onChange={() => handleToggle("emailNotifications")}
            />
            <span className={styles.slider}></span>
          </label>
        </div>

        <div className={styles.preferenceItem}>
          <div>
            <h4>SMS уведомления</h4>
            <p>Получать SMS о статусе доставки</p>
          </div>
          <label className={styles.switch}>
            <input
              type="checkbox"
              checked={preferences.smsNotifications}
              onChange={() => handleToggle("smsNotifications")}
            />
            <span className={styles.slider}></span>
          </label>
        </div>

        <div className={styles.preferenceItem}>
          <div>
            <h4>Рекламные рассылки</h4>
            <p>Получать информацию о скидках и акциях</p>
          </div>
          <label className={styles.switch}>
            <input
              type="checkbox"
              checked={preferences.marketingEmails}
              onChange={() => handleToggle("marketingEmails")}
            />
            <span className={styles.slider}></span>
          </label>
        </div>
      </div>

      <div className={styles.preferencesSection}>
        <h3>Язык и валюта</h3>

        <div className={styles.formGroup}>
          <label htmlFor="language">Язык интерфейса</label>
          <select
            id="language"
            name="language"
            value={preferences.language}
            onChange={handleSelectChange}
          >
            <option value="ru">Русский</option>
            <option value="en">English</option>
          </select>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="currency">Валюта</label>
          <select
            id="currency"
            name="currency"
            value={preferences.currency}
            onChange={handleSelectChange}
          >
            <option value="RUB">Рубли (₽)</option>
            <option value="USD">Доллары ($)</option>
            <option value="EUR">Евро (€)</option>
          </select>
        </div>
      </div>

      <div className={styles.preferencesSection}>
        <h3>Внешний вид</h3>

        <div className={styles.themeSelector}>
          <button
            className={`${styles.themeOption} ${theme === "light" ? styles.active : ""}`}
            onClick={() => handleThemeChange("light")}
            type="button"
          >
            <div className={styles.themeIcon}>☀️</div>
            <span>Светлая</span>
          </button>

          <button
            className={`${styles.themeOption} ${theme === "dark" ? styles.active : ""}`}
            onClick={() => handleThemeChange("dark")}
            type="button"
          >
            <div className={styles.themeIcon}>🌙</div>
            <span>Темная</span>
          </button>

          <button
            className={`${styles.themeOption} ${theme === "auto" ? styles.active : ""}`}
            onClick={() => handleThemeChange("auto")}
            type="button"
          >
            <div className={styles.themeIcon}>⚙️</div>
            <span>Авто</span>
          </button>
        </div>
      </div>
    </div>
  );
};
