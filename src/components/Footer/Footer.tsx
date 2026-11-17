// src\components\Footer\Footer.tsx
"use client";
import { useState } from "react";
import Link from "next/link";
import { FooterModal } from "@/modal/FooterModal";
import styles from "./footer.module.scss";

export const Footer = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [activeModal, setActiveModal] = useState<string | null>(null); // Состояние для модального окна

  const toggleMenu = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const menuItems = [
    {
      title: "Покупателям",
      links: [
        "Частые вопросы",
        "Покупать как бизнес",
        "Юридическая информация",
        "Доставка по клику из пункта выдачи",
      ],
    },
    {
      title: "Продавцам и партнёрам",
      links: [
        "Продавать товары",
        "Открыть пункт выдачи",
        "Предложить помещение",
        "Развозить грузы",
        "Доставлять заказы",
      ],
    },
    {
      title: "Наши проекты",
      links: ["SO Guru", "SO Stream", "SO Track"],
    },
    {
      title: "Компания",
      links: [
        "О нас",
        "Пресс‑служба",
        "Контакты",
        "Вакансии",
        "Сообщить о мошенничестве",
        "Социальные сети",
      ],
    },
  ];

  return (
    <footer className={styles.footer}>
      <div className="container">
        <ul className={`${styles["footer__top"]} list-reset`}>
          {menuItems.map((item, index) => (
            <li
              key={index}
              className={`${styles["footer__top-item"]} ${
                openIndex === index ? styles["footer__top-item--active"] : ""
              }`}
            >
              <h2
                className={styles["footer__top-item--title"]}
                onClick={() => toggleMenu(index)}
              >
                {item.title}
                <span className={styles["footer__top-item--arrow"]}>
                  <svg
                    width="12"
                    height="8"
                    viewBox="0 0 12 8"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M1 1.5L6 6.5L11 1.5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </h2>

              <ul className={`${styles["footer__top-item--info"]} list-reset`}>
                {item.links.map((link, linkIndex) => (
                  <li key={linkIndex}>
                    {/* Превращаем текст в кнопку для открытия модалки */}
                    <button
                      className={`btn-reset ${styles["footer__top-item--descr"]}`}
                      onClick={() => setActiveModal(link)}
                    >
                      {link}
                    </button>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>

        <div className={styles["footer__bottom"]}>
          <p className={styles["footer__bottom-span"]}>
            <span>© ShopOnline 2004–{new Date().getFullYear()}.&nbsp;</span>
            <span>Все права защищены.</span>
          </p>
          <div className={styles.footer__social}>
            <div className={styles["footer__social-icon"]}>
              <Link
                href="https://github.com/RostislavZeberg?tab=repositories"
                target="_blank"
                rel="noopener noreferrer"
                className={styles["footer__social-icon--vk"]}
                aria-label="VK"
              />
            </div>
            <div className={styles["footer__social-icon"]}>
              <Link
                href="https://github.com/RostislavZeberg?tab=repositories"
                target="_blank"
                rel="noopener noreferrer"
                className={styles["footer__social-icon--ok"]}
                aria-label="OK"
              />
            </div>
            <div className={styles["footer__social-icon"]}>
              <Link
                href="https://github.com/RostislavZeberg?tab=repositories"
                target="_blank"
                rel="noopener noreferrer"
                className={styles["footer__social-icon--tg"]}
                aria-label="Telegram"
              />
            </div>
          </div>
        </div>
      </div>

      <FooterModal
        isOpen={!!activeModal}
        title={activeModal || ""}
        onClose={() => setActiveModal(null)}
      />
    </footer>
  );
};
