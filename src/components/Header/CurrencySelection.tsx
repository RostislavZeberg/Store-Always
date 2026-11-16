// src\components\Header\CurrencySelection.tsx
"use client";
import Image from "next/image";
import { useCurrencySelect } from "@/hooks/useCurrencySelect ";
import styles from "./header.module.scss";

export const CurrencySelection = () => {
  const {
    selectedCurrency,
    isOpenCurrency,
    setIsOpenCurrency,
    handleSelect,
    currencies,
  } = useCurrencySelect();

  const currentCode = selectedCurrency?.code || "RUB";

  return (
    <div className={`${styles.top__item} ${styles.country}`}>
      <div className={styles.show} onMouseEnter={() => setIsOpenCurrency(true)}>
        <Image
          className={styles.show__icon}
          src={`/icon_country-${currentCode}.svg`}
          alt={`Флаг ${currentCode}`}
          width={24}
          height={24}
        />
        <span className={styles.show__code}>{currentCode}</span>
      </div>

      {isOpenCurrency && (
        <div
          className={styles.list}
          onMouseEnter={() => setIsOpenCurrency(true)}
          onMouseLeave={() => setIsOpenCurrency(false)}
        >
          <h2 className={styles.list__title}>Валюта</h2>
          {currencies.map((currency) => {
            const isSelected = currentCode === currency.code;

            return (
              <div
                key={currency.code}
                onClick={() => handleSelect(currency)}
                className={`${styles.item} ${isSelected ? styles.item__active : ""}`}
              >
                <div className={styles.item__block}>
                  <Image
                    className={styles.item__icon}
                    src={`/icon_country-${currency.code}.svg`}
                    alt={`Флаг ${currency.code}`}
                    width={24}
                    height={24}
                  />
                  <span className={styles.item__code}>{currency.code}</span>
                  <span className={styles.item__name}>{currency.name}</span>
                </div>

                {isSelected && <div className={styles.item__mark} />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
