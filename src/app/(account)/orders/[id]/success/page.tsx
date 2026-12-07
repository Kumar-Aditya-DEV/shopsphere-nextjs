import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { formatPrice } from "@/lib/constants";
import { getOrderByIdForActor } from "@/lib/services/order.service";
import { OrderStatusBadge } from "@/components/ui/OrderStatusBadge";
import { ClearCartOnOrderSuccess } from "@/components/account/ClearCartOnOrderSuccess";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser(`/orders/${id}/success`);
  const order = await getOrderByIdForActor(id, user.id, user.role);

  if (!order) {
    notFound();
  }

  return (
    <div className="rounded-3xl border border-emerald-200 bg-white p-8 shadow-sm dark:border-emerald-900 dark:bg-slate-900">
      <ClearCartOnOrderSuccess />

      <div className="flex flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h2 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
          Order Placed Successfully!
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          Thank you for shopping with ShopSphere. Your Cash on Delivery order is now awaiting confirmation.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <span className="rounded-lg bg-slate-100 px-3 py-1 font-mono text-sm font-bold text-slate-900 dark:bg-slate-800 dark:text-white">
            {order.orderNumber}
          </span>
          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 border-t border-slate-100 pt-6 dark:border-slate-800 md:grid-cols-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Shipping To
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
            <p className="text-slate-500 dark:text-slate-400">Phone: {order.shippingAddress.phone}</p>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Items Ordered ({order.items.length})
          </h3>
          <ul className="mt-2 space-y-2 text-sm">
            {order.items.map((item, idx) => (
              <li key={idx} className="flex justify-between gap-2">
                <span className="text-slate-700 dark:text-slate-300">
                  {item.name} ({item.variant}) &times; {item.quantity}
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-slate-900 dark:border-slate-800 dark:text-white">
            <span>Total (COD)</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href={`/orders/${order._id}`}
          className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          View Order
        </Link>
        <Link
          href="/products"
          className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
