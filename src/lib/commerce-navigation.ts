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

export interface CommerceNavItem {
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
  { label: "Home", href: "/commerce" },
  { label: "Catalogue", href: "/commerce/catalogue" },
  { label: "Cart & Orders", href: "/commerce/orders" },
  { label: "My Account", href: "/commerce/my-account" },
];

export const COMMERCE_NAV_ITEMS: CommerceNavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/commerce/admin/dashboard",
    description: "Wholesale order volume, dealer balances, and stock alerts.",
  },
  {
    id: "products",
    label: "Products",
    href: "/commerce/admin/products",
    description: "Manage SKU specifications, bulk tiers, and product listings.",
  },
  {
    id: "dealers",
    label: "Dealers",
    href: "/commerce/admin/dealers",
    description: "Dental clinics and regional distributors with pricing tiers.",
  },
  {
    id: "orders",
    label: "Orders",
    href: "/commerce/admin/orders",
    description: "Review bulk orders, status pipelines, and track dispatch.",
  },
  {
    id: "inventory",
    label: "Inventory",
    href: "/commerce/admin/inventory",
    description: "Warehouse stock levels, batch movements, and reorder alerts.",
  },
  {
    id: "quotations",
    label: "Quotations",
    href: "/commerce/admin/quotations",
    description: "Prepare wholesale price quotes and convert them to orders.",
  },
  {
    id: "invoices",
    label: "Invoices",
    href: "/commerce/admin/invoices",
    description: "Track B2B invoices, credit terms, and demo payment receipts.",
  },
  {
    id: "reports",
    label: "Reports",
    href: "/commerce/admin/reports",
    description: "Sales performance, top SKUs, and dealer settlement summaries.",
  },
  {
    id: "settings",
    label: "Settings",
    href: "/commerce/admin/settings",
    description: "Business profile, Gen-Z Neural-X branding, and demo reset.",
  },
];

export function getCommerceNavItemByPath(pathname: string): CommerceNavItem {
  const match = COMMERCE_NAV_ITEMS.find((item) =>
    pathname.startsWith(item.href)
  );
  return match ?? COMMERCE_NAV_ITEMS[0];
}
