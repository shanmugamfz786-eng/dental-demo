"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lock, Menu, ShoppingCart, X } from "lucide-react";
import { COMMERCE_BRAND, COMMERCE_CUSTOMER_NAV } from "@/lib/commerce-navigation";
import { useCommerceData } from "@/lib/commerce-store";
import { BrandMark } from "./CommerceBrandMark";
import { Badge } from "@/components/ui/Badge";

export function CustomerShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { cart } = useCommerceData();
  const [mobileOpen, setMobileOpen] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)]">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/commerce"
              className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            >
              <BrandMark />
            </Link>
            <Badge variant="sky" className="hidden sm:inline-flex">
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
            {COMMERCE_CUSTOMER_NAV.map((item) => {
              const isActive =
                item.href === "/commerce"
                  ? pathname === "/commerce"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-sky-50 text-sky-800"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {item.href === "/commerce/orders" ? (
                    <ShoppingCart className="h-3.5 w-3.5" />
                  ) : null}
                  <span>{item.label}</span>
                  {item.href === "/commerce/orders" && cartCount > 0 ? (
                    <span className="rounded-full bg-sky-600 px-1.5 py-0.2 text-[10px] font-semibold text-white">
                      {cartCount}
                    </span>
                  ) : null}
                </Link>
              );
            })}
            <Link
              href="/commerce/admin/login"
              className="ml-2 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            >
              <Lock className="h-3.5 w-3.5" />
              Admin Login
            </Link>
          </nav>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen ? (
          <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
            <div className="mb-2 flex items-center gap-2">
              <Badge variant="sky">Customer Portal</Badge>
              <Badge variant="amber">DEMO DATA</Badge>
            </div>
            <nav
              aria-label="Mobile customer navigation"
              className="flex flex-col gap-1"
            >
              {COMMERCE_CUSTOMER_NAV.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium ${
                      isActive
                        ? "bg-sky-50 text-sky-800"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.href === "/commerce/orders" && cartCount > 0 ? (
                      <Badge variant="sky">{cartCount}</Badge>
                    ) : null}
                  </Link>
                );
              })}
              <Link
                href="/commerce/admin/login"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2.5 text-sm font-semibold text-white"
              >
                <Lock className="h-4 w-4" />
                Admin Login
              </Link>
            </nav>
          </div>
        ) : null}
      </header>

      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>

      <footer className="border-t border-slate-200 bg-white px-4 py-5 text-center text-xs text-slate-500">
        {COMMERCE_BRAND.businessName} · Powered by {COMMERCE_BRAND.productName}{" "}
        ({COMMERCE_BRAND.vendorName}) · Fictional Demo Data Only
      </footer>
    </div>
  );
}
