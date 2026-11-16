// src\app\category\[categoryTitle]\page.tsx
"use client";
import Link from "next/link";
import { useMemo } from "react";
import { useParams } from "next/navigation";
import { useLoadShopData } from "@/hooks/useLoadShopData";
import { useAppSelector } from "@/store/hooks";
import { filterProducts } from "@/utils/filterProducts";
import { Product } from "@/components/Product";
import { ErrorMessage } from "@/components/ErrorMessage";
import { Loader } from "@/components/Loader";
import styles from "./page.module.scss";

export default function CategoryPage() {
  useLoadShopData();
  const params = useParams();
  const categorySlug = decodeURIComponent(params.categoryTitle as string);

  const { items: allProducts } = useAppSelector(state => state.productsSlice);
  const filters = useAppSelector(state => state.filterSlice);

  const categoryProducts = useMemo(() => {
    // Фильтруем товары по категории
    const filteredByCategory = allProducts.filter(product =>
      product.category.title === categorySlug
    );

    // Применяем дополнительные фильтры
    return filterProducts(filteredByCategory, filters);
  }, [allProducts, categorySlug, filters]);

  const {
    filteredItems: productsFromState,
    loading: productsLoading,
    error: productsError
  } = useAppSelector((state) => state.productsSlice);

  const {
    loading: categoriesLoading,
    error: categoriesError
  } = useAppSelector((state) => state.categoriesSlice);

  const products = categoryProducts ?? productsFromState;
  const isLoading = categoryProducts ? false : productsLoading || categoriesLoading;
  const error = categoryProducts ? null : productsError || categoriesError;

  if (isLoading) return <Loader />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className={styles.category}>
      <h1 className={styles.title}>
        Категория: {categoryProducts[0]?.category.title || categorySlug}
      </h1>

      <ul className={`${styles['products-list']} list-reset`}>
        {products.map((product, index) => (
          <Product
            key={product.id}
            product={product}
            isPriority={index < 10}
            isLoading={index > 10}
          />
        ))}
      </ul>
      <Link href="/" className={`${styles.backButton} btn`}>
        ← Назад к каталогу
      </Link>
    </div>
  );
}