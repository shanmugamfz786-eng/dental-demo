"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  CreditCard,
  IndianRupee,
  Users,
} from "lucide-react";
import { CLINIC_BRAND } from "@/lib/clinic-navigation";
import { formatInr, useClinicData } from "@/lib/clinic-store";
import type { AppointmentStatus } from "@/lib/clinic-types";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Select } from "@/components/ui/FormControls";
import { EmptyState } from "@/components/ui/EmptyState";

type PeriodFilter = "today" | "week" | "month" | "all";

const STATUS_BADGE: Record<AppointmentStatus, BadgeVariant> = {
  Scheduled: "blue",
  Confirmed: "teal",
  "Checked In": "amber",
  Completed: "emerald",
  Cancelled: "rose",
  "No-show": "neutral",
};

const STATUS_BAR_COLOR: Record<AppointmentStatus, string> = {
  Scheduled: "bg-sky-500",
  Confirmed: "bg-teal-600",
  "Checked In": "bg-amber-500",
  Completed: "bg-emerald-600",
  Cancelled: "bg-rose-500",
  "No-show": "bg-slate-400",
};

function isInPeriod(isoDate: string, period: PeriodFilter, todayIso: string): boolean {
  if (period === "all") return true;
  if (period === "today") return isoDate === todayIso;
  if (period === "month") return isoDate.slice(0, 7) === todayIso.slice(0, 7);

  // week: within +/- 6 days of today
  const target = new Date(`${isoDate}T00:00:00`);
  const today = new Date(`${todayIso}T00:00:00`);
  const diffDays = Math.abs(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );
  return diffDays <= 6;
}

