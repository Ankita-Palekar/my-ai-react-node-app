import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './cartSlice';
import type { CartItem } from './cartSlice';

const loadCartFromStorage = (): CartItem[] => {
  try {
    const data = localStorage.getItem('cartItems');
    return data ? (JSON.parse(data) as CartItem[]) : [];
  } catch {
    return [];
  }
};

export const store = configureStore({
  reducer: {
    cart: cartReducer,
  },
  preloadedState: {
    cart: { items: loadCartFromStorage() },
  },
});

store.subscribe(() => {
  try {
    localStorage.setItem('cartItems', JSON.stringify(store.getState().cart.items));
  } catch {}
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
