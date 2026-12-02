// src\store\store.ts
import { configureStore, combineSlices } from "@reduxjs/toolkit";
import burgerSlice from "./slices/burgerSlice";
import logInSlice from "./slices/logInSlice";
import productsSlice from "./slices/productsSlice";
import filterSlice from "./slices/filterSlice";
import categoriesSlice from "./slices/categoriesSlice";
import authFormSlice from "./slices/authFormSlice";
import backgroundSlice from "./slices/backgroundSlice";
import favoriteSlice from "./slices/favoriteSlice";
import cartSlice from "./slices/cartSlice";
import currencySlice from "./slices/currencySlice";
import ordersSlice from "./slices/ordersSlice";
import aiChatSlice from "./slices/aiChatSlice";
import { listenerMiddleware } from "./listeners";

const rootReducer = combineSlices({
  burgerSlice,
  logInSlice,
  productsSlice,
  filterSlice,
  categoriesSlice,
  authFormSlice,
  backgroundSlice,
  favoriteSlice,
  cartSlice,
  currencySlice,
  ordersSlice,
  aiChatSlice,
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Игнорируем действия AI чата с payload от LLM
        ignoredActions: ["aiChat/addMessage"],
      },
    }).prepend(listenerMiddleware.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
