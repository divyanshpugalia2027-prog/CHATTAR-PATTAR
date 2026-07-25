"use client";

import * as React from "react";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAppData } from "@/components/providers/app-data";
import { useToast } from "@/components/ui/toast";
import { createClient } from "@/lib/supabase/client";
import { calcOrderAmount, bundleLabel } from "@/lib/pricing";
import { formatINR } from "@/lib/utils";
import { ORDER_STATUSES, STATUS_LABEL, type Order } from "@/lib/types";

export function OrderForm({
  order,
  onDone,
}: {
  order?: Order | null;
  onDone: (created?: boolean) => void;
}) {
  const { flavours, pricing, customers, deliveryPersons, profile } = useAppData();
  const { push } = useToast();
  const [saving, setSaving] = React.useState(false);

  const [form, setForm] = React.useState({
    customer_id: order?.customer_id ?? "",
    flavour_id: order?.flavour_id ?? (flavours[0]?.id ?? ""),
    quantity: order?.quantity ?? 1,
    status: order?.status ?? "pending",
    payment_status: order?.payment_status ?? "pending",
    payment_method: order?.payment_method ?? "",
    delivery_person_id: order?.delivery_person_id ?? "",
    discount: order?.discount ?? 0,
    expected_delivery: order?.expected_delivery
      ? toLocalInput(order.expected_delivery)
      : "",
    notes: order?.notes ?? "",
  });

  React.useEffect(() => {
    if (!form.flavour_id && flavours[0]) {
      setForm((f) => ({ ...f, flavour_id: flavours[0].id }));
    }
  }, [flavours, form.flavour_id]);

  const gross = calcOrderAmount(Number(form.quantity), pricing);
  const net = Math.max(gross - Number(form.discount || 0), 0);
  const label = bundleLabel(Number(form.quantity), pricing);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.flavour_id) {
      push({ tone: "warning", title: "Pick a flavour first" });
      return;
    }
    setSaving(true);
    const supabase = createClient();
    const payload = {
      customer_id: form.customer_id || null,
      flavour_id: form.flavour_id,
      quantity: Number(form.quantity),
      status: form.status,
      payment_status: form.payment_status,
      payment_method: form.payment_method || null,
      delivery_person_id: form.delivery_person_id || null,
      discount: Number(form.discount) || 0,
      expected_delivery: form.expected_delivery
        ? new Date(form.expected_delivery).toISOString()
        : null,
      notes: form.notes || null,
      created_by: profile?.id ?? null,
    };

    const res = order
      ? await supabase.from("orders").update(payload).eq("id", order.id)
      : await supabase.from("orders").insert(payload);

    setSaving(false);
    if (res.error) {
      push({ tone: "danger", title: "Could not save order", description: res.error.message });
      return;
    }
    push({
      tone: "success",
      title: order ? "Order updated" : "Order created",
      description: `Auto-priced at ${formatINR(net)}. Inventory & analytics updated.`,
    });
    onDone(true);
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Customer">
          <Select value={form.customer_id} onChange={(e) => set("customer_id", e.target.value)}>
            <option value="">Walk-in / Not linked</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.phone ? ` · ${c.phone}` : ""}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Flavour">
          <Select value={form.flavour_id} onChange={(e) => set("flavour_id", e.target.value)} required>
            {flavours.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Quantity (packets)">
          <Input
            type="number"
            min={1}
            value={form.quantity}
            onChange={(e) => set("quantity", Number(e.target.value))}
            required
          />
        </Field>

        <Field label="Discount (₹)">
          <Input
            type="number"
            min={0}
            value={form.discount}
            onChange={(e) => set("discount", Number(e.target.value))}
          />
        </Field>
      </div>

      {/* Live auto-price preview */}
      <div className="kpi-gradient flex items-center justify-between rounded-2xl border border-white/10 p-4">
        <div>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-brand-400" /> Auto-calculated invoice
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">{label || "—"}</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold">{formatINR(net)}</p>
          {Number(form.discount) > 0 && (
            <p className="text-xs text-muted-foreground line-through">{formatINR(gross)}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Status">
          <Select value={form.status} onChange={(e) => set("status", e.target.value as Order["status"])}>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Delivery person">
          <Select
            value={form.delivery_person_id}
            onChange={(e) => set("delivery_person_id", e.target.value)}
          >
            <option value="">Unassigned</option>
            {deliveryPersons.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Payment status">
          <Select
            value={form.payment_status}
            onChange={(e) => set("payment_status", e.target.value as Order["payment_status"])}
          >
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
          </Select>
        </Field>

        <Field label="Payment method">
          <Select value={form.payment_method} onChange={(e) => set("payment_method", e.target.value)}>
            <option value="">—</option>
            <option value="cash">Cash</option>
            <option value="upi">UPI</option>
            <option value="other">Other</option>
          </Select>
        </Field>

        <Field label="Expected delivery" full>
          <Input
            type="datetime-local"
            value={form.expected_delivery}
            onChange={(e) => set("expected_delivery", e.target.value)}
          />
        </Field>
      </div>

      <Field label="Notes">
        <Textarea
          value={form.notes}
          onChange={(e) => set("notes", e.target.value)}
          placeholder="Delivery instructions, preferences…"
        />
      </Field>

      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="ghost" onClick={() => onDone(false)}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {order ? "Save changes" : "Create order"}
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  children,
  full,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <div className={full ? "space-y-1.5 sm:col-span-2" : "space-y-1.5"}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function toLocalInput(iso: string) {
  const d = new Date(iso);
  const off = d.getTimezoneOffset();
  const local = new Date(d.getTime() - off * 60000);
  return local.toISOString().slice(0, 16);
}
