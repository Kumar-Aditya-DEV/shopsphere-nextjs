"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface WishlistStoreState {
  productIds: string[];
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  setProductIds: (ids: string[]) => void;
  addItem: (productId: string) => string[];
  removeItem: (productId: string) => string[];
  toggleItem: (productId: string) => { ids: string[]; added: boolean };
  isWishlisted: (productId: string) => boolean;
  clearWishlist: () => void;
}

function removeDuplicateIds(ids: string[]): string[] {
  const uniqueIds: string[] = [];
  for (const id of ids) {
    if (!uniqueIds.includes(id)) {
      uniqueIds.push(id);
    }
  }
  return uniqueIds;
}

export const useWishlistStore = create<WishlistStoreState>()(
  persist(
    (set, get) => ({
      productIds: [],
      hasHydrated: false,

      setHasHydrated: (value) => set({ hasHydrated: value }),
      setProductIds: (ids) => set({ productIds: removeDuplicateIds(ids) }),

      addItem: (productId) => {
        const currentIds = get().productIds;
        if (currentIds.includes(productId)) {
          return currentIds;
        }
        const nextIds = [...currentIds, productId];
        set({ productIds: nextIds });
        return nextIds;
      },

      removeItem: (productId) => {
        const nextIds: string[] = [];
        for (const id of get().productIds) {
          if (id !== productId) {
            nextIds.push(id);
          }
        }
        set({ productIds: nextIds });
        return nextIds;
      },

      toggleItem: (productId) => {
        const currentIds = get().productIds;
        const alreadySaved = currentIds.includes(productId);

        if (alreadySaved) {
          const nextIds: string[] = [];
          for (const id of currentIds) {
            if (id !== productId) {
              nextIds.push(id);
            }
          }
          set({ productIds: nextIds });
          return { ids: nextIds, added: false };
        }

        const nextIds = [...currentIds, productId];
        set({ productIds: nextIds });
        return { ids: nextIds, added: true };
      },

      isWishlisted: (productId) => get().productIds.includes(productId),

      clearWishlist: () => set({ productIds: [] }),
    }),
    {
      name: "shopsphere-wishlist",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ productIds: state.productIds }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHasHydrated(true);
        }
      },
    }
  )
);
