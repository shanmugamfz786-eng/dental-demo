"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Building2, Package, Plus, Search, ShoppingCart, Tag } from "lucide-react";
import {
  formatInr,
  getDealerApplicablePrice,
  useCommerceData,
} from "@/lib/commerce-store";
import type { Product, ProductCategory } from "@/lib/commerce-types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button, Input, Select } from "@/components/ui/FormControls";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";

const CATEGORIES: Array<"All" | ProductCategory> = [
  "All",
  "Instruments",
  "Consumables",
  "Equipment",
  "Infection Control",
  "Orthodontic Supplies",
];

type SortOption = "name-asc" | "price-asc" | "price-desc";

export function CatalogueView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  const {
    data,
    selectedDealerId,
    setSelectedDealerId,
    cart,
    addToCart,
  } = useCommerceData();
  const { showToast } = useToast();
  const [category, setCategory] = useState<"All" | ProductCategory>("All");
  const [search, setSearch] = useState(initialQuery);
  const [availability, setAvailability] = useState<"all" | "in-stock" | "low-stock">("all");
  const [sortBy, setSortBy] = useState<SortOption>("name-asc");
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);

  const activeDealers = useMemo(
    () => data.dealers.filter((d) => (d.status ?? "Active") === "Active"),
    [data.dealers]
  );

  const selectedDealer = useMemo(
    () => data.dealers.find((d) => d.id === selectedDealerId) ?? null,
    [data.dealers, selectedDealerId]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = data.products.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (availability === "in-stock" && p.stock <= 0) return false;
      if (availability === "low-stock" && p.stock > p.reorderLevel) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "name-asc") return a.name.localeCompare(b.name);
      const priceA = getDealerApplicablePrice(
        a,
        selectedDealer ? selectedDealer.tier : null
      );
      const priceB = getDealerApplicablePrice(
        b,
        selectedDealer ? selectedDealer.tier : null
      );
      return sortBy === "price-asc" ? priceA - priceB : priceB - priceA;
    });
  }, [
    availability,
    category,
    data.products,
    search,
    selectedDealer,
    sortBy,
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Product Catalogue"
        description="Browse DentalPro Supplies demo products and preview illustrative dealer tier pricing."
        badge="DEMO DATA"
        actions={
          <Button
            variant="secondary"
            onClick={() => router.push("/commerce/orders?tab=cart")}
          >
            <ShoppingCart className="h-4 w-4 text-sky-600" />
            Bulk Cart ({cart.reduce((s, c) => s + c.quantity, 0)})
          </Button>
        }
      />

      {/* Dealer Context Bar */}
      <Card>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
              <Building2 className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                {selectedDealer
                  ? `Dealer Context: ${selectedDealer.businessName} (${selectedDealer.tier} Tier)`
                  : "Dealer Context: None Selected (Showing Standard Demo List Price)"}
              </p>
              <p className="text-xs text-slate-500">
                {selectedDealer
                  ? `Showing illustrative ${selectedDealer.tier} tier pricing alongside standard list price.`
                  : "Select a demo dealer to preview illustrative dealer tier pricing."}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Select
              value={selectedDealerId ?? ""}
              onChange={(e) =>
                setSelectedDealerId(e.target.value ? e.target.value : null)
              }
              aria-label="Select dealer context"
              className="w-full sm:w-64"
            >
              <option value="">No dealer selected (List Price)</option>
              {activeDealers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.businessName} ({d.tier})
                </option>
              ))}
            </Select>
            {selectedDealer ? (
              <Button
                variant="ghost"
                className="text-xs"
                onClick={() => setSelectedDealerId(null)}
              >
                Clear
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              category === cat
                ? "border-sky-600 bg-sky-600 text-white"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Search & Sort Bar */}
      <Card>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU, product name, or demo brand..."
              className="pl-9"
              aria-label="Search catalogue"
            />
          </div>
          <Select
            value={availability}
            onChange={(e) =>
              setAvailability(
                e.target.value as "all" | "in-stock" | "low-stock"
              )
            }
            aria-label="Filter by availability"
          >
            <option value="all">All Stock Levels</option>
            <option value="in-stock">In Stock</option>
            <option value="low-stock">Low Stock</option>
          </Select>
          <Select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort products"
          >
            <option value="name-asc">Sort: Name (A–Z)</option>
            <option value="price-asc">Sort: Price (Low to High)</option>
            <option value="price-desc">Sort: Price (High to Low)</option>
          </Select>
        </CardContent>
      </Card>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<Package className="h-5 w-5" />}
              title="No matching products"
              description="Try clearing your search or selecting another product category."
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => {
            const isLowStock = product.stock <= product.reorderLevel;
            const applicablePrice = getDealerApplicablePrice(
              product,
              selectedDealer ? selectedDealer.tier : null
            );

            return (
              <Card
                key={product.id}
                className="flex flex-col justify-between overflow-hidden transition-all hover:border-sky-300 hover:shadow-sm"
              >
                <div>
                  <div className="flex h-32 items-center justify-between border-b border-slate-100 bg-slate-50 px-5">
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-slate-200 bg-white text-sky-700 shadow-xs">
                      <Package className="h-7 w-7" />
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <Badge variant="sky">{product.category}</Badge>
                      <Badge variant={isLowStock ? "amber" : "emerald"}>
                        {isLowStock
                          ? `Low Stock (${product.stock})`
                          : `In Stock (${product.stock})`}
                      </Badge>
                    </div>
                  </div>
                  <div className="space-y-1.5 p-5">
                    <p className="font-mono text-[11px] font-medium text-slate-500">
                      {product.sku} · {product.brand}
                    </p>
                    <h3 className="text-sm font-semibold text-slate-900">
                      {product.name}
                    </h3>
                    <p className="line-clamp-2 text-xs text-slate-600">
                      {product.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-end justify-between border-t border-slate-100 bg-slate-50/50 px-5 py-3.5">
                  <div>
                    <p className="text-[11px] font-medium text-slate-500">
                      {selectedDealer
                        ? `${selectedDealer.tier} Demo Price`
                        : "Demo List Price"}{" "}
                      · {product.unit}
                    </p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-semibold text-slate-900">
                        {formatInr(applicablePrice)}
                      </span>
                      {selectedDealer &&
                      applicablePrice < product.sellingPriceInr ? (
                        <span className="text-xs text-slate-400 line-through">
                          {formatInr(product.sellingPriceInr)}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="secondary"
                      className="px-2.5 py-1.5 text-xs"
                      onClick={() => setDetailProduct(product)}
                    >
                      Details
                    </Button>
                    <Button
                      className="px-2.5 py-1.5 text-xs"
                      disabled={product.stock <= 0}
                      onClick={() => {
                        const res = addToCart(product.id);
                        if (!res.ok) {
                          showToast({
                            title: "Cannot add to cart",
                            description: res.error,
                            tone: "error",
                          });
                        } else {
                          showToast({
                            title: "Added to bulk cart",
                            description: `${product.name} (Qty: ${res.data.quantity})`,
                            tone: "success",
                          });
                        }
                      }}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Product Detail Drawer */}
      <Dialog
        open={detailProduct !== null}
        onClose={() => setDetailProduct(null)}
        title={detailProduct ? detailProduct.name : "Product Details"}
        description={
          detailProduct
            ? `${detailProduct.sku} · ${detailProduct.brand}`
            : undefined
        }
        variant="drawer"
      >
        {detailProduct ? (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <Badge variant="sky">{detailProduct.category}</Badge>
              <Badge
                variant={
                  detailProduct.stock <= detailProduct.reorderLevel
                    ? "amber"
                    : "emerald"
                }
              >
                {detailProduct.stock} in stock (Reorder at{" "}
                {detailProduct.reorderLevel})
              </Badge>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              <p>{detailProduct.description}</p>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-200 p-4 text-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-500">Unit / Pack Size</span>
                <span className="font-medium text-slate-900">
                  {detailProduct.packSize ?? detailProduct.unit}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-500">Minimum Order Qty (MOQ)</span>
                <span className="font-medium text-slate-900">
                  {detailProduct.moq ?? 1}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-500">Demo List Price</span>
                <span className="font-medium text-slate-900">
                  {formatInr(detailProduct.sellingPriceInr)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 text-slate-500">
                  <Tag className="h-3.5 w-3.5 text-sky-600" />
                  {selectedDealer
                    ? `Applicable (${selectedDealer.tier} Tier)`
                    : "Base Dealer Price (Silver)"}
                </span>
                <span className="font-semibold text-sky-700">
                  {formatInr(
                    selectedDealer
                      ? getDealerApplicablePrice(
                          detailProduct,
                          selectedDealer.tier
                        )
                      : detailProduct.dealerPriceInr
                  )}
                </span>
              </div>
            </div>

            {detailProduct.specifications ? (
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Specifications
                </p>
                <p className="text-xs leading-relaxed text-slate-600">
                  {detailProduct.specifications}
                </p>
              </div>
            ) : null}
          </div>
        ) : null}
      </Dialog>
    </div>
  );
}
