"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type Fetcher<T> = (supabase: ReturnType<typeof createClient>) => Promise<T>;

interface Options {
  /** Tables whose changes should trigger a refetch. */
  tables?: string[];
}

/**
 * Run a Supabase query and keep it live: refetches whenever any of the given
 * tables change (INSERT/UPDATE/DELETE) via Postgres realtime. This powers the
 * "no refresh required, updates sync live" behaviour across every screen.
 */
export function useRealtimeQuery<T>(
  fetcher: Fetcher<T>,
  deps: unknown[],
  { tables = [] }: Options = {}
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const refetch = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      setError("not-configured");
      return;
    }
    const supabase = createClient();
    try {
      const result = await fetcherRef.current(supabase);
      setData(result);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setLoading(true);
    refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    if (!isSupabaseConfigured || tables.length === 0) return;
    const supabase = createClient();
    const channel = supabase.channel(`rt-${tables.join("-")}-${Math.random().toString(36).slice(2)}`);
    for (const table of tables) {
      channel.on("postgres_changes", { event: "*", schema: "public", table }, () => {
        refetch();
      });
    }
    channel.subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tables.join(",")]);

  return { data, loading, error, refetch };
}
