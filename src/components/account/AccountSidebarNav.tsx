"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Package, ShoppingCart, User } from "lucide-react";

const ACCOUNT_LINKS = [
  { href: "/orders", label: "My Orders", icon: Package },
  { href: "/account", label: "Profile", icon: User },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/cart", label: "Shopping Cart", icon: ShoppingCart },
];

export function AccountSidebarNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Account navigation"
      className="flex flex-row gap-1.5 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900 lg:flex-col lg:p-3"
    >
      {ACCOUNT_LINKS.map((item) => {
        const Icon = item.icon;
        const active =
          pathname === item.href ||
          (item.href !== "/account" && pathname.startsWith(`${item.href}/`));
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-base font-semibold transition-colors ${
              active
                ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            }`}
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
