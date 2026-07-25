import { Badge } from "./badge";
import { STATUS_LABEL, type OrderStatus, type PaymentStatus } from "@/lib/types";

const STATUS_VARIANT: Record<OrderStatus, React.ComponentProps<typeof Badge>["variant"]> = {
  pending: "muted",
  preparing: "info",
  packed: "brand",
  out_for_delivery: "warning",
  delivered: "success",
  cancelled: "danger",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge variant={STATUS_VARIANT[status]}>{STATUS_LABEL[status]}</Badge>;
}

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  return (
    <Badge variant={status === "paid" ? "success" : "warning"}>
      {status === "paid" ? "Paid" : "Pending"}
    </Badge>
  );
}
