"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Printer, Receipt, Search } from "lucide-react";
import { formatInr, useCommerceData } from "@/lib/commerce-store";
import type {
  CommerceInvoice,
  CommercePaymentEntry,
  InvoiceStatus,
} from "@/lib/commerce-types";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Button, Input, Label, Select } from "@/components/ui/FormControls";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";

const STATUS_BADGE: Record<InvoiceStatus, BadgeVariant> = {
  Paid: "emerald",
  Partial: "amber",
  Pending: "rose",
};

export function InvoicesView() {
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status") ?? "all";

  const {
    data,
    todayIso,
    generateInvoiceFromOrder,
    recordCommercePayment,
  } = useCommerceData();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Generate invoice from order modal
  const [genOpen, setGenOpen] = useState(false);
  const [genOrderId, setGenOrderId] = useState("");
  const [genTaxRate, setGenTaxRate] = useState("12");
  const [genDiscount, setGenDiscount] = useState("0");
  const [genError, setGenError] = useState<string | null>(null);

  // Record payment
  const [payAmount, setPayAmount] = useState("");
  const [payDate, setPayDate] = useState(todayIso);
  const [payMethod, setPayMethod] =
    useState<CommercePaymentEntry["method"]>("Bank Transfer");
  const [payNote, setPayNote] = useState("");
  const [payError, setPayError] = useState<string | null>(null);

  const dealerMap = useMemo(
    () => new Map(data.dealers.map((d) => [d.id, d])),
    [data.dealers]
  );
  const orderMap = useMemo(
    () => new Map(data.orders.map((o) => [o.id, o])),
    [data.orders]
  );
  const productMap = useMemo(
    () => new Map(data.products.map((p) => [p.id, p])),
    [data.products]
  );

  const uninvoicedOrders = useMemo(() => {
    const invoicedIds = new Set(data.invoices.map((i) => i.orderId));
    return data.orders.filter(
      (o) =>
        o.status !== "Draft" &&
        o.status !== "Cancelled" &&
        !invoicedIds.has(o.id)
    );
  }, [data.invoices, data.orders]);

  const filteredInvoices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.invoices]
      .filter((inv) => {
        const dealer = dealerMap.get(inv.dealerId);
        if (statusFilter !== "all" && inv.status !== statusFilter) return false;
        if (!q) return true;
        return (
          inv.invoiceNumber.toLowerCase().includes(q) ||
          (dealer?.businessName.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [data.invoices, dealerMap, search, statusFilter]);

  const dealerBalances = useMemo(() => {
    const agg = new Map<string, number>();
    for (const inv of data.invoices) {
      const bal = Math.max(0, inv.totalInr - inv.paidInr);
      if (bal > 0) {
        agg.set(inv.dealerId, (agg.get(inv.dealerId) ?? 0) + bal);
      }
    }
    return Array.from(agg.entries())
      .map(([dealerId, balance]) => ({
        dealer: dealerMap.get(dealerId),
        balance,
      }))
      .sort((a, b) => b.balance - a.balance);
  }, [data.invoices, dealerMap]);

  const selectedInvoice = useMemo(
    () => data.invoices.find((i) => i.id === selectedId) ?? null,
    [data.invoices, selectedId]
  );

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const res = generateInvoiceFromOrder({
      orderId: genOrderId,
      taxRatePct: Number(genTaxRate) || 0,
      discountInr: Number(genDiscount) || 0,
    });
    if (!res.ok) {
      setGenError(res.error);
      return;
    }
    setGenOpen(false);
    setSelectedId(res.data.id);
    setPayAmount(String(res.data.totalInr));
    showToast({
      title: "Demo invoice generated",
      description: `${res.data.invoiceNumber} created.`,
      tone: "success",
    });
  };

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    const res = recordCommercePayment(selectedInvoice.id, {
      amountInr: Number(payAmount),
      date: payDate,
      method: payMethod,
      note: payNote,
    });
    if (!res.ok) {
      setPayError(res.error);
      return;
    }
    setPayError(null);
    setPayNote("");
    const rem = Math.max(0, res.data.totalInr - res.data.paidInr);
    setPayAmount(rem > 0 ? String(rem) : "");
    showToast({
      title: "Demo payment recorded",
      description: `${res.data.invoiceNumber} is now ${res.data.status}.`,
      tone: "success",
    });
  };

  const openDetail = (inv: CommerceInvoice) => {
    setSelectedId(inv.id);
    const bal = Math.max(0, inv.totalInr - inv.paidInr);
    setPayAmount(bal > 0 ? String(bal) : "");
    setPayDate(todayIso);
    setPayError(null);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Invoices & Payment Tracking"
        description="Generate B2B demo invoices from orders and track illustrative dealer balances. No real payment processing."
        badge="DEMO DATA"
        actions={
          <Button
            disabled={uninvoicedOrders.length === 0}
            onClick={() => {
              setGenOrderId(uninvoicedOrders[0]?.id ?? "");
              setGenTaxRate("12");
              setGenDiscount("0");
              setGenError(null);
              setGenOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Generate from Order
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardContent className="grid gap-3 sm:grid-cols-3">
              <div className="relative sm:col-span-2">
                <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                <Input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search invoice # or dealer..."
                  className="pl-9"
                  aria-label="Search invoices"
                />
              </div>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
              >
                <option value="all">All Statuses</option>
                <option value="Paid">Paid</option>
                <option value="Partial">Partially Paid</option>
                <option value="Pending">Pending</option>
              </Select>
            </CardContent>
          </Card>

          {filteredInvoices.length === 0 ? (
            <Card>
              <CardContent>
                <EmptyState
                  icon={<Receipt className="h-5 w-5" />}
                  title="No matching invoices"
                  description="Adjust your filters or generate an invoice from a placed order."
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
                          Invoice #
                        </th>
                        <th className="border-b border-slate-200 px-4 py-3">
                          Dealer
                        </th>
                        <th className="border-b border-slate-200 px-4 py-3 text-right">
                          Total
                        </th>
                        <th className="border-b border-slate-200 px-4 py-3 text-right">
                          Balance
                        </th>
                        <th className="border-b border-slate-200 px-4 py-3">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {filteredInvoices.map((inv) => {
                        const dealer = dealerMap.get(inv.dealerId);
                        const bal = Math.max(0, inv.totalInr - inv.paidInr);
                        return (
                          <tr
                            key={inv.id}
                            onClick={() => openDetail(inv)}
                            className="cursor-pointer hover:bg-slate-50"
                          >
                            <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-800">
                              {inv.invoiceNumber}
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-medium text-slate-900">
                                {dealer?.businessName ?? "Unknown Dealer"}
                              </p>
                              <p className="text-xs text-slate-500">
                                {inv.date}
                              </p>
                            </td>
                            <td className="px-4 py-3 text-right font-medium text-slate-900">
                              {formatInr(inv.totalInr)}
                            </td>
                            <td className="px-4 py-3 text-right font-semibold text-rose-700">
                              {formatInr(bal)}
                            </td>
                            <td className="px-4 py-3">
                              <Badge variant={STATUS_BADGE[inv.status]}>
                                {inv.status === "Partial"
                                  ? "Partially Paid"
                                  : inv.status}
                              </Badge>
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
        </div>

        {/* Outstanding Balance by Dealer */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Outstanding by Dealer</CardTitle>
              <CardDescription>Open & partial demo balances</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {dealerBalances.length === 0 ? (
              <p className="text-xs text-slate-500">
                All dealer invoices are settled.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 text-xs">
                {dealerBalances.map(({ dealer, balance }) => (
                  <li
                    key={dealer?.id ?? balance}
                    className="flex items-center justify-between py-2.5"
                  >
                    <span className="font-medium text-slate-800">
                      {dealer?.businessName ?? "Dealer"}
                    </span>
                    <span className="font-semibold text-rose-700">
                      {formatInr(balance)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Generate Invoice Modal */}
      <Dialog
        open={genOpen}
        onClose={() => setGenOpen(false)}
        title="Generate Demo Invoice"
        description="Tax and discount fields are illustrative and configurable."
      >
        <form onSubmit={handleGenerate} className="space-y-4">
          {genError ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
              {genError}
            </div>
          ) : null}
          <div>
            <Label htmlFor="gen-order">Select Uninvoiced Order *</Label>
            <Select
              id="gen-order"
              value={genOrderId}
              onChange={(e) => setGenOrderId(e.target.value)}
            >
              {uninvoicedOrders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.orderNumber} — {dealerMap.get(o.dealerId)?.businessName} (
                  {formatInr(o.totalInr)})
                </option>
              ))}
            </Select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="gen-tax">Demo Tax Rate (%)</Label>
              <Input
                id="gen-tax"
                type="number"
                min={0}
                value={genTaxRate}
                onChange={(e) => setGenTaxRate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="gen-disc">Demo Discount (INR)</Label>
              <Input
                id="gen-disc"
                type="number"
                min={0}
                value={genDiscount}
                onChange={(e) => setGenDiscount(e.target.value)}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setGenOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Generate Invoice</Button>
          </div>
        </form>
      </Dialog>

      {/* Invoice Detail & Payment Drawer */}
      <Dialog
        open={selectedInvoice !== null}
        onClose={() => setSelectedId(null)}
        title={
          selectedInvoice
            ? `${selectedInvoice.invoiceNumber} (DEMO)`
            : "Invoice Details"
        }
        description={
          selectedInvoice
            ? `${dealerMap.get(selectedInvoice.dealerId)?.businessName ?? "Dealer"} · ${selectedInvoice.date}`
            : undefined
        }
        variant="drawer"
      >
        {selectedInvoice ? (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <Badge variant={STATUS_BADGE[selectedInvoice.status]}>
                {selectedInvoice.status === "Partial"
                  ? "Partially Paid"
                  : selectedInvoice.status}
              </Badge>
              <Button
                variant="secondary"
                className="text-xs print:hidden"
                onClick={() => window.print()}
              >
                <Printer className="h-3.5 w-3.5" />
                Print View
              </Button>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-200 p-4 text-xs">
              {(
                selectedInvoice.items ??
                orderMap.get(selectedInvoice.orderId)?.items ??
                []
              ).map((item, idx) => (
                <div
                  key={idx}
                  className="flex justify-between border-b border-slate-100 pb-2"
                >
                  <span>
                    {productMap.get(item.productId)?.name ?? item.productId} ×{" "}
                    {item.quantity}
                  </span>
                  <span className="font-medium text-slate-900">
                    {formatInr(item.quantity * item.unitPriceInr)}
                  </span>
                </div>
              ))}
              {selectedInvoice.taxInr !== undefined ? (
                <div className="flex justify-between text-slate-500">
                  <span>
                    Illustrative Demo Tax ({selectedInvoice.taxRatePct ?? 0}%)
                  </span>
                  <span>{formatInr(selectedInvoice.taxInr)}</span>
                </div>
              ) : null}
              <div className="flex justify-between pt-1 text-sm font-semibold text-slate-900">
                <span>Total (Demo)</span>
                <span>{formatInr(selectedInvoice.totalInr)}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Paid</span>
                <span>{formatInr(selectedInvoice.paidInr)}</span>
              </div>
              <div className="flex justify-between font-semibold text-rose-700">
                <span>Balance Due</span>
                <span>
                  {formatInr(
                    Math.max(0, selectedInvoice.totalInr - selectedInvoice.paidInr)
                  )}
                </span>
              </div>
            </div>

            {selectedInvoice.totalInr - selectedInvoice.paidInr > 0 ? (
              <form
                onSubmit={handlePayment}
                className="space-y-3 rounded-xl border border-sky-200 bg-sky-50/50 p-4 print:hidden"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-900">
                  Record Demo Payment
                </p>
                {payError ? (
                  <p className="text-xs font-medium text-rose-700">
                    {payError}
                  </p>
                ) : null}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="c-pay-amt">Amount (INR)</Label>
                    <Input
                      id="c-pay-amt"
                      type="number"
                      min={1}
                      value={payAmount}
                      onChange={(e) => setPayAmount(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="c-pay-method">Method (Demo)</Label>
                    <Select
                      id="c-pay-method"
                      value={payMethod}
                      onChange={(e) =>
                        setPayMethod(
                          e.target.value as CommercePaymentEntry["method"]
                        )
                      }
                    >
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="UPI (Demo)">UPI (Demo)</option>
                      <option value="Cheque (Demo)">Cheque (Demo)</option>
                      <option value="Cash">Cash</option>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="c-pay-date">Date</Label>
                    <Input
                      id="c-pay-date"
                      type="date"
                      value={payDate}
                      onChange={(e) => setPayDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="c-pay-note">Reference Note</Label>
                    <Input
                      id="c-pay-note"
                      value={payNote}
                      onChange={(e) => setPayNote(e.target.value)}
                      placeholder="UTR / Demo Ref"
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full">
                  Record Payment
                </Button>
              </form>
            ) : null}

            {selectedInvoice.payments && selectedInvoice.payments.length > 0 ? (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Payment Log
                </p>
                <ul className="space-y-1.5 text-xs">
                  {selectedInvoice.payments.map((p) => (
                    <li
                      key={p.id}
                      className="flex justify-between rounded-lg border border-slate-200 p-2.5"
                    >
                      <span>
                        {p.date} · {p.method}
                        {p.note ? ` (${p.note})` : ""}
                      </span>
                      <span className="font-semibold text-emerald-700">
                        {formatInr(p.amountInr)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}
      </Dialog>
    </div>
  );
}
