// src\components\ProductsList\ProductsList.tsx
"use client";

import { useLoadShopData } from "@/hooks/useLoadShopData";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { Loader } from "../Loader/Loader";
import { ErrorMessage } from "../ErrorMessage";
import { Product } from "../Product/Product";
import { useFavorites } from "@/hooks/useFavorites";
import { resetFilters } from "@/store/slices/filterSlice";
import { applyFilters } from "@/store/slices/productsSlice";
import styles from "./products-list.module.scss";

export const ProductsList = () => {
  useLoadShopData();
  useFavorites();

  const dispatch = useAppDispatch();

  const {
    filteredItems: products,
    items: allProducts,
    loading: productsLoading,
    error: productsError,
  } = useAppSelector((state) => state.productsSlice);

  const { loading: categoriesLoading, error: categoriesError } = useAppSelector(
    (state) => state.categoriesSlice,
  );

  const filters = useAppSelector((state) => state.filterSlice);

  const isLoading = productsLoading || categoriesLoading;
  const error = productsError || categoriesError;

  const hasActiveFilters =
    Boolean(filters.title) ||
    filters.colors.length > 0 ||
    filters.categories.length > 0 ||
    filters.price.min > 0 ||
    filters.price.max < Infinity;

  const isFiltered =
    products.length < allProducts.length && allProducts.length > 0;
  const isEmpty = products.length === 0;

  const handleResetFilters = () => {
    const emptyFilters = {
      title: "",
      price: { min: 0, max: Infinity },
      colors: [],
      categories: [],
    };
    dispatch(resetFilters());
    dispatch(applyFilters(emptyFilters));

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (isLoading) return <Loader />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className={styles.container}>
      {!isEmpty && (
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
      )}

      {isEmpty && (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>
            {allProducts.length === 0 ? "📦" : "🔍"}
          </div>

          <h2 className={styles.emptyTitle}>
            {allProducts.length === 0
              ? "Каталог загружается..."
              : hasActiveFilters
                ? "Ничего не найдено"
                : "Товары не загружены"}
          </h2>

          <p className={styles.emptyText}>
            {allProducts.length === 0
              ? "Подождите, товары появятся через несколько секунд"
              : hasActiveFilters
                ? "По текущим фильтрам нет товаров. Попробуйте изменить параметры или сбросить фильтры."
                : "Обновите страницу или свяжитесь с поддержкой."}
          </p>

          {hasActiveFilters && allProducts.length > 0 && (
            <>
              <button
                onClick={handleResetFilters}
                className={styles.resetButton}
              >
                ← Сбросить фильтры и показать все товары
              </button>
              <p className={styles.emptyHint}>
                Всего в каталоге: <strong>{allProducts.length}</strong> товаров
              </p>
            </>
          )}
        </div>
      )}

      {isFiltered && !isEmpty && (
        <div className={styles.backButtonContainer}>
          <button
            onClick={handleResetFilters}
            className={`${styles.backButton} btn btn-reset`}
          >
            ← Назад к каталогу
          </button>
        </div>
      )}
    </div>
  );
};
