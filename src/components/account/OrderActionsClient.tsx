"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { userUpdateOrderStatusAction } from "@/actions/order.actions";
import {
  getAllowedNextTransitions,
  type TransitionRule,
} from "@/lib/order-status";
import type { OrderStatus } from "@/types";

interface OrderActionsClientProps {
  orderId: string;
  currentStatus: OrderStatus;
  deliveredAt?: string;
}

export function OrderActionsClient({
  orderId,
  currentStatus,
  deliveredAt,
}: OrderActionsClientProps) {
  const router = useRouter();
  const allowedRules = getAllowedNextTransitions(
    currentStatus,
    "USER",
    deliveredAt
  );

  const [pendingRule, setPendingRule] = useState<TransitionRule | null>(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  if (allowedRules.length === 0) {
    return null;
  }

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingRule) return;
    setSubmitting(true);
    setFeedback(null);

    const res = await userUpdateOrderStatusAction({
      orderId,
      nextStatus: pendingRule.to,
      reason,
    });

    setSubmitting(false);
    if (res.success) {
      setPendingRule(null);
      setReason("");
      setFeedback({ type: "success", text: res.message });
      router.refresh();
    } else {
      setFeedback({ type: "error", text: res.message });
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Order Actions</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Available actions for the current order status.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {allowedRules.map((rule) => (
            <button
              key={rule.to}
              type="button"
              onClick={() => {
                setPendingRule(rule);
                setFeedback(null);
              }}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                rule.tone === "danger"
                  ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                  : "border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
              }`}
            >
              {rule.label}
            </button>
          ))}
        </div>
      </div>

      {pendingRule && (
        <form
          onSubmit={handleConfirm}
          className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800"
        >
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            Confirm: {pendingRule.label}
          </p>
          <div>
            <label
              htmlFor="user-order-reason"
              className="block text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              Reason (required)
            </label>
            <textarea
              id="user-order-reason"
              rows={2}
              required
              minLength={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Please tell us why you are cancelling or returning this order..."
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              {submitting ? "Submitting..." : `Confirm ${pendingRule.label}`}
            </button>
            <button
              type="button"
              onClick={() => {
                setPendingRule(null);
                setReason("");
              }}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              Never Mind
            </button>
          </div>
        </form>
      )}

      {feedback && (
        <p
          role="alert"
          className={`text-sm font-medium ${
            feedback.type === "error" ? "text-rose-600" : "text-emerald-700"
          }`}
        >
          {feedback.text}
        </p>
      )}
    </div>
  );
}
