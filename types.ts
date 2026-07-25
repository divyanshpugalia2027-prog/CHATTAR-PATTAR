// Domain + database types for the CHATTAR PATTAR dashboard.

export type Role = "admin" | "sales" | "delivery";

export type OrderStatus =
  | "pending"
  | "preparing"
  | "packed"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "paid" | "pending";
export type PaymentMethod = "cash" | "upi" | "other";

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  role: Role;
  created_at: string;
}

export interface Flavour {
  id: string;
  name: string;
  slug: string;
  active: boolean;
  sort_order: number;
  created_at: string;
}

export interface PricingConfig {
  id: number;
  bundle1_price: number;
  bundle2_price: number;
  bundle3_price: number;
  currency: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  customer_code: string | null;
  name: string;
  phone: string | null;
  class: string | null;
  area: string | null;
  hostel: string | null;
  room_number: string | null;
  delivery_notes: string | null;
  remarks: string | null;
  referred_by: string | null;
  date_added: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface CustomerStats {
  customer_id: string;
  total_orders: number;
  lifetime_value: number;
  avg_spend: number;
  last_order: string | null;
  favourite_flavour: string | null;
  has_pending_payment: boolean;
  referrals: number;
}

export type CustomerWithStats = Customer & Partial<Omit<CustomerStats, "customer_id">>;

export interface DeliveryPerson {
  id: string;
  name: string;
  phone: string | null;
  active: boolean;
  created_at: string;
}

export interface Coupon {
  id: string;
  code: string;
  kind: "percent" | "flat";
  value: number;
  min_amount: number;
  active: boolean;
  expires_at: string | null;
  created_at: string;
}

export interface Order {
  id: string;
  order_code: string | null;
  customer_id: string | null;
  flavour_id: string | null;
  quantity: number;
  bundle_label: string | null;
  amount: number;
  discount: number;
  coupon_code: string | null;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod | null;
  delivery_person_id: string | null;
  expected_delivery: string | null;
  actual_delivery: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

// Order joined with related display fields (via select with foreign tables).
export interface OrderRow extends Order {
  customer?: Pick<Customer, "id" | "name" | "phone" | "class" | "area"> | null;
  flavour?: Pick<Flavour, "id" | "name"> | null;
  delivery_person?: Pick<DeliveryPerson, "id" | "name"> | null;
}

export interface Inventory {
  id: string;
  flavour_id: string;
  opening_stock: number;
  manufactured: number;
  damaged: number;
  low_stock_threshold: number;
  updated_at: string;
}

export interface InventoryStatus {
  id: string;
  flavour_id: string;
  flavour: string;
  slug: string;
  opening_stock: number;
  manufactured: number;
  damaged: number;
  low_stock_threshold: number;
  sold: number;
  remaining: number;
}

export interface Batch {
  id: string;
  flavour_id: string;
  batch_code: string | null;
  quantity: number;
  mfg_date: string | null;
  expiry_date: string | null;
  notes: string | null;
  created_at: string;
}

export interface DailyTarget {
  id: string;
  target_date: string;
  revenue_target: number;
  orders_target: number;
  delivery_target: number;
  created_at: string;
}

export const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "preparing",
  "packed",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pending",
  preparing: "Preparing",
  packed: "Packed",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};
