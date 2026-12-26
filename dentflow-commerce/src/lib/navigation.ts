export type CommerceRouteId =
  | "dashboard"
  | "products"
  | "dealers"
  | "orders"
  | "inventory"
  | "quotations"
  | "invoices"
  | "reports"
  | "settings";

export interface NavItem {
  id: CommerceRouteId;
  label: string;
  href: string;
  description: string;
}

export interface CustomerNavItem {
  label: string;
  href: string;
}

export const COMMERCE_BRAND = {
  productName: "DentFlow Commerce",
  vendorName: "Gen-Z Neural-X",
  businessName: "DentalPro Supplies",
  demoUser: {
    name: "Marcus Chen",
    role: "Wholesale Admin (Demo)",
    initials: "MC",
  },
} as const;

export const COMMERCE_CUSTOMER_NAV: CustomerNavItem[] = [
  { label: "Home", href: "/" },
  { label: "Catalogue", href: "/catalogue" },
  { label: "Cart & Orders", href: "/orders" },
  { label: "My Account", href: "/my-account" },
];

export const COMMERCE_NAV_ITEMS: NavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/admin/dashboard",
    description: "Wholesale order volume, dealer balances, and stock alerts.",
  },
  {
    id: "products",
    label: "Products",
    href: "/admin/products",
    description: "Manage SKU specifications, bulk tiers, and product listings.",
  },
  {
    id: "dealers",
    label: "Dealers",
    href: "/admin/dealers",
    description: "Dental clinics and regional distributors with pricing tiers.",
  },
  {
    id: "orders",
    label: "Orders",
    href: "/admin/orders",
    description: "Review bulk orders, status pipelines, and track dispatch.",
  },
  {
    id: "inventory",
    label: "Inventory",
    href: "/admin/inventory",
    description: "Warehouse stock levels, batch movements, and reorder alerts.",
  },
  {
    id: "quotations",
    label: "Quotations",
    href: "/admin/quotations",
    description: "Prepare wholesale price quotes and convert them to orders.",
  },
  {
    id: "invoices",
    label: "Invoices",
    href: "/admin/invoices",
    description: "Track B2B invoices, credit terms, and demo payment receipts.",
  },
  {
    id: "reports",
    label: "Reports",
    href: "/admin/reports",
    description: "Sales performance, top SKUs, and dealer settlement summaries.",
  },
  {
    id: "settings",
    label: "Settings",
    href: "/admin/settings",
    description: "Business profile, Gen-Z Neural-X branding, and demo reset.",
  },
];

export function getNavItemByPath(pathname: string): NavItem {
  const match = COMMERCE_NAV_ITEMS.find((item) =>
    pathname.startsWith(item.href)
  );
  return match ?? COMMERCE_NAV_ITEMS[0];
}
