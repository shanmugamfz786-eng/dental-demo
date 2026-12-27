"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CreditCard,
  Plus,
  Printer,
  Search,
  Trash2,
} from "lucide-react";
import { formatInr, useClinicData } from "@/lib/clinic-store";
import type {
  Invoice,
  InvoiceLineItem,
  InvoiceStatus,
  PaymentEntry,
} from "@/lib/clinic-types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import {
  Button,
  Input,
  Label,
  Select,
} from "@/components/ui/FormControls";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";

const STATUS_BADGE: Record<InvoiceStatus, BadgeVariant> = {
  Paid: "emerald",
  Partial: "amber",
  Pending: "rose",
};

export function BillingView() {
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status") ?? "all";

  const { data, todayIso, createInvoice, recordInvoicePayment } =
    useClinicData();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Create invoice modal
  const [createOpen, setCreateOpen] = useState(false);
  const [formPatientId, setFormPatientId] = useState(
    data.patients[0]?.id ?? ""
  );
  const [formDate, setFormDate] = useState(todayIso);
  const [formDiscount, setFormDiscount] = useState("0");
  const [formItems, setFormItems] = useState<InvoiceLineItem[]>([
    { description: "Dental Consultation & Checkup", quantity: 1, unitPriceInr: 800 },
  ]);
  const [createError, setCreateError] = useState<string | null>(null);

  // Payment form state
  const [payAmount, setPayAmount] = useState("");
  const [payDate, setPayDate] = useState(todayIso);
  const [payMethod, setPayMethod] =
    useState<PaymentEntry["method"]>("UPI (Demo)");
  const [payNote, setPayNote] = useState("");
  const [payError, setPayError] = useState<string | null>(null);

  const patientMap = useMemo(
    () => new Map(data.patients.map((p) => [p.id, p])),
    [data.patients]
  );

  const filteredInvoices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.invoices]
      .filter((inv) => {
        const patient = patientMap.get(inv.patientId);
        if (statusFilter !== "all" && inv.status !== statusFilter) return false;
        if (!q) return true;
        return (
          inv.invoiceNumber.toLowerCase().includes(q) ||
          (patient?.name.toLowerCase().includes(q) ?? false) ||
          inv.description.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [data.invoices, patientMap, search, statusFilter]);

  const selectedInvoice = useMemo(
    () => data.invoices.find((i) => i.id === selectedId) ?? null,
    [data.invoices, selectedId]
  );

  const formPatientTreatments = useMemo(
    () => data.treatments.filter((t) => t.patientId === formPatientId),
    [data.treatments, formPatientId]
  );

  const createSubtotal = useMemo(
    () => formItems.reduce((s, i) => s + i.quantity * i.unitPriceInr, 0),
    [formItems]
  );
  const createTotal = Math.max(
    0,
    createSubtotal - Math.max(0, Number(formDiscount) || 0)
  );

  const openCreateModal = () => {
    setFormPatientId(data.patients[0]?.id ?? "");
    setFormDate(todayIso);
    setFormDiscount("0");
    setFormItems([
      { description: "Dental Consultation & Checkup", quantity: 1, unitPriceInr: 800 },
    ]);
    setCreateError(null);
    setCreateOpen(true);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createInvoice({
      patientId: formPatientId,
      date: formDate,
      items: formItems,
      discountInr: Number(formDiscount) || 0,
    });
    if (!res.ok) {
      setCreateError(res.error);
      return;
    }
    setCreateOpen(false);
    setSelectedId(res.data.id);
    setPayAmount(String(res.data.totalInr));
    showToast({
      title: "Demo invoice created",
      description: `${res.data.invoiceNumber} (${formatInr(res.data.totalInr)})`,
      tone: "success",
    });
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    const res = recordInvoicePayment(selectedInvoice.id, {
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

  const openDetail = (inv: Invoice) => {
    setSelectedId(inv.id);
    const bal = Math.max(0, inv.totalInr - inv.paidInr);
    setPayAmount(bal > 0 ? String(bal) : "");
    setPayDate(todayIso);
    setPayError(null);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Billing & Payments"
        description="Manage clinic demo invoices, discounts, and illustrative payment records. No real payment processing."
        badge="DEMO DATA"
        actions={
          <Button onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Create Demo Invoice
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
              placeholder="Search invoice #, patient name, or description..."
              className="pl-9"
              aria-label="Search invoices"
            />
          </div>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by payment status"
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
              icon={<CreditCard className="h-5 w-5" />}
              title="No matching invoices"
              description="Adjust your search filter or create a new demo invoice."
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
                      Patient
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3">
                      Date
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3 text-right">
                      Total
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3 text-right">
                      Paid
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
                    const patient = patientMap.get(inv.patientId);
                    const balance = Math.max(0, inv.totalInr - inv.paidInr);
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
                            {patient?.name ?? "Unknown Patient"}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {inv.description}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{inv.date}</td>
                        <td className="px-4 py-3 text-right font-medium text-slate-900">
                          {formatInr(inv.totalInr)}
                        </td>
                        <td className="px-4 py-3 text-right text-emerald-700">
                          {formatInr(inv.paidInr)}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-rose-700">
                          {formatInr(balance)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={STATUS_BADGE[inv.status]}>
                            {inv.status === "Partial" ? "Partially Paid" : inv.status}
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

      {/* Create Invoice Modal */}
      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Demo Invoice"
        description="Illustrative clinic invoice only. No real billing or tax compliance."
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {createError ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
              {createError}
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="inv-patient">Patient *</Label>
              <Select
                id="inv-patient"
                value={formPatientId}
                onChange={(e) => setFormPatientId(e.target.value)}
              >
                {data.patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.code})
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="inv-date">Date *</Label>
              <Input
                id="inv-date"
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                required
              />
            </div>
          </div>

          {formPatientTreatments.length > 0 ? (
            <div className="space-y-1">
              <Label>Quick-Add from Patient Treatments</Label>
              <div className="flex flex-wrap gap-1.5">
                {formPatientTreatments.slice(0, 4).map((t) => (
                  <Button
                    key={t.id}
                    variant="secondary"
                    className="px-2 py-1 text-[11px]"
                    onClick={() =>
                      setFormItems((prev) => [
                        ...prev,
                        {
                          description: `${t.procedure} (Tooth ${t.toothNumber})`,
                          quantity: 1,
                          unitPriceInr: t.feeInr,
                        },
                      ])
                    }
                  >
                    + {t.procedure} ({formatInr(t.feeInr)})
                  </Button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Line Items *</Label>
              <Button
                variant="ghost"
                className="px-2 py-1 text-xs"
                onClick={() =>
                  setFormItems((prev) => [
                    ...prev,
                    { description: "", quantity: 1, unitPriceInr: 500 },
                  ])
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add Line
              </Button>
            </div>
            {formItems.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 items-center gap-2">
                <Input
                  className="col-span-6"
                  placeholder="Procedure description"
                  value={item.description}
                  onChange={(e) =>
                    setFormItems((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, description: e.target.value } : row
                      )
                    )
                  }
                  required
                />
                <Input
                  className="col-span-2"
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) =>
                    setFormItems((prev) =>
                      prev.map((row, i) =>
                        i === idx
                          ? { ...row, quantity: Number(e.target.value) || 1 }
                          : row
                      )
                    )
                  }
                />
                <Input
                  className="col-span-3"
                  type="number"
                  min={0}
                  value={item.unitPriceInr}
                  onChange={(e) =>
                    setFormItems((prev) =>
                      prev.map((row, i) =>
                        i === idx
                          ? { ...row, unitPriceInr: Number(e.target.value) || 0 }
                          : row
                      )
                    )
                  }
                />
                <button
                  type="button"
                  onClick={() =>
                    setFormItems((prev) => prev.filter((_, i) => i !== idx))
                  }
                  aria-label="Remove line item"
                  className="col-span-1 flex justify-center text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="inv-disc">Demo Discount (INR)</Label>
              <Input
                id="inv-disc"
                type="number"
                min={0}
                value={formDiscount}
                onChange={(e) => setFormDiscount(e.target.value)}
              />
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatInr(createSubtotal)}</span>
              </div>
              <div className="mt-1 flex justify-between text-sm font-semibold text-slate-900">
                <span>Final Total (Demo)</span>
                <span>{formatInr(createTotal)}</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Invoice</Button>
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
            ? `${patientMap.get(selectedInvoice.patientId)?.name ?? "Patient"} · ${selectedInvoice.date}`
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
              {selectedInvoice.items && selectedInvoice.items.length > 0 ? (
                selectedInvoice.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between border-b border-slate-100 pb-2"
                  >
                    <span>
                      {item.description} × {item.quantity}
                    </span>
                    <span className="font-medium text-slate-900">
                      {formatInr(item.quantity * item.unitPriceInr)}
                    </span>
                  </div>
                ))
              ) : (
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span>{selectedInvoice.description}</span>
                  <span className="font-medium text-slate-900">
                    {formatInr(selectedInvoice.totalInr)}
                  </span>
                </div>
              )}
              {selectedInvoice.discountInr ? (
                <div className="flex justify-between text-slate-500">
                  <span>Demo Discount</span>
                  <span>-{formatInr(selectedInvoice.discountInr)}</span>
                </div>
              ) : null}
              <div className="flex justify-between pt-1 text-sm font-semibold text-slate-900">
                <span>Total</span>
                <span>{formatInr(selectedInvoice.totalInr)}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Paid (Demo)</span>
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
                onSubmit={handleRecordPayment}
                className="space-y-3 rounded-xl border border-teal-200 bg-teal-50/50 p-4 print:hidden"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-900">
                  Record Demo Payment
                </p>
                {payError ? (
                  <p className="text-xs font-medium text-rose-700">
                    {payError}
                  </p>
                ) : null}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="pay-amt">Amount (INR)</Label>
                    <Input
                      id="pay-amt"
                      type="number"
                      min={1}
                      value={payAmount}
                      onChange={(e) => setPayAmount(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="pay-method">Method (Demo)</Label>
                    <Select
                      id="pay-method"
                      value={payMethod}
                      onChange={(e) =>
                        setPayMethod(e.target.value as PaymentEntry["method"])
                      }
                    >
                      <option value="UPI (Demo)">UPI (Demo)</option>
                      <option value="Cash">Cash</option>
                      <option value="Card (Demo)">Card (Demo)</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="pay-date">Date</Label>
                    <Input
                      id="pay-date"
                      type="date"
                      value={payDate}
                      onChange={(e) => setPayDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="pay-note">Reference Note</Label>
                    <Input
                      id="pay-note"
                      value={payNote}
                      onChange={(e) => setPayNote(e.target.value)}
                      placeholder="Demo receipt #"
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
