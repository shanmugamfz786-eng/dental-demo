export type ClinicRouteId =
  | "dashboard"
  | "appointments"
  | "patients"
  | "treatments"
  | "billing"
  | "inventory"
  | "reports"
  | "settings";

export interface ClinicNavItem {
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
  { label: "Home", href: "/clinic" },
  { label: "Book Appointment", href: "/clinic/appointments" },
  { label: "My Account", href: "/clinic/my-account" },
];

export const CLINIC_NAV_ITEMS: ClinicNavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/clinic/admin/dashboard",
    description: "Daily clinic overview, schedule highlights, and operational alerts.",
  },
  {
    id: "appointments",
    label: "Appointments",
    href: "/clinic/admin/appointments",
    description: "Manage chair bookings, confirmations, and doctor schedules.",
  },
  {
    id: "patients",
    label: "Patients",
    href: "/clinic/admin/patients",
    description: "Fictional patient directory, profiles, and visit histories.",
  },
  {
    id: "treatments",
    label: "Dental Chart",
    href: "/clinic/admin/treatments",
    description: "Interactive tooth chart, diagnoses, and treatment plans.",
  },
  {
    id: "billing",
    label: "Billing",
    href: "/clinic/admin/billing",
    description: "Clinic invoices, itemized procedures, and demo payment tracking.",
  },
  {
    id: "inventory",
    label: "Inventory",
    href: "/clinic/admin/inventory",
    description: "Clinical consumables, dental supplies, and low-stock alerts.",
  },
  {
    id: "reports",
    label: "Reports",
    href: "/clinic/admin/reports",
    description: "Operational summaries, collections, and appointment analytics.",
  },
  {
    id: "settings",
    label: "Settings",
    href: "/clinic/admin/settings",
    description: "Clinic profile, branding tokens, and demo data controls.",
  },
];

export function getClinicNavItemByPath(pathname: string): ClinicNavItem {
  const match = CLINIC_NAV_ITEMS.find((item) => pathname.startsWith(item.href));
  return match ?? CLINIC_NAV_ITEMS[0];
}
