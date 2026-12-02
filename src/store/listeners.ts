// src/store/listeners.ts
import { createListenerMiddleware, isAnyOf } from "@reduxjs/toolkit";
import type { RootState } from "./store";
import { toggleFavorite, initializeFavorites } from "./slices/favoriteSlice";
import {
  addToCart,
  removeFromCart,
  removeAllOfItem,
  clearCart,
  initializeCart,
} from "./slices/cartSlice";
import { setCurrency } from "./slices/currencySlice";

export const listenerMiddleware = createListenerMiddleware();

// Синхронизация избранного с localStorage
listenerMiddleware.startListening({
  actionCreator: toggleFavorite,
  effect: async (_action, listenerApi) => {
    if (typeof window === "undefined") return;
    const state = listenerApi.getState() as RootState;
    try {
      localStorage.setItem(
        "favorites",
        JSON.stringify(state.favoriteSlice.favoriteIds),
      );
    } catch (e) {
      console.error("Failed to sync favorites:", e);
    }
  },
});

listenerMiddleware.startListening({
  actionCreator: initializeFavorites,
  effect: async (_action, listenerApi) => {
    if (typeof window === "undefined") return;
    const state = listenerApi.getState() as RootState;
    try {
      localStorage.setItem(
        "favorites",
        JSON.stringify(state.favoriteSlice.favoriteIds),
      );
    } catch (e) {
      console.error("Failed to sync favorites:", e);
    }
  },
});

// Синхронизация корзины с localStorage
const cartActions = isAnyOf(
  addToCart,
  removeFromCart,
  removeAllOfItem,
  clearCart,
  initializeCart,
);
listenerMiddleware.startListening({
  matcher: cartActions,
  effect: async (_action, listenerApi) => {
    if (typeof window === "undefined") return;
    const state = listenerApi.getState() as RootState;
    try {
      localStorage.setItem("cart", JSON.stringify(state.cartSlice.cartItems));
    } catch (e) {
      console.error("Failed to sync cart:", e);
    }
  },
});

// Синхронизация валюты
listenerMiddleware.startListening({
  actionCreator: setCurrency,
  effect: async (_action, listenerApi) => {
    if (typeof window === "undefined") return;
    const state = listenerApi.getState() as RootState;
    try {
      localStorage.setItem(
        "currency",
        JSON.stringify(state.currencySlice.currentCurrency),
      );
    } catch (e) {
      console.error("Failed to sync currency:", e);
    }
  },
});
