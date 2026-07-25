"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { BarChart3 } from "lucide-react";

// Categorical palette tuned for the dark glass theme (accessible, distinct hues).
export const CHART_COLORS = [
  "#f97316",
  "#38bdf8",
  "#a78bfa",
  "#34d399",
  "#fbbf24",
  "#fb7185",
  "#22d3ee",
  "#c084fc",
  "#4ade80",
  "#f472b6",
];

const AXIS = { stroke: "rgba(255,255,255,0.35)", fontSize: 11 };
const GRID = "rgba(255,255,255,0.06)";

function ChartTooltip({ active, payload, label, formatter }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong rounded-xl px-3 py-2 text-xs shadow-glass">
      {label !== undefined && <p className="mb-1 font-medium text-foreground">{label}</p>}
      {payload.map((p: any, i: number) => (
        <p key={i} className="flex items-center gap-2 text-muted-foreground">
          <span className="inline-block h-2 w-2 rounded-full" style={{ background: p.color || p.fill }} />
          <span className="capitalize">{p.name}:</span>
          <span className="font-medium text-foreground">
            {formatter ? formatter(p.value) : p.value}
          </span>
        </p>
      ))}
    </div>
  );
}

export function ChartCard({
  title,
  description,
  children,
  empty,
  action,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  empty?: boolean;
  action?: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between">
        <div>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        {action}
      </CardHeader>
      <div className="px-3 pb-4">
        {empty ? (
          <div className="px-2 pb-4">
            <EmptyState icon={BarChart3} title="No data yet" description="This chart fills in as data arrives." />
          </div>
        ) : (
          children
        )}
      </div>
    </Card>
  );
}

interface SeriesData {
  data: any[];
  xKey: string;
  yKey: string;
  height?: number;
  formatter?: (v: number) => string;
  color?: string;
}

export function AreaTrend({ data, xKey, yKey, height = 240, formatter, color = CHART_COLORS[0] }: SeriesData) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id={`area-${yKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.4} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
        <XAxis dataKey={xKey} tick={AXIS} tickLine={false} axisLine={false} />
        <YAxis tick={AXIS} tickLine={false} axisLine={false} width={44} />
        <Tooltip content={<ChartTooltip formatter={formatter} />} cursor={{ stroke: GRID }} />
        <Area
          type="monotone"
          dataKey={yKey}
          stroke={color}
          strokeWidth={2.5}
          fill={`url(#area-${yKey})`}
          animationDuration={700}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function LineTrend({ data, xKey, yKey, height = 240, formatter, color = CHART_COLORS[1] }: SeriesData) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
        <XAxis dataKey={xKey} tick={AXIS} tickLine={false} axisLine={false} />
        <YAxis tick={AXIS} tickLine={false} axisLine={false} width={44} />
        <Tooltip content={<ChartTooltip formatter={formatter} />} cursor={{ stroke: GRID }} />
        <Line
          type="monotone"
          dataKey={yKey}
          stroke={color}
          strokeWidth={2.5}
          dot={false}
          animationDuration={700}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function BarSeries({
  data,
  xKey,
  yKey,
  height = 240,
  formatter,
  colorByIndex,
}: SeriesData & { colorByIndex?: boolean }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
        <XAxis dataKey={xKey} tick={AXIS} tickLine={false} axisLine={false} interval={0} angle={0} />
        <YAxis tick={AXIS} tickLine={false} axisLine={false} width={44} />
        <Tooltip content={<ChartTooltip formatter={formatter} />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
        <Bar dataKey={yKey} radius={[6, 6, 0, 0]} animationDuration={700}>
          {data.map((_, i) => (
            <Cell key={i} fill={CHART_COLORS[colorByIndex ? i % CHART_COLORS.length : 0]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function HorizontalBar({ data, xKey, yKey, height = 240, formatter }: SeriesData) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, left: 8, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
        <XAxis type="number" tick={AXIS} tickLine={false} axisLine={false} />
        <YAxis type="category" dataKey={xKey} tick={AXIS} tickLine={false} axisLine={false} width={96} />
        <Tooltip content={<ChartTooltip formatter={formatter} />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
        <Bar dataKey={yKey} radius={[0, 6, 6, 0]} animationDuration={700}>
          {data.map((_, i) => (
            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DonutChart({
  data,
  nameKey,
  valueKey,
  height = 240,
  formatter,
}: {
  data: any[];
  nameKey: string;
  valueKey: string;
  height?: number;
  formatter?: (v: number) => string;
}) {
  const total = data.reduce((s, d) => s + (d[valueKey] || 0), 0);
  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={data}
            dataKey={valueKey}
            nameKey={nameKey}
            innerRadius="60%"
            outerRadius="88%"
            paddingAngle={2}
            stroke="none"
            animationDuration={700}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip formatter={formatter} />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xs text-muted-foreground">Total</span>
        <span className="text-xl font-bold">{formatter ? formatter(total) : total}</span>
      </div>
    </div>
  );
}

export function ChartLegend({ items }: { items: { name: string; value?: string }[] }) {
  return (
    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 px-3">
      {items.map((it, i) => (
        <div key={it.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ background: CHART_COLORS[i % CHART_COLORS.length] }}
          />
          <span>{it.name}</span>
          {it.value && <span className="text-foreground">{it.value}</span>}
        </div>
      ))}
    </div>
  );
}
