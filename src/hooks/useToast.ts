// src/hooks/useToast.ts
"use client";

import { createContext, useContext } from "react";

export type ToastType = "success" | "error" | "warning" | "info";

export interface Toast {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
}

interface ToastContextType {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, "id">) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
};

// Утилитарные функции для быстрого вызова
let globalAddToast: ((toast: Omit<Toast, "id">) => void) | null = null;

export const setGlobalToast = (fn: (toast: Omit<Toast, "id">) => void) => {
  globalAddToast = fn;
};

export const showToast = {
  success: (message: string, title?: string, duration = 4000) => {
    globalAddToast?.({ type: "success", message, title, duration });
  },
  error: (message: string, title = "Ошибка", duration = 5000) => {
    globalAddToast?.({ type: "error", message, title, duration });
  },
  warning: (message: string, title?: string, duration = 4000) => {
    globalAddToast?.({ type: "warning", message, title, duration });
  },
  info: (message: string, title?: string, duration = 3000) => {
    globalAddToast?.({ type: "info", message, title, duration });
  },
};

export { ToastContext };
