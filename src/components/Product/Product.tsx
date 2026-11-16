// src\components\Product\Product.tsx
"use client";
import Link from "next/link";
import Image from "next/image";
import { useCallback } from "react";
import { useProductData } from "@/hooks/useProductData";
import { BtnFavorite } from "@/components/BtnFavorite";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addToCart } from "@/store/slices/cartSlice";
import styles from "./product.module.scss";
import type { FC } from "react";
import type { IProductTotal } from "@/types/productsTypes";

interface ProductProps {
  product: IProductTotal;
  isPriority: boolean;
  isLoading: boolean;
}

export const Product: FC<ProductProps> = ({
  product,
  isPriority,
  isLoading,
}) => {
  const dispatch = useAppDispatch();
  const { checkIsFavorite } = useProductData();
  const currentCurrency = useAppSelector(
    (state) => state.currencySlice.currentCurrency,
  );

  const nf = new Intl.NumberFormat();

  const convertPrice = (price: number) => {
    return nf.format(Number((price * currentCurrency.rate).toFixed(0)));
  };

  const isFavorite = checkIsFavorite(product.id);

  const handleToggleCart = useCallback(() => {
    dispatch(addToCart(product.id));
  }, [dispatch, product.id]);

  return (
    <li className={styles.item}>
      <div className={styles.item__link}>
        <Link href={`/product/${product.id}`} className={styles.item__link}>
          <div className={styles.item__img}>
            <Image
              src={product.image.file.url}
              alt={product.title}
              className={styles.img}
              loading={isLoading ? "lazy" : undefined}
              priority={isPriority}
              width={300}
              height={300}
            />
          </div>
          <div className={styles.item__block}>
            <div className={styles.item__descr}>
              <p className={styles["item__price"]}>
                {convertPrice(product.price)} {currentCurrency.symbol}
              </p>
              <p className={styles["item__category"]}>
                Категория: {product.category.title}
              </p>
              <h2 className={styles.item__title}>{product.title}</h2>
              <div className="item__color color">
                <p className="color__title">Цвет:</p>
                {product.colors.map((color) => (
                  <span
                    key={color.id}
                    className={`color__mark ${color.title === "Белый" ? "color__mark--white" : ""}`}
                    style={{ backgroundColor: color.code }}
                    title={color.title}
                    aria-label={`Цвет: ${color.title}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </Link>

        <button
          onClick={handleToggleCart}
          className="btn btn-reset"
          aria-label="Заказать"
        >
          <span className="btn-order__icon" />
          <span>Заказать</span>
        </button>
      </div>
      <BtnFavorite isFavorite={isFavorite} id={product.id} />
    </li>
  );
};
