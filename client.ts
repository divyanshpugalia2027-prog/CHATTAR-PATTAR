"use client";

import { createBrowserClient } from "@supabase/ssr";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let cached: ReturnType<typeof createBrowserClient> | null = null;

/**
 * Browser Supabase client (singleton). Safe to import anywhere client-side.
 * If env vars are missing it still returns a client pointed at a placeholder so
 * the app renders a friendly "connect Supabase" screen instead of crashing.
 */
export function createClient() {
  if (cached) return cached;
  cached = createBrowserClient(
    SUPABASE_URL || "https://placeholder.supabase.co",
    SUPABASE_ANON_KEY || "placeholder-anon-key"
  );
  return cached;
}
