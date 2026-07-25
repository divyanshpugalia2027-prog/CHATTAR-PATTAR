"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Topbar } from "./topbar";
import { DesktopSidebar, SidebarContent } from "./sidebar";
import { SearchCommand } from "./search-command";
import { Modal } from "@/components/ui/modal";
import { OrderForm } from "@/components/orders/order-form";
import { CustomerForm } from "@/components/customers/customer-form";
import { useAppData } from "@/components/providers/app-data";
import { createClient } from "@/lib/supabase/client";

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { profile } = useAppData();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [orderOpen, setOrderOpen] = React.useState(false);
  const [customerOpen, setCustomerOpen] = React.useState(false);

  // Global keyboard shortcuts.
  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      const tag = (e.target as HTMLElement)?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if (typing) return;
      if (e.key === "o") setOrderOpen(true);
      if (e.key === "c") setCustomerOpen(true);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen">
      <DesktopSidebar />

      {/* Mobile drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="glass-strong absolute left-0 top-0 h-full w-72 border-r border-white/10"
            >
              <SidebarContent onNavigate={() => setMenuOpen(false)} />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          profile={profile}
          onOpenMenu={() => setMenuOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onQuickOrder={() => setOrderOpen(true)}
          onQuickCustomer={() => setCustomerOpen(true)}
          onLogout={logout}
        />
        <main className="mx-auto w-full max-w-[1500px] flex-1 px-4 py-6 lg:px-8">{children}</main>
      </div>

      <SearchCommand open={searchOpen} onClose={() => setSearchOpen(false)} />

      <Modal
        open={orderOpen}
        onClose={() => setOrderOpen(false)}
        title="New order"
        description="Price, invoice, inventory and analytics update automatically."
      >
        <OrderForm onDone={() => setOrderOpen(false)} />
      </Modal>

      <Modal
        open={customerOpen}
        onClose={() => setCustomerOpen(false)}
        title="Add customer"
        description="Create a CRM profile. A customer ID is assigned automatically."
      >
        <CustomerForm onDone={() => setCustomerOpen(false)} />
      </Modal>
    </div>
  );
}
