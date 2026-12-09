"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  ArrowLeft,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquareText },
];

export function AdminSidebarClient({
  adminName,
  adminEmail,
}: {
  adminName: string;
  adminEmail: string;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const clearCart = useCartStore((s) => s.clearCart);
  const setSyncedUserId = useCartStore((s) => s.setSyncedUserId);
  const clearWishlist = useWishlistStore((s) => s.clearWishlist);

  const handleLogout = async () => {
    setMobileOpen(false);
    clearCart();
    setSyncedUserId(null);
    clearWishlist();
    await signOut({ callbackUrl: "/" });
  };

  return (
    <aside className="flex w-full flex-col justify-between bg-slate-950 text-slate-200 lg:sticky lg:top-0 lg:h-dvh lg:w-72 lg:shrink-0">
      <div>
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4 lg:py-5">
          <Link href="/admin" className="flex items-center gap-3">
            <Image
              src="/images/logo.svg"
              alt="ShopSphere"
              width={36}
              height={36}
              className="rounded-xl"
            />
            <div>
              <span className="block text-base font-bold text-white">
                ShopSphere
              </span>
              <span className="block text-[11px] font-semibold uppercase tracking-widest text-indigo-400">
                Admin Console
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle admin menu"
            aria-expanded={mobileOpen}
            className="rounded-xl p-2 text-slate-300 hover:bg-slate-900 hover:text-white lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <nav
          aria-label="Admin Navigation"
          className={`${
            mobileOpen ? "flex" : "hidden"
          } flex-col gap-1 border-b border-slate-800 p-3 lg:flex lg:border-b-0`}
        >
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-400 hover:bg-slate-900 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="mt-2 border-t border-slate-800 pt-3 lg:hidden">
            <div className="mb-2 rounded-xl bg-slate-900 px-3 py-2">
              <p className="truncate text-xs font-semibold text-white">
                {adminName}
              </p>
              <p className="truncate text-[11px] text-slate-400">{adminEmail}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Storefront
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-rose-950/60 px-3 py-2 text-xs font-semibold text-rose-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        </nav>
      </div>

      <div className="hidden border-t border-slate-800 p-4 lg:block">
        <div className="mb-3 rounded-xl bg-slate-900 px-3 py-2.5">
          <p className="truncate text-xs font-semibold text-white">
            {adminName}
          </p>
          <p className="truncate text-[11px] text-slate-400">{adminEmail}</p>
        </div>
        <Link
          href="/"
          className="mb-2 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 transition-colors hover:bg-slate-900 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-400 transition-colors hover:bg-rose-950/50"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
