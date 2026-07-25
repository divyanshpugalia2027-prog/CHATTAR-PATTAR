"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertTriangle, Info, XCircle, Undo2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastTone = "success" | "warning" | "danger" | "info";

interface Toast {
  id: number;
  title: string;
  description?: string;
  tone: ToastTone;
  action?: { label: string; onClick: () => void };
}

interface ToastCtx {
  push: (t: Omit<Toast, "id">) => void;
}

const Ctx = React.createContext<ToastCtx | null>(null);

const ICONS: Record<ToastTone, React.ElementType> = {
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: XCircle,
  info: Info,
};

const TONE_CLASS: Record<ToastTone, string> = {
  success: "text-emerald-300",
  warning: "text-amber-300",
  danger: "text-red-300",
  info: "text-sky-300",
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);
  const idRef = React.useRef(0);

  const push = React.useCallback((t: Omit<Toast, "id">) => {
    const id = ++idRef.current;
    setToasts((prev) => [...prev, { ...t, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((x) => x.id !== id));
    }, t.action ? 7000 : 4200);
  }, []);

  return (
    <Ctx.Provider value={{ push }}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(92vw,360px)] flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => {
            const Icon = ICONS[t.tone];
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.96 }}
                transition={{ type: "spring", stiffness: 320, damping: 26 }}
                className="glass-strong pointer-events-auto flex items-start gap-3 rounded-2xl p-3.5 shadow-glass"
              >
                <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", TONE_CLASS[t.tone])} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{t.title}</p>
                  {t.description && (
                    <p className="mt-0.5 text-xs text-muted-foreground">{t.description}</p>
                  )}
                </div>
                {t.action && (
                  <button
                    onClick={() => {
                      t.action!.onClick();
                      setToasts((prev) => prev.filter((x) => x.id !== t.id));
                    }}
                    className="flex shrink-0 items-center gap-1 rounded-lg bg-white/[0.08] px-2 py-1 text-xs font-medium hover:bg-white/[0.14]"
                  >
                    <Undo2 className="h-3 w-3" /> {t.action.label}
                  </button>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}

export function useToast() {
  const ctx = React.useContext(Ctx);
  if (!ctx) {
    // No-op fallback so components never crash if provider is missing.
    return { push: () => {} };
  }
  return ctx;
}
