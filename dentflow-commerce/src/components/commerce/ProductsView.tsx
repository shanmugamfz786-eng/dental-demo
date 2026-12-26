"use client";

import { useMemo, useState } from "react";
import { Edit3, Package, Plus, Search } from "lucide-react";
import { formatInr, useCommerceData } from "@/lib/commerce-store";
import type { Product, ProductCategory } from "@/lib/commerce-types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  Button,
  Input,
  Label,
  Select,
  Textarea,
} from "@/components/ui/FormControls";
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

export function ProductsView() {
  const { data, addProduct, updateProduct } = useCommerceData();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState<ProductCategory>("Consumables");
  const [unit, setUnit] = useState("Box of 50");
  const [sellingPrice, setSellingPrice] = useState("1000");
  const [dealerPrice, setDealerPrice] = useState("800");
  const [stock, setStock] = useState("25");
  const [reorderLevel, setReorderLevel] = useState("10");
  const [moq, setMoq] = useState("1");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.products.filter((p) => {
      if (categoryFilter !== "all" && p.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, data.products, search]);

  const openCreate = () => {
    setEditing(null);
    setSku("");
    setName("");
    setBrand("OraCraft Demo");
    setCategory("Consumables");
    setUnit("Box");
    setSellingPrice("1200");
    setDealerPrice("950");
    setStock("20");
    setReorderLevel("8");
    setMoq("1");
    setDescription("");
    setFormError(null);
    setFormOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setSku(p.sku);
    setName(p.name);
    setBrand(p.brand);
    setCategory(p.category);
    setUnit(p.unit);
    setSellingPrice(String(p.sellingPriceInr));
    setDealerPrice(String(p.dealerPriceInr));
    setStock(String(p.stock));
    setReorderLevel(String(p.reorderLevel));
    setMoq(String(p.moq ?? 1));
    setDescription(p.description);
    setFormError(null);
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      sku,
      name,
      brand,
      category,
      unit,
      sellingPriceInr: Number(sellingPrice),
      dealerPriceInr: Number(dealerPrice),
      stock: Number(stock),
      reorderLevel: Number(reorderLevel),
      moq: Number(moq),
      description,
    };

    const res = editing
      ? updateProduct(editing.id, payload)
      : addProduct(payload);

    if (!res.ok) {
      setFormError(res.error);
      return;
    }

    setFormOpen(false);
    showToast({
      title: editing ? "Product updated" : "Product created",
      description: `${res.data.sku} · ${res.data.name}`,
      tone: "success",
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Products (Admin)"
        description="Manage DentalPro Supplies SKUs, wholesale pricing, and stock thresholds."
        badge="DEMO DATA"
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        }
      />

      <Card>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU, product name, or brand..."
              className="pl-9"
              aria-label="Search products"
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
        </CardContent>
      </Card>

      {filteredProducts.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<Package className="h-5 w-5" />}
              title="No matching products"
              description="Adjust your search or add a new demo product."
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
                      List / Dealer
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3 text-right">
                      Stock
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3 text-right">
                      Edit
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs font-medium text-slate-600">
                        {p.sku}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{p.name}</p>
                        <p className="text-xs text-slate-500">
                          {p.brand} · {p.unit}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="sky">{p.category}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <p className="font-medium text-slate-900">
                          {formatInr(p.sellingPriceInr)}
                        </p>
                        <p className="text-xs text-sky-700">
                          Dealer: {formatInr(p.dealerPriceInr)}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Badge
                          variant={
                            p.stock <= p.reorderLevel ? "amber" : "emerald"
                          }
                        >
                          {p.stock}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          className="px-2 py-1 text-xs"
                          onClick={() => openEdit(p)}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? "Edit Product" : "Add Demo Product"}
        description="Changes immediately reflect in Catalogue and inventory."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
              {formError}
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="prd-sku">SKU *</Label>
              <Input
                id="prd-sku"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="DPS-CON-299"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prd-brand">Demo Brand *</Label>
              <Input
                id="prd-brand"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prd-name">Product Name *</Label>
            <Input
              id="prd-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="prd-cat">Category *</Label>
              <Select
                id="prd-cat"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as ProductCategory)
                }
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prd-unit">Unit *</Label>
              <Input
                id="prd-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="prd-list">Demo List Price (INR) *</Label>
              <Input
                id="prd-list"
                type="number"
                min={1}
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prd-dealer">Dealer Price (INR) *</Label>
              <Input
                id="prd-dealer"
                type="number"
                min={1}
                value={dealerPrice}
                onChange={(e) => setDealerPrice(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="prd-stock">Stock *</Label>
              <Input
                id="prd-stock"
                type="number"
                min={0}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prd-reorder">Reorder Level *</Label>
              <Input
                id="prd-reorder"
                type="number"
                min={0}
                value={reorderLevel}
                onChange={(e) => setReorderLevel(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prd-moq">MOQ</Label>
              <Input
                id="prd-moq"
                type="number"
                min={1}
                value={moq}
                onChange={(e) => setMoq(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prd-desc">Description</Label>
            <Textarea
              id="prd-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editing ? "Save Changes" : "Create Product"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
