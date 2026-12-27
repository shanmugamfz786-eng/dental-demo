"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowUpDown,
  Package,
  Plus,
  Search,
} from "lucide-react";
import { formatInr, useClinicData } from "@/lib/clinic-store";
import type { ClinicStockMovement, InventoryItem } from "@/lib/clinic-types";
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

export function InventoryView() {
  const searchParams = useSearchParams();
  const initialFilter = searchParams.get("filter") === "low-stock" ? "low-stock" : "all";

  const { data, addInventoryItem, updateInventoryItem, adjustInventoryStock } =
    useClinicData();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState(initialFilter);

  // Add/Edit Item modal
  const [itemOpen, setItemOpen] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Infection Control");
  const [unit, setUnit] = useState("Box of 50");
  const [stock, setStock] = useState("10");
  const [reorderLevel, setReorderLevel] = useState("5");
  const [unitCost, setUnitCost] = useState("500");
  const [itemError, setItemError] = useState<string | null>(null);

  // Stock Adjustment modal
  const [adjustItem, setAdjustItem] = useState<InventoryItem | null>(null);
  const [adjustReason, setAdjustReason] =
    useState<ClinicStockMovement["reason"]>("Received");
  const [adjustQty, setAdjustQty] = useState("5");
  const [adjustNote, setAdjustNote] = useState("");
  const [adjustError, setAdjustError] = useState<string | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(data.inventory.map((i) => i.category))),
    [data.inventory]
  );

  const itemMap = useMemo(
    () => new Map(data.inventory.map((i) => [i.id, i])),
    [data.inventory]
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.inventory.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }
      if (stockFilter === "low-stock" && item.stock > item.reorderLevel) {
        return false;
      }
      if (stockFilter === "healthy" && item.stock <= item.reorderLevel) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, data.inventory, search, stockFilter]);

  const openCreateItem = () => {
    setEditing(null);
    setSku("");
    setName("");
    setCategory("Infection Control");
    setUnit("Box");
    setStock("10");
    setReorderLevel("5");
    setUnitCost("450");
    setItemError(null);
    setItemOpen(true);
  };

  const openEditItem = (item: InventoryItem) => {
    setEditing(item);
    setSku(item.sku);
    setName(item.name);
    setCategory(item.category);
    setUnit(item.unit);
    setStock(String(item.stock));
    setReorderLevel(String(item.reorderLevel));
    setUnitCost(String(item.unitCostInr));
    setItemError(null);
    setItemOpen(true);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      sku,
      name,
      category,
      unit,
      stock: Number(stock),
      reorderLevel: Number(reorderLevel),
      unitCostInr: Number(unitCost),
    };
    const res = editing
      ? updateInventoryItem(editing.id, payload)
      : addInventoryItem(payload);
    if (!res.ok) {
      setItemError(res.error);
      return;
    }
    setItemOpen(false);
    showToast({
      title: editing ? "Item updated" : "Inventory item added",
      description: `${res.data.name} (${res.data.sku})`,
      tone: "success",
    });
  };

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustItem) return;
    const rawQty = Math.abs(Number(adjustQty) || 0);
    const delta =
      adjustReason === "Received"
        ? rawQty
        : adjustReason === "Correction"
          ? Number(adjustQty) || 0
          : -rawQty;

    const res = adjustInventoryStock(
      adjustItem.id,
      adjustReason,
      delta,
      adjustNote
    );
    if (!res.ok) {
      setAdjustError(res.error);
      return;
    }
    setAdjustItem(null);
    setAdjustNote("");
    showToast({
      title: "Stock adjusted",
      description: `${res.data.name} now has ${res.data.stock} ${res.data.unit}.`,
      tone: "success",
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Clinic Inventory"
        description="Track dental consumables, reorder alerts, and clinical stock movements."
        badge="DEMO DATA"
        actions={
          <Button onClick={openCreateItem}>
            <Plus className="h-4 w-4" />
            Add Item
          </Button>
        }
      />

      <Card>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search item name or SKU..."
              className="pl-9"
              aria-label="Search inventory"
            />
          </div>
          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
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
            <option value="low-stock">Low Stock Alerts</option>
            <option value="healthy">Healthy Stock</option>
          </Select>
        </CardContent>
      </Card>

      {filteredItems.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<Package className="h-5 w-5" />}
              title="No matching inventory items"
              description="Try clearing your filters or add a new consumable item."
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
                      Item & Unit
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3">
                      Category
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3 text-right">
                      Unit Cost
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3 text-right">
                      Stock / Reorder
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredItems.map((item) => {
                    const isLow = item.stock <= item.reorderLevel;
                    return (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-mono text-xs font-medium text-slate-600">
                          {item.sku}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-900">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-500">{item.unit}</p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="teal">{item.category}</Badge>
                        </td>
                        <td className="px-4 py-3 text-right text-slate-700">
                          {formatInr(item.unitCostInr)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {isLow ? (
                              <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                            ) : null}
                            <Badge variant={isLow ? "amber" : "emerald"}>
                              {item.stock} / {item.reorderLevel}
                            </Badge>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex gap-1.5">
                            <Button
                              variant="secondary"
                              className="px-2.5 py-1 text-xs"
                              onClick={() => {
                                setAdjustItem(item);
                                setAdjustReason("Received");
                                setAdjustQty("5");
                                setAdjustError(null);
                              }}
                            >
                              <ArrowUpDown className="h-3.5 w-3.5" />
                              Adjust
                            </Button>
                            <Button
                              variant="ghost"
                              className="px-2 py-1 text-xs"
                              onClick={() => openEditItem(item)}
                            >
                              Edit
                            </Button>
                          </div>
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

      {/* Stock Movement History */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Recent Stock Movements</CardTitle>
            <CardDescription>
              Audit log of clinic consumable receipts, usage, and adjustments
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {(data.stockMovements ?? []).length === 0 ? (
            <p className="text-xs text-slate-500">
              No stock movements logged yet.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 text-xs">
              {(data.stockMovements ?? []).slice(0, 8).map((mov) => {
                const item = itemMap.get(mov.itemId);
                return (
                  <li
                    key={mov.id}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <div>
                      <p className="font-medium text-slate-900">
                        {item?.name ?? mov.itemId}
                      </p>
                      <p className="text-slate-500">
                        {mov.date} · {mov.reason}
                        {mov.note ? ` — ${mov.note}` : ""}
                      </p>
                    </div>
                    <Badge variant={mov.quantityDelta >= 0 ? "emerald" : "amber"}>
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

      {/* Add/Edit Item Dialog */}
      <Dialog
        open={itemOpen}
        onClose={() => setItemOpen(false)}
        title={editing ? "Edit Inventory Item" : "Add Inventory Item"}
      >
        <form onSubmit={handleSaveItem} className="space-y-4">
          {itemError ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
              {itemError}
            </div>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="stk-sku">SKU *</Label>
              <Input
                id="stk-sku"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="stk-cat">Category *</Label>
              <Input
                id="stk-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              />
            </div>
          </div>
          <div>
            <Label htmlFor="stk-name">Item Name *</Label>
            <Input
              id="stk-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="stk-unit">Unit *</Label>
              <Input
                id="stk-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="stk-cost">Unit Cost (INR) *</Label>
              <Input
                id="stk-cost"
                type="number"
                min={0}
                value={unitCost}
                onChange={(e) => setUnitCost(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="stk-qty">Quantity *</Label>
              <Input
                id="stk-qty"
                type="number"
                min={0}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="stk-reorder">Reorder Level *</Label>
              <Input
                id="stk-reorder"
                type="number"
                min={0}
                value={reorderLevel}
                onChange={(e) => setReorderLevel(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setItemOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Item</Button>
          </div>
        </form>
      </Dialog>

      {/* Stock Adjustment Dialog */}
      <Dialog
        open={adjustItem !== null}
        onClose={() => setAdjustItem(null)}
        title={adjustItem ? `Adjust Stock: ${adjustItem.name}` : "Adjust Stock"}
        description={
          adjustItem
            ? `Current stock: ${adjustItem.stock} ${adjustItem.unit}`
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
              <Label htmlFor="adj-reason">Reason</Label>
              <Select
                id="adj-reason"
                value={adjustReason}
                onChange={(e) =>
                  setAdjustReason(
                    e.target.value as ClinicStockMovement["reason"]
                  )
                }
              >
                <option value="Received">Received (+)</option>
                <option value="Used">Used (-)</option>
                <option value="Damaged">Damaged (-)</option>
                <option value="Correction">Correction (+/-)</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="adj-qty">Quantity</Label>
              <Input
                id="adj-qty"
                type="number"
                value={adjustQty}
                onChange={(e) => setAdjustQty(e.target.value)}
                required
              />
            </div>
          </div>
          <div>
            <Label htmlFor="adj-note">Note (Optional)</Label>
            <Input
              id="adj-note"
              value={adjustNote}
              onChange={(e) => setAdjustNote(e.target.value)}
              placeholder="e.g., Restocked from supplier"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setAdjustItem(null)}>
              Cancel
            </Button>
            <Button type="submit">Apply Adjustment</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
