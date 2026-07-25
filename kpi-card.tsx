"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export function KpiCard({
  label,
  value,
  icon: Icon,
  delta,
  hint,
  loading,
  index = 0,
  accent = "brand",
}: {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  delta?: number | null;
  hint?: string;
  loading?: boolean;
  index?: number;
  accent?: "brand" | "emerald" | "sky" | "amber" | "red" | "violet";
}) {
  const accentMap: Record<string, string> = {
    brand: "text-brand-400 bg-brand-500/15",
    emerald: "text-emerald-300 bg-emerald-500/15",
    sky: "text-sky-300 bg-sky-500/15",
    amber: "text-amber-300 bg-amber-500/15",
    red: "text-red-300 bg-red-500/15",
    violet: "text-violet-300 bg-violet-500/15",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03, duration: 0.35 }}
      className="kpi-gradient glass card-hover relative overflow-hidden rounded-2xl p-4"
    >
      <div className="flex items-start justify-between">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        {Icon && (
          <span className={cn("flex h-8 w-8 items-center justify-center rounded-lg", accentMap[accent])}>
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      {loading ? (
        <Skeleton className="mt-3 h-8 w-24" />
      ) : (
        <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
      )}
      <div className="mt-1 flex items-center gap-2">
        {typeof delta === "number" && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 text-xs font-medium",
              delta >= 0 ? "text-emerald-400" : "text-red-400"
            )}
          >
            {delta >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {Math.abs(delta)}%
          </span>
        )}
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
    </motion.div>
  );
}
