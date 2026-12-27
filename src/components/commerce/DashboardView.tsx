"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  Clock,
  IndianRupee,
  Package,
  Receipt,
} from "lucide-react";
import { COMMERCE_BRAND } from "@/lib/commerce-navigation";
import { formatInr, useCommerceData } from "@/lib/commerce-store";
import type { OrderStatus } from "@/lib/commerce-types";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Select } from "@/components/ui/FormControls";
import { EmptyState } from "@/components/ui/EmptyState";

type PeriodFilter = "today" | "week" | "month" | "all";

const ORDER_STATUS_BADGE: Record<OrderStatus, BadgeVariant> = {
  Draft: "neutral",
  Placed: "sky",
  Processing: "amber",
  Dispatched: "teal",
  Delivered: "emerald",
  Cancelled: "rose",
};

const ORDER_STATUS_BAR: Record<OrderStatus, string> = {
  Draft: "bg-slate-400",
  Placed: "bg-sky-500",
  Processing: "bg-amber-500",
  Dispatched: "bg-teal-600",
  Delivered: "bg-emerald-600",
  Cancelled: "bg-rose-500",
};

function isInPeriod(isoDate: string, period: PeriodFilter, todayIso: string): boolean {
  if (period === "all") return true;
  if (period === "today") return isoDate === todayIso;
  if (period === "month") return isoDate.slice(0, 7) === todayIso.slice(0, 7);

  const target = new Date(`${isoDate}T00:00:00`);
  const today = new Date(`${todayIso}T00:00:00`);
  const diffDays = Math.abs(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );
  return diffDays <= 6;
}

