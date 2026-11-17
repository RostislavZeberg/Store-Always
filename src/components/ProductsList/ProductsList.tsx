// src\components\ProductsList\ProductsList.tsx
"use client";
import { useLoadShopData } from "@/hooks/useLoadShopData";
import { useAppSelector } from "@/store/hooks";
import { Loader } from "../Loader/Loader";
import { ErrorMessage } from "../ErrorMessage";
import { Product } from "../Product";
import { useFavorites } from "@/hooks/useFavorites";
import styles from "./products-list.module.scss";

export const ProductsList = () => {
  useLoadShopData();
  useFavorites();

  const {
    filteredItems: products,
    loading: productsLoading,
    error: productsError,
  } = useAppSelector((state) => state.productsSlice);

  const { loading: categoriesLoading, error: categoriesError } = useAppSelector(
    (state) => state.categoriesSlice,
  );

  const isLoading =
    (productsLoading || categoriesLoading) && products.length === 0;
  const error = productsError || categoriesError;

  if (isLoading) return <Loader />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <ul className={`${styles["products-list"]} list-reset`}>
      {products.map((product, index) => (
        <Product
          key={product.id}
          product={product}
          isPriority={index < 10}
          isLoading={index > 10}
        />
      ))}
    </ul>
  );
};
