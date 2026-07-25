"use client";

import Link from "next/link";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { OrderStatusBadge, PaymentBadge } from "@/components/ui/status-badge";
import { OrderTimer } from "@/components/orders/order-timer";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { formatINR, initials, colorFromString } from "@/lib/utils";
import type { OrderRow } from "@/lib/types";
import { ShoppingBag, ArrowRight } from "lucide-react";

export function RecentOrders({ orders, loading }: { orders: OrderRow[]; loading?: boolean }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Recent Orders</CardTitle>
        <Link href="/orders" className="flex items-center gap-1 text-xs text-brand-400 hover:underline">
          View all <ArrowRight className="h-3 w-3" />
        </Link>
      </CardHeader>
      <div className="px-3 pb-3">
        {loading ? (
          <div className="space-y-2 p-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="p-2">
            <EmptyState icon={ShoppingBag} title="No orders yet" description="New orders appear here instantly." />
          </div>
        ) : (
          <div className="space-y-1">
            {orders.map((o) => (
              <div
                key={o.id}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-white/[0.04]"
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ background: colorFromString(o.customer?.name ?? o.order_code ?? "CP") }}
                >
                  {initials(o.customer?.name ?? "Walk in")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {o.customer?.name ?? "Walk-in"} · {o.flavour?.name ?? "—"} ×{o.quantity}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {o.order_code} · <OrderTimerInline createdAt={o.created_at} status={o.status} />
                  </p>
                </div>
                <div className="hidden items-center gap-2 sm:flex">
                  <PaymentBadge status={o.payment_status} />
                  <OrderStatusBadge status={o.status} />
                </div>
                <span className="w-20 shrink-0 text-right text-sm font-semibold">{formatINR(o.amount)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}

function OrderTimerInline({ createdAt, status }: { createdAt: string; status: string }) {
  return (
    <OrderTimer
      createdAt={createdAt}
      done={status === "delivered" || status === "cancelled"}
      className="inline-flex"
    />
  );
}
