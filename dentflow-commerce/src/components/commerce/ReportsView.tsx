"use client";

import { useMemo, useState } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import { formatInr, useCommerceData } from "@/lib/commerce-store";
import type { OrderStatus } from "@/lib/commerce-types";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  MetricCard,
} from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button, Input, Label } from "@/components/ui/FormControls";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";

function escapeCsv(val: string | number): string {
  const s = String(val);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function downloadCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>
) {
  const lines = [
    headers.map(escapeCsv).join(","),
    ...rows.map((r) => r.map(escapeCsv).join(",")),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ReportsView() {
  const { data } = useCommerceData();
  const { showToast } = useToast();

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const inRange = (iso: string) => {
    if (startDate && iso < startDate) return false;
    if (endDate && iso > endDate) return false;
    return true;
  };

  const dealerMap = useMemo(
    () => new Map(data.dealers.map((d) => [d.id, d])),
    [data.dealers]
  );
  const productMap = useMemo(
    () => new Map(data.products.map((p) => [p.id, p])),
    [data.products]
  );

  const filteredOrders = useMemo(
    () => data.orders.filter((o) => inRange(o.date)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data.orders, startDate, endDate]
  );

  const filteredInvoices = useMemo(
    () => data.invoices.filter((i) => inRange(i.date)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data.invoices, startDate, endDate]
  );

  const filteredQuotes = useMemo(
    () => data.quotations.filter((q) => inRange(q.date)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data.quotations, startDate, endDate]
  );

  const ordersByStatus = useMemo(() => {
    const statuses: OrderStatus[] = [
      "Draft",
      "Placed",
      "Processing",
      "Dispatched",
      "Delivered",
      "Cancelled",
    ];
    const total = filteredOrders.length || 1;
    return statuses.map((st) => {
      const count = filteredOrders.filter((o) => o.status === st).length;
      return { status: st, count, pct: Math.round((count / total) * 100) };
    });
  }, [filteredOrders]);

  const topProducts = useMemo(() => {
    const map = new Map<string, { qty: number; revenue: number }>();
    for (const o of filteredOrders) {
      if (o.status === "Cancelled" || o.status === "Draft") continue;
      for (const item of o.items) {
        const prev = map.get(item.productId) ?? { qty: 0, revenue: 0 };
        map.set(item.productId, {
          qty: prev.qty + item.quantity,
          revenue: prev.revenue + item.quantity * item.unitPriceInr,
        });
      }
    }
    return Array.from(map.entries())
      .map(([id, s]) => ({ product: productMap.get(id), ...s }))
      .filter((x) => x.product)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);
  }, [filteredOrders, productMap]);

  const dealerActivity = useMemo(() => {
    const map = new Map<string, { count: number; total: number }>();
    for (const o of filteredOrders) {
      if (o.status === "Cancelled" || o.status === "Draft") continue;
      const prev = map.get(o.dealerId) ?? { count: 0, total: 0 };
      map.set(o.dealerId, {
        count: prev.count + 1,
        total: prev.total + o.totalInr,
      });
    }
    return Array.from(map.entries())
      .map(([id, stats]) => ({ dealer: dealerMap.get(id), ...stats }))
      .sort((a, b) => b.total - a.total);
  }, [dealerMap, filteredOrders]);

  const invoiceSummary = useMemo(() => {
    const total = filteredInvoices.reduce((s, i) => s + i.totalInr, 0);
    const paid = filteredInvoices.reduce((s, i) => s + i.paidInr, 0);
    return { total, paid, outstanding: Math.max(0, total - paid) };
  }, [filteredInvoices]);

  const quotationSummary = useMemo(() => {
    const converted = filteredQuotes.filter(
      (q) => q.status === "Converted"
    ).length;
    const accepted = filteredQuotes.filter(
      (q) => q.status === "Accepted"
    ).length;
    return { total: filteredQuotes.length, converted, accepted };
  }, [filteredQuotes]);

  const lowStockProducts = useMemo(
    () => data.products.filter((p) => p.stock <= p.reorderLevel),
    [data.products]
  );

  const handleExportOrders = () => {
    downloadCsv(
      "dentflow-commerce-orders-demo.csv",
      ["Order #", "Date", "Dealer", "Items", "Total (INR)", "Status"],
      filteredOrders.map((o) => [
        o.orderNumber,
        o.date,
        dealerMap.get(o.dealerId)?.businessName ?? o.dealerId,
        o.items.length,
        o.totalInr,
        o.status,
      ])
    );
    showToast({ title: "Exported orders CSV", tone: "success" });
  };

  const handleExportInventory = () => {
    downloadCsv(
      "dentflow-commerce-inventory-demo.csv",
      ["SKU", "Name", "Category", "Stock", "Reorder Level", "List Price", "Dealer Price"],
      data.products.map((p) => [
        p.sku,
        p.name,
        p.category,
        p.stock,
        p.reorderLevel,
        p.sellingPriceInr,
        p.dealerPriceInr,
      ])
    );
    showToast({ title: "Exported inventory CSV", tone: "success" });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Commerce Reports"
        description="Date-filtered wholesale summaries derived from DentalPro Supplies demo records."
        badge="DEMO DATA"
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={handleExportOrders}>
              <Download className="h-4 w-4" />
              Orders CSV
            </Button>
            <Button variant="secondary" onClick={handleExportInventory}>
              <Download className="h-4 w-4" />
              Inventory CSV
            </Button>
          </div>
        }
      />

      <Card>
        <CardContent className="flex flex-wrap items-end gap-4">
          <div className="space-y-1">
            <Label htmlFor="c-rep-start">From Date</Label>
            <Input
              id="c-rep-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="c-rep-end">To Date</Label>
            <Input
              id="c-rep-end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          {startDate || endDate ? (
            <Button
              variant="ghost"
              onClick={() => {
                setStartDate("");
                setEndDate("");
              }}
            >
              Clear Date Filter
            </Button>
          ) : null}
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard
          label="Invoiced (Period)"
          value={formatInr(invoiceSummary.total)}
          hint={`${filteredInvoices.length} demo invoices`}
          icon={<FileSpreadsheet className="h-5 w-5" />}
        />
        <MetricCard
          label="Paid (Period)"
          value={formatInr(invoiceSummary.paid)}
          hint={`Outstanding: ${formatInr(invoiceSummary.outstanding)}`}
          icon={<FileSpreadsheet className="h-5 w-5" />}
        />
        <MetricCard
          label="Quotations"
          value={`${quotationSummary.converted} / ${quotationSummary.total}`}
          hint={`Converted (${quotationSummary.accepted} accepted)`}
          icon={<FileSpreadsheet className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Orders by Status</CardTitle>
              <CardDescription>
                {filteredOrders.length} orders in selected range
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {filteredOrders.length === 0 ? (
              <EmptyState
                icon={<FileSpreadsheet className="h-5 w-5" />}
                title="No orders in selected range"
                description="Widen the date range to inspect order status distribution."
              />
            ) : (
              ordersByStatus.map((row) => (
                <div key={row.status} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-700">
                      {row.status}
                    </span>
                    <span className="text-slate-500">
                      {row.count} ({row.pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-sky-600"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Dealer Order Activity</CardTitle>
              <CardDescription>Confirmed order totals by dealer</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {dealerActivity.length === 0 ? (
              <p className="text-xs text-slate-500">
                No confirmed dealer orders in range.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 text-xs">
                {dealerActivity.map(({ dealer, count, total }) => (
                  <li
                    key={dealer?.id ?? total}
                    className="flex items-center justify-between py-2.5"
                  >
                    <div>
                      <p className="font-medium text-slate-900">
                        {dealer?.businessName ?? "Dealer"}
                      </p>
                      <p className="text-slate-500">{count} order(s)</p>
                    </div>
                    <span className="font-semibold text-slate-900">
                      {formatInr(total)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Top-Selling Demo Products</CardTitle>
              <CardDescription>Ranked by order revenue in range</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {topProducts.length === 0 ? (
              <p className="text-xs text-slate-500">No product sales in range.</p>
            ) : (
              <ul className="divide-y divide-slate-100 text-xs">
                {topProducts.map(({ product, qty, revenue }) =>
                  product ? (
                    <li
                      key={product.id}
                      className="flex items-center justify-between py-2.5"
                    >
                      <div>
                        <p className="font-medium text-slate-900">
                          {product.name}
                        </p>
                        <p className="text-slate-500">
                          {product.sku} · {qty} units
                        </p>
                      </div>
                      <span className="font-semibold text-slate-900">
                        {formatInr(revenue)}
                      </span>
                    </li>
                  ) : null
                )}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Low-Stock Products</CardTitle>
              <CardDescription>
                Items at or below reorder threshold
              </CardDescription>
            </div>
            <Badge variant={lowStockProducts.length > 0 ? "amber" : "emerald"}>
              {lowStockProducts.length} Alerts
            </Badge>
          </CardHeader>
          <CardContent>
            {lowStockProducts.length === 0 ? (
              <p className="text-xs text-slate-500">
                All products are above reorder levels.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 text-xs">
                {lowStockProducts.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between py-2.5"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{p.name}</p>
                      <p className="text-slate-500">
                        {p.sku} · Reorder at {p.reorderLevel}
                      </p>
                    </div>
                    <Badge variant="amber">{p.stock} left</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
