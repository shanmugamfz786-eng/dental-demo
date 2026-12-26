"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Info,
  Plus,
  RotateCcw,
  Stethoscope,
} from "lucide-react";
import { formatInr, useClinicData } from "@/lib/clinic-store";
import type { TreatmentRecord, TreatmentStatus } from "@/lib/clinic-types";
import {
  ALL_FDI_TEETH,
  LOWER_LEFT_TEETH,
  LOWER_RIGHT_TEETH,
  UPPER_LEFT_TEETH,
  UPPER_RIGHT_TEETH,
  getFdiToothName,
  type FdiTooth,
} from "@/lib/fdi-teeth";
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

const STATUS_BADGE: Record<TreatmentStatus, BadgeVariant> = {
  Planned: "blue",
  "In Progress": "amber",
  Completed: "emerald",
};

function getToothColorClass(
  status: TreatmentStatus | null,
  selected: boolean
): string {
  const ring = selected ? "ring-2 ring-teal-600 ring-offset-2" : "";
  if (status === "In Progress") {
    return `border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 ${ring}`;
  }
  if (status === "Planned") {
    return `border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100 ${ring}`;
  }
  if (status === "Completed") {
    return `border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 ${ring}`;
  }
  return `border-slate-200 bg-white text-slate-700 hover:border-teal-300 hover:bg-slate-50 ${ring}`;
}

