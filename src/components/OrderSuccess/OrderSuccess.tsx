// src/components/OrderSuccess/OrderSuccess.tsx
"use client";
import { useState } from "react";
import Link from "next/link";
import styles from "./order-success.module.scss";

export const OrderSuccess = () => {
  const [orderNumber] = useState(() => Math.floor(Math.random() * 1000000));

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.icon}>✓</div>
        <h1 className={styles.title}>Заказ успешно оформлен!</h1>
        <p className={styles.message}>
          Спасибо за ваш заказ. Мы отправили подтверждение на вашу электронную
          почту. Номер вашего заказа: <strong>#{orderNumber}</strong>
        </p>
        <div className={styles.actions}>
          <Link href="/" className={styles.continueShopping}>
            Продолжить покупки
          </Link>
          <Link href="/profile?tab=orders" className={styles.viewOrders}>
            Мои заказы
          </Link>
        </div>
      </div>
    </div>
  );
};
