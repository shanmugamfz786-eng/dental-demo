"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, FileText, Plus, Search, Trash2 } from "lucide-react";
import { formatInr, useCommerceData } from "@/lib/commerce-store";
import type { QuotationRequest, QuotationStatus } from "@/lib/commerce-types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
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

const STATUS_BADGE: Record<QuotationStatus, BadgeVariant> = {
  Draft: "neutral",
  Sent: "sky",
  Accepted: "emerald",
  Rejected: "rose",
  Expired: "amber",
  Converted: "teal",
};

export function QuotationsView() {
  const router = useRouter();
  const {
    data,
    todayIso,
    createQuotation,
    updateQuotationStatus,
    convertQuotationToOrder,
  } = useCommerceData();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [dealerId, setDealerId] = useState(data.dealers[0]?.id ?? "");
  const [quoteDate, setQuoteDate] = useState(todayIso);
  const [notes, setNotes] = useState("");
  const [lines, setLines] = useState<
    Array<{ productId: string; quantity: number }>
  >([{ productId: data.products[0]?.id ?? "", quantity: 5 }]);
  const [createError, setCreateError] = useState<string | null>(null);

  const dealerMap = useMemo(
    () => new Map(data.dealers.map((d) => [d.id, d])),
    [data.dealers]
  );
  const productMap = useMemo(
    () => new Map(data.products.map((p) => [p.id, p])),
    [data.products]
  );

  const filteredQuotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.quotations]
      .filter((qt) => {
        const dealer = dealerMap.get(qt.dealerId);
        if (statusFilter !== "all" && qt.status !== statusFilter) return false;
        if (!q) return true;
        return (
          qt.quoteNumber.toLowerCase().includes(q) ||
          (dealer?.businessName.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [data.quotations, dealerMap, search, statusFilter]);

  const selectedQuote = useMemo(
    () => data.quotations.find((q) => q.id === selectedId) ?? null,
    [data.quotations, selectedId]
  );

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createQuotation({
      dealerId,
      date: quoteDate,
      items: lines,
      notes,
    });
    if (!res.ok) {
      setCreateError(res.error);
      return;
    }
    setCreateOpen(false);
    setSelectedId(res.data.id);
    showToast({
      title: "Demo quotation created",
      description: `${res.data.quoteNumber} (${formatInr(res.data.estimatedTotalInr)})`,
      tone: "success",
    });
  };

  const handleConvert = (qt: QuotationRequest) => {
    const res = convertQuotationToOrder(qt.id);
    if (!res.ok) {
      showToast({
        title: "Cannot convert quotation",
        description: res.error,
        tone: "error",
      });
      return;
    }
    setSelectedId(null);
    showToast({
      title: "Converted to order",
      description: `${qt.quoteNumber} converted to ${res.data.orderNumber}.`,
      tone: "success",
    });
    router.push(`/commerce/admin/orders?highlight=${res.data.id}`);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Quotations (Demo)"
        description="Create wholesale quotation requests, review statuses, and convert accepted quotes into orders."
        badge="DEMO DATA"
        actions={
          <Button
            onClick={() => {
              setDealerId(data.dealers[0]?.id ?? "");
              setQuoteDate(todayIso);
              setNotes("");
              setLines([{ productId: data.products[0]?.id ?? "", quantity: 5 }]);
              setCreateError(null);
              setCreateOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            New Quotation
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
              placeholder="Search quote # or dealer name..."
              className="pl-9"
              aria-label="Search quotations"
            />
          </div>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            {(
              [
                "Draft",
                "Sent",
                "Accepted",
                "Rejected",
                "Expired",
                "Converted",
              ] as QuotationStatus[]
            ).map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </Select>
        </CardContent>
      </Card>

      {filteredQuotes.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<FileText className="h-5 w-5" />}
              title="No matching quotations"
              description="Create a new demo quotation request or adjust your filter."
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
                      Quote #
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3">
                      Dealer
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3">
                      Date
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3 text-right">
                      Lines
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3 text-right">
                      Est. Total (Demo)
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredQuotes.map((qt) => {
                    const dealer = dealerMap.get(qt.dealerId);
                    return (
                      <tr
                        key={qt.id}
                        onClick={() => setSelectedId(qt.id)}
                        className="cursor-pointer hover:bg-slate-50"
                      >
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-800">
                          {qt.quoteNumber}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {dealer?.businessName ?? "Unknown Dealer"}
                        </td>
                        <td className="px-4 py-3 text-slate-600">{qt.date}</td>
                        <td className="px-4 py-3 text-right text-slate-600">
                          {qt.itemCount}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-slate-900">
                          {formatInr(qt.estimatedTotalInr)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={STATUS_BADGE[qt.status]}>
                            {qt.status}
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

      {/* Create Quotation Modal */}
      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Demo Quotation"
        description="Illustrative B2B quotation request."
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {createError ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
              {createError}
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="qt-dealer">Dealer *</Label>
              <Select
                id="qt-dealer"
                value={dealerId}
                onChange={(e) => setDealerId(e.target.value)}
              >
                {data.dealers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.businessName} ({d.tier})
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="qt-date">Requested Date *</Label>
              <Input
                id="qt-date"
                type="date"
                value={quoteDate}
                onChange={(e) => setQuoteDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Products *</Label>
              <Button
                variant="ghost"
                className="px-2 py-1 text-xs"
                onClick={() =>
                  setLines((prev) => [
                    ...prev,
                    { productId: data.products[0]?.id ?? "", quantity: 1 },
                  ])
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add Line
              </Button>
            </div>
            {lines.map((line, idx) => (
              <div key={idx} className="grid grid-cols-12 items-center gap-2">
                <Select
                  className="col-span-8"
                  value={line.productId}
                  onChange={(e) =>
                    setLines((prev) =>
                      prev.map((r, i) =>
                        i === idx ? { ...r, productId: e.target.value } : r
                      )
                    )
                  }
                >
                  {data.products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.sku} — {p.name}
                    </option>
                  ))}
                </Select>
                <Input
                  className="col-span-3"
                  type="number"
                  min={1}
                  value={line.quantity}
                  onChange={(e) =>
                    setLines((prev) =>
                      prev.map((r, i) =>
                        i === idx
                          ? { ...r, quantity: Number(e.target.value) || 1 }
                          : r
                      )
                    )
                  }
                />
                <button
                  type="button"
                  onClick={() =>
                    setLines((prev) => prev.filter((_, i) => i !== idx))
                  }
                  aria-label="Remove product line"
                  className="col-span-1 flex justify-center text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div>
            <Label htmlFor="qt-notes">Notes</Label>
            <Textarea
              id="qt-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Quotation</Button>
          </div>
        </form>
      </Dialog>

      {/* Quotation Detail Drawer */}
      <Dialog
        open={selectedQuote !== null}
        onClose={() => setSelectedId(null)}
        title={
          selectedQuote
            ? `${selectedQuote.quoteNumber} (DEMO)`
            : "Quotation Details"
        }
        description={
          selectedQuote
            ? `${dealerMap.get(selectedQuote.dealerId)?.businessName ?? "Dealer"} · ${selectedQuote.date}`
            : undefined
        }
        variant="drawer"
      >
        {selectedQuote ? (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <Badge variant={STATUS_BADGE[selectedQuote.status]}>
                {selectedQuote.status}
              </Badge>
              <span className="text-sm font-semibold text-slate-900">
                {formatInr(selectedQuote.estimatedTotalInr)}
              </span>
            </div>

            {selectedQuote.notes ? (
              <p className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                {selectedQuote.notes}
              </p>
            ) : null}

            {selectedQuote.items && selectedQuote.items.length > 0 ? (
              <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 text-xs">
                {selectedQuote.items.map((item, idx) => {
                  const prod = productMap.get(item.productId);
                  return (
                    <li
                      key={idx}
                      className="flex items-center justify-between p-3"
                    >
                      <span>
                        {prod?.name ?? item.productId} × {item.quantity}
                      </span>
                      <span className="font-semibold text-slate-900">
                        {formatInr(item.quantity * item.unitPriceInr)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : null}

            {selectedQuote.status !== "Converted" ? (
              <div className="space-y-2 border-t border-slate-200 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Update Status
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      "Draft",
                      "Sent",
                      "Accepted",
                      "Rejected",
                      "Expired",
                    ] as QuotationStatus[]
                  ).map((st) => (
                    <Button
                      key={st}
                      variant={
                        selectedQuote.status === st ? "primary" : "secondary"
                      }
                      className="text-xs"
                      onClick={() => updateQuotationStatus(selectedQuote.id, st)}
                    >
                      {st}
                    </Button>
                  ))}
                </div>
              </div>
            ) : null}

            {selectedQuote.status === "Accepted" ? (
              <Button
                className="w-full"
                onClick={() => handleConvert(selectedQuote)}
              >
                Convert to Order
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : null}
          </div>
        ) : null}
      </Dialog>
    </div>
  );
}
