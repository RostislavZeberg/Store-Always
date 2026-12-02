// src\components\Product\Product.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, memo, type FC } from "react";
import { useProductData } from "@/hooks/useProductData";
import { BtnFavorite } from "@/components/BtnFavorite";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addToCart } from "@/store/slices/cartSlice";
import styles from "./product.module.scss";
import type { IProductTotal } from "@/types/productsTypes";

interface ProductProps {
  product: IProductTotal;
  isPriority: boolean;
  isLoading: boolean;
}

export const Product: FC<ProductProps> = memo(
  ({ product, isPriority, isLoading }) => {
    const dispatch = useAppDispatch();
    const { checkIsFavorite } = useProductData();
    const currentCurrency = useAppSelector(
      (state) => state.currencySlice.currentCurrency,
    );

    const convertPrice = useCallback(
      (price: number) => {
        const nf = new Intl.NumberFormat();
        return nf.format(Number((price * currentCurrency.rate).toFixed(0)));
      },
      [currentCurrency.rate],
    );

    const isFavorite = checkIsFavorite(product.id);

    const handleToggleCart = useCallback(
      (e: React.MouseEvent) => {
        e.preventDefault();
        dispatch(addToCart(product.id));
      },
      [dispatch, product.id],
    );

    return (
      <li className={styles.item}>
        <BtnFavorite isFavorite={isFavorite} id={product.id} />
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
              sizes="(max-width: 600px) 100vw, (max-width: 950px) 50vw, (max-width: 1300px) 33vw, 20vw"
            />
          </div>
          <div className={styles.item__block}>
            <p className={styles.item__category}>{product.category.title}</p>
            <h2 className={styles.item__title}>{product.title}</h2>
            <p className={styles.item__price}>
              {convertPrice(product.price)} {currentCurrency.symbol}
            </p>
            <div className="color" style={{ marginTop: "4px" }}>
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
          <button
            onClick={handleToggleCart}
            className="btn btn-reset"
            aria-label={`Добавить ${product.title} в корзину`}
          >
            <span>В корзину</span>
          </button>
        </Link>
      </li>
    );
  },
);

Product.displayName = "Product";
