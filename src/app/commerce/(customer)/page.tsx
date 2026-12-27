"use client";

import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Package,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
} from "lucide-react";
import { COMMERCE_BRAND } from "@/lib/commerce-navigation";
import { useCommerceData } from "@/lib/commerce-store";
import type { ProductCategory } from "@/lib/commerce-types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

const CATEGORIES: ProductCategory[] = [
  "Instruments",
  "Consumables",
  "Equipment",
  "Infection Control",
  "Orthodontic Supplies",
];

export default function CustomerHomePage() {
  const { data } = useCommerceData();

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      {/* Hero */}
      <section className="rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-50 via-white to-teal-50 p-6 shadow-xs sm:p-10">
        <div className="max-w-2xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="sky">Customer Portal</Badge>
            <Badge variant="amber">DEMO DATA</Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {COMMERCE_BRAND.businessName} — Dental Wholesale Storefront
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            Browse dental instruments, consumables, equipment, and infection
            control supplies. Preview illustrative dealer tier pricing and
            submit bulk demo orders.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/commerce/catalogue"
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-sky-700"
            >
              <ShoppingBag className="h-4 w-4" />
              Browse Catalogue
            </Link>
            <Link
              href="/commerce/orders?tab=cart"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
            >
              <ShoppingCart className="h-4 w-4 text-sky-700" />
              Open Bulk Cart
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                {data.products.length} Demo SKUs
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Across 5 clinical and orthodontic supply categories
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Dealer Tier Pricing
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Standard, Silver, and Gold illustrative wholesale tiers
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Fast Reordering
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Reload past orders into your bulk cart in one click
              </p>
            </div>
          </div>
        </Card>
      </section>

      {/* Product Categories */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Shop by Category
            </h2>
            <p className="text-sm text-slate-500">
              Explore our fictional dental wholesale catalogue.
            </p>
          </div>
          <Link
            href="/commerce/catalogue"
            className="text-xs font-semibold text-sky-700 hover:text-sky-800"
          >
            View all products →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((cat) => {
            const count = data.products.filter((p) => p.category === cat).length;
            return (
              <Link
                key={cat}
                href="/commerce/catalogue"
                className="group rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-sky-300 hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900 group-hover:text-sky-700">
                    {cat}
                  </h3>
                  <Badge variant="sky">{count} items</Badge>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Browse {cat.toLowerCase()} with MOQ &amp; stock availability.
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Dealer Tiers */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Illustrative Dealer Tiers</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <Badge variant="neutral">Standard Tier</Badge>
            <p className="mt-2 text-xs text-slate-600">
              Standard demo list price for clinics and occasional orders.
            </p>
          </div>
          <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4">
            <Badge variant="sky">Silver Tier</Badge>
            <p className="mt-2 text-xs text-slate-600">
              Applies base wholesale dealer pricing across catalogue SKUs.
            </p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
            <Badge variant="amber">Gold Tier</Badge>
            <p className="mt-2 text-xs text-slate-600">
              Illustrative 5% additional tier discount on wholesale dealer
              prices.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
