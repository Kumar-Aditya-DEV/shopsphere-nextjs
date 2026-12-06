"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import {
  FREE_SHIPPING_THRESHOLD,
  calculateShippingFee,
  formatPrice,
} from "@/lib/constants";
import { useHydrated } from "@/hooks/useHydrated";
import { useCartActions } from "@/hooks/useCartActions";

export default function CartPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const {
    items,
    hasHydrated,
    isLoggedIn,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
  } = useCartActions();

  if (!hydrated || !hasHydrated) {
    return (
      <div className="mx-auto w-full max-w-[1480px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-10 w-56 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="h-64 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800 lg:col-span-2" />
          <div className="h-64 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    );
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;
  const totalUnits = items.reduce((sum, i) => sum + i.quantity, 0);

  const handleCheckout = () => {
    if (!isLoggedIn) {
      router.push("/login?callbackUrl=/checkout");
      return;
    }
    router.push("/checkout");
  };

  return (
    <div className="mx-auto w-full max-w-[1480px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Shopping Cart
          </h1>
          <p className="mt-1.5 text-base text-slate-600 dark:text-slate-300">
            {totalUnits === 0
              ? "Your cart is currently empty."
              : `${totalUnits} item${totalUnits > 1 ? "s" : ""} ready for checkout`}
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => clearCart()}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 dark:border-rose-800 dark:text-rose-400 dark:hover:bg-rose-950/50"
          >
            <Trash2 className="h-4 w-4" />
            Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white p-14 text-center dark:border-slate-700 dark:bg-slate-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
            Your cart is empty
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Discover our latest electronics, fashion, and home essentials.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Start Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => {
              const itemSubtotal = item.price * item.quantity;
              return (
                <article
                  key={`${item.productId}::${item.variant}`}
                  className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center"
                >
                  <Link
                    href={`/products/${item.productId}`}
                    className="relative h-28 w-32 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800"
                  >
                    <Image
                      src={item.image || "/images/placeholder-product.svg"}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col gap-1">
                    <Link
                      href={`/products/${item.productId}`}
                      className="font-semibold text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Variant:{" "}
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {item.variant}
                      </span>
                    </p>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      {formatPrice(item.price)} each
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                      <button
                        type="button"
                        onClick={() => decreaseQuantity(item.productId, item.variant)}
                        disabled={item.quantity <= 1}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="p-2 text-slate-600 hover:bg-white disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-700"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-8 text-center text-sm font-semibold text-slate-900 dark:text-white">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => increaseQuantity(item.productId, item.variant)}
                        disabled={item.quantity >= item.stock}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="p-2 text-slate-600 hover:bg-white disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-700"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-base font-bold text-slate-900 dark:text-white">
                        {formatPrice(itemSubtotal)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId, item.variant)}
                        aria-label={`Remove ${item.name}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Order Summary
            </h2>
            <dl className="mt-4 space-y-3 border-b border-slate-100 pb-4 text-sm dark:border-slate-800">
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-300">Subtotal</dt>
                <dd className="font-semibold text-slate-900 dark:text-white">
                  {formatPrice(subtotal)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-300">Shipping Fee</dt>
                <dd className="font-semibold text-slate-900 dark:text-white">
                  {shippingFee === 0 ? (
                    <span className="text-emerald-600 dark:text-emerald-400">Free</span>
                  ) : (
                    formatPrice(shippingFee)
                  )}
                </dd>
              </div>
              {shippingFee > 0 && (
                <p className="rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                  Add {formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)} more for free shipping.
                </p>
              )}
            </dl>

            <div className="mt-4 flex items-center justify-between text-base font-bold text-slate-900 dark:text-white">
              <span>Estimated Total</span>
              <span>{formatPrice(total)}</span>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </button>

            {!isLoggedIn && (
              <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
                You will be asked to sign in; your cart items are preserved automatically.
              </p>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
