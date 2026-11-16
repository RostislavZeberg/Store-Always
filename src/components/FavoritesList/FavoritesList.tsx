// src\components\FavoritesList\FavoritesList.tsx
"use client";
import Link from "next/link";
import { useAppSelector } from "@/store/hooks";
import { Loader } from "@/components/Loader/Loader";
import { ErrorMessage } from "@/components/ErrorMessage";
import { Product } from "@/components/Product";
import { useFavorites } from "@/hooks/useFavorites";
import { useLoadShopData } from "@/hooks/useLoadShopData";
import styles from "./favorites-list.module.scss";

export const FavoritesList = () => {
  useLoadShopData();
  useFavorites();

  const {
    filteredItems: products,
    loading: productsLoading,
    error: productsError,
  } = useAppSelector((state) => state.productsSlice);

  const favoriteIds = useAppSelector(
    (state) => state.favoriteSlice.favoriteIds,
  );
  const productsFavorites = products.filter((product) =>
    favoriteIds.includes(product.id),
  );

  const { loading: categoriesLoading, error: categoriesError } = useAppSelector(
    (state) => state.categoriesSlice,
  );

  const isLoading = productsLoading || categoriesLoading;
  const error = productsError || categoriesError;

  if (isLoading) return <Loader />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className={styles.favorites}>
      <h1 className={styles.title}>
        Избранные товары
      </h1>
      <ul className={`${styles["products-list"]} list-reset`}>
        {productsFavorites.map((product, index) => (
          <Product
            key={product.id}
            product={product}
            isPriority={index < 10}
            isLoading={index > 10}
          />
        ))}
      </ul>
      <Link href={"/"} className={`${styles["btn-favorite"]} btn btn-reset`}>
        ← Продолжить покупки
      </Link>
    </div>
  );
};
