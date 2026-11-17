// src\hooks\useLoadShopData.ts
import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { loadProductsWithCategories } from "../store/slices/productsSlice";
import { loadCategories } from "../store/slices/categoriesSlice";

export const useLoadShopData = () => {
  const dispatch = useAppDispatch();
  const productsLoaded = useAppSelector(
    (s) => s.productsSlice.items.length > 0,
  );
  const categoriesLoaded = useAppSelector(
    (s) => s.categoriesSlice.items.length > 0,
  );

  useEffect(() => {
    if (productsLoaded && categoriesLoaded) return;

    (async () => {
      try {
        const tasks: Promise<unknown>[] = [];
        if (!productsLoaded) tasks.push(dispatch(loadProductsWithCategories()));
        if (!categoriesLoaded) tasks.push(dispatch(loadCategories()));
        await Promise.all(tasks);
      } catch (error) {
        console.error("Ошибка при загрузке данных:", error);
      }
    })();
  }, [dispatch, productsLoaded, categoriesLoaded]);
};
