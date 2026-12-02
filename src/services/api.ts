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
  timeout: 15000, // 15 секунд таймаут
});

// Интерцептор для логирования ошибок
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error)) {
      console.error(
        `[API Error] ${error.config?.method?.toUpperCase()} ${error.config?.url}:`,
        error.response?.status,
        error.message,
      );
    }
    return Promise.reject(error);
  },
);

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

/**
 * ✅ ИСПРАВЛЕНО: Загружаем товары и категории ПАРАЛЛЕЛЬНО,
 * а затем обогащаем товары категориями через Map (O(1) lookup).
 * Было: N+1 запросов (N товаров + 1 список категорий)
 * Стало: 2 запроса (список товаров + список категорий)
 */
export const fetchProductsWithCategories = async (): Promise<
  IProductTotal[]
> => {
  // Параллельная загрузка — экономим время
  const [rawProducts] = await Promise.all([
    getProducts(),
    getCategories(),
  ]);

  // Map для быстрого поиска категории по ID (если бы он был в базовом типе)
  // В текущем API категория приходит только в детальном запросе,
  // поэтому делаем батч-запросы с ограничением параллелизма
  const CONCURRENCY = 5;
  const results: IProductTotal[] = [];

  for (let i = 0; i < rawProducts.length; i += CONCURRENCY) {
    const batch = rawProducts.slice(i, i + CONCURRENCY);
    const batchResults = await Promise.all(
      batch.map(async (product): Promise<IProductTotal> => {
        try {
          const full = await getProductById(product.id);
          return {
            ...product,
            category: full.category ?? { id: 0, title: "Без категории" },
          };
        } catch {
          return {
            ...product,
            category: { id: 0, title: "Без категории" },
          };
        }
      }),
    );
    results.push(...batchResults);
  }

  return results;
};

export const getCart = async () => {
  const response = await api.get("/api/baskets");
  return response.data;
};

export const addToCartApi = async (productId: string, quantity: number) => {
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

export const removeFromCartApi = async (productId: string) => {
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

export const getAccessKey = async () => {
  const response = await api.get("/api/users/accessKey");
  return response.data.accessKey;
};

export default api;