export function DashboardView() {
  const router = useRouter();
  const { data, todayIso } = useCommerceData();
  const [period, setPeriod] = useState<PeriodFilter>("month");

  const dealerMap = useMemo(
    () => new Map(data.dealers.map((d) => [d.id, d])),
    [data.dealers]
  );
  const productMap = useMemo(
    () => new Map(data.products.map((p) => [p.id, p])),
    [data.products]
  );

  const periodOrders = useMemo(
    () => data.orders.filter((o) => isInPeriod(o.date, period, todayIso)),
    [data.orders, period, todayIso]
  );

  const todaysOrdersCount = useMemo(
    () => data.orders.filter((o) => o.date === todayIso).length,
    [data.orders, todayIso]
  );

  const awaitingProcessingCount = useMemo(
    () =>
      periodOrders.filter(
        (o) => o.status === "Placed" || o.status === "Processing"
      ).length,
    [periodOrders]
  );

  const lowStockProducts = useMemo(
    () => data.products.filter((p) => p.stock <= p.reorderLevel),
    [data.products]
  );

  const totalSalesValue = useMemo(
    () =>
      periodOrders
        .filter((o) => o.status !== "Cancelled" && o.status !== "Draft")
        .reduce((sum, o) => sum + o.totalInr, 0),
    [periodOrders]
  );

  const outstandingInvoiceBalance = useMemo(
    () =>
      data.invoices.reduce(
        (sum, inv) => sum + Math.max(0, inv.totalInr - inv.paidInr),
        0
      ),
    [data.invoices]
  );

  const recentOrders = useMemo(
    () =>
      [...data.orders]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 6),
    [data.orders]
  );

  const topSellingProducts = useMemo(() => {
    const agg = new Map<string, { qty: number; revenue: number }>();
    for (const ord of data.orders) {
      if (ord.status === "Cancelled" || ord.status === "Draft") continue;
      for (const item of ord.items) {
        const prev = agg.get(item.productId) ?? { qty: 0, revenue: 0 };
        agg.set(item.productId, {
          qty: prev.qty + item.quantity,
          revenue: prev.revenue + item.quantity * item.unitPriceInr,
        });
      }
    }
    return Array.from(agg.entries())
      .map(([productId, stats]) => ({
        product: productMap.get(productId),
        ...stats,
      }))
      .filter((entry) => entry.product !== undefined)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [data.orders, productMap]);

  const orderStatusSummary = useMemo(() => {
    const counts: Record<OrderStatus, number> = {
      Draft: 0,
      Placed: 0,
      Processing: 0,
      Dispatched: 0,
      Delivered: 0,
      Cancelled: 0,
    };
    for (const ord of periodOrders) {
      counts[ord.status] += 1;
    }
    const total = periodOrders.length || 1;
    return (Object.keys(counts) as OrderStatus[]).map((status) => ({
      status,
      count: counts[status],
      pct: Math.round((counts[status] / total) * 100),
    }));
  }, [periodOrders]);

  const monthlySales = useMemo(() => {
    const buckets = new Map<string, { label: string; total: number }>();
    const [yearStr, monthStr] = todayIso.split("-");
    const baseYear = Number(yearStr) || 2026;
    const baseMonth = (Number(monthStr) || 12) - 1;
    for (let i = 3; i >= 0; i -= 1) {
      const d = new Date(baseYear, baseMonth - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString("en-IN", { month: "short" });
      buckets.set(key, { label, total: 0 });
    }
    for (const ord of data.orders) {
      if (ord.status === "Cancelled" || ord.status === "Draft") continue;
      const key = ord.date.slice(0, 7);
      const bucket = buckets.get(key);
      if (bucket) {
        bucket.total += ord.totalInr;
      }
    }
    const list = Array.from(buckets.entries()).map(([key, val]) => ({
      key,
      ...val,
    }));
    const maxTotal = Math.max(...list.map((m) => m.total), 1);
    return list.map((m) => ({
      ...m,
      heightPct: Math.max(8, Math.round((m.total / maxTotal) * 100)),
    }));
  }, [data.orders, todayIso]);

  const periodLabel =
    period === "today"
      ? "Today"
      : period === "week"
        ? "This Week"
        : period === "month"
          ? "This Month"
          : "All Demo Data";

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title={`${COMMERCE_BRAND.businessName} Dashboard`}
        description="Wholesale orders, dealer balances, and stock metrics derived from seeded demo records."
        badge="DEMO DATA"
        actions={
          <div className="flex items-center gap-2">
            <label
              htmlFor="commerce-period-select"
              className="text-xs font-medium text-slate-600"
            >
              Period:
            </label>
            <Select
              id="commerce-period-select"
              value={period}
              onChange={(e) => setPeriod(e.target.value as PeriodFilter)}
              className="w-40"
            >
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="all">All Demo Data</option>
            </Select>
          </div>
        }
      />

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/commerce/admin/products"
          className="group rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-sky-300 hover:shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Total Products
              </p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">
                {data.products.length}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
              <Package className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>{data.dealers.length} active B2B dealers</span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-sky-600" />
          </p>
        </Link>

        <Link
          href="/commerce/admin/orders"
          className="group rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-sky-300 hover:shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Orders ({periodLabel})
              </p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">
                {periodOrders.length}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <ClipboardList className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>{todaysOrdersCount} received today</span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-sky-600" />
          </p>
        </Link>

        <Link
          href="/commerce/admin/orders?status=awaiting"
          className="group rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-sky-300 hover:shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Awaiting Processing
              </p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">
                {awaitingProcessingCount}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>Placed or processing ({periodLabel})</span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-sky-600" />
          </p>
        </Link>

        <Link
          href="/commerce/admin/inventory?filter=low-stock"
          className="group rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-sky-300 hover:shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Low-Stock Products
              </p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">
                {lowStockProducts.length}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>At or below reorder level</span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-sky-600" />
          </p>
        </Link>

        <Link
          href="/commerce/admin/orders"
          className="group rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-sky-300 hover:shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Demo Sales Value ({periodLabel})
              </p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">
                {formatInr(totalSalesValue)}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <IndianRupee className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>Excludes draft & cancelled orders</span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-sky-600" />
          </p>
        </Link>

        <Link
          href="/commerce/admin/invoices?status=Pending"
          className="group rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-sky-300 hover:shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Outstanding Balance
              </p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">
                {formatInr(outstandingInvoiceBalance)}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-50 text-rose-700">
              <Receipt className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>Pending & partial dealer invoices</span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-sky-600" />
          </p>
        </Link>
      </div>

      {/* Middle Row: Recent Orders + Order Status Summary */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>
                Latest wholesale orders placed with {COMMERCE_BRAND.businessName}
              </CardDescription>
            </div>
            <Link
              href="/commerce/admin/orders"
              className="text-xs font-medium text-sky-700 hover:text-sky-800"
            >
              View all orders →
            </Link>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <EmptyState
                icon={<ClipboardList className="h-5 w-5" />}
                title="No orders found"
                description="Wholesale orders will appear here."
              />
            ) : (
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="border-b border-slate-200 px-4 py-2.5">
                        Order #
                      </th>
                      <th className="border-b border-slate-200 px-4 py-2.5">
                        Dealer
                      </th>
                      <th className="border-b border-slate-200 px-4 py-2.5">
                        Date
                      </th>
                      <th className="border-b border-slate-200 px-4 py-2.5 text-right">
                        Total
                      </th>
                      <th className="border-b border-slate-200 px-4 py-2.5">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {recentOrders.map((ord) => {
                      const dealer = dealerMap.get(ord.dealerId);
                      return (
                        <tr
                          key={ord.id}
                          onClick={() =>
                            router.push(`/commerce/admin/orders?highlight=${ord.id}`)
                          }
                          className="cursor-pointer transition-colors hover:bg-slate-50"
                        >
                          <td className="px-4 py-3 font-mono text-xs font-medium text-slate-700">
                            {ord.orderNumber}
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-900">
                            {dealer?.businessName ?? "Unknown Dealer"}
                          </td>
                          <td className="px-4 py-3 text-slate-600">{ord.date}</td>
                          <td className="px-4 py-3 text-right font-medium text-slate-900">
                            {formatInr(ord.totalInr)}
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant={ORDER_STATUS_BADGE[ord.status]}>
                              {ord.status}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Order Status Summary</CardTitle>
              <CardDescription>{periodLabel} distribution</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {periodOrders.length === 0 ? (
              <EmptyState
                icon={<Clock className="h-5 w-5" />}
                title="No orders in period"
                description="Select a wider period to inspect order statuses."
              />
            ) : (
              orderStatusSummary.map((item) => (
                <div key={item.status} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">
                      {item.status}
                    </span>
                    <span className="text-slate-500">
                      {item.count} ({item.pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${ORDER_STATUS_BAR[item.status]}`}
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Monthly Sales Chart + Top-Selling Products */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Monthly Order Sales</CardTitle>
              <CardDescription>
                Confirmed order value over the last 4 months
              </CardDescription>
            </div>
            <Link
              href="/commerce/admin/reports"
              className="text-xs font-medium text-sky-700 hover:text-sky-800"
            >
              Reports →
            </Link>
          </CardHeader>
          <CardContent>
            <div className="flex h-48 items-end justify-between gap-4 pt-4">
              {monthlySales.map((month) => (
                <div
                  key={month.key}
                  className="flex flex-1 flex-col items-center gap-2"
                >
                  <span className="text-xs font-medium text-slate-700">
                    {formatInr(month.total)}
                  </span>
                  <div className="flex h-32 w-full max-w-16 items-end rounded-lg bg-slate-100 p-1">
                    <div
                      className="w-full rounded-md bg-sky-600 transition-all"
                      style={{ height: `${month.heightPct}%` }}
                      title={`${month.label}: ${formatInr(month.total)}`}
                    />
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    {month.label}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Top-Selling Demo Products</CardTitle>
              <CardDescription>
                Ranked by wholesale order revenue
              </CardDescription>
            </div>
            <Link
              href="/commerce/catalogue"
              className="text-xs font-medium text-sky-700 hover:text-sky-800"
            >
              Catalogue →
            </Link>
          </CardHeader>
          <CardContent>
            {topSellingProducts.length === 0 ? (
              <EmptyState
                icon={<Package className="h-5 w-5" />}
                title="No sales data yet"
                description="Top-selling dental products will appear here."
              />
            ) : (
              <ul className="divide-y divide-slate-100">
                {topSellingProducts.map(({ product, qty, revenue }) =>
                  product ? (
                    <li key={product.id}>
                      <Link
                        href={`/catalogue?q=${encodeURIComponent(product.sku)}`}
                        className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-slate-50/80"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-900">
                            {product.name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {product.sku} · {product.brand} · {qty} units ordered
                          </p>
                        </div>
                        <span className="shrink-0 text-sm font-semibold text-slate-900">
                          {formatInr(revenue)}
                        </span>
                      </Link>
                    </li>
                  ) : null
                )}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Guided Sales Walkthrough & Benefits */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>5–10 Minute Demo Walkthrough</CardTitle>
              <CardDescription>
                Suggested B2B wholesale presentation flow
              </CardDescription>
            </div>
            <Badge variant="sky">Walkthrough Guide</Badge>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {[
                { step: "1. Low-Stock Visibility", href: "/commerce/admin/inventory?filter=low-stock", note: "Review reorder alerts" },
                { step: "2. Catalogue & Dealer Price", href: "/catalogue", note: "Switch dealer tier context" },
                { step: "3. Bulk Cart & Orders", href: "/commerce/admin/orders", note: "Place & track bulk order" },
                { step: "4. Quotations", href: "/commerce/admin/quotations", note: "Convert accepted quote" },
                { step: "5. Invoices & Payments", href: "/commerce/admin/invoices", note: "Record demo payment" },
                { step: "6. Reports & CSV", href: "/commerce/admin/reports", note: "Export orders & inventory" },
              ].map((item) => (
                <Link
                  key={item.step}
                  href={item.href}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 transition-colors hover:border-sky-300 hover:bg-white"
                >
                  <p className="text-xs font-semibold text-slate-900">
                    {item.step}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">{item.note}</p>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>How DentFlow Commerce Helps</CardTitle>
              <CardDescription>Workflow organization overview</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs leading-relaxed text-slate-600">
            <p>
              • <strong>Helps organize</strong> dealer orders, tier pricing,
              and wholesale quotations in one workspace.
            </p>
            <p>
              • <strong>Improves stock visibility</strong> with automated order
              deductions, movement logs, and low-stock alerts.
            </p>
            <p>
              • <strong>Makes payment follow-up easier</strong> by tracking
              partial payments and dealer balances.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
