"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Sparkles, TrendingUp, AlertTriangle, XCircle, Lightbulb } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { generateInsights, type Insight, type InsightTone } from "@/lib/insights";
import type { InventoryStatus, OrderRow } from "@/lib/types";
import { cn } from "@/lib/utils";

const TONE: Record<InsightTone, { icon: React.ElementType; className: string; dot: string }> = {
  positive: { icon: TrendingUp, className: "text-emerald-300", dot: "bg-emerald-400" },
  warning: { icon: AlertTriangle, className: "text-amber-300", dot: "bg-amber-400" },
  danger: { icon: XCircle, className: "text-red-300", dot: "bg-red-400" },
  neutral: { icon: Lightbulb, className: "text-sky-300", dot: "bg-sky-400" },
};

export function AiInsights({
  orders,
  inventory,
}: {
  orders: OrderRow[];
  inventory: InventoryStatus[];
}) {
  const insights: Insight[] = React.useMemo(
    () => generateInsights(orders, inventory),
    [orders, inventory]
  );

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-gradient shadow-glow">
              <Sparkles className="h-4 w-4 text-white" />
            </span>
            AI Insights
          </CardTitle>
          <CardDescription>Automatic observations and recommendations from your live data.</CardDescription>
        </div>
      </CardHeader>
      <div className="grid grid-cols-1 gap-3 p-5 pt-0 sm:grid-cols-2 xl:grid-cols-3">
        {insights.map((ins, i) => {
          const tone = TONE[ins.tone];
          const Icon = tone.icon;
          return (
            <motion.div
              key={ins.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="glass rounded-xl p-3.5"
            >
              <div className="flex items-start gap-3">
                <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", tone.className)} />
                <div>
                  <p className="text-sm font-medium leading-snug">{ins.text}</p>
                  {ins.recommendation && (
                    <p className="mt-1 text-xs text-muted-foreground">{ins.recommendation}</p>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </Card>
  );
}
