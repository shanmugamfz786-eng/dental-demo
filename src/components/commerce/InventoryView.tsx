"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowUpDown,
  Boxes,
  Search,
} from "lucide-react";
import { useCommerceData } from "@/lib/commerce-store";
import type { Product, ProductCategory } from "@/lib/commerce-types";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button, Input, Label, Select } from "@/components/ui/FormControls";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";

const CATEGORIES: ProductCategory[] = [
  "Instruments",
  "Consumables",
  "Equipment",
  "Infection Control",
  "Orthodontic Supplies",
];

export function InventoryView() {
  const searchParams = useSearchParams();
  const initialFilter =
    searchParams.get("filter") === "low-stock" ? "low-stock" : "all";

  const { data, adjustProductStock } = useCommerceData();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState(initialFilter);

  const [adjustProduct, setAdjustProduct] = useState<Product | null>(null);
  const [adjustReason, setAdjustReason] = useState<
    "Received" | "Sold" | "Damaged" | "Correction"
  >("Received");
  const [adjustQty, setAdjustQty] = useState("10");
  const [adjustRef, setAdjustRef] = useState("");
  const [adjustError, setAdjustError] = useState<string | null>(null);

  const productMap = useMemo(
    () => new Map(data.products.map((p) => [p.id, p])),
    [data.products]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.products.filter((p) => {
      if (categoryFilter !== "all" && p.category !== categoryFilter) {
        return false;
      }
      if (stockFilter === "low-stock" && p.stock > p.reorderLevel) {
        return false;
      }
      if (stockFilter === "healthy" && p.stock <= p.reorderLevel) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, data.products, search, stockFilter]);

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustProduct) return;
    const raw = Math.abs(Number(adjustQty) || 0);
    const delta =
      adjustReason === "Received"
        ? raw
        : adjustReason === "Correction"
          ? Number(adjustQty) || 0
          : -raw;

    const res = adjustProductStock(
      adjustProduct.id,
      adjustReason,
      delta,
      adjustRef
    );
    if (!res.ok) {
      setAdjustError(res.error);
      return;
    }
    setAdjustProduct(null);
    setAdjustRef("");
    showToast({
      title: "Warehouse stock updated",
      description: `${res.data.sku} now has ${res.data.stock} units.`,
      tone: "success",
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Warehouse Inventory"
        description="Single-warehouse demo stock levels, reorder alerts, and movement history. Stock reduces on order placement."
        badge="DEMO DATA"
      />

      <Card>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product name, SKU, or brand..."
              className="pl-9"
              aria-label="Search warehouse inventory"
            />
          </div>
          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
          <Select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            aria-label="Filter by stock status"
          >
            <option value="all">All Stock Statuses</option>
            <option value="low-stock">Low-Stock Alerts</option>
            <option value="healthy">Healthy Stock</option>
          </Select>
        </CardContent>
      </Card>

      {filteredProducts.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<Boxes className="h-5 w-5" />}
              title="No matching inventory items"
              description="Try adjusting your search or filter criteria."
            />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0 sm:p-0">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="border-b border-slate-200 px-4 py-3">SKU</th>
                    <th className="border-b border-slate-200 px-4 py-3">
                      Product
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3">
                      Category
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3 text-right">
                      Available
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3 text-right">
                      Reorder At
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3">
                      Status
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3 text-right">
                      Adjust
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredProducts.map((p) => {
                    const isLow = p.stock <= p.reorderLevel;
                    return (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-mono text-xs font-medium text-slate-600">
                          {p.sku}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-900">{p.name}</p>
                          <p className="text-xs text-slate-500">{p.unit}</p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="sky">{p.category}</Badge>
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-slate-900">
                          {p.stock}
                        </td>
                        <td className="px-4 py-3 text-right text-slate-600">
                          {p.reorderLevel}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={isLow ? "amber" : "emerald"}>
                            {isLow ? (
                              <span className="inline-flex items-center gap-1">
                                <AlertTriangle className="h-3 w-3" />
                                Low Stock
                              </span>
                            ) : (
                              "Healthy"
                            )}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            variant="secondary"
                            className="px-2.5 py-1 text-xs"
                            onClick={() => {
                              setAdjustProduct(p);
                              setAdjustReason("Received");
                              setAdjustQty("10");
                              setAdjustError(null);
                            }}
                          >
                            <ArrowUpDown className="h-3.5 w-3.5" />
                            Adjust
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Movement History */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Stock Movement History</CardTitle>
            <CardDescription>
              Inbound receipts, order deductions, cancellations, and manual
              adjustments
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {data.stockMovements.length === 0 ? (
            <p className="text-xs text-slate-500">No stock movements logged.</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-xs">
              {data.stockMovements.slice(0, 10).map((mov) => {
                const prod = productMap.get(mov.productId);
                return (
                  <li
                    key={mov.id}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <div>
                      <p className="font-medium text-slate-900">
                        {prod?.name ?? mov.productId}
                      </p>
                      <p className="text-slate-500">
                        {mov.date} · {mov.type} · Ref: {mov.reference}
                      </p>
                    </div>
                    <Badge
                      variant={mov.quantityDelta >= 0 ? "emerald" : "amber"}
                    >
                      {mov.quantityDelta >= 0
                        ? `+${mov.quantityDelta}`
                        : mov.quantityDelta}
                    </Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={adjustProduct !== null}
        onClose={() => setAdjustProduct(null)}
        title={
          adjustProduct
            ? `Adjust Stock: ${adjustProduct.sku}`
            : "Adjust Stock"
        }
        description={
          adjustProduct
            ? `${adjustProduct.name} (Current: ${adjustProduct.stock})`
            : undefined
        }
      >
        <form onSubmit={handleAdjustSubmit} className="space-y-4">
          {adjustError ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
              {adjustError}
            </div>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="c-adj-reason">Reason</Label>
              <Select
                id="c-adj-reason"
                value={adjustReason}
                onChange={(e) =>
                  setAdjustReason(
                    e.target.value as
                      | "Received"
                      | "Sold"
                      | "Damaged"
                      | "Correction"
                  )
                }
              >
                <option value="Received">Received (+)</option>
                <option value="Sold">Sold (-)</option>
                <option value="Damaged">Damaged (-)</option>
                <option value="Correction">Correction (+/-)</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="c-adj-qty">Quantity</Label>
              <Input
                id="c-adj-qty"
                type="number"
                value={adjustQty}
                onChange={(e) => setAdjustQty(e.target.value)}
                required
              />
            </div>
          </div>
          <div>
            <Label htmlFor="c-adj-ref">Reference / Note</Label>
            <Input
              id="c-adj-ref"
              value={adjustRef}
              onChange={(e) => setAdjustRef(e.target.value)}
              placeholder="e.g., PO-SUP-412"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              onClick={() => setAdjustProduct(null)}
            >
              Cancel
            </Button>
            <Button type="submit">Apply Adjustment</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
