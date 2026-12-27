"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, Lock, MapPin, Menu, Phone, X } from "lucide-react";
import { CLINIC_BRAND, CLINIC_CUSTOMER_NAV } from "@/lib/clinic-navigation";
import { BrandMark } from "./ClinicBrandMark";
import { Badge } from "@/components/ui/Badge";

export function CustomerShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[var(--background)]">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <Link
              href="/clinic"
              className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              <BrandMark />
            </Link>
            <Badge variant="teal" className="hidden sm:inline-flex">
              Customer Portal
            </Badge>
            <Badge variant="amber" className="hidden md:inline-flex">
              DEMO DATA
            </Badge>
          </div>

          {/* Desktop Navigation */}
          <nav
            aria-label="Customer portal navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {CLINIC_CUSTOMER_NAV.map((item) => {
              const isActive =
                item.href === "/clinic"
                  ? pathname === "/clinic"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-teal-50 text-teal-800 ring-1 ring-teal-200/70"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/clinic/admin/login"
              className="ml-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              <Lock className="h-3.5 w-3.5" />
              Admin Login
            </Link>
          </nav>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <Link
              href="/clinic/admin/login"
              className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-white"
            >
              <Lock className="h-3 w-3" />
              Admin
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileOpen ? (
          <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
            <div className="mb-2.5 flex items-center gap-2">
              <Badge variant="teal">Customer Portal</Badge>
              <Badge variant="amber">DEMO DATA</Badge>
            </div>
            <nav
              aria-label="Mobile customer navigation"
              className="flex flex-col gap-1"
            >
              {CLINIC_CUSTOMER_NAV.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-[44px] items-center rounded-lg px-3.5 py-2.5 text-sm font-medium ${
                      isActive
                        ? "bg-teal-50 text-teal-800"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/clinic/admin/login"
                onClick={() => setMobileOpen(false)}
                className="mt-2 flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2.5 text-sm font-semibold text-white"
              >
                <Lock className="h-4 w-4" />
                Admin Login
              </Link>
            </nav>
          </div>
        ) : null}
      </header>

      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
          <div className="space-y-2">
            <BrandMark />
            <p className="text-xs leading-relaxed text-slate-600">
              {CLINIC_BRAND.clinicName} — modern preventive, restorative, and
              specialist dental care in a client walkthrough demo.
            </p>
            <Badge variant="amber">DEMO DATA ONLY</Badge>
          </div>

          <div className="space-y-2 text-xs text-slate-600">
            <p className="font-semibold uppercase tracking-wider text-slate-900">
              Clinic Contact (Fictional)
            </p>
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
              <span>14 Indiranagar 100ft Road, Bengaluru 560038</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 shrink-0 text-teal-700" />
              <span>+91 80 4000 0100 (Demo)</span>
            </p>
            <p className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 shrink-0 text-teal-700" />
              <span>Mon – Sat: 09:00 AM – 07:00 PM</span>
            </p>
          </div>

          <div className="space-y-2 text-xs text-slate-600">
            <p className="font-semibold uppercase tracking-wider text-slate-900">
              Customer Portal
            </p>
            <ul className="space-y-1.5">
              {CLINIC_CUSTOMER_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="hover:text-teal-700 hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/clinic/admin/login"
                  className="font-medium text-slate-800 hover:text-teal-700 hover:underline"
                >
                  Admin Portal Login →
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-100 bg-slate-50 px-4 py-3 text-center text-[11px] text-slate-500">
          {CLINIC_BRAND.clinicName} · Built with {CLINIC_BRAND.productName} by{" "}
          {CLINIC_BRAND.vendorName} · Fictional sample data for demonstration
          only.
        </div>
      </footer>
    </div>
  );
}
