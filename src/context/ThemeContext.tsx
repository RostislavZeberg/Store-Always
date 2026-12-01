// src\context\ThemeContext.tsx
"use client";

import { createContext, useContext, useEffect, useState } from "react";

type Theme = "dark" | "light" | "auto";

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");
  const [mounted, setMounted] = useState(false);

  // Читаем тему при монтировании (избегаем гидратации)
  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("userPreferences");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (
          parsed.theme === "dark" ||
          parsed.theme === "light" ||
          parsed.theme === "auto"
        ) {
          setTheme(parsed.theme);
        }
      } catch (e) {
        console.error("Failed to parse theme preferences", e);
      }
    }
  }, []);

  // Применяем тему к DOM
  useEffect(() => {
    if (!mounted) return;

    const body = document.body;
    body.classList.remove("light-theme", "dark-theme");

    if (theme === "auto") {
      const systemPrefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      if (!systemPrefersDark) {
        body.classList.add("light-theme");
      }
      // Если systemPrefersDark === true, классы не добавляем, работает :root (тёмная)
    } else if (theme === "light") {
      body.classList.add("light-theme");
    } else {
      body.classList.add("dark-theme"); // Опционально, для явного указания
    }

    // Синхронизируем с localStorage, чтобы UserPreferences видел актуальное состояние
    const saved = localStorage.getItem("userPreferences");
    const prefs = saved ? JSON.parse(saved) : {};
    localStorage.setItem(
      "userPreferences",
      JSON.stringify({ ...prefs, theme }),
    );
  }, [theme, mounted]);

  // Слушатель системных изменений для режима "auto"
  useEffect(() => {
    if (theme !== "auto") return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      const body = document.body;
      body.classList.remove("light-theme");
      if (!mediaQuery.matches) {
        body.classList.add("light-theme");
      }
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [theme]);

  if (!mounted) return null; // Предотвращаем гидратационные ошибки Next.js

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
