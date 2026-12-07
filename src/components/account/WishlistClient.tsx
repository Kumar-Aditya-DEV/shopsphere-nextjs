"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { formatPrice } from "@/lib/constants";
import { useHydrated } from "@/hooks/useHydrated";
import { useWishlistActions } from "@/hooks/useWishlistActions";
import { useCartActions } from "@/hooks/useCartActions";
import type { ProductDTO } from "@/types";

export function WishlistClient({
  initialProducts,
}: {
  initialProducts: ProductDTO[];
}) {
  const hydrated = useHydrated();
  const { productIds, hasHydrated, removeFromWishlist } = useWishlistActions();
  const { addItem } = useCartActions();

  if (!hydrated || !hasHydrated) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="h-44 animate-pulse rounded-2xl bg-slate-200" />
        <div className="h-44 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  const visibleProducts = initialProducts.filter((p) =>
    productIds.includes(p._id)
  );

  if (visibleProducts.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-500 dark:bg-rose-950/60 dark:text-rose-400">
          <Heart className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
          Your wishlist is empty
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Tap the heart icon on any product to save it here for later.
        </p>
        <Link
          href="/products"
          className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {visibleProducts.map((product) => (
        <article
          key={product._id}
          className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <Link
            href={`/products/${product._id}`}
            className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800"
          >
            <Image
              src={product.images[0] || "/images/placeholder-product.svg"}
              alt={product.name}
              fill
              className="object-cover"
            />
          </Link>

          <div className="flex flex-1 flex-col justify-between">
            <div>
              <Link
                href={`/products/${product._id}`}
                className="font-semibold text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
              >
                {product.name}
              </Link>
              <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-slate-200">
                {formatPrice(product.price)}
              </p>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() =>
                  addItem({
                    productId: product._id,
                    name: product.name,
                    price: product.price,
                    image: product.images[0] || "/images/placeholder-product.svg",
                    variant: product.variants[0] || "Standard",
                    stock: product.stock,
                    quantity: 1,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-700"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                {product.stock <= 0 ? "Out of Stock" : "Move to Cart"}
              </button>

              <button
                type="button"
                onClick={() => removeFromWishlist(product._id)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
