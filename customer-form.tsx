"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAppData } from "@/components/providers/app-data";
import { useToast } from "@/components/ui/toast";
import { createClient } from "@/lib/supabase/client";
import type { Customer } from "@/lib/types";

export function CustomerForm({
  customer,
  onDone,
}: {
  customer?: Customer | null;
  onDone: (created?: boolean) => void;
}) {
  const { customers, profile } = useAppData();
  const { push } = useToast();
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState({
    name: customer?.name ?? "",
    phone: customer?.phone ?? "",
    class: customer?.class ?? "",
    area: customer?.area ?? "",
    hostel: customer?.hostel ?? "",
    room_number: customer?.room_number ?? "",
    referred_by: customer?.referred_by ?? "",
    delivery_notes: customer?.delivery_notes ?? "",
    remarks: customer?.remarks ?? "",
  });

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      push({ tone: "warning", title: "Name is required" });
      return;
    }
    setSaving(true);
    const supabase = createClient();
    const payload = {
      name: form.name.trim(),
      phone: form.phone || null,
      class: form.class || null,
      area: form.area || null,
      hostel: form.hostel || null,
      room_number: form.room_number || null,
      referred_by: form.referred_by || null,
      delivery_notes: form.delivery_notes || null,
      remarks: form.remarks || null,
      created_by: profile?.id ?? null,
    };
    const res = customer
      ? await supabase.from("customers").update(payload).eq("id", customer.id)
      : await supabase.from("customers").insert(payload);
    setSaving(false);
    if (res.error) {
      push({ tone: "danger", title: "Could not save customer", description: res.error.message });
      return;
    }
    push({ tone: "success", title: customer ? "Customer updated" : "Customer added" });
    onDone(true);
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Full name" full>
          <Input value={form.name} onChange={(e) => set("name", e.target.value)} required autoFocus />
        </Field>
        <Field label="Phone">
          <Input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="10-digit" />
        </Field>
        <Field label="Class">
          <Input value={form.class} onChange={(e) => set("class", e.target.value)} placeholder="e.g. MBA-A" />
        </Field>
        <Field label="Area">
          <Input value={form.area} onChange={(e) => set("area", e.target.value)} />
        </Field>
        <Field label="Hostel">
          <Input value={form.hostel} onChange={(e) => set("hostel", e.target.value)} />
        </Field>
        <Field label="Room number">
          <Input value={form.room_number} onChange={(e) => set("room_number", e.target.value)} />
        </Field>
        <Field label="Referred by">
          <Select value={form.referred_by} onChange={(e) => set("referred_by", e.target.value)}>
            <option value="">Nobody</option>
            {customers
              .filter((c) => c.id !== customer?.id)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
          </Select>
        </Field>
      </div>
      <Field label="Delivery notes">
        <Textarea value={form.delivery_notes} onChange={(e) => set("delivery_notes", e.target.value)} />
      </Field>
      <Field label="Remarks">
        <Textarea value={form.remarks} onChange={(e) => set("remarks", e.target.value)} />
      </Field>
      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="ghost" onClick={() => onDone(false)}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {customer ? "Save changes" : "Add customer"}
        </Button>
      </div>
    </form>
  );
}

function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={full ? "space-y-1.5 sm:col-span-2" : "space-y-1.5"}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}
