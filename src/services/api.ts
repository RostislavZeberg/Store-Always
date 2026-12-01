// src\services\api.ts
import axios from "axios";

import type {
  ICategory,
  IColor,
  IProduct,
  IProductBase,
  IProductTotal,
} from "@/types/productsTypes";

const api = axios.create({
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const accessKey = localStorage.getItem("accessKey");
    if (accessKey) {
      config.headers.Authorization = `Bearer ${accessKey}`;
    }
  }
  return config;
});

export const getProducts = async (
  params: Record<string, unknown> = {},
): Promise<IProductBase[]> => {
  const response = await api.get<{ items: IProductBase[] }>("/api/products", {
    params,
  });
  return response.data.items;
};

export const getProductById = async (id: number): Promise<IProduct> => {
  const response = await api.get<IProduct>(`/api/products/${id}`);
  return response.data;
};

export const getCategories = async (): Promise<ICategory[]> => {
  const response = await api.get<{ items: ICategory[] }>(
    "/api/productCategories",
  );
  return response.data.items;
};

export const getColors = async (): Promise<IColor[]> => {
  const response = await api.get<{ items: IColor[] }>("/api/colors");
  return response.data.items;
};

export const getCart = async () => {
  const response = await api.get("/api/baskets");
  return response.data;
};

export const addToCart = async (productId: string, quantity: number) => {
  const response = await api.post("/api/baskets/products", {
    productId,
    quantity,
  });
  return response.data;
};

export const updateCartItem = async (productId: string, quantity: number) => {
  const response = await api.put("/api/baskets/products", {
    productId,
    quantity,
  });
  return response.data;
};

export const removeFromCart = async (productId: string) => {
  const response = await api.delete("/api/baskets/products", {
    data: { productId },
  });
  return response.data;
};

export const createOrder = async (orderData: {
  name: string;
  address: string;
  phone: string;
  email: string;
  comment?: string;
}) => {
  const response = await api.post("/api/orders", orderData);
  return response.data;
};

/**
 * ВАЖНО: эндпоинт /api/products НЕ возвращает category.
 * Категория есть только в детальном ответе /api/products/{id}.
 * Поэтому для каждого товара делаем параллельный запрос за деталями.
 *
 * Для текущего каталога (21 товар) это ~21 параллельных запроса — приемлемо.
 * Если товаров станет сотни — потребуется серверная агрегация
 * или параметр expand/populate на стороне API.
 */
export const fetchProductsWithCategories = async (): Promise<
  IProductTotal[]
> => {
  const rawProducts = await getProducts();

  const detailed = await Promise.all(
    rawProducts.map(async (product): Promise<IProductTotal> => {
      try {
        const full = await getProductById(product.id);
        return {
          ...product,
          // category гарантированно есть в детальном ответе
          category: full.category ?? { id: 0, title: "Без категории" },
        };
      } catch {
        // Один сбойный запрос не должен ронять весь каталог
        return {
          ...product,
          category: { id: 0, title: "Без категории" },
        };
      }
    }),
  );

  return detailed;
};

export const getAccessKey = async () => {
  const response = await api.get("/api/users/accessKey");
  return response.data.accessKey;
};

export default api;
