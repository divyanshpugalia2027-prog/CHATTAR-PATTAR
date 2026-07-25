"use client";

import * as React from "react";
import { Menu, Search, Plus, LogOut, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { initials } from "@/lib/utils";
import type { Profile } from "@/lib/types";

export function Topbar({
  profile,
  onOpenMenu,
  onOpenSearch,
  onQuickOrder,
  onQuickCustomer,
  onLogout,
}: {
  profile: Profile | null;
  onOpenMenu: () => void;
  onOpenSearch: () => void;
  onQuickOrder: () => void;
  onQuickCustomer: () => void;
  onLogout: () => void;
}) {
  const [menuOpen, setMenuOpen] = React.useState(false);

  return (
    <header className="glass sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-white/10 px-4 lg:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onOpenMenu} aria-label="Menu">
        <Menu className="h-5 w-5" />
      </Button>

      <button
        onClick={onOpenSearch}
        className="group flex h-10 flex-1 items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-sm text-muted-foreground transition hover:bg-white/[0.06] sm:max-w-md"
      >
        <Search className="h-4 w-4" />
        <span className="flex-1 text-left">Search everything…</span>
        <kbd className="hidden rounded border border-white/10 bg-white/[0.05] px-1.5 py-0.5 text-[10px] sm:inline">
          ⌘K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <Button variant="secondary" size="sm" className="hidden sm:inline-flex" onClick={onQuickCustomer}>
          <Plus className="h-4 w-4" /> Customer
        </Button>
        <Button size="sm" onClick={onQuickOrder}>
          <Plus className="h-4 w-4" /> <span className="hidden sm:inline">New Order</span>
          <span className="sm:hidden">Order</span>
        </Button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            onBlur={() => setTimeout(() => setMenuOpen(false), 150)}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-gradient text-xs font-bold text-white shadow-glow"
          >
            {initials(profile?.full_name ?? profile?.email ?? "CP")}
          </button>
          {menuOpen && (
            <div className="glass-strong absolute right-0 top-12 w-56 rounded-2xl p-2 shadow-glass">
              <div className="flex items-center gap-3 rounded-xl px-3 py-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.06]">
                  <UserIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{profile?.full_name ?? "Owner"}</p>
                  <p className="truncate text-xs text-muted-foreground capitalize">
                    {profile?.role ?? "admin"}
                  </p>
                </div>
              </div>
              <button
                onMouseDown={onLogout}
                className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-red-300 hover:bg-red-500/10"
              >
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
