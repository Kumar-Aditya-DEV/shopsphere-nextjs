"use server";

import { AuthError, requireUserApi } from "@/lib/auth-helpers";
import {
  mergeUserWishlistIds,
  setUserWishlistIds,
} from "@/lib/services/wishlist.service";
import type { ActionResult } from "@/types";

export async function syncWishlistAction(
  productIds: string[],
  mode: "merge" | "replace" = "replace"
): Promise<ActionResult<string[]>> {
  try {
    const user = await requireUserApi();

    let updatedIds: string[] = [];
    if (mode === "merge") {
      updatedIds = await mergeUserWishlistIds(user.id, productIds);
    } else {
      updatedIds = await setUserWishlistIds(user.id, productIds);
    }

    return {
      success: true,
      message: "Wishlist synced.",
      data: updatedIds,
    };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Failed to sync wishlist." };
  }
}
