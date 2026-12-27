"use client";

import { useMemo, useState } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import { formatInr, useClinicData } from "@/lib/clinic-store";
import type { AppointmentStatus, TreatmentStatus } from "@/lib/clinic-types";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  MetricCard,
} from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button, Input, Label } from "@/components/ui/FormControls";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";

function escapeCsv(val: string | number): string {
  const s = String(val);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const lines = [
    headers.map(escapeCsv).join(","),
    ...rows.map((r) => r.map(escapeCsv).join(",")),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ReportsView() {
  const { data } = useClinicData();
  const { showToast } = useToast();

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const inRange = (iso: string) => {
    if (startDate && iso < startDate) return false;
    if (endDate && iso > endDate) return false;
    return true;
  };

  const patientMap = useMemo(
    () => new Map(data.patients.map((p) => [p.id, p])),
    [data.patients]
  );
  const dentistMap = useMemo(
    () => new Map(data.dentists.map((d) => [d.id, d])),
    [data.dentists]
  );
  const categoryMap = useMemo(
    () => new Map(data.treatmentCategories.map((c) => [c.id, c])),
    [data.treatmentCategories]
  );

  const filteredAppointments = useMemo(
    () => data.appointments.filter((a) => inRange(a.date)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data.appointments, startDate, endDate]
  );

  const filteredInvoices = useMemo(
    () => data.invoices.filter((i) => inRange(i.date)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data.invoices, startDate, endDate]
  );

  const filteredTreatments = useMemo(
    () => data.treatments.filter((t) => inRange(t.date)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data.treatments, startDate, endDate]
  );

  const filteredPatients = useMemo(
    () => data.patients.filter((p) => inRange(p.registeredDate)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data.patients, startDate, endDate]
  );

  const appointmentByStatus = useMemo(() => {
    const statuses: AppointmentStatus[] = [
      "Scheduled",
      "Confirmed",
      "Checked In",
      "Completed",
      "Cancelled",
      "No-show",
    ];
    const total = filteredAppointments.length || 1;
    return statuses.map((st) => {
      const count = filteredAppointments.filter((a) => a.status === st).length;
      return {
        status: st,
        count,
        pct: Math.round((count / total) * 100),
      };
    });
  }, [filteredAppointments]);

  const patientRegistrationsByMonth = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of filteredPatients) {
      const key = p.registeredDate.slice(0, 7);
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filteredPatients]);

  const financialSummary = useMemo(() => {
    const billed = filteredInvoices.reduce((s, i) => s + i.totalInr, 0);
    const collected = filteredInvoices.reduce((s, i) => s + i.paidInr, 0);
    const outstanding = Math.max(0, billed - collected);
    return { billed, collected, outstanding };
  }, [filteredInvoices]);

  const treatmentsByCategory = useMemo(() => {
    const map = new Map<string, { name: string; count: number }>();
    for (const trt of filteredTreatments) {
      const cat = categoryMap.get(trt.categoryId);
      const name = cat?.name ?? "Other";
      const prev = map.get(name) ?? { name, count: 0 };
      map.set(name, { name, count: prev.count + 1 });
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [categoryMap, filteredTreatments]);

  const treatmentsByStatus = useMemo(() => {
    const statuses: TreatmentStatus[] = ["Planned", "In Progress", "Completed"];
    return statuses.map((st) => ({
      status: st,
      count: filteredTreatments.filter((t) => t.status === st).length,
    }));
  }, [filteredTreatments]);

  const lowStockItems = useMemo(
    () => data.inventory.filter((i) => i.stock <= i.reorderLevel),
    [data.inventory]
  );

  const handleExportAppointments = () => {
    downloadCsv(
      "dentflow-clinic-appointments-demo.csv",
      ["ID", "Date", "Time", "Patient", "Dentist", "Type", "Reason", "Status"],
      filteredAppointments.map((a) => [
        a.id,
        a.date,
        a.time,
        patientMap.get(a.patientId)?.name ?? a.patientId,
        dentistMap.get(a.dentistId)?.name ?? a.dentistId,
        a.appointmentType,
        a.reason,
        a.status,
      ])
    );
    showToast({ title: "Exported appointments CSV", tone: "success" });
  };

  const handleExportInvoices = () => {
    downloadCsv(
      "dentflow-clinic-invoices-demo.csv",
      ["Invoice #", "Date", "Patient", "Total (INR)", "Paid (INR)", "Balance (INR)", "Status"],
      filteredInvoices.map((i) => [
        i.invoiceNumber,
        i.date,
        patientMap.get(i.patientId)?.name ?? i.patientId,
        i.totalInr,
        i.paidInr,
        Math.max(0, i.totalInr - i.paidInr),
        i.status,
      ])
    );
    showToast({ title: "Exported invoices CSV", tone: "success" });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Operational Reports"
        description="Data-driven summaries derived directly from BrightSmile Dental Care demo records."
        badge="DEMO DATA"
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={handleExportAppointments}>
              <Download className="h-4 w-4" />
              Appointments CSV
            </Button>
            <Button variant="secondary" onClick={handleExportInvoices}>
              <Download className="h-4 w-4" />
              Invoices CSV
            </Button>
          </div>
        }
      />

      {/* Date Range Filter */}
      <Card>
        <CardContent className="flex flex-wrap items-end gap-4">
          <div className="space-y-1">
            <Label htmlFor="rep-start">From Date</Label>
            <Input
              id="rep-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="rep-end">To Date</Label>
            <Input
              id="rep-end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          {(startDate || endDate) ? (
            <Button
              variant="ghost"
              onClick={() => {
                setStartDate("");
                setEndDate("");
              }}
            >
              Clear Date Filter
            </Button>
          ) : null}
        </CardContent>
      </Card>

      {/* Financial Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard
          label="Total Billed (Period)"
          value={formatInr(financialSummary.billed)}
          hint={`${filteredInvoices.length} demo invoices`}
          icon={<FileSpreadsheet className="h-5 w-5" />}
        />
        <MetricCard
          label="Collected (Period)"
          value={formatInr(financialSummary.collected)}
          hint="Recorded demo payments"
          icon={<FileSpreadsheet className="h-5 w-5" />}
        />
        <MetricCard
          label="Outstanding Balance"
          value={formatInr(financialSummary.outstanding)}
          hint="Unpaid & partial balances"
          icon={<FileSpreadsheet className="h-5 w-5" />}
        />
      </div>

      {/* Appointments & Registrations */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Appointments by Status</CardTitle>
              <CardDescription>
                {filteredAppointments.length} total appointments in range
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {filteredAppointments.length === 0 ? (
              <EmptyState
                icon={<FileSpreadsheet className="h-5 w-5" />}
                title="No appointments in selected range"
                description="Widen the date range to view status breakdown."
              />
            ) : (
              appointmentByStatus.map((row) => (
                <div key={row.status} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-700">
                      {row.status}
                    </span>
                    <span className="text-slate-500">
                      {row.count} ({row.pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-teal-600"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Patient Registrations Over Time</CardTitle>
              <CardDescription>
                {filteredPatients.length} fictional patients registered in range
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {patientRegistrationsByMonth.length === 0 ? (
              <EmptyState
                icon={<FileSpreadsheet className="h-5 w-5" />}
                title="No registrations in range"
                description="Adjust the date filter to view monthly registrations."
              />
            ) : (
              <ul className="divide-y divide-slate-100 text-xs">
                {patientRegistrationsByMonth.map(([month, count]) => (
                  <li
                    key={month}
                    className="flex items-center justify-between py-2.5"
                  >
                    <span className="font-mono font-medium text-slate-700">
                      {month}
                    </span>
                    <Badge variant="teal">{count} patients</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Treatments & Inventory Low-Stock */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Treatments by Category & Status</CardTitle>
              <CardDescription>
                {filteredTreatments.length} demo treatment records
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {treatmentsByStatus.map((s) => (
                <Badge key={s.status} variant="neutral">
                  {s.status}: {s.count}
                </Badge>
              ))}
            </div>
            {treatmentsByCategory.length === 0 ? (
              <p className="text-xs text-slate-500">
                No treatment records in selected date range.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 text-xs">
                {treatmentsByCategory.map((c) => (
                  <li
                    key={c.name}
                    className="flex items-center justify-between py-2"
                  >
                    <span className="font-medium text-slate-800">{c.name}</span>
                    <span className="font-semibold text-slate-900">
                      {c.count}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Inventory Low-Stock Summary</CardTitle>
              <CardDescription>
                Items currently at or below reorder threshold
              </CardDescription>
            </div>
            <Badge variant={lowStockItems.length > 0 ? "amber" : "emerald"}>
              {lowStockItems.length} Alerts
            </Badge>
          </CardHeader>
          <CardContent>
            {lowStockItems.length === 0 ? (
              <p className="text-xs text-slate-500">
                All clinic consumables are above reorder levels.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 text-xs">
                {lowStockItems.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between py-2.5"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{item.name}</p>
                      <p className="text-slate-500">
                        {item.sku} · Reorder at {item.reorderLevel}
                      </p>
                    </div>
                    <Badge variant="amber">
                      {item.stock} {item.unit}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
