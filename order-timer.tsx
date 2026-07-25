"use client";

import * as React from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { ageLevel, timeSince } from "@/lib/utils";

const LEVEL_CLASS = {
  ok: "text-muted-foreground",
  warn: "text-amber-300",
  high: "text-orange-400",
  critical: "text-red-400",
} as const;

/**
 * Ticking "time since ordered" chip. Escalates colour:
 *   2h -> yellow, 6h -> orange, 12h -> red.
 * Stops once the order is delivered/cancelled (shows final elapsed).
 */
export function OrderTimer({
  createdAt,
  done,
  className,
}: {
  createdAt: string;
  done?: boolean;
  className?: string;
}) {
  const [now, setNow] = React.useState(() => Date.now());

  React.useEffect(() => {
    if (done) return;
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, [done]);

  const level = done ? "ok" : ageLevel(createdAt, now);
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-medium tabular-nums", LEVEL_CLASS[level], className)}>
      <Clock className="h-3 w-3" />
      {timeSince(createdAt, now)}
    </span>
  );
}
