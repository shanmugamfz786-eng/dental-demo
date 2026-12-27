"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ClipboardList,
  Plus,
  RefreshCw,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import {
  formatInr,
  getDealerApplicablePrice,
  useCommerceData,
} from "@/lib/commerce-store";
import type { Order, OrderStatus } from "@/lib/commerce-types";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import {
  Button,
  Input,
  Label,
  Select,
  Textarea,
} from "@/components/ui/FormControls";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";

const STATUS_BADGE: Record<OrderStatus, BadgeVariant> = {
  Draft: "neutral",
  Placed: "sky",
  Processing: "amber",
  Dispatched: "teal",
  Delivered: "emerald",
  Cancelled: "rose",
};

export function CustomerOrdersView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "orders" ? "orders" : "cart";

  const {
    data,
    selectedDealerId,
    setSelectedDealerId,
    cart,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    placeDemoOrder,
    reorderFromOrder,
  } = useCommerceData();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<"cart" | "orders">(initialTab);
  const [quickAddProductId, setQuickAddProductId] = useState(
    data.products[0]?.id ?? ""
  );
  const [deliveryAddress, setDeliveryAddress] = useState(
    "42 Residency Road, Suite 3B, Bengaluru (Fictional Demo Address)"
  );
  const [orderNotes, setOrderNotes] = useState("");
  const [cartError, setCartError] = useState<string | null>(null);

  const productMap = useMemo(
    () => new Map(data.products.map((p) => [p.id, p])),
    [data.products]
  );

  const activeDealer = useMemo(
    () =>
      data.dealers.find((d) => d.id === selectedDealerId) ??
      data.dealers[0] ??
      null,
    [data.dealers, selectedDealerId]
  );

  const dealerOrders = useMemo(() => {
    if (!activeDealer) return [];
    return [...data.orders]
      .filter((o) => o.dealerId === activeDealer.id)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [activeDealer, data.orders]);

  const cartSummary = useMemo(() => {
    const tier = activeDealer ? activeDealer.tier : null;
    const lines = cart
      .map((item) => {
        const product = productMap.get(item.productId);
        if (!product) return null;
        const unitPrice = getDealerApplicablePrice(product, tier);
        return {
          ...item,
          product,
          unitPrice,
          lineTotal: unitPrice * item.quantity,
        };
      })
      .filter((l): l is NonNullable<typeof l> => l !== null);
    const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
    const estimatedGst = Math.round(subtotal * 0.12);
    return {
      lines,
      subtotal,
      estimatedGst,
      total: subtotal + estimatedGst,
    };
  }, [activeDealer, cart, productMap]);

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDealer) {
      setCartError("Select a demo dealer account.");
      return;
    }
    const res = placeDemoOrder({
      dealerId: activeDealer.id,
      deliveryAddress,
      notes: orderNotes,
    });
    if (!res.ok) {
      setCartError(res.error);
      return;
    }
    setCartError(null);
    setOrderNotes("");
    setActiveTab("orders");
    showToast({
      title: "Demo order placed",
      description: `${res.data.orderNumber} submitted.`,
      tone: "success",
    });
  };

  const handleReorder = (order: Order) => {
    const res = reorderFromOrder(order.id);
    if (!res.ok) {
      showToast({
        title: "Reorder failed",
        description: res.error,
        tone: "error",
      });
      return;
    }
    setActiveTab("cart");
    showToast({
      title: "Items loaded into cart",
      description: `${res.data.addedCount} item(s) added.`,
      tone: "success",
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Bulk Cart & My Orders"
        description="Build bulk dental supply orders and track your dealer order history."
        badge="Customer Portal"
        actions={
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setActiveTab("cart")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
                activeTab === "cart"
                  ? "bg-sky-50 text-sky-800"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              Bulk Cart ({cart.reduce((s, c) => s + c.quantity, 0)})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("orders")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
                activeTab === "orders"
                  ? "bg-sky-50 text-sky-800"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" />
              My Orders ({dealerOrders.length})
            </button>
          </div>
        }
      />

      {activeTab === "cart" ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <div>
                <CardTitle>Bulk Order Cart</CardTitle>
                <CardDescription>
                  Illustrative demo pricing only. No real payment is collected.
                </CardDescription>
              </div>
              {cart.length > 0 ? (
                <Button variant="ghost" className="text-xs" onClick={clearCart}>
                  Clear Cart
                </Button>
              ) : null}
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:flex-row sm:items-center">
                <Select
                  value={quickAddProductId}
                  onChange={(e) => setQuickAddProductId(e.target.value)}
                  aria-label="Quick add product"
                  className="flex-1"
                >
                  {data.products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.sku} — {p.name} (Stock: {p.stock})
                    </option>
                  ))}
                </Select>
                <Button
                  variant="secondary"
                  onClick={() => {
                    const res = addToCart(quickAddProductId);
                    if (!res.ok) setCartError(res.error);
                    else setCartError(null);
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Add Item
                </Button>
              </div>

              {cartError ? (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
                  {cartError}
                </div>
              ) : null}

              {cartSummary.lines.length === 0 ? (
                <EmptyState
                  icon={<ShoppingCart className="h-5 w-5" />}
                  title="Your bulk cart is empty"
                  description="Add items above or browse the product catalogue."
                  action={
                    <Button
                      variant="secondary"
                      onClick={() => router.push("/commerce/catalogue")}
                    >
                      Browse Catalogue
                    </Button>
                  }
                />
              ) : (
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {cartSummary.lines.map((line) => (
                    <div
                      key={line.productId}
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-[11px] text-slate-500">
                          {line.product.sku} · Stock: {line.product.stock} ·
                          MOQ: {line.product.moq ?? 1}
                        </p>
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {line.product.name}
                        </p>
                        <p className="text-xs text-slate-600">
                          Unit: {formatInr(line.unitPrice)} / {line.product.unit}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Input
                          type="number"
                          min={line.product.moq ?? 1}
                          max={line.product.stock}
                          value={line.quantity}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            const res = updateCartQuantity(line.productId, val);
                            if (!res.ok) setCartError(res.error);
                            else setCartError(null);
                          }}
                          className="w-24 text-center"
                          aria-label={`Quantity for ${line.product.name}`}
                        />
                        <span className="w-24 text-right text-sm font-semibold text-slate-900">
                          {formatInr(line.lineTotal)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCart(line.productId)}
                          aria-label={`Remove ${line.product.name}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Order Summary</CardTitle>
                <CardDescription>Demo wholesale checkout</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePlaceOrder} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="cust-dealer">Demo Dealer Account *</Label>
                  <Select
                    id="cust-dealer"
                    value={activeDealer?.id ?? ""}
                    onChange={(e) => setSelectedDealerId(e.target.value)}
                  >
                    {data.dealers
                      .filter((d) => (d.status ?? "Active") === "Active")
                      .map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.businessName} ({d.tier})
                        </option>
                      ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cust-addr">
                    Delivery Address (Fictional) *
                  </Label>
                  <Textarea
                    id="cust-addr"
                    rows={2}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cust-notes">Order Notes (Optional)</Label>
                  <Input
                    id="cust-notes"
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                  />
                </div>

                <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal (Demo)</span>
                    <span>{formatInr(cartSummary.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Estimated Demo GST (12%)</span>
                    <span>{formatInr(cartSummary.estimatedGst)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-semibold text-slate-900">
                    <span>Total Demo Order</span>
                    <span>{formatInr(cartSummary.total)}</span>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={cartSummary.lines.length === 0}
                >
                  Place Demo Order
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>
                Order History — {activeDealer?.businessName ?? "Dealer"}
              </CardTitle>
              <CardDescription>
                View past orders and reorder in one click
              </CardDescription>
            </div>
            <Select
              value={activeDealer?.id ?? ""}
              onChange={(e) => setSelectedDealerId(e.target.value)}
              aria-label="Select dealer account"
              className="w-64"
            >
              {data.dealers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.businessName} ({d.tier})
                </option>
              ))}
            </Select>
          </CardHeader>
          <CardContent>
            {dealerOrders.length === 0 ? (
              <EmptyState
                icon={<ClipboardList className="h-5 w-5" />}
                title="No orders yet for this dealer"
                description="Place a bulk order from the Cart tab."
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {dealerOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-900">
                          {ord.orderNumber}
                        </span>
                        <Badge variant={STATUS_BADGE[ord.status]}>
                          {ord.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {ord.date} · {ord.items.length} item(s) · Total:{" "}
                        <span className="font-semibold text-slate-800">
                          {formatInr(ord.totalInr)}
                        </span>
                      </p>
                    </div>
                    <Button
                      variant="secondary"
                      className="text-xs"
                      onClick={() => handleReorder(ord)}
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Reorder to Cart
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
