export type ClinicRouteId =
  | "dashboard"
  | "appointments"
  | "patients"
  | "treatments"
  | "billing"
  | "inventory"
  | "reports"
  | "settings";

export interface NavItem {
  id: ClinicRouteId;
  label: string;
  href: string;
  description: string;
}

export interface CustomerNavItem {
  label: string;
  href: string;
}

export const CLINIC_BRAND = {
  productName: "DentFlow Clinic",
  vendorName: "Gen-Z Neural-X",
  clinicName: "BrightSmile Dental Care",
  demoUser: {
    name: "Dr. Elena Vance",
    role: "Clinic Admin (Demo)",
    initials: "EV",
  },
} as const;

export const CLINIC_CUSTOMER_NAV: CustomerNavItem[] = [
  { label: "Home", href: "/" },
  { label: "Book Appointment", href: "/appointments" },
  { label: "My Account", href: "/my-account" },
];

export const CLINIC_NAV_ITEMS: NavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/admin/dashboard",
    description: "Daily clinic overview, schedule highlights, and operational alerts.",
  },
  {
    id: "appointments",
    label: "Appointments",
    href: "/admin/appointments",
    description: "Manage chair bookings, confirmations, and doctor schedules.",
  },
  {
    id: "patients",
    label: "Patients",
    href: "/admin/patients",
    description: "Fictional patient directory, profiles, and visit histories.",
  },
  {
    id: "treatments",
    label: "Dental Chart",
    href: "/admin/treatments",
    description: "Interactive tooth chart, diagnoses, and treatment plans.",
  },
  {
    id: "billing",
    label: "Billing",
    href: "/admin/billing",
    description: "Clinic invoices, itemized procedures, and demo payment tracking.",
  },
  {
    id: "inventory",
    label: "Inventory",
    href: "/admin/inventory",
    description: "Clinical consumables, dental supplies, and low-stock alerts.",
  },
  {
    id: "reports",
    label: "Reports",
    href: "/admin/reports",
    description: "Operational summaries, collections, and appointment analytics.",
  },
  {
    id: "settings",
    label: "Settings",
    href: "/admin/settings",
    description: "Clinic profile, branding tokens, and demo data controls.",
  },
];

export function getNavItemByPath(pathname: string): NavItem {
  const match = CLINIC_NAV_ITEMS.find((item) => pathname.startsWith(item.href));
  return match ?? CLINIC_NAV_ITEMS[0];
}
