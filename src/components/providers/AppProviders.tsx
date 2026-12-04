"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { SessionProvider, useSession } from "next-auth/react";
import {
  pushCartItemsToServer,
  useCartStore,
} from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { syncWishlistAction } from "@/actions/wishlist.actions";

function CartAndWishlistSyncEffect() {
  const { data: session, status } = useSession();
  const isCartHydrated = useCartStore((state) => state.hasHydrated);
  const syncedUserId = useCartStore((state) => state.syncedUserId);
  const setSyncedUserId = useCartStore((state) => state.setSyncedUserId);
  const isWishlistHydrated = useWishlistStore((state) => state.hasHydrated);
  const setWishlistIds = useWishlistStore((state) => state.setProductIds);
  const isSyncingRef = useRef(false);

  useEffect(() => {
    const loggedInUserId = session?.user?.id ?? null;

    if (status === "unauthenticated" && syncedUserId !== null) {
      setSyncedUserId(null);
      return;
    }

    const shouldSyncAfterLogin =
      status === "authenticated" &&
      loggedInUserId !== null &&
      isCartHydrated &&
      syncedUserId !== loggedInUserId &&
      !isSyncingRef.current;

    if (!shouldSyncAfterLogin) {
      return;
    }

    async function syncGuestDataWithAccount(userId: string) {
      isSyncingRef.current = true;

      try {
        const localCartItems = useCartStore.getState().items;
        await pushCartItemsToServer(localCartItems, "merge");

        if (isWishlistHydrated) {
          const localWishlistIds = useWishlistStore.getState().productIds;
          const wishlistResult = await syncWishlistAction(
            localWishlistIds,
            "merge"
          );
          if (wishlistResult.success && Array.isArray(wishlistResult.data)) {
            setWishlistIds(wishlistResult.data);
          }
        }

        setSyncedUserId(userId);
      } finally {
        isSyncingRef.current = false;
      }
    }

    syncGuestDataWithAccount(loggedInUserId);
  }, [
    session?.user?.id,
    status,
    isCartHydrated,
    syncedUserId,
    setSyncedUserId,
    isWishlistHydrated,
    setWishlistIds,
  ]);

  return null;
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <CartAndWishlistSyncEffect />
      {children}
    </SessionProvider>
  );
}
