// src\modal\FooterModal\FooterModal.tsx
"use client";
import { useEffect, useRef } from "react";
import styles from "./footer-modal.module.scss";

interface FooterModalProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
}

export const FooterModal = ({ isOpen, title, onClose }: FooterModalProps) => {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      document.body.style.overflow = "hidden"; // Блокируем скролл страницы
    }
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "unset"; // Возвращаем скролл
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const renderFakeContent = (sectionTitle: string) => (
    <>
      <p className={styles.modal__lead}>
        Добро пожаловать в раздел «<strong>{sectionTitle}</strong>». Это
        демонстрационная страница, созданная для тестирования интерфейса.
      </p>

      <p className={styles.modal__text}>
        В реальном приложении здесь будет располагаться подробная информация,
        условия использования, юридические данные или форма обратной связи,
        относящаяся к данному разделу.
      </p>

      <ul className={styles.modal__list}>
        <li>Ключевая особенность или пункт информации №1</li>
        <li>Дополнительные детали и уточнения по разделу</li>
        <li>Ссылки на смежные документы или подразделы</li>
        <li>Контактные данные ответственного департамента</li>
      </ul>

      <p className={styles.modal__text}>
        Если у вас остались вопросы, пожалуйста, свяжитесь с нашей
        <a href="#" className={styles.modal__link}>
          {" "}
          службой поддержки
        </a>
        .
      </p>
    </>
  );

  return (
    <div
      className={styles.overlay}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={styles.modal}
        ref={modalRef}
        onClick={(e) => e.stopPropagation()} 
      >
        <button
          className={styles.modal__close}
          onClick={onClose}
          aria-label="Закрыть окно"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <h2 className={styles.modal__title}>{title}</h2>
        <div className={styles.modal__content}>{renderFakeContent(title)}</div>

        <button
          className={`btn btn-reset ${styles.modal__action}`}
          onClick={onClose}
        >
          Понятно, закрыть
        </button>
      </div>
    </div>
  );
};
