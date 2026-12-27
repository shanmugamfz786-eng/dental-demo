"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ClipboardList, FileText, Receipt, ShoppingBag } from "lucide-react";
import { formatInr, useCommerceData } from "@/lib/commerce-store";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/FormControls";

export default function CustomerMyAccountPage() {
  const { data, selectedDealerId, setSelectedDealerId } = useCommerceData();

  const dealer = useMemo(
    () =>
      data.dealers.find((d) => d.id === selectedDealerId) ??
      data.dealers[0] ??
      null,
    [data.dealers, selectedDealerId]
  );

  const accountSummary = useMemo(() => {
    if (!dealer) return { orders: [], invoices: [], quotations: [], balance: 0 };
    const orders = data.orders.filter((o) => o.dealerId === dealer.id);
    const invoices = data.invoices.filter((i) => i.dealerId === dealer.id);
    const quotations = data.quotations.filter((q) => q.dealerId === dealer.id);
    const balance = invoices.reduce(
      (sum, i) => sum + Math.max(0, i.totalInr - i.paidInr),
      0
    );
    return { orders, invoices, quotations, balance };
  }, [data.invoices, data.orders, data.quotations, dealer]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        title="My Dealer Account"
        description="Inspect your demo dealer tier, order history, invoices, and quotations."
        badge="Customer Portal"
        actions={
          <Select
            value={dealer?.id ?? ""}
            onChange={(e) => setSelectedDealerId(e.target.value)}
            aria-label="Select demo dealer"
            className="w-64"
          >
            {data.dealers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.businessName} ({d.tier})
              </option>
            ))}
          </Select>
        }
      />

      {dealer ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>{dealer.businessName}</CardTitle>
                <CardDescription>
                  {dealer.code} · {dealer.city}
                </CardDescription>
              </div>
              <Badge variant="sky">{dealer.tier} Tier</Badge>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-slate-600">
              <p>
                <span className="font-medium text-slate-800">Contact:</span>{" "}
                {dealer.contactPerson}
              </p>
              <p>
                <span className="font-medium text-slate-800">Phone:</span>{" "}
                {dealer.phone}
              </p>
              <p>
                <span className="font-medium text-slate-800">
                  Outstanding Balance:
                </span>{" "}
                <span className="font-semibold text-rose-700">
                  {formatInr(accountSummary.balance)}
                </span>
              </p>
              <Link
                href="/commerce/catalogue"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-800"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Shop with {dealer.tier} pricing →
              </Link>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <ClipboardList className="h-4 w-4 text-sky-600" />
                  Recent Orders ({accountSummary.orders.length})
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {accountSummary.orders.length === 0 ? (
                <p className="text-xs text-slate-500">No orders yet.</p>
              ) : (
                <ul className="divide-y divide-slate-100 text-xs">
                  {accountSummary.orders.map((o) => (
                    <li
                      key={o.id}
                      className="flex items-center justify-between py-2.5"
                    >
                      <div>
                        <p className="font-mono font-semibold text-slate-800">
                          {o.orderNumber}
                        </p>
                        <p className="text-slate-500">{o.date}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-slate-900">
                          {formatInr(o.totalInr)}
                        </p>
                        <Badge variant="sky">{o.status}</Badge>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="h-4 w-4 text-sky-600" />
                  Invoices ({accountSummary.invoices.length})
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {accountSummary.invoices.length === 0 ? (
                <p className="text-xs text-slate-500">No invoices yet.</p>
              ) : (
                <ul className="divide-y divide-slate-100 text-xs">
                  {accountSummary.invoices.map((i) => (
                    <li
                      key={i.id}
                      className="flex items-center justify-between py-2.5"
                    >
                      <div>
                        <p className="font-mono font-semibold text-slate-800">
                          {i.invoiceNumber}
                        </p>
                        <p className="text-slate-500">{i.date}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-slate-900">
                          {formatInr(i.totalInr)}
                        </p>
                        <Badge
                          variant={
                            i.status === "Paid"
                              ? "emerald"
                              : i.status === "Partial"
                                ? "amber"
                                : "rose"
                          }
                        >
                          {i.status}
                        </Badge>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-sky-600" />
                  Quotations ({accountSummary.quotations.length})
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {accountSummary.quotations.length === 0 ? (
                <p className="text-xs text-slate-500">No quotations yet.</p>
              ) : (
                <ul className="divide-y divide-slate-100 text-xs">
                  {accountSummary.quotations.map((q) => (
                    <li
                      key={q.id}
                      className="flex items-center justify-between py-2.5"
                    >
                      <div>
                        <p className="font-mono font-semibold text-slate-800">
                          {q.quoteNumber}
                        </p>
                        <p className="text-slate-500">{q.date}</p>
                      </div>
                      <Badge variant="neutral">{q.status}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
