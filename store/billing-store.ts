"use client";

import { create } from "zustand";
import type { BillingCartItem } from "@/types";

interface BillingState {
  customerId: string | null;
  customerName: string | null;
  items: BillingCartItem[];
  setCustomer: (id: string, name: string) => void;
  clearCustomer: () => void;
  addItem: (item: BillingCartItem) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

export const useBillingStore = create<BillingState>((set) => ({
  customerId: null,
  customerName: null,
  items: [],
  setCustomer: (id, name) => set({ customerId: id, customerName: name }),
  clearCustomer: () => set({ customerId: null, customerName: null }),
  addItem: (item) =>
    set((state) => {
      const existing = state.items.find((i) => i.productId === item.productId);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.productId === item.productId
              ? { ...i, quantity: Math.min(i.quantity + item.quantity, i.stock) }
              : i
          ),
        };
      }
      return { items: [...state.items, item] };
    }),
  updateQuantity: (productId, quantity) =>
    set((state) => ({
      items: state.items.map((i) =>
        i.productId === productId
          ? { ...i, quantity: Math.max(1, Math.min(quantity, i.stock)) }
          : i
      ),
    })),
  removeItem: (productId) =>
    set((state) => ({
      items: state.items.filter((i) => i.productId !== productId),
    })),
  clearCart: () =>
    set({ customerId: null, customerName: null, items: [] }),
}));
