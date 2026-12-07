"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { googleSignInAction, loginAction } from "@/actions/auth.actions";
import { syncWishlistAction } from "@/actions/wishlist.actions";
import {
  pushCartItemsToServer,
  useCartStore,
} from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import type { ActionResult } from "@/types";

interface LoginFormClientProps {
  callbackUrl: string;
  googleEnabled: boolean;
}

export function LoginFormClient({
  callbackUrl,
  googleEnabled,
}: LoginFormClientProps) {
  const router = useRouter();
  const { update } = useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [syncing, setSyncing] = useState(false);

  const [state, formAction, isPending] = useActionState<
    ActionResult | null,
    FormData
  >(async (prev, formData) => {
    const res = await loginAction(prev, formData);
    if (res.success) {
      setSyncing(true);
      try {
        const localCart = useCartStore.getState().items;
        const localWishlist = useWishlistStore.getState().productIds;
        await pushCartItemsToServer(localCart, "merge");
        const wRes = await syncWishlistAction(localWishlist, "merge");
        if (wRes.success && Array.isArray(wRes.data)) {
          useWishlistStore.getState().setProductIds(wRes.data);
        }
        const updatedSession = await update();
        if (updatedSession?.user?.id) {
          useCartStore.getState().setSyncedUserId(updatedSession.user.id);
        }
      } finally {
        setSyncing(false);
      }
      router.push(callbackUrl);
      router.refresh();
    }
    return res;
  }, null);

  const busy = isPending || syncing;

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-11">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-300">
            Sign in to sync your cart, checkout, and track orders.
          </p>
        </div>

        <form action={formAction} className="mt-8 space-y-5" noValidate>
          <div>
            <label
              htmlFor="login-email"
              className="block text-base font-semibold text-slate-700 dark:text-slate-200"
            >
              Email Address
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-describedby={
                state?.fieldErrors?.email ? "login-email-error" : undefined
              }
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-base text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              placeholder="you@example.com"
            />
            {state?.fieldErrors?.email && (
              <p
                id="login-email-error"
                role="alert"
                className="mt-1.5 text-sm text-rose-600 dark:text-rose-400"
              >
                {state.fieldErrors.email[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-base font-semibold text-slate-700 dark:text-slate-200"
            >
              Password
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-describedby={
                state?.fieldErrors?.password ? "login-password-error" : undefined
              }
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-base text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              placeholder="••••••••"
            />
            {state?.fieldErrors?.password && (
              <p
                id="login-password-error"
                role="alert"
                className="mt-1.5 text-sm text-rose-600 dark:text-rose-400"
              >
                {state.fieldErrors.password[0]}
              </p>
            )}
          </div>

          {state && !state.success && state.message && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-base font-medium text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
            >
              {state.message}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-blue-600 px-5 py-3.5 text-base font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:opacity-60"
          >
            {busy ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {googleEnabled && (
          <div className="mt-6">
            <div className="relative flex items-center justify-center">
              <span className="w-full border-t border-slate-200 dark:border-slate-700" />
              <span className="bg-white px-3 text-xs uppercase text-slate-400 dark:bg-slate-900">
                Or
              </span>
              <span className="w-full border-t border-slate-200 dark:border-slate-700" />
            </div>
            <form action={googleSignInAction.bind(null, callbackUrl)} className="mt-4">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-base font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Continue with Google
              </button>
            </form>
          </div>
        )}

        <p className="mt-7 text-center text-base text-slate-600 dark:text-slate-300">
          Don&apos;t have an account?{" "}
          <Link
            href={
              callbackUrl !== "/"
                ? `/register?callbackUrl=${encodeURIComponent(callbackUrl)}`
                : "/register"
            }
            className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
