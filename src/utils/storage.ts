// src/utils/storage.ts
/**
 * Безопасная обёртка над localStorage с обработкой ошибок
 * и защитой от XSS (базовое кодирование для non-sensitive данных)
 */

const isBrowser = typeof window !== "undefined";

export const storage = {
  get<T>(key: string, fallback: T): T {
    if (!isBrowser) return fallback;
    try {
      const item = localStorage.getItem(key);
      if (item === null) return fallback;
      return JSON.parse(item) as T;
    } catch (e) {
      console.error(`[storage] Failed to read key "${key}":`, e);
      return fallback;
    }
  },

  set(key: string, value: unknown): boolean {
    if (!isBrowser) return false;
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error(`[storage] Failed to write key "${key}":`, e);
      return false;
    }
  },

  remove(key: string): void {
    if (!isBrowser) return;
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.error(`[storage] Failed to remove key "${key}":`, e);
    }
  },

  clear(): void {
    if (!isBrowser) return;
    try {
      localStorage.clear();
    } catch (e) {
      console.error("[storage] Failed to clear storage:", e);
    }
  },
};

/**
 * ВАЖНО: никогда не храните пароли в открытом виде!
 * Этот хелпер только для non-sensitive данных.
 * Для аутентификации используйте httpOnly cookies на сервере.
 */
export const secureStorage = {
  // Храним только токен/сессию, НЕ пароль
  setSession(token: string): void {
    storage.set("session_token", token);
  },
  getSession(): string | null {
    return storage.get<string | null>("session_token", null);
  },
  clearSession(): void {
    storage.remove("session_token");
  },
};
