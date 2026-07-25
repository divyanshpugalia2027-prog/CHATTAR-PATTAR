import {
  LayoutDashboard,
  ShoppingBag,
  Users,
  Boxes,
  Truck,
  TrendingUp,
  Wallet,
  BarChart3,
  Trophy,
  CalendarDays,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Orders", href: "/orders", icon: ShoppingBag },
  { label: "Customers", href: "/customers", icon: Users },
  { label: "Inventory", href: "/inventory", icon: Boxes },
  { label: "Deliveries", href: "/deliveries", icon: Truck },
  { label: "Sales", href: "/sales", icon: TrendingUp },
  { label: "Payments", href: "/payments", icon: Wallet },
  { label: "Analytics", href: "/analytics", icon: BarChart3 },
  { label: "Leaderboard", href: "/leaderboard", icon: Trophy },
  { label: "Daily Planner", href: "/planner", icon: CalendarDays },
  { label: "Settings", href: "/settings", icon: Settings },
];
