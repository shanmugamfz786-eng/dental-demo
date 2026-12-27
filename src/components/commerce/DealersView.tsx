"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Edit3,
  Plus,
  Search,
  ShoppingBag,
} from "lucide-react";
import { formatInr, useCommerceData } from "@/lib/commerce-store";
import type { Dealer, DealerTier } from "@/lib/commerce-types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button, Input, Label, Select } from "@/components/ui/FormControls";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";

export function DealersView() {
  const router = useRouter();
  const { data, addDealer, updateDealer, setSelectedDealerId } =
    useCommerceData();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Dealer | null>(null);
  const [businessName, setBusinessName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [tier, setTier] = useState<DealerTier>("Silver");
  const [creditLimit, setCreditLimit] = useState("150000");
  const [status, setStatus] = useState<"Active" | "Inactive">("Active");
  const [formError, setFormError] = useState<string | null>(null);

  const filteredDealers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.dealers.filter((d) => {
      const dealerStatus = d.status ?? "Active";
      if (tierFilter !== "all" && d.tier !== tierFilter) return false;
      if (statusFilter !== "all" && dealerStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        d.businessName.toLowerCase().includes(q) ||
        d.contactPerson.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q)
      );
    });
  }, [data.dealers, search, statusFilter, tierFilter]);

  const selectedDealer = useMemo(
    () => data.dealers.find((d) => d.id === selectedId) ?? null,
    [data.dealers, selectedId]
  );

  const dealerActivity = useMemo(() => {
    if (!selectedDealer) {
      return { orders: [], invoices: [], quotations: [], outstanding: 0 };
    }
    const orders = data.orders.filter((o) => o.dealerId === selectedDealer.id);
    const invoices = data.invoices.filter(
      (i) => i.dealerId === selectedDealer.id
    );
    const quotations = data.quotations.filter(
      (q) => q.dealerId === selectedDealer.id
    );
    const outstanding = invoices.reduce(
      (s, i) => s + Math.max(0, i.totalInr - i.paidInr),
      0
    );
    return { orders, invoices, quotations, outstanding };
  }, [data.invoices, data.orders, data.quotations, selectedDealer]);

  const openCreate = () => {
    setEditing(null);
    setBusinessName("");
    setContactPerson("");
    setPhone("");
    setEmail("");
    setCity("");
    setTier("Silver");
    setCreditLimit("150000");
    setStatus("Active");
    setFormError(null);
    setFormOpen(true);
  };

  const openEdit = (d: Dealer) => {
    setEditing(d);
    setBusinessName(d.businessName);
    setContactPerson(d.contactPerson);
    setPhone(d.phone);
    setEmail(d.email ?? "");
    setCity(d.city);
    setTier(d.tier);
    setCreditLimit(String(d.creditLimitInr ?? 100000));
    setStatus(d.status ?? "Active");
    setFormError(null);
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      businessName,
      contactPerson,
      phone,
      email,
      city,
      tier,
      creditLimitInr: Number(creditLimit),
      status,
    };
    const res = editing ? updateDealer(editing.id, payload) : addDealer(payload);
    if (!res.ok) {
      setFormError(res.error);
      return;
    }
    setFormOpen(false);
    setSelectedId(res.data.id);
    showToast({
      title: editing ? "Dealer updated" : "Dealer added",
      description: `${res.data.businessName} (${res.data.tier} Tier)`,
      tone: "success",
    });
  };

  const handleBrowseCatalogueAsDealer = (dealer: Dealer) => {
    setSelectedDealerId(dealer.id);
    setSelectedId(null);
    showToast({
      title: "Dealer context applied",
      description: `Catalogue now previewing ${dealer.tier} pricing for ${dealer.businessName}.`,
      tone: "info",
    });
    router.push("/commerce/catalogue");
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Dealers"
        description="Manage dental clinics, regional distributors, price tiers, and demo credit limits."
        badge="DEMO DATA"
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Dealer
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
              placeholder="Search business, contact person, city, or code..."
              className="pl-9"
              aria-label="Search dealers"
            />
          </div>
          <Select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            aria-label="Filter by tier"
          >
            <option value="all">All Price Tiers</option>
            <option value="Gold">Gold Tier</option>
            <option value="Silver">Silver Tier</option>
            <option value="Standard">Standard Tier</option>
          </Select>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </Select>
        </CardContent>
      </Card>

      {filteredDealers.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<Building2 className="h-5 w-5" />}
              title="No matching dealers"
              description="Try adjusting your filters or add a new fictional dealer account."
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
                      Code
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3">
                      Business & City
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3">
                      Contact
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3">
                      Tier
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3">
                      Status
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3 text-right">
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredDealers.map((d) => {
                    const dealerStatus = d.status ?? "Active";
                    return (
                      <tr
                        key={d.id}
                        onClick={() => setSelectedId(d.id)}
                        className="cursor-pointer hover:bg-slate-50"
                      >
                        <td className="px-4 py-3 font-mono text-xs font-medium text-slate-600">
                          {d.code}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-900">
                            {d.businessName}
                          </p>
                          <p className="text-xs text-slate-500">{d.city}</p>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          <p className="font-medium text-slate-800">
                            {d.contactPerson}
                          </p>
                          <p>{d.phone}</p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              d.tier === "Gold"
                                ? "amber"
                                : d.tier === "Silver"
                                  ? "sky"
                                  : "neutral"
                            }
                          >
                            {d.tier}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              dealerStatus === "Active" ? "emerald" : "rose"
                            }
                          >
                            {dealerStatus}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="text-xs font-medium text-sky-700">
                            View →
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

      {/* Add / Edit Dealer Dialog */}
      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? "Edit Dealer" : "Add Demo Dealer"}
        description="Use fictional business and contact details only."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
              {formError}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="dlr-biz">Business Name *</Label>
            <Input
              id="dlr-biz"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              required
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="dlr-contact">Contact Person *</Label>
              <Input
                id="dlr-contact"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dlr-phone">Phone (Fictional) *</Label>
              <Input
                id="dlr-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98111 00199"
                required
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="dlr-email">Email</Label>
              <Input
                id="dlr-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dlr-city">City</Label>
              <Input
                id="dlr-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="dlr-tier">Price Tier</Label>
              <Select
                id="dlr-tier"
                value={tier}
                onChange={(e) => setTier(e.target.value as DealerTier)}
              >
                <option value="Standard">Standard</option>
                <option value="Silver">Silver</option>
                <option value="Gold">Gold</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dlr-credit">Credit Limit (Demo INR)</Label>
              <Input
                id="dlr-credit"
                type="number"
                min={0}
                value={creditLimit}
                onChange={(e) => setCreditLimit(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dlr-status">Status</Label>
              <Select
                id="dlr-status"
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as "Active" | "Inactive")
                }
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editing ? "Save Changes" : "Create Dealer"}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Dealer Detail Drawer */}
      <Dialog
        open={selectedDealer !== null}
        onClose={() => setSelectedId(null)}
        title={selectedDealer ? selectedDealer.businessName : "Dealer Profile"}
        description={
          selectedDealer
            ? `${selectedDealer.code} · ${selectedDealer.city} · ${selectedDealer.tier} Tier`
            : undefined
        }
        variant="drawer"
      >
        {selectedDealer ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge
                variant={
                  (selectedDealer.status ?? "Active") === "Active"
                    ? "emerald"
                    : "rose"
                }
              >
                {selectedDealer.status ?? "Active"}
              </Badge>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  className="text-xs"
                  onClick={() => openEdit(selectedDealer)}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  className="text-xs"
                  onClick={() => handleBrowseCatalogueAsDealer(selectedDealer)}
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Open Catalogue
                </Button>
              </div>
            </div>

            <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
              <p>
                <span className="font-medium text-slate-800">Contact:</span>{" "}
                {selectedDealer.contactPerson}
              </p>
              <p>
                <span className="font-medium text-slate-800">Phone:</span>{" "}
                {selectedDealer.phone}
              </p>
              <p>
                <span className="font-medium text-slate-800">
                  Demo Credit Limit:
                </span>{" "}
                {formatInr(selectedDealer.creditLimitInr ?? 100000)}
              </p>
              <p>
                <span className="font-medium text-slate-800">
                  Outstanding Invoice Balance:
                </span>{" "}
                <span className="font-semibold text-rose-700">
                  {formatInr(dealerActivity.outstanding)}
                </span>
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Order History ({dealerActivity.orders.length})
              </h3>
              {dealerActivity.orders.length === 0 ? (
                <p className="text-xs text-slate-500">No orders yet.</p>
              ) : (
                <ul className="space-y-2">
                  {dealerActivity.orders.map((o) => (
                    <li
                      key={o.id}
                      className="flex items-center justify-between rounded-lg border border-slate-200 p-2.5 text-xs"
                    >
                      <div>
                        <p className="font-mono font-semibold text-slate-800">
                          {o.orderNumber}
                        </p>
                        <p className="text-slate-500">
                          {o.date} · {o.status}
                        </p>
                      </div>
                      <span className="font-semibold text-slate-900">
                        {formatInr(o.totalInr)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Quotation History ({dealerActivity.quotations.length})
              </h3>
              {dealerActivity.quotations.length === 0 ? (
                <p className="text-xs text-slate-500">No quotations yet.</p>
              ) : (
                <ul className="space-y-2">
                  {dealerActivity.quotations.map((q) => (
                    <li
                      key={q.id}
                      className="flex items-center justify-between rounded-lg border border-slate-200 p-2.5 text-xs"
                    >
                      <div>
                        <p className="font-mono font-semibold text-slate-800">
                          {q.quoteNumber}
                        </p>
                        <p className="text-slate-500">
                          {q.date} · {q.status}
                        </p>
                      </div>
                      <span className="font-semibold text-slate-900">
                        {formatInr(q.estimatedTotalInr)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : null}
      </Dialog>
    </div>
  );
}
