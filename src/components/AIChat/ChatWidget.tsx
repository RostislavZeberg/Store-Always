// src\components\AIChat\ChatWidget.tsx
"use client";
import { useState, useRef, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toggleChat, addMessage, setLoading } from "@/store/slices/aiChatSlice";
import { setFilters } from "@/store/slices/filterSlice";
import { applyFilters } from "@/store/slices/productsSlice";
import { FilterState } from "@/types/filterTypes";
import { ChatWindow } from "./ChatWindow";
import styles from "./chat-widget.module.scss";

const getCurrentUser = () => {
  if (typeof window !== "undefined") {
    const userData = localStorage.getItem("userData");
    return userData ? JSON.parse(userData) : null;
  }
  return null;
};

export const ChatWidget = () => {
  const dispatch = useAppDispatch();
  const { isOpen, messages, isLoading } = useAppSelector(
    (state) => state.aiChatSlice,
  );
  const { items: categories } = useAppSelector(
    (state) => state.categoriesSlice,
  );

  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage = inputValue.trim();
    setInputValue("");
    dispatch(addMessage({ role: "user", content: userMessage }));
    dispatch(setLoading(true));

    try {
      const userContext = getCurrentUser();
      const catalogContext = {
        categories: categories.map((c) => c.title),
        colors: [
          "Синий",
          "Зелёный",
          "Красный",
          "Чёрный",
          "Серый",
          "Белый",
          "Желтый",
          "Фиолетовый",
        ],
      };

      const response = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, { role: "user", content: userMessage }],
          userContext,
          catalogContext,
        }),
      });

      const data = await response.json();

      dispatch(
        addMessage({
          role: "assistant",
          content: data.message,
          action: data.action,
          payload: data.payload,
        }),
      );

      if (data.action === "apply_filters") {
        const raw = (data.payload ?? {}) as Record<string, unknown>;

        // Собираем ПОЛНЫЙ FilterState: каждый запрос бота независим
        const fullFilters: FilterState = {
          title: typeof raw.title === "string" ? raw.title : "",
          price: {
            min: typeof raw.minPrice === "number" ? raw.minPrice : 0,
            max: typeof raw.maxPrice === "number" ? raw.maxPrice : Infinity,
          },
          colors: Array.isArray(raw.colors) ? (raw.colors as string[]) : [],
          categories: Array.isArray(raw.categories)
            ? (raw.categories as string[])
            : [],
        };

        // Поддержка вложенного price-объекта от модели
        if (raw.price && typeof raw.price === "object") {
          const p = raw.price as Record<string, unknown>;
          fullFilters.price = {
            min: typeof p.min === "number" ? p.min : 0,
            max: typeof p.max === "number" ? p.max : Infinity,
          };
        }

        dispatch(setFilters(fullFilters));
        dispatch(applyFilters(fullFilters));
      }

      if (data.action === "check_order") {
        // TODO: при переходе на реальную БД — здесь запрос к /api/orders
        // по userContext.email. Пока работаем с localStorage-данными.
      }
    } catch (error) {
      console.error("Chat error:", error);
      dispatch(
        addMessage({
          role: "assistant",
          content: "Произошла ошибка соединения. Попробуйте еще раз.",
          action: "message",
        }),
      );
    } finally {
      dispatch(setLoading(false));
      inputRef.current?.focus();
    }
  };

  return (
    <div className={styles.widgetContainer}>
      {isOpen && (
        <ChatWindow
          messages={messages}
          isLoading={isLoading}
          messagesEndRef={messagesEndRef}
          inputValue={inputValue}
          setInputValue={setInputValue}
          onSend={handleSend}
          inputRef={inputRef}
        />
      )}

      <button
        className={styles.toggleButton}
        onClick={() => dispatch(toggleChat())}
        aria-label={isOpen ? "Закрыть чат" : "Открыть чат с AI-консультантом"}
      >
        {isOpen ? (
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        ) : (
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        )}
        {!isOpen && <span className={styles.badge}>AI</span>}
      </button>
    </div>
  );
};
