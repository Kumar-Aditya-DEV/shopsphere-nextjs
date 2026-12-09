import type { ReactNode } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import { AdminSidebarClient } from "@/components/admin/AdminSidebarClient";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const admin = await requireAdmin("/admin");

  return (
    <div className="flex min-h-dvh flex-col bg-slate-100 dark:bg-slate-950 lg:flex-row">
      <AdminSidebarClient adminName={admin.name} adminEmail={admin.email} />

      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300">
              Admin
            </span>
            <h1 className="text-base font-semibold text-slate-700 dark:text-slate-200">
              Store Operations &amp; Analytics
            </h1>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <ThemeToggle />
            <Link
              href="/"
              className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              View Storefront &rarr;
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