export function DashboardView() {
  const router = useRouter();
  const { data, todayIso } = useClinicData();
  const [period, setPeriod] = useState<PeriodFilter>("month");

  const patientMap = useMemo(
    () => new Map(data.patients.map((p) => [p.id, p])),
    [data.patients]
  );
  const dentistMap = useMemo(
    () => new Map(data.dentists.map((d) => [d.id, d])),
    [data.dentists]
  );

  const periodAppointments = useMemo(
    () => data.appointments.filter((a) => isInPeriod(a.date, period, todayIso)),
    [data.appointments, period, todayIso]
  );

  const periodInvoices = useMemo(
    () => data.invoices.filter((inv) => isInPeriod(inv.date, period, todayIso)),
    [data.invoices, period, todayIso]
  );

  const todaysAppointments = useMemo(
    () =>
      data.appointments
        .filter((a) => a.date === todayIso)
        .sort((a, b) => a.time.localeCompare(b.time)),
    [data.appointments, todayIso]
  );

  const pendingAppointmentsCount = useMemo(
    () =>
      periodAppointments.filter(
        (a) => a.status === "Scheduled" || a.status === "Confirmed"
      ).length,
    [periodAppointments]
  );

  const thisMonthCollections = useMemo(() => {
    const monthPrefix = todayIso.slice(0, 7);
    const targetInvoices =
      period === "all" || period === "today" || period === "week"
        ? periodInvoices
        : data.invoices.filter((inv) => inv.date.startsWith(monthPrefix));
    return targetInvoices.reduce((sum, inv) => sum + inv.paidInr, 0);
  }, [data.invoices, period, periodInvoices, todayIso]);

  const outstandingBalance = useMemo(
    () =>
      data.invoices.reduce(
        (sum, inv) => sum + Math.max(0, inv.totalInr - inv.paidInr),
        0
      ),
    [data.invoices]
  );

  const lowStockItems = useMemo(
    () => data.inventory.filter((item) => item.stock <= item.reorderLevel),
    [data.inventory]
  );

  const statusSummary = useMemo(() => {
    const counts: Record<AppointmentStatus, number> = {
      Scheduled: 0,
      Confirmed: 0,
      "Checked In": 0,
      Completed: 0,
      Cancelled: 0,
      "No-show": 0,
    };
    for (const apt of periodAppointments) {
      counts[apt.status] += 1;
    }
    const total = periodAppointments.length || 1;
    return (Object.keys(counts) as AppointmentStatus[]).map((status) => ({
      status,
      count: counts[status],
      pct: Math.round((counts[status] / total) * 100),
    }));
  }, [periodAppointments]);

  const monthlyCollections = useMemo(() => {
    const buckets = new Map<string, { label: string; total: number }>();
    const [yearStr, monthStr] = todayIso.split("-");
    const baseYear = Number(yearStr) || 2026;
    const baseMonth = (Number(monthStr) || 12) - 1;
    for (let i = 3; i >= 0; i -= 1) {
      const d = new Date(baseYear, baseMonth - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString("en-IN", { month: "short" });
      buckets.set(key, { label, total: 0 });
    }
    for (const inv of data.invoices) {
      const key = inv.date.slice(0, 7);
      const bucket = buckets.get(key);
      if (bucket) {
        bucket.total += inv.paidInr;
      }
    }
    const list = Array.from(buckets.entries()).map(([key, val]) => ({
      key,
      ...val,
    }));
    const maxTotal = Math.max(...list.map((m) => m.total), 1);
    return list.map((m) => ({
      ...m,
      heightPct: Math.max(8, Math.round((m.total / maxTotal) * 100)),
    }));
  }, [data.invoices, todayIso]);

  const recentActivity = useMemo(
    () =>
      [...data.treatments]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 5),
    [data.treatments]
  );

  const periodLabel =
    period === "today"
      ? "Today"
      : period === "week"
        ? "This Week"
        : period === "month"
          ? "This Month"
          : "All Demo Data";

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title={`${CLINIC_BRAND.clinicName} Dashboard`}
        description="Live operational snapshot derived from seeded fictional clinic records."
        badge="DEMO DATA"
        actions={
          <div className="flex items-center gap-2">
            <label htmlFor="clinic-period-select" className="text-xs font-medium text-slate-600">
              Period:
            </label>
            <Select
              id="clinic-period-select"
              value={period}
              onChange={(e) => setPeriod(e.target.value as PeriodFilter)}
              className="w-40"
            >
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="all">All Demo Data</option>
            </Select>
          </div>
        }
      />

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/clinic/admin/appointments?date=today"
          className="group rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-teal-300 hover:shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Today&apos;s Appointments
              </p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">
                {todaysAppointments.length}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <CalendarCheck className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>Scheduled for {todayIso}</span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-teal-600" />
          </p>
        </Link>

        <Link
          href="/clinic/admin/patients"
          className="group rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-teal-300 hover:shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Total Patients
              </p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">
                {data.patients.length}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>{data.dentists.length} active clinicians</span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-teal-600" />
          </p>
        </Link>

        <Link
          href="/clinic/admin/appointments?status=pending"
          className="group rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-teal-300 hover:shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Pending Appointments
              </p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">
                {pendingAppointmentsCount}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
              <CalendarClock className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>Scheduled or confirmed ({periodLabel})</span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-teal-600" />
          </p>
        </Link>

        <Link
          href="/clinic/admin/billing?status=Paid"
          className="group rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-teal-300 hover:shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Monthly Revenue ({periodLabel})
              </p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">
                {formatInr(thisMonthCollections)}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <IndianRupee className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>Derived from recorded invoice payments</span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-teal-600" />
          </p>
        </Link>

        <Link
          href="/clinic/admin/billing?status=Pending"
          className="group rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-teal-300 hover:shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Pending Payments
              </p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">
                {formatInr(outstandingBalance)}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-50 text-rose-700">
              <CreditCard className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>Open & partial clinic invoices</span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-teal-600" />
          </p>
        </Link>

        <Link
          href="/clinic/admin/inventory?filter=low-stock"
          className="group rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-teal-300 hover:shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Low-Stock Items
              </p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">
                {lowStockItems.length}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>At or below reorder threshold</span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-teal-600" />
          </p>
        </Link>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Today's Appointment Schedule */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Today&apos;s Appointment Schedule</CardTitle>
              <CardDescription>
                Chair bookings for {todayIso} at {CLINIC_BRAND.clinicName}
              </CardDescription>
            </div>
            <Link
              href="/clinic/admin/appointments?date=today"
              className="text-xs font-medium text-teal-700 hover:text-teal-800"
            >
              View all appointments →
            </Link>
          </CardHeader>
          <CardContent>
            {todaysAppointments.length === 0 ? (
              <EmptyState
                icon={<CalendarCheck className="h-5 w-5" />}
                title="No appointments scheduled today"
                description="Today's chair schedule is clear."
              />
            ) : (
              <>
              <div className="divide-y divide-slate-100 md:hidden">
                {todaysAppointments.map((apt) => {
                  const patient = patientMap.get(apt.patientId);
                  const dentist = dentistMap.get(apt.dentistId);
                  return (
                    <button
                      key={apt.id}
                      type="button"
                      onClick={() =>
                        router.push(`/clinic/admin/appointments?highlight=${apt.id}`)
                      }
                      className="flex w-full flex-col gap-1 py-3 text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-slate-900">
                          {patient?.name ?? "Unknown Patient"}
                        </span>
                        <Badge variant={STATUS_BADGE[apt.status]}>
                          {apt.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500">
                        {apt.time} · {dentist?.name ?? "Assigned Dentist"}
                      </p>
                      <p className="text-xs text-slate-600">{apt.reason}</p>
                    </button>
                  );
                })}
              </div>
              <div className="hidden overflow-x-auto rounded-lg border border-slate-200 md:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="border-b border-slate-200 px-4 py-2.5">
                        Time
                      </th>
                      <th className="border-b border-slate-200 px-4 py-2.5">
                        Patient
                      </th>
                      <th className="border-b border-slate-200 px-4 py-2.5">
                        Dentist
                      </th>
                      <th className="border-b border-slate-200 px-4 py-2.5">
                        Reason
                      </th>
                      <th className="border-b border-slate-200 px-4 py-2.5">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {todaysAppointments.map((apt) => {
                      const patient = patientMap.get(apt.patientId);
                      const dentist = dentistMap.get(apt.dentistId);
                      return (
                        <tr
                          key={apt.id}
                          onClick={() =>
                            router.push(`/clinic/admin/appointments?highlight=${apt.id}`)
                          }
                          className="cursor-pointer transition-colors hover:bg-slate-50"
                        >
                          <td className="px-4 py-3 font-mono text-xs font-medium text-slate-700">
                            {apt.time}
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-900">
                            {patient?.name ?? "Unknown Patient"}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {dentist?.name ?? "Assigned Dentist"}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {apt.reason}
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant={STATUS_BADGE[apt.status]}>
                              {apt.status}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Appointment Status Summary */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Appointment Status Summary</CardTitle>
              <CardDescription>{periodLabel} breakdown</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {periodAppointments.length === 0 ? (
              <EmptyState
                icon={<CalendarClock className="h-5 w-5" />}
                title="No appointments in period"
                description="Select a wider date range to view status distribution."
              />
            ) : (
              statusSummary.map((item) => (
                <div key={item.status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">
                      {item.status}
                    </span>
                    <span className="text-slate-500">
                      {item.count} ({item.pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${STATUS_BAR_COLOR[item.status]}`}
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Monthly Collections Chart + Recent Patient Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Monthly Collections</CardTitle>
              <CardDescription>
                Paid invoice totals over the last 4 months
              </CardDescription>
            </div>
            <Link
              href="/clinic/admin/billing"
              className="text-xs font-medium text-teal-700 hover:text-teal-800"
            >
              Billing →
            </Link>
          </CardHeader>
          <CardContent>
            <div className="flex h-48 items-end justify-between gap-4 pt-4">
              {monthlyCollections.map((month) => (
                <div
                  key={month.key}
                  className="flex flex-1 flex-col items-center gap-2"
                >
                  <span className="text-xs font-medium text-slate-700">
                    {formatInr(month.total)}
                  </span>
                  <div className="flex h-32 w-full max-w-16 items-end rounded-lg bg-slate-100 p-1">
                    <div
                      className="w-full rounded-md bg-teal-600 transition-all"
                      style={{ height: `${month.heightPct}%` }}
                      title={`${month.label}: ${formatInr(month.total)}`}
                    />
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    {month.label}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Recent Activities</CardTitle>
              <CardDescription>
                Latest clinical procedures & treatment updates
              </CardDescription>
            </div>
            <Link
              href="/clinic/admin/patients"
              className="text-xs font-medium text-teal-700 hover:text-teal-800"
            >
              Patients →
            </Link>
          </CardHeader>
          <CardContent>
            {recentActivity.length === 0 ? (
              <EmptyState
                icon={<Users className="h-5 w-5" />}
                title="No recent activity"
                description="Patient treatment activity will appear here."
              />
            ) : (
              <ul className="divide-y divide-slate-100">
                {recentActivity.map((trt) => {
                  const patient = patientMap.get(trt.patientId);
                  const dentist = dentistMap.get(trt.dentistId);
                  return (
                    <li key={trt.id}>
                      <Link
                        href={`/patients?patientId=${trt.patientId}`}
                        className="flex items-start justify-between gap-3 py-3 transition-colors hover:bg-slate-50/80"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-900">
                            {patient?.name ?? "Unknown Patient"} ·{" "}
                            <span className="font-normal text-slate-600">
                              {trt.procedure}
                            </span>
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {dentist?.name ?? "Clinician"} · Tooth{" "}
                            {trt.toothNumber} · {trt.date}
                          </p>
                        </div>
                        <Badge
                          variant={
                            trt.status === "Completed"
                              ? "emerald"
                              : trt.status === "In Progress"
                                ? "teal"
                                : "blue"
                          }
                        >
                          {trt.status}
                        </Badge>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Guided Sales Walkthrough & Benefits */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>5–10 Minute Demo Walkthrough</CardTitle>
              <CardDescription>
                Suggested client presentation flow using fictional sample data
              </CardDescription>
            </div>
            <Badge variant="teal">Walkthrough Guide</Badge>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { step: "1. Today's Dashboard", href: "/clinic/admin/dashboard", note: "Appointments & low-stock alerts" },
                { step: "2. Book / Confirm Visit", href: "/clinic/admin/appointments", note: "Create & check in a visit" },
                { step: "3. Patient Profile", href: "/clinic/admin/patients", note: "View timeline & billing" },
                { step: "4. Dental Chart", href: "/clinic/admin/treatments", note: "FDI tooth selection & notes" },
                { step: "5. Billing & Payment", href: "/clinic/admin/billing", note: "Create invoice & record payment" },
                { step: "6. Inventory & Reports", href: "/clinic/admin/reports", note: "Stock alerts & CSV exports" },
              ].map((item) => (
                <Link
                  key={item.step}
                  href={item.href}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 transition-colors hover:border-teal-300 hover:bg-white"
                >
                  <p className="text-xs font-semibold text-slate-900">
                    {item.step}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">{item.note}</p>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>How DentFlow Clinic Helps</CardTitle>
              <CardDescription>Workflow organization overview</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs leading-relaxed text-slate-600">
            <p>
              • <strong>Helps organize</strong> daily chair schedules, patient
              histories, and tooth-level treatment notes in one place.
            </p>
            <p>
              • <strong>Can reduce manual coordination</strong> between front-desk
              bookings, clinical notes, and billing follow-ups.
            </p>
            <p>
              • <strong>Improves visibility</strong> into pending balances and
              low-stock dental consumables.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
