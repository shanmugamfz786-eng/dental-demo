"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ClipboardList,
  Plus,
  RefreshCw,
  Search,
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
import { Dialog } from "@/components/ui/Dialog";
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

const NEXT_STATUS_MAP: Partial<Record<OrderStatus, OrderStatus>> = {
  Placed: "Processing",
  Processing: "Dispatched",
  Dispatched: "Delivered",
};

export function OrdersView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "cart" ? "cart" : "orders";
  const initialStatus = searchParams.get("status") ?? "all";
  const highlightId = searchParams.get("highlight");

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
    updateOrderStatus,
    addOrderAdminNote,
    reorderFromOrder,
  } = useCommerceData();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<"orders" | "cart">(initialTab);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>(initialStatus);
  const [dealerFilter, setDealerFilter] = useState<string>("all");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    highlightId
  );

  // Cart checkout state
  const [quickAddProductId, setQuickAddProductId] = useState(
    data.products[0]?.id ?? ""
  );
  const [deliveryAddress, setDeliveryAddress] = useState(
    "42 Residency Road, Suite 3B, Bengaluru (Fictional Demo Address)"
  );
  const [orderNotes, setOrderNotes] = useState("");
  const [cartError, setCartError] = useState<string | null>(null);

  // Admin detail state
  const [adminNoteDraft, setAdminNoteDraft] = useState("");
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);

  const dealerMap = useMemo(
    () => new Map(data.dealers.map((d) => [d.id, d])),
    [data.dealers]
  );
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

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.orders]
      .filter((ord) => {
        const dealer = dealerMap.get(ord.dealerId);
        if (dealerFilter !== "all" && ord.dealerId !== dealerFilter) {
          return false;
        }
        if (statusFilter === "awaiting") {
          if (ord.status !== "Placed" && ord.status !== "Processing") {
            return false;
          }
        } else if (statusFilter !== "all" && ord.status !== statusFilter) {
          return false;
        }
        if (!q) return true;
        return (
          ord.orderNumber.toLowerCase().includes(q) ||
          (dealer?.businessName.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [data.orders, dealerFilter, dealerMap, search, statusFilter]);

  const selectedOrder = useMemo(
    () => data.orders.find((o) => o.id === selectedOrderId) ?? null,
    [data.orders, selectedOrderId]
  );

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
      setCartError("Select a demo dealer.");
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
    setSelectedOrderId(res.data.id);
    showToast({
      title: "Demo order placed",
      description: `${res.data.orderNumber} submitted and stock updated.`,
      tone: "success",
    });
  };

  const handleAdvanceStatus = (order: Order, nextStatus: OrderStatus) => {
    const res = updateOrderStatus(order.id, nextStatus);
    if (!res.ok) {
      showToast({ title: "Status update failed", description: res.error, tone: "error" });
      return;
    }
    showToast({
      title: "Order status updated",
      description: `${order.orderNumber} is now ${nextStatus}.`,
      tone: "success",
    });
  };

  const handleConfirmCancel = () => {
    if (!selectedOrder) return;
    const res = updateOrderStatus(
      selectedOrder.id,
      "Cancelled",
      "Cancelled by admin; stock restored."
    );
    setCancelConfirmOpen(false);
    if (!res.ok) {
      showToast({ title: "Cannot cancel order", description: res.error, tone: "error" });
      return;
    }
    showToast({
      title: "Order cancelled",
      description: `${selectedOrder.orderNumber} cancelled and stock restored.`,
      tone: "info",
    });
  };

  const handleReorder = (order: Order) => {
    const res = reorderFromOrder(order.id);
    if (!res.ok) {
      showToast({ title: "Reorder failed", description: res.error, tone: "error" });
      return;
    }
    setSelectedOrderId(null);
    setActiveTab("cart");
    showToast({
      title: "Items loaded into cart",
      description: `${res.data.addedCount} item(s) added${
        res.data.skippedCount > 0
          ? `, ${res.data.skippedCount} skipped due to low stock`
          : ""
      }.`,
      tone: "success",
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Orders & Bulk Cart"
        description="Manage wholesale dealer orders, fulfillment tracking, and bulk cart submissions."
        badge="DEMO DATA"
        actions={
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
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
              Orders ({data.orders.length})
            </button>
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
                  Prices are illustrative demo values for the selected dealer
                  tier. No real payment is collected.
                </CardDescription>
              </div>
              {cart.length > 0 ? (
                <Button variant="ghost" className="text-xs" onClick={clearCart}>
                  Clear Cart
                </Button>
              ) : null}
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Quick Add Bar */}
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
                    if (!res.ok) {
                      setCartError(res.error);
                    } else {
                      setCartError(null);
                    }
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
                  description="Add items above or browse the product catalogue to build a wholesale demo order."
                  action={
                    <Button
                      variant="secondary"
                      onClick={() => router.push("/catalogue")}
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
                  <Label htmlFor="cart-dealer">Ordering Dealer *</Label>
                  <Select
                    id="cart-dealer"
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
                  <Label htmlFor="cart-address">
                    Delivery Address (Fictional) *
                  </Label>
                  <Textarea
                    id="cart-address"
                    rows={2}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cart-notes">Order Notes (Optional)</Label>
                  <Input
                    id="cart-notes"
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    placeholder="Dispatch instructions..."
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
        <>
          {/* Orders Filter Bar */}
          <Card>
            <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative lg:col-span-2">
                <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                <Input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search order # or dealer business name..."
                  className="pl-9"
                  aria-label="Search orders"
                />
              </div>
              <Select
                value={dealerFilter}
                onChange={(e) => setDealerFilter(e.target.value)}
                aria-label="Filter by dealer"
              >
                <option value="all">All Dealers</option>
                {data.dealers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.businessName}
                  </option>
                ))}
              </Select>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
              >
                <option value="all">All Statuses</option>
                <option value="awaiting">Awaiting Processing</option>
                {(
                  [
                    "Draft",
                    "Placed",
                    "Processing",
                    "Dispatched",
                    "Delivered",
                    "Cancelled",
                  ] as OrderStatus[]
                ).map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </Select>
            </CardContent>
          </Card>

          {filteredOrders.length === 0 ? (
            <Card>
              <CardContent>
                <EmptyState
                  icon={<ClipboardList className="h-5 w-5" />}
                  title="No matching orders"
                  description="Try adjusting your filters or create a new bulk order."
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
                        <th className="border-b border-slate-200 px-4 py-3">
                          Order #
                        </th>
                        <th className="border-b border-slate-200 px-4 py-3">
                          Dealer
                        </th>
                        <th className="border-b border-slate-200 px-4 py-3">
                          Date
                        </th>
                        <th className="border-b border-slate-200 px-4 py-3 text-right">
                          Items
                        </th>
                        <th className="border-b border-slate-200 px-4 py-3 text-right">
                          Total (Demo)
                        </th>
                        <th className="border-b border-slate-200 px-4 py-3">
                          Status
                        </th>
                        <th className="border-b border-slate-200 px-4 py-3 text-right">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {filteredOrders.map((ord) => {
                        const dealer = dealerMap.get(ord.dealerId);
                        return (
                          <tr
                            key={ord.id}
                            onClick={() => {
                              setSelectedOrderId(ord.id);
                              setAdminNoteDraft(ord.adminNote ?? "");
                            }}
                            className="cursor-pointer hover:bg-slate-50"
                          >
                            <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-800">
                              {ord.orderNumber}
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-medium text-slate-900">
                                {dealer?.businessName ?? "Unknown Dealer"}
                              </p>
                              <p className="text-xs text-slate-500">
                                {dealer?.tier} Tier
                              </p>
                            </td>
                            <td className="px-4 py-3 text-slate-600">
                              {ord.date}
                            </td>
                            <td className="px-4 py-3 text-right text-slate-600">
                              {ord.items.length}
                            </td>
                            <td className="px-4 py-3 text-right font-semibold text-slate-900">
                              {formatInr(ord.totalInr)}
                            </td>
                            <td className="px-4 py-3">
                              <Badge variant={STATUS_BADGE[ord.status]}>
                                {ord.status}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <span className="text-xs font-medium text-sky-700">
                                Inspect →
                              </span>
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
        </>
      )}

      {/* Order Detail Drawer */}
      <Dialog
        open={selectedOrder !== null}
        onClose={() => setSelectedOrderId(null)}
        title={selectedOrder ? selectedOrder.orderNumber : "Order Details"}
        description={
          selectedOrder
            ? `${dealerMap.get(selectedOrder.dealerId)?.businessName ?? "Dealer"} · ${selectedOrder.date}`
            : undefined
        }
        variant="drawer"
      >
        {selectedOrder ? (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <Badge variant={STATUS_BADGE[selectedOrder.status]}>
                {selectedOrder.status}
              </Badge>
              <Button
                variant="secondary"
                className="text-xs"
                onClick={() => handleReorder(selectedOrder)}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reorder to Cart
              </Button>
            </div>

            {selectedOrder.deliveryAddress ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
                <p className="font-semibold text-slate-800">
                  Delivery Address (Fictional)
                </p>
                <p className="mt-0.5">{selectedOrder.deliveryAddress}</p>
                {selectedOrder.notes ? (
                  <p className="mt-1.5 text-slate-500">
                    Dealer Note: {selectedOrder.notes}
                  </p>
                ) : null}
              </div>
            ) : null}

            {/* Line Items */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Line Items
              </p>
              <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {selectedOrder.items.map((item, idx) => {
                  const prod = productMap.get(item.productId);
                  return (
                    <li
                      key={`${item.productId}-${idx}`}
                      className="flex items-center justify-between gap-2 p-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-900">
                          {prod?.name ?? item.productId}
                        </p>
                        <p className="text-slate-500">
                          {item.quantity} × {formatInr(item.unitPriceInr)}
                        </p>
                      </div>
                      <span className="font-semibold text-slate-900">
                        {formatInr(item.quantity * item.unitPriceInr)}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <div className="flex justify-between px-1 text-sm font-semibold text-slate-900">
                <span>Order Total (Demo)</span>
                <span>{formatInr(selectedOrder.totalInr)}</span>
              </div>
            </div>

            {/* Admin Actions */}
            <div className="space-y-2 border-t border-slate-200 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Fulfillment Actions
              </p>
              <div className="flex flex-wrap gap-2">
                {NEXT_STATUS_MAP[selectedOrder.status] ? (
                  <Button
                    className="flex-1 text-xs"
                    onClick={() =>
                      handleAdvanceStatus(
                        selectedOrder,
                        NEXT_STATUS_MAP[selectedOrder.status]!
                      )
                    }
                  >
                    Mark as {NEXT_STATUS_MAP[selectedOrder.status]}
                  </Button>
                ) : null}
                {selectedOrder.status !== "Cancelled" &&
                selectedOrder.status !== "Delivered" ? (
                  <Button
                    variant="danger"
                    className="text-xs"
                    onClick={() => setCancelConfirmOpen(true)}
                  >
                    Cancel Order
                  </Button>
                ) : null}
              </div>
            </div>

            {/* Internal Admin Note */}
            <div className="space-y-2 border-t border-slate-200 pt-4">
              <Label htmlFor="admin-order-note">Internal Admin Note</Label>
              <div className="flex gap-2">
                <Input
                  id="admin-order-note"
                  value={adminNoteDraft}
                  onChange={(e) => setAdminNoteDraft(e.target.value)}
                  placeholder="Warehouse or dispatch note..."
                />
                <Button
                  variant="secondary"
                  onClick={() => {
                    addOrderAdminNote(selectedOrder.id, adminNoteDraft);
                    showToast({
                      title: "Admin note saved",
                      tone: "success",
                    });
                  }}
                >
                  Save
                </Button>
              </div>
            </div>

            {/* Status History */}
            {selectedOrder.statusHistory &&
            selectedOrder.statusHistory.length > 0 ? (
              <div className="space-y-2 border-t border-slate-200 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Status History
                </p>
                <ul className="space-y-1.5 border-l-2 border-sky-200 pl-3 text-xs">
                  {selectedOrder.statusHistory.map((ev, idx) => (
                    <li key={idx}>
                      <span className="font-semibold text-slate-800">
                        {ev.status}
                      </span>{" "}
                      <span className="text-slate-400">· {ev.date}</span>
                      {ev.note ? (
                        <p className="text-slate-500">{ev.note}</p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}
      </Dialog>

      {/* Cancel Confirmation Dialog */}
      <Dialog
        open={cancelConfirmOpen}
        onClose={() => setCancelConfirmOpen(false)}
        title="Cancel Demo Order?"
        description="Cancelling this order will restore deducted stock quantities back to inventory."
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="secondary"
            onClick={() => setCancelConfirmOpen(false)}
          >
            Keep Order
          </Button>
          <Button variant="danger" onClick={handleConfirmCancel}>
            Confirm Cancel
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
