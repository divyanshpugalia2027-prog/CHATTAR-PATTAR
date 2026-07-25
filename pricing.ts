import type { PricingConfig } from "./types";

export const DEFAULT_PRICING: Pick<
  PricingConfig,
  "bundle1_price" | "bundle2_price" | "bundle3_price"
> = {
  bundle1_price: 220,
  bundle2_price: 400,
  bundle3_price: 600,
};

/**
 * Cyclic 3-bundle pricing — mirrors the SQL `calc_order_amount` exactly so the
 * UI can preview the price instantly before the row is written.
 *
 *   qty 1 -> b1, 2 -> b2, 3 -> b3, then the cycle repeats:
 *   4 -> b3 + b1, 5 -> b3 + b2, 6 -> b3 + b3, ...
 */
export function calcOrderAmount(
  qty: number,
  pricing: Pick<PricingConfig, "bundle1_price" | "bundle2_price" | "bundle3_price"> = DEFAULT_PRICING
): number {
  if (!qty || qty <= 0) return 0;
  const cycles = Math.floor(qty / 3);
  const rem = qty % 3;
  let total = cycles * pricing.bundle3_price;
  if (rem === 1) total += pricing.bundle1_price;
  else if (rem === 2) total += pricing.bundle2_price;
  return total;
}

/** Readable breakdown, e.g. "1×₹600 + ₹220". */
export function bundleLabel(
  qty: number,
  pricing: Pick<PricingConfig, "bundle1_price" | "bundle2_price" | "bundle3_price"> = DEFAULT_PRICING
): string {
  if (!qty || qty <= 0) return "";
  const cycles = Math.floor(qty / 3);
  const rem = qty % 3;
  const parts: string[] = [];
  if (cycles > 0) parts.push(`${cycles}×₹${pricing.bundle3_price}`);
  if (rem === 1) parts.push(`₹${pricing.bundle1_price}`);
  else if (rem === 2) parts.push(`₹${pricing.bundle2_price}`);
  return parts.join(" + ");
}

/** Apply a coupon-style discount and floor at zero. */
export function applyDiscount(gross: number, discount: number): number {
  return Math.max(gross - (discount || 0), 0);
}
