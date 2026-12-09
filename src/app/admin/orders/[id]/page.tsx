import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, MapPin, User } from "lucide-react";
import { requireAdmin } from "@/lib/auth-helpers";
import { formatPrice } from "@/lib/constants";
import { ORDER_STATUS_META } from "@/lib/order-status";
import { getOrderByIdForActor } from "@/lib/services/order.service";
import { OrderStatusBadge } from "@/components/ui/OrderStatusBadge";
import { AdminOrderActionsClient } from "@/components/admin/AdminOrderActionsClient";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const admin = await requireAdmin(`/admin/orders/${id}`);
  const order = await getOrderByIdForActor(id, admin.id, "ADMIN");

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Orders
        </Link>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="font-mono text-xl font-bold text-slate-900 dark:text-white">
              {order.orderNumber}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Placed on{" "}
              {new Date(order.createdAt).toLocaleString("en-US", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Order Total</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">
              {formatPrice(order.total)}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div>
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <User className="h-3.5 w-3.5" />
              Customer
            </h3>
            <p className="mt-2 font-semibold text-slate-900 dark:text-white">{order.user.name}</p>
            <p className="text-sm text-slate-600 dark:text-slate-300">{order.user.email}</p>
          </div>

          <div>
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <MapPin className="h-3.5 w-3.5" />
              Shipping Address
            </h3>
            <div className="mt-2 space-y-0.5 text-sm text-slate-700 dark:text-slate-300">
              <p className="font-semibold text-slate-900 dark:text-white">
                {order.shippingAddress.fullName}
              </p>
              <p>{order.shippingAddress.addressLine}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                {order.shippingAddress.pincode}
              </p>
              <p className="text-slate-500 dark:text-slate-400">{order.shippingAddress.phone}</p>
            </div>
          </div>

          <div className="space-y-1.5 text-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Payment Summary
            </h3>
            <div className="flex justify-between pt-1">
              <span className="text-slate-600 dark:text-slate-300">Method</span>
              <span className="font-semibold text-slate-900 dark:text-white">COD</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-300">Subtotal</span>
              <span className="dark:text-slate-200">{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-300">Shipping</span>
              <span className="dark:text-slate-200">
                {order.shippingFee === 0 ? "Free" : formatPrice(order.shippingFee)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-1.5 font-bold text-slate-900 dark:border-slate-800 dark:text-white">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>
      </div>

      <AdminOrderActionsClient
        orderId={order._id}
        currentStatus={order.status}
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Line Items ({order.items.length})
        </h3>
        <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {order.items.map((item, idx) => (
            <li
              key={`${item.product}-${idx}`}
              className="flex items-center gap-4 py-3.5"
            >
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                <Image
                  src={item.image || "/images/placeholder-product.svg"}
                  alt={item.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-900 dark:text-white">{item.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {item.variant} &middot; Qty: {item.quantity} &middot;{" "}
                  {formatPrice(item.price)} each
                </p>
              </div>
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                {formatPrice(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
          <Clock className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          Status History
        </h3>
        <ol className="mt-4 space-y-4 border-l-2 border-slate-200 pl-5 dark:border-slate-700">
          {order.statusHistory.map((entry, idx) => {
            const meta = ORDER_STATUS_META[entry.status];
            return (
              <li key={idx} className="relative">
                <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-indigo-600 ring-4 ring-white dark:ring-slate-900" />
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {meta?.label ?? entry.status}
                  </span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {entry.role}
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(entry.changedAt).toLocaleString("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                </div>
                {entry.note && (
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{entry.note}</p>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
