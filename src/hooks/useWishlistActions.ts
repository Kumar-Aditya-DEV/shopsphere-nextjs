"use client";

import { useSession } from "next-auth/react";
import { syncWishlistAction } from "@/actions/wishlist.actions";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export function useWishlistActions() {
  const { data: session } = useSession();
  const isLoggedIn = Boolean(session?.user?.id);

  const productIds = useWishlistStore((s) => s.productIds);
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const toggleStore = useWishlistStore((s) => s.toggleItem);
  const removeStore = useWishlistStore((s) => s.removeItem);

  const toggleWishlist = async (productId: string) => {
    const { ids, added } = toggleStore(productId);
    if (isLoggedIn) {
      await syncWishlistAction(ids, "replace");
    }
    return added;
  };

  const removeFromWishlist = async (productId: string) => {
    const ids = removeStore(productId);
    if (isLoggedIn) {
      await syncWishlistAction(ids, "replace");
    }
  };

  const isWishlisted = (productId: string) =>
    hasHydrated && productIds.includes(productId);

  return {
    productIds,
    hasHydrated,
    toggleWishlist,
    removeFromWishlist,
    isWishlisted,
  };
}
