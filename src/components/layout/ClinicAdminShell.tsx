"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShieldCheck,
  Stethoscope,
  Users,
  X,
} from "lucide-react";
import {
  CLINIC_BRAND,
  CLINIC_NAV_ITEMS,
  getClinicNavItemByPath,
  type ClinicRouteId,
} from "@/lib/clinic-navigation";
import { Badge } from "@/components/ui/Badge";
import { Button, Input } from "@/components/ui/FormControls";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toast";

const ROUTE_ICONS: Record<ClinicRouteId, ReactNode> = {
  dashboard: <LayoutDashboard className="h-4 w-4" />,
  appointments: <CalendarDays className="h-4 w-4" />,
  patients: <Users className="h-4 w-4" />,
  treatments: <Stethoscope className="h-4 w-4" />,
  billing: <CreditCard className="h-4 w-4" />,
  inventory: <Package className="h-4 w-4" />,
  reports: <BarChart3 className="h-4 w-4" />,
  settings: <Settings className="h-4 w-4" />,
};

export function AdminShell({
  children,
  adminEmail,
}: {
  children: ReactNode;
  adminEmail: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();
  const activeNav = getClinicNavItemByPath(pathname);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const filteredNavItems = CLINIC_NAV_ITEMS.filter(
    (item) =>
      item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/clinic/admin/logout", {
        method: "POST",
        cache: "no-store",
      });
      setLogoutConfirmOpen(false);
      showToast({
        title: "Logged out",
        description: "Admin session ended securely.",
        tone: "info",
      });
      router.replace("/clinic");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-100">
      <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
        <Link href="/clinic/admin/dashboard" onClick={() => setMobileOpen(false)}>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-500 text-xs font-bold tracking-wider text-slate-950">
              DF
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {CLINIC_BRAND.productName}
              </p>
              <p className="truncate text-[11px] font-semibold tracking-wider text-teal-300">
                ADMIN PORTAL
              </p>
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="border-b border-slate-800 px-4 py-3">
        <div className="rounded-lg bg-slate-800/80 px-3 py-2">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Clinic Admin
          </p>
          <p className="truncate text-xs font-semibold text-white">
            {CLINIC_BRAND.clinicName}
          </p>
        </div>
      </div>

      <nav
        aria-label="Admin navigation"
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
      >
        {CLINIC_NAV_ITEMS.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-teal-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <span
                className={isActive ? "text-white" : "text-slate-400"}
                aria-hidden="true"
              >
                {ROUTE_ICONS[item.id]}
              </span>
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-slate-800 p-4">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="amber">DEMO DATA</Badge>
          <span className="truncate text-[11px] text-slate-400">
            {adminEmail}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setLogoutConfirmOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-200 transition-colors hover:bg-rose-500/20"
        >
          <LogOut className="h-3.5 w-3.5" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--background)]">
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 lg:border-r lg:border-slate-800">
        {sidebarContent}
      </aside>

      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile admin navigation"
        >
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-semibold text-slate-900 sm:text-base">
                {activeNav.label}
              </span>
              <Badge variant="teal">
                <ShieldCheck className="h-3 w-3" />
                ADMIN PORTAL
              </Badge>
              <span className="hidden text-xs text-slate-500 xl:inline">
                {adminEmail}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-500 hover:bg-white hover:text-slate-700"
              aria-label="Quick navigation search"
            >
              <Search className="h-4 w-4 text-slate-400" />
              <span className="hidden sm:inline">Quick jump...</span>
            </button>

            <Button
              variant="secondary"
              className="px-3 py-1.5 text-xs text-rose-700 hover:bg-rose-50"
              onClick={() => setLogoutConfirmOpen(true)}
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>

      <Dialog
        open={searchOpen}
        onClose={() => {
          setSearchOpen(false);
          setSearchQuery("");
        }}
        title="Quick Navigate (Admin)"
        description="Jump to any DentFlow Clinic Admin module."
      >
        <div className="space-y-4">
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter admin modules..."
            autoFocus
          />
          <div className="max-h-72 space-y-1 overflow-y-auto">
            {filteredNavItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery("");
                  router.push(item.href);
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-slate-100"
              >
                <span className="text-teal-700">{ROUTE_ICONS[item.id]}</span>
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {item.label}
                  </p>
                  <p className="text-xs text-slate-500">{item.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </Dialog>

      <Dialog
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        title="Logout from Admin Portal?"
        description="Your admin session will be terminated and you will be returned to the Customer Portal."
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="secondary"
            onClick={() => setLogoutConfirmOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            disabled={loggingOut}
            onClick={handleLogout}
          >
            <LogOut className="h-3.5 w-3.5" />
            {loggingOut ? "Logging out..." : "Confirm Logout"}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
