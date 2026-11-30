// src\components\AIChat\ChatWindow.tsx
"use client";
import { ChatMessage } from "@/store/slices/aiChatSlice";
import styles from "./chat-widget.module.scss";

interface ChatWindowProps {
  messages: ChatMessage[];
  isLoading: boolean;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  inputValue: string;
  setInputValue: (value: string) => void;
  onSend: () => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onClose: () => void;
}

export const ChatWindow = ({
  messages,
  isLoading,
  messagesEndRef,
  inputValue,
  setInputValue,
  onSend,
  inputRef,
  onClose,
}: ChatWindowProps) => {
  return (
    <div className={styles.window}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.avatar}>🤖</div>
          <div>
            <h3>AI-Консультант</h3>
            <span>Онлайн</span>
          </div>
        </div>
        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Закрыть чат"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className={styles.messagesList}>
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`${styles.message} ${msg.role === "user" ? styles.user : styles.assistant}`}
          >
            <p>{msg.content}</p>
            {msg.action === "apply_filters" && (
              <div className={styles.actionHint}>
                ✨ Фильтры применены к каталогу
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className={`${styles.message} ${styles.assistant}`}>
            <div className={styles.typingIndicator}>
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className={styles.inputArea}>
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onSend()}
          placeholder="Например: красный самокат до 10000..."
          disabled={isLoading}
          aria-label="Введите сообщение"
        />
        <button
          onClick={onSend}
          disabled={isLoading || !inputValue.trim()}
          aria-label="Отправить"
        >
          {isLoading ? (
            <span className={styles.loader}></span>
          ) : (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
};
