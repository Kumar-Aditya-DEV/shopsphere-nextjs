import Link from "next/link";
import { ShieldCheck, Package, Heart } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";

export default async function AccountProfilePage() {
  const user = await requireUser("/account");
  await connectToDatabase();
  const orderCount = await Order.countDocuments({ user: user.id });

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{user.name}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              user.role === "ADMIN"
                ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300"
                : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {user.role}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 dark:border-slate-800 sm:grid-cols-2">
          <Link
            href="/orders"
            className="flex items-center gap-4 rounded-2xl border border-slate-200 p-4 transition-colors hover:border-blue-300 hover:bg-blue-50/40 dark:border-slate-700 dark:hover:border-blue-600 dark:hover:bg-blue-950/30"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Orders</p>
              <p className="text-lg font-bold text-slate-900 dark:text-white">{orderCount}</p>
            </div>
          </Link>

          <Link
            href="/wishlist"
            className="flex items-center gap-4 rounded-2xl border border-slate-200 p-4 transition-colors hover:border-rose-300 hover:bg-rose-50/40 dark:border-slate-700 dark:hover:border-rose-600 dark:hover:bg-rose-950/30"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <Heart className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Saved Items</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                View Wishlist &rarr;
              </p>
            </div>
          </Link>
        </div>

        {user.role === "ADMIN" && (
          <div className="mt-6 rounded-2xl border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-900 dark:bg-indigo-950/40">
            <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-200">
              Administrator Access Enabled
            </p>
            <p className="mt-1 text-xs text-indigo-700 dark:text-indigo-300">
              Manage store inventory, revenue metrics, and customer orders in the Admin Panel.
            </p>
            <Link
              href="/admin"
              className="mt-3 inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Open Admin Dashboard
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
