"use client";

import { useMemo, useState } from "react";
import { CalendarDays, CreditCard, Stethoscope } from "lucide-react";
import { formatInr, useClinicData } from "@/lib/clinic-store";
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

type AccountTab = "all" | "appointments" | "treatments" | "billing";

export default function CustomerMyAccountPage() {
  const { data } = useClinicData();
  const [patientId, setPatientId] = useState(data.patients[0]?.id ?? "");
  const [activeTab, setActiveTab] = useState<AccountTab>("all");

  const patient = useMemo(
    () => data.patients.find((p) => p.id === patientId) ?? null,
    [data.patients, patientId]
  );

  const dentistMap = useMemo(
    () => new Map(data.dentists.map((d) => [d.id, d])),
    [data.dentists]
  );

  const myHistory = useMemo(() => {
    const appointments = data.appointments
      .filter((a) => a.patientId === patientId)
      .sort((a, b) => b.date.localeCompare(a.date));
    const treatments = data.treatments
      .filter((t) => t.patientId === patientId)
      .sort((a, b) => b.date.localeCompare(a.date));
    const invoices = data.invoices
      .filter((i) => i.patientId === patientId)
      .sort((a, b) => b.date.localeCompare(a.date));
    return { appointments, treatments, invoices };
  }, [data.appointments, data.invoices, data.treatments, patientId]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        title="My Account"
        description="View your fictional patient profile, appointments, treatment history, and billing history."
        badge="Customer Portal"
        actions={
          <Select
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
            aria-label="Select demo patient account"
            className="w-full sm:w-64"
          >
            {data.patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.code})
              </option>
            ))}
          </Select>
        }
      />

      {/* Section Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "all", label: "All Overview" },
            { id: "appointments", label: "My Appointments" },
            { id: "treatments", label: "Treatment History" },
            { id: "billing", label: "Bills / Billing History" },
          ] as Array<{ id: AccountTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[38px] rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              activeTab === tab.id
                ? "border-teal-600 bg-teal-600 text-white"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {patient ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>{patient.name}</CardTitle>
                <CardDescription>{patient.code} · Fictional Profile</CardDescription>
              </div>
              <Badge variant="amber">DEMO DATA</Badge>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-slate-600">
              <p>
                <span className="font-medium text-slate-800">Phone:</span>{" "}
                {patient.phone}
              </p>
              <p>
                <span className="font-medium text-slate-800">Email:</span>{" "}
                {patient.email}
              </p>
              <p>
                <span className="font-medium text-slate-800">Last Visit:</span>{" "}
                {patient.lastVisitDate}
              </p>
            </CardContent>
          </Card>

          {(activeTab === "all" || activeTab === "appointments") ? (
            <Card className="lg:col-span-2">
              <CardHeader>
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-teal-600" />
                    My Appointments ({myHistory.appointments.length})
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {myHistory.appointments.length === 0 ? (
                  <p className="text-xs text-slate-500">No visits recorded.</p>
                ) : (
                  <ul className="divide-y divide-slate-100 text-xs">
                    {myHistory.appointments.map((apt) => (
                      <li
                        key={apt.id}
                        className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                      >
                        <div>
                          <p className="font-semibold text-slate-900">
                            {apt.date} · {apt.time} — {apt.reason}
                          </p>
                          <p className="text-slate-500">
                            {dentistMap.get(apt.dentistId)?.name}
                          </p>
                        </div>
                        <Badge variant="teal">{apt.status}</Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          ) : null}

          {(activeTab === "all" || activeTab === "treatments") ? (
            <Card className="lg:col-span-2">
              <CardHeader>
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Stethoscope className="h-4 w-4 text-teal-600" />
                    Treatment History ({myHistory.treatments.length})
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {myHistory.treatments.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No treatments recorded.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100 text-xs">
                    {myHistory.treatments.map((trt) => (
                      <li
                        key={trt.id}
                        className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                      >
                        <div>
                          <p className="font-semibold text-slate-900">
                            {trt.procedure} (Tooth {trt.toothNumber})
                          </p>
                          <p className="text-slate-500">{trt.date}</p>
                        </div>
                        <Badge variant="neutral">{trt.status}</Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          ) : null}

          {(activeTab === "all" || activeTab === "billing") ? (
            <Card>
              <CardHeader>
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-teal-600" />
                    Bills / Billing History
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {myHistory.invoices.length === 0 ? (
                  <p className="text-xs text-slate-500">No demo invoices yet.</p>
                ) : (
                  <ul className="divide-y divide-slate-100 text-xs">
                    {myHistory.invoices.map((inv) => (
                      <li
                        key={inv.id}
                        className="flex items-center justify-between py-2.5"
                      >
                        <div>
                          <p className="font-mono font-semibold text-slate-800">
                            {inv.invoiceNumber}
                          </p>
                          <p className="text-slate-500">{inv.date}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-slate-900">
                            {formatInr(inv.totalInr)}
                          </p>
                          <Badge
                            variant={
                              inv.status === "Paid"
                                ? "emerald"
                                : inv.status === "Partial"
                                  ? "amber"
                                  : "rose"
                            }
                          >
                            {inv.status}
                          </Badge>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
