"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, User, ShoppingBag, Loader2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { formatINR } from "@/lib/utils";

interface Result {
  type: "customer" | "order";
  id: string;
  title: string;
  subtitle: string;
  href: string;
}

export function SearchCommand({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = React.useState("");
  const [results, setResults] = React.useState<Result[]>([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!open) setQ("");
  }, [open]);

  React.useEffect(() => {
    if (!q.trim() || !isSupabaseConfigured) {
      setResults([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    const t = setTimeout(async () => {
      const supabase = createClient();
      const term = `%${q.trim()}%`;
      const [cust, ord] = await Promise.all([
        supabase
          .from("customers")
          .select("id,name,phone,class,area,customer_code")
          .or(`name.ilike.${term},phone.ilike.${term},class.ilike.${term},area.ilike.${term},customer_code.ilike.${term}`)
          .limit(6),
        supabase
          .from("orders")
          .select("id,order_code,amount,status,customer:customers(name),flavour:flavours(name)")
          .or(`order_code.ilike.${term}`)
          .limit(6),
      ]);
      if (cancelled) return;
      const out: Result[] = [];
      for (const c of cust.data ?? []) {
        out.push({
          type: "customer",
          id: c.id as string,
          title: c.name as string,
          subtitle: [c.customer_code, c.phone, c.area].filter(Boolean).join(" · "),
          href: `/customers?focus=${c.id}`,
        });
      }
      for (const o of (ord.data ?? []) as any[]) {
        out.push({
          type: "order",
          id: o.id,
          title: `${o.order_code} · ${o.flavour?.name ?? "—"}`,
          subtitle: `${o.customer?.name ?? "Walk-in"} · ${formatINR(o.amount)} · ${o.status}`,
          href: `/orders?focus=${o.id}`,
        });
      }
      setResults(out);
      setLoading(false);
    }, 220);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [q]);

  function go(href: string) {
    onClose();
    router.push(href);
  }

  return (
    <Modal open={open} onClose={onClose} className="sm:max-w-xl">
      <div className="flex items-center gap-3 border-b border-white/10 pb-3">
        <Search className="h-5 w-5 text-muted-foreground" />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search customers, phone, orders, class, area…"
          className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
        />
        {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
      </div>
      <div className="mt-3 max-h-[50vh] space-y-1 overflow-y-auto no-scrollbar">
        {!q.trim() && (
          <p className="px-2 py-8 text-center text-sm text-muted-foreground">
            Type to search across your whole business.
          </p>
        )}
        {q.trim() && !loading && results.length === 0 && (
          <p className="px-2 py-8 text-center text-sm text-muted-foreground">No matches found.</p>
        )}
        {results.map((r) => {
          const Icon = r.type === "customer" ? User : ShoppingBag;
          return (
            <button
              key={`${r.type}-${r.id}`}
              onClick={() => go(r.href)}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-white/[0.06]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.06]">
                <Icon className="h-4 w-4 text-brand-400" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{r.title}</span>
                <span className="block truncate text-xs text-muted-foreground">{r.subtitle}</span>
              </span>
            </button>
          );
        })}
      </div>
    </Modal>
  );
}
