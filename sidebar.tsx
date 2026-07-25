"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { NAV_ITEMS } from "@/lib/nav";
import { cn } from "@/lib/utils";

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <div className="flex h-full flex-col">
      <Link
        href="/dashboard"
        onClick={onNavigate}
        className="flex items-center gap-3 px-5 py-6"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-gradient text-sm font-black text-white shadow-glow">
          CP
        </div>
        <div className="leading-tight">
          <p className="text-sm font-bold tracking-tight">CHATTAR PATTAR</p>
          <p className="text-[11px] text-muted-foreground">Operations</p>
        </div>
      </Link>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 no-scrollbar">
        {NAV_ITEMS.map((item) => {
          const active =
            pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/[0.04]"
              )}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-xl border border-white/10 bg-white/[0.07]"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <Icon className={cn("relative z-10 h-[18px] w-[18px]", active && "text-brand-400")} />
              <span className="relative z-10">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="px-5 py-4 text-[11px] text-muted-foreground">
        <p>Live sync active</p>
        <p className="mt-0.5 flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          Supabase realtime
        </p>
      </div>
    </div>
  );
}

export function DesktopSidebar() {
  return (
    <aside className="glass sticky top-0 hidden h-screen w-64 shrink-0 border-r border-white/10 lg:block">
      <SidebarContent />
    </aside>
  );
}
