import type { InventoryStatus, OrderRow } from "./types";
import { minutesSince } from "./utils";

export type InsightTone = "positive" | "warning" | "danger" | "neutral";

export interface Insight {
  id: string;
  tone: InsightTone;
  text: string;
  recommendation?: string;
}

const DAY_MS = 86_400_000;
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function within(order: OrderRow, from: number, to: number): boolean {
  const t = new Date(order.created_at).getTime();
  return t >= from && t < to;
}

/**
 * Heuristic "AI insights" engine. Pure + deterministic — derives observations
 * and recommendations from recent orders and current inventory. Degrades
 * gracefully: with little data it returns onboarding-style guidance.
 */
export function generateInsights(
  orders: OrderRow[],
  inventory: InventoryStatus[],
  now = Date.now()
): Insight[] {
  const insights: Insight[] = [];
  const active = orders.filter((o) => o.status !== "cancelled");

  const weekStart = now - 7 * DAY_MS;
  const prevWeekStart = now - 14 * DAY_MS;
  const thisWeek = active.filter((o) => within(o, weekStart, now));
  const prevWeek = active.filter((o) => within(o, prevWeekStart, weekStart));

  // 1. Flavour with the biggest week-over-week move.
  const flavourDelta = new Map<string, { cur: number; prev: number }>();
  for (const o of thisWeek) {
    const n = o.flavour?.name ?? "Unknown";
    const e = flavourDelta.get(n) ?? { cur: 0, prev: 0 };
    e.cur += o.quantity;
    flavourDelta.set(n, e);
  }
  for (const o of prevWeek) {
    const n = o.flavour?.name ?? "Unknown";
    const e = flavourDelta.get(n) ?? { cur: 0, prev: 0 };
    e.prev += o.quantity;
    flavourDelta.set(n, e);
  }
  let topMover: { name: string; change: number } | null = null;
  for (const [name, { cur, prev }] of flavourDelta) {
    if (prev < 1) continue;
    const change = Math.round(((cur - prev) / prev) * 100);
    if (!topMover || Math.abs(change) > Math.abs(topMover.change)) {
      topMover = { name, change };
    }
  }
  if (topMover && Math.abs(topMover.change) >= 5) {
    insights.push({
      id: "flavour-move",
      tone: topMover.change >= 0 ? "positive" : "warning",
      text: `${topMover.name} sales ${topMover.change >= 0 ? "increased" : "dropped"} ${Math.abs(
        topMover.change
      )}% this week.`,
      recommendation:
        topMover.change >= 0
          ? `Keep ${topMover.name} well stocked — demand is climbing.`
          : `Consider a promo on ${topMover.name} to revive demand.`,
    });
  }

  // 2. Projected stock-outs from 7-day consumption rate.
  const soldThisWeek = new Map<string, number>();
  for (const o of thisWeek) {
    const key = o.flavour?.name ?? "Unknown";
    soldThisWeek.set(key, (soldThisWeek.get(key) ?? 0) + o.quantity);
  }
  for (const inv of inventory) {
    const perDay = (soldThisWeek.get(inv.flavour) ?? 0) / 7;
    if (perDay > 0 && inv.remaining >= 0) {
      const days = Math.floor(inv.remaining / perDay);
      if (days <= 5) {
        insights.push({
          id: `stockout-${inv.flavour_id}`,
          tone: days <= 2 ? "danger" : "warning",
          text: `You may run out of ${inv.flavour} in ${days} day${days === 1 ? "" : "s"}.`,
          recommendation: `Manufacture more ${inv.flavour} soon to avoid stockout.`,
        });
      }
    } else if (inv.remaining <= inv.low_stock_threshold) {
      insights.push({
        id: `low-${inv.flavour_id}`,
        tone: "warning",
        text: `${inv.flavour} stock is low (${inv.remaining} left).`,
        recommendation: `Restock ${inv.flavour} above ${inv.low_stock_threshold} units.`,
      });
    }
  }

  // 3. Rising area.
  const areaCur = new Map<string, number>();
  const areaPrev = new Map<string, number>();
  for (const o of thisWeek) {
    const a = o.customer?.area;
    if (a) areaCur.set(a, (areaCur.get(a) ?? 0) + 1);
  }
  for (const o of prevWeek) {
    const a = o.customer?.area;
    if (a) areaPrev.set(a, (areaPrev.get(a) ?? 0) + 1);
  }
  let risingArea: { area: string; delta: number } | null = null;
  for (const [area, cur] of areaCur) {
    const delta = cur - (areaPrev.get(area) ?? 0);
    if (delta > 0 && (!risingArea || delta > risingArea.delta)) risingArea = { area, delta };
  }
  if (risingArea && risingArea.delta >= 2) {
    insights.push({
      id: "rising-area",
      tone: "positive",
      text: `Orders from ${risingArea.area} are increasing.`,
      recommendation: `Target ${risingArea.area} with a referral push.`,
    });
  }

  // 4. Best revenue weekday (last 60 days).
  const byWeekday = new Array(7).fill(0);
  const recent = active.filter((o) => within(o, now - 60 * DAY_MS, now));
  for (const o of recent) {
    byWeekday[new Date(o.created_at).getDay()] += o.amount;
  }
  const maxDay = byWeekday.indexOf(Math.max(...byWeekday));
  if (byWeekday[maxDay] > 0) {
    insights.push({
      id: "best-day",
      tone: "neutral",
      text: `${WEEKDAYS[maxDay]} is your highest revenue day.`,
      recommendation: `Schedule extra stock and delivery capacity for ${WEEKDAYS[maxDay]}.`,
    });
  }

  // 5. Lowest-performing flavour (30 days).
  const qtyByFlavour = new Map<string, number>();
  for (const o of active.filter((o) => within(o, now - 30 * DAY_MS, now))) {
    const n = o.flavour?.name ?? "Unknown";
    qtyByFlavour.set(n, (qtyByFlavour.get(n) ?? 0) + o.quantity);
  }
  if (qtyByFlavour.size > 1) {
    const sorted = [...qtyByFlavour.entries()].sort((a, b) => a[1] - b[1]);
    insights.push({
      id: "lowest-flavour",
      tone: "neutral",
      text: `${sorted[0][0]} is your lowest-performing flavour this month.`,
      recommendation: `Bundle ${sorted[0][0]} with a bestseller to lift sales.`,
    });
  }

  // 6. Delivery delay trend.
  const delays = (list: OrderRow[]) =>
    list
      .filter((o) => o.status === "delivered" && o.actual_delivery && o.expected_delivery)
      .map(
        (o) =>
          (new Date(o.actual_delivery!).getTime() - new Date(o.expected_delivery!).getTime()) /
          60000
      );
  const curDelays = delays(thisWeek);
  const prevDelays = delays(prevWeek);
  const avg = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
  if (curDelays.length && prevDelays.length) {
    const curAvg = avg(curDelays);
    const prevAvg = avg(prevDelays);
    if (curAvg - prevAvg > 15) {
      insights.push({
        id: "delay-trend",
        tone: "danger",
        text: `Average delivery delay is increasing (${Math.round(curAvg)} min this week).`,
        recommendation: "Review delivery routes and executive assignments.",
      });
    }
  }

  // 7. Aging pending orders right now.
  const oldPending = active.filter(
    (o) => o.status !== "delivered" && minutesSince(o.created_at, now) >= 12 * 60
  );
  if (oldPending.length) {
    insights.push({
      id: "aging-orders",
      tone: "danger",
      text: `${oldPending.length} order${oldPending.length === 1 ? "" : "s"} pending for over 12 hours.`,
      recommendation: "Prioritise the oldest orders on the Orders board.",
    });
  }

  if (!insights.length) {
    insights.push({
      id: "onboarding",
      tone: "neutral",
      text: "Add orders and update inventory to unlock automatic insights.",
      recommendation: "Insights refresh live as your data grows.",
    });
  }

  return insights.slice(0, 8);
}
