// src\context\ThemeContext.tsx
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

export type Theme = "dark" | "light" | "auto";

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  resolvedTheme: "dark" | "light";
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEY = "userPreferences";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");
  const [mounted, setMounted] = useState(false);
  const [resolvedTheme, setResolvedTheme] = useState<"dark" | "light">("dark");

  // Применяем тему к DOM
  const applyTheme = useCallback((t: Theme) => {
    if (typeof document === "undefined") return;
    const body = document.body;
    body.classList.remove("light-theme", "dark-theme");

    let resolved: "dark" | "light" = "dark";

    if (t === "auto") {
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      resolved = prefersDark ? "dark" : "light";
    } else {
      resolved = t;
    }

    body.classList.add(`${resolved}-theme`);
    setResolvedTheme(resolved);
  }, []);

  // Инициализация из localStorage
  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (["dark", "light", "auto"].includes(parsed.theme)) {
          setThemeState(parsed.theme);
          applyTheme(parsed.theme);
          return;
        }
      }
    } catch (e) {
      console.error("Failed to parse theme preferences", e);
    }
    applyTheme("dark");
  }, [applyTheme]);

  // Слушатель системных изменений для режима "auto"
  useEffect(() => {
    if (theme !== "auto") return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => applyTheme("auto");

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [theme, applyTheme]);

  const setTheme = useCallback(
    (newTheme: Theme) => {
      setThemeState(newTheme);
      applyTheme(newTheme);
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const prefs = saved ? JSON.parse(saved) : {};
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ ...prefs, theme: newTheme }),
        );
      } catch (e) {
        console.error("Failed to save theme", e);
      }
    },
    [applyTheme],
  );

  if (!mounted) {
    return <>{children}</>;
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, resolvedTheme }}>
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
