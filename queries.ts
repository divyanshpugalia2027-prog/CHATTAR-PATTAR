// Shared Supabase select strings and small aggregation helpers.

export const ORDER_SELECT =
  "*, customer:customers(id,name,phone,class,area), flavour:flavours(id,name), delivery_person:delivery_persons(id,name)";

import type { OrderRow } from "./types";
import { isToday, startOfDay } from "./utils";

export function activeOrders(orders: OrderRow[]) {
  return orders.filter((o) => o.status !== "cancelled");
}

export function revenue(orders: OrderRow[]) {
  return activeOrders(orders).reduce((s, o) => s + Number(o.amount || 0), 0);
}

export function todaysOrders(orders: OrderRow[]) {
  return orders.filter((o) => isToday(o.created_at));
}

/** Group order revenue/count by day for the last N days (oldest → newest). */
export function seriesByDay(orders: OrderRow[], days: number) {
  const buckets: { label: string; date: string; revenue: number; orders: number }[] = [];
  const today = startOfDay();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    buckets.push({
      label: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
      date: d.toISOString().slice(0, 10),
      revenue: 0,
      orders: 0,
    });
  }
  const index = new Map(buckets.map((b, i) => [b.date, i]));
  for (const o of activeOrders(orders)) {
    const key = new Date(o.created_at).toISOString().slice(0, 10);
    const i = index.get(key);
    if (i !== undefined) {
      buckets[i].revenue += Number(o.amount || 0);
      buckets[i].orders += 1;
    }
  }
  return buckets;
}

export function countBy<T>(items: T[], key: (t: T) => string | null | undefined) {
  const map = new Map<string, number>();
  for (const it of items) {
    const k = key(it);
    if (!k) continue;
    map.set(k, (map.get(k) ?? 0) + 1);
  }
  return map;
}

export function sumBy<T>(items: T[], key: (t: T) => string | null | undefined, value: (t: T) => number) {
  const map = new Map<string, number>();
  for (const it of items) {
    const k = key(it);
    if (!k) continue;
    map.set(k, (map.get(k) ?? 0) + value(it));
  }
  return map;
}

export function topEntries(map: Map<string, number>, n = 5) {
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
}