export function TreatmentsView() {
  const searchParams = useSearchParams();
  const initialPatientId = searchParams.get("patientId");

  const {
    data,
    todayIso,
    addTreatmentRecord,
    updateTreatmentStatus,
  } = useClinicData();
  const { showToast } = useToast();

  const [patientId, setPatientId] = useState<string>(
    initialPatientId || data.patients[0]?.id || ""
  );
  const [selectedTooth, setSelectedTooth] = useState<string | null>(null);

  // Add treatment form state
  const [categoryId, setCategoryId] = useState<string>(
    data.treatmentCategories[0]?.id || ""
  );
  const [dentistId, setDentistId] = useState<string>(
    data.dentists[0]?.id || ""
  );
  const [appointmentId, setAppointmentId] = useState<string>("");
  const [procedure, setProcedure] = useState("");
  const [date, setDate] = useState(todayIso);
  const [status, setStatus] = useState<TreatmentStatus>("Planned");
  const [feeInr, setFeeInr] = useState("2200");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const selectedPatient = useMemo(
    () => data.patients.find((p) => p.id === patientId) ?? null,
    [data.patients, patientId]
  );

  const dentistMap = useMemo(
    () => new Map(data.dentists.map((d) => [d.id, d])),
    [data.dentists]
  );

  const patientTreatments = useMemo(
    () =>
      data.treatments
        .filter((t) => t.patientId === patientId)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [data.treatments, patientId]
  );

  const patientAppointments = useMemo(
    () =>
      data.appointments
        .filter((a) => a.patientId === patientId)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [data.appointments, patientId]
  );

  // Determine highest-priority status per FDI tooth for visual indicator
  const toothStatusMap = useMemo(() => {
    const map = new Map<string, TreatmentStatus>();
    for (const trt of patientTreatments) {
      const existing = map.get(trt.toothNumber);
      if (trt.status === "In Progress") {
        map.set(trt.toothNumber, "In Progress");
      } else if (trt.status === "Planned" && existing !== "In Progress") {
        map.set(trt.toothNumber, "Planned");
      } else if (!existing) {
        map.set(trt.toothNumber, trt.status);
      }
    }
    return map;
  }, [patientTreatments]);

  const toothTreatments = useMemo(() => {
    if (!selectedTooth) return patientTreatments;
    return patientTreatments.filter((t) => t.toothNumber === selectedTooth);
  }, [patientTreatments, selectedTooth]);

  const handleCategoryChange = (nextCatId: string) => {
    setCategoryId(nextCatId);
    const cat = data.treatmentCategories.find((c) => c.id === nextCatId);
    if (cat) {
      setFeeInr(String(cat.defaultFeeInr));
    }
  };

  const handleAddTreatment = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addTreatmentRecord({
      patientId,
      dentistId,
      categoryId,
      appointmentId: appointmentId || undefined,
      toothNumber: selectedTooth || "Full Arch",
      procedure,
      date,
      status,
      feeInr: Number(feeInr) || 0,
      notes,
    });

    if (!res.ok) {
      setFormError(res.error);
      return;
    }

    setFormError(null);
    setProcedure("");
    setNotes("");
    showToast({
      title: "Demo treatment recorded",
      description: `${res.data.procedure} added for Tooth ${res.data.toothNumber}.`,
      tone: "success",
    });
  };

  const renderToothButton = (tooth: FdiTooth) => {
    const toothStatus = toothStatusMap.get(tooth.number) ?? null;
    const isSelected = selectedTooth === tooth.number;
    return (
      <button
        key={tooth.number}
        type="button"
        onClick={() =>
          setSelectedTooth((prev) =>
            prev === tooth.number ? null : tooth.number
          )
        }
        aria-pressed={isSelected}
        aria-label={`FDI Tooth ${tooth.number}: ${tooth.name}${
          toothStatus ? ` (${toothStatus})` : ""
        }`}
        title={`FDI ${tooth.number} · ${tooth.name}`}
        className={`flex h-12 w-9 flex-col items-center justify-center rounded-lg border text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 sm:h-14 sm:w-10 ${getToothColorClass(
          toothStatus,
          isSelected
        )}`}
      >
        <span className="font-mono">{tooth.number}</span>
        {toothStatus ? (
          <span
            aria-hidden="true"
            className={`mt-1 h-1.5 w-1.5 rounded-full ${
              toothStatus === "In Progress"
                ? "bg-amber-600"
                : toothStatus === "Planned"
                  ? "bg-sky-600"
                  : "bg-emerald-600"
            }`}
          />
        ) : null}
      </button>
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Dental Chart (FDI Odontogram Demo)"
        description="Illustrative tooth-level treatment records using FDI permanent tooth numbering."
        badge="DEMO DATA"
        actions={
          <div className="flex items-center gap-2">
            <label
              htmlFor="chart-patient-select"
              className="text-xs font-medium text-slate-600"
            >
              Patient:
            </label>
            <Select
              id="chart-patient-select"
              value={patientId}
              onChange={(e) => {
                setPatientId(e.target.value);
                setSelectedTooth(null);
              }}
              className="w-56"
            >
              {data.patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.code})
                </option>
              ))}
            </Select>
          </div>
        }
      />

      {/* Clinical Boundary Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <p>
          <strong>UI Demonstration Only:</strong> This odontogram displays
          fictional sample clinical notes for workflow walkthroughs. It is not a
          diagnostic tool and does not generate clinical recommendations or
          prescriptions.
        </p>
      </div>

      {/* Interactive FDI Odontogram (Tablet/Desktop) */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>
              Adult Permanent Dentition (FDI Notation) —{" "}
              {selectedPatient?.name ?? "Patient"}
            </CardTitle>
            <CardDescription>
              Select any tooth to inspect or add illustrative treatment notes.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="blue">Planned</Badge>
            <Badge variant="amber">In Progress</Badge>
            <Badge variant="emerald">Completed</Badge>
            {selectedTooth ? (
              <Button
                variant="ghost"
                className="px-2.5 py-1 text-xs"
                onClick={() => setSelectedTooth(null)}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear Selection
              </Button>
            ) : null}
          </div>
        </CardHeader>
        <CardContent>
          {/* Tablet & Desktop Chart */}
          <div className="hidden space-y-6 md:block">
            <div>
              <p className="mb-2 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Upper Arch (Maxillary) · Right (Q1) | Left (Q2)
              </p>
              <div className="flex items-center justify-center gap-3">
                <div className="flex gap-1.5">
                  {UPPER_RIGHT_TEETH.map(renderToothButton)}
                </div>
                <div
                  aria-hidden="true"
                  className="h-14 w-px bg-slate-300"
                />
                <div className="flex gap-1.5">
                  {UPPER_LEFT_TEETH.map(renderToothButton)}
                </div>
              </div>
            </div>

            <div className="border-t border-dashed border-slate-200 pt-6">
              <div className="flex items-center justify-center gap-3">
                <div className="flex gap-1.5">
                  {LOWER_RIGHT_TEETH.map(renderToothButton)}
                </div>
                <div
                  aria-hidden="true"
                  className="h-14 w-px bg-slate-300"
                />
                <div className="flex gap-1.5">
                  {LOWER_LEFT_TEETH.map(renderToothButton)}
                </div>
              </div>
              <p className="mt-2 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Lower Arch (Mandibular) · Right (Q4) | Left (Q3)
              </p>
            </div>
          </div>

          {/* Mobile List Alternative */}
          <div className="space-y-2 md:hidden">
            <Label htmlFor="mobile-tooth-select">Select FDI Tooth</Label>
            <Select
              id="mobile-tooth-select"
              value={selectedTooth ?? ""}
              onChange={(e) =>
                setSelectedTooth(e.target.value ? e.target.value : null)
              }
            >
              <option value="">All Teeth / Full Arch</option>
              {ALL_FDI_TEETH.map((t) => {
                const st = toothStatusMap.get(t.number);
                return (
                  <option key={t.number} value={t.number}>
                    FDI {t.number} — {t.name}
                    {st ? ` [${st}]` : ""}
                  </option>
                );
              })}
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tooth Inspector + Add Treatment Form */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <div>
              <CardTitle>
                {selectedTooth
                  ? `FDI ${selectedTooth} · ${getFdiToothName(selectedTooth)}`
                  : `All Treatment Records (${patientTreatments.length})`}
              </CardTitle>
              <CardDescription>
                {selectedTooth
                  ? "Demo treatment records for the selected tooth"
                  : "Chronological fictional treatment records for this patient"}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {toothTreatments.length === 0 ? (
              <EmptyState
                icon={<Stethoscope className="h-5 w-5" />}
                title="No treatment records for this selection"
                description="Use the form on the right to add an illustrative demo treatment record."
              />
            ) : (
              <ul className="space-y-3">
                {toothTreatments.map((trt: TreatmentRecord) => (
                  <li
                    key={trt.id}
                    className="rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {trt.procedure}
                        </p>
                        <p className="text-xs text-slate-500">
                          Tooth {trt.toothNumber} · {trt.date} ·{" "}
                          {dentistMap.get(trt.dentistId)?.name ?? "Dentist"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900">
                          {formatInr(trt.feeInr)}
                        </span>
                        <Badge variant={STATUS_BADGE[trt.status]}>
                          {trt.status}
                        </Badge>
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-slate-600">{trt.notes}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-2.5">
                      {(
                        ["Planned", "In Progress", "Completed"] as TreatmentStatus[]
                      ).map((st) => (
                        <Button
                          key={st}
                          variant={trt.status === st ? "primary" : "secondary"}
                          className="px-2.5 py-1 text-[11px]"
                          onClick={() => updateTreatmentStatus(trt.id, st)}
                        >
                          {st}
                        </Button>
                      ))}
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
              <CardTitle>Add Demo Treatment</CardTitle>
              <CardDescription>
                Target:{" "}
                {selectedTooth
                  ? `FDI ${selectedTooth} (${getFdiToothName(selectedTooth)})`
                  : "Full Arch (or select a tooth)"}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddTreatment} className="space-y-3.5">
              {formError ? (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
                  {formError}
                </div>
              ) : null}

              <div className="space-y-1">
                <Label htmlFor="trt-cat">Category</Label>
                <Select
                  id="trt-cat"
                  value={categoryId}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                >
                  {data.treatmentCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1">
                <Label htmlFor="trt-proc">Procedure Name *</Label>
                <Input
                  id="trt-proc"
                  value={procedure}
                  onChange={(e) => setProcedure(e.target.value)}
                  placeholder="e.g., Composite Filling"
                  required
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="trt-dentist">Dentist *</Label>
                  <Select
                    id="trt-dentist"
                    value={dentistId}
                    onChange={(e) => setDentistId(e.target.value)}
                  >
                    {data.dentists.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="trt-status">Status</Label>
                  <Select
                    id="trt-status"
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as TreatmentStatus)
                    }
                  >
                    <option value="Planned">Planned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </Select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="trt-date">Date</Label>
                  <Input
                    id="trt-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="trt-fee">Estimated/Actual Charge (INR)</Label>
                  <Input
                    id="trt-fee"
                    type="number"
                    min={0}
                    value={feeInr}
                    onChange={(e) => setFeeInr(e.target.value)}
                  />
                </div>
              </div>

              {patientAppointments.length > 0 ? (
                <div className="space-y-1">
                  <Label htmlFor="trt-apt">Link Appointment (Optional)</Label>
                  <Select
                    id="trt-apt"
                    value={appointmentId}
                    onChange={(e) => setAppointmentId(e.target.value)}
                  >
                    <option value="">None</option>
                    {patientAppointments.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.date} {a.time} — {a.reason}
                      </option>
                    ))}
                  </Select>
                </div>
              ) : null}

              <div className="space-y-1">
                <Label htmlFor="trt-notes">Illustrative Notes</Label>
                <Textarea
                  id="trt-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Demo clinical notes..."
                />
              </div>

              <Button type="submit" className="w-full">
                <Plus className="h-4 w-4" />
                Save Demo Treatment
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
