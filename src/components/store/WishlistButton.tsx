"use client";

import { Heart } from "lucide-react";
import { useWishlistActions } from "@/hooks/useWishlistActions";

interface WishlistButtonProps {
  productId: string;
  productName: string;
  variant?: "icon" | "button";
}

export function WishlistButton({
  productId,
  productName,
  variant = "icon",
}: WishlistButtonProps) {
  const { isWishlisted, toggleWishlist } = useWishlistActions();
  const saved = isWishlisted(productId);

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(productId);
  };

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={saved}
        className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
          saved
            ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        }`}
      >
        <Heart className={`h-4 w-4 ${saved ? "fill-rose-500 text-rose-500" : ""}`} />
        {saved ? "Saved in Wishlist" : "Add to Wishlist"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={saved ? `Remove ${productName} from wishlist` : `Add ${productName} to wishlist`}
      aria-pressed={saved}
      className={`rounded-full border p-2 shadow-sm transition-colors ${
        saved
          ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/80 dark:text-rose-400"
          : "border-slate-200 bg-white/90 text-slate-500 hover:bg-white hover:text-rose-500 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-300 dark:hover:bg-slate-800"
      }`}
    >
      <Heart className={`h-4 w-4 ${saved ? "fill-rose-500 text-rose-500" : ""}`} />
    </button>
  );
}
