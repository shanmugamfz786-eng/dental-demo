"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CalendarDays,
  CreditCard,
  Edit3,
  Plus,
  Search,
  Stethoscope,
  Users,
} from "lucide-react";
import { formatInr, useClinicData } from "@/lib/clinic-store";
import type { Patient } from "@/lib/clinic-types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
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

export function PatientsView() {
  const searchParams = useSearchParams();
  const initialPatientId = searchParams.get("patientId");

  const { data, addPatient, updatePatient } = useClinicData();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(initialPatientId);

  // Add/Edit modal
  const [formOpen, setFormOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState<"Female" | "Male" | "Other">("Female");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const dentistMap = useMemo(
    () => new Map(data.dentists.map((d) => [d.id, d])),
    [data.dentists]
  );

  const filteredPatients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.patients.filter((p) => {
      if (genderFilter !== "all" && p.gender !== genderFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q)
      );
    });
  }, [data.patients, genderFilter, search]);

  const selectedPatient = useMemo(
    () => data.patients.find((p) => p.id === selectedId) ?? null,
    [data.patients, selectedId]
  );

  const patientHistory = useMemo(() => {
    if (!selectedPatient) {
      return { appointments: [], treatments: [], invoices: [], totalBilled: 0, totalPaid: 0 };
    }
    const appointments = [...data.appointments]
      .filter((a) => a.patientId === selectedPatient.id)
      .sort((a, b) => b.date.localeCompare(a.date));
    const treatments = [...data.treatments]
      .filter((t) => t.patientId === selectedPatient.id)
      .sort((a, b) => b.date.localeCompare(a.date));
    const invoices = [...data.invoices]
      .filter((i) => i.patientId === selectedPatient.id)
      .sort((a, b) => b.date.localeCompare(a.date));
    const totalBilled = invoices.reduce((s, i) => s + i.totalInr, 0);
    const totalPaid = invoices.reduce((s, i) => s + i.paidInr, 0);
    return { appointments, treatments, invoices, totalBilled, totalPaid };
  }, [data.appointments, data.invoices, data.treatments, selectedPatient]);

  const openCreateForm = () => {
    setEditingPatient(null);
    setName("");
    setPhone("");
    setEmail("");
    setDob("");
    setGender("Female");
    setAddress("");
    setNotes("");
    setFormError(null);
    setFormOpen(true);
  };

  const openEditForm = (patient: Patient) => {
    setEditingPatient(patient);
    setName(patient.name);
    setPhone(patient.phone);
    setEmail(patient.email);
    setDob(patient.dob ?? "");
    setGender(patient.gender);
    setAddress(patient.address ?? "");
    setNotes(patient.notes);
    setFormError(null);
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPatient) {
      const res = updatePatient(editingPatient.id, {
        name,
        phone,
        email,
        dob,
        gender,
        address,
        notes,
      });
      if (!res.ok) {
        setFormError(res.error);
        return;
      }
      setFormOpen(false);
      showToast({
        title: "Patient updated",
        description: `${res.data.name} profile saved.`,
        tone: "success",
      });
    } else {
      const res = addPatient({
        name,
        phone,
        email,
        dob,
        gender,
        address,
        notes,
      });
      if (!res.ok) {
        setFormError(res.error);
        return;
      }
      setFormOpen(false);
      setSelectedId(res.data.id);
      showToast({
        title: "Patient added",
        description: `Created fictional record ${res.data.code} for ${res.data.name}.`,
        tone: "success",
      });
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Patients"
        description="Fictional patient directory, visit timelines, treatment summaries, and billing history."
        badge="DEMO DATA"
        actions={
          <Button onClick={openCreateForm}>
            <Plus className="h-4 w-4" />
            Add Demo Patient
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
              placeholder="Search by fictional name, ID (BS-1001), or phone..."
              className="pl-9"
              aria-label="Search patients"
            />
          </div>
          <Select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            aria-label="Filter by gender"
          >
            <option value="all">All Genders</option>
            <option value="Female">Female</option>
            <option value="Male">Male</option>
            <option value="Other">Other</option>
          </Select>
        </CardContent>
      </Card>

      {filteredPatients.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<Users className="h-5 w-5" />}
              title="No matching patients"
              description="Adjust your search filter or add a new fictional demo patient."
              action={
                <Button variant="secondary" onClick={openCreateForm}>
                  Add Demo Patient
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0 sm:p-0">
            {/* Mobile cards */}
            <div className="divide-y divide-slate-100 md:hidden">
              {filteredPatients.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  className="flex w-full flex-col gap-1.5 p-4 text-left hover:bg-slate-50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">
                      {p.name}
                    </span>
                    <Badge variant="neutral">{p.code}</Badge>
                  </div>
                  <p className="text-xs text-slate-600">
                    {p.phone} · {p.gender}, {p.age}y
                  </p>
                  <p className="text-xs text-slate-500">
                    Last visit: {p.lastVisitDate}
                  </p>
                </button>
              ))}
            </div>

            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="border-b border-slate-200 px-4 py-3">ID</th>
                    <th className="border-b border-slate-200 px-4 py-3">
                      Patient
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3">
                      Contact
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3">
                      Demographics
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3">
                      Last Visit
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3 text-right">
                      Profile
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredPatients.map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => setSelectedId(p.id)}
                      className="cursor-pointer transition-colors hover:bg-slate-50"
                    >
                      <td className="px-4 py-3 font-mono text-xs font-medium text-slate-600">
                        {p.code}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{p.name}</p>
                        <p className="truncate text-xs text-slate-500">
                          {p.notes}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        <p>{p.phone}</p>
                        <p className="text-slate-400">{p.email}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {p.gender} · {p.age} yrs
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {p.lastVisitDate}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="text-xs font-medium text-teal-700">
                          View →
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add / Edit Patient Dialog */}
      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingPatient ? "Edit Demo Patient" : "Add Demo Patient"}
        description="Use fictional patient details only."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
              {formError}
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="pat-name">Full Name *</Label>
              <Input
                id="pat-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Rohan Mehta"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pat-phone">Phone (Fictional) *</Label>
              <Input
                id="pat-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98000 00199"
                required
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="pat-email">Email</Label>
              <Input
                id="pat-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@demo.example"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pat-dob">Date of Birth</Label>
              <Input
                id="pat-dob"
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pat-gender">Gender</Label>
              <Select
                id="pat-gender"
                value={gender}
                onChange={(e) =>
                  setGender(e.target.value as "Female" | "Male" | "Other")
                }
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pat-address">Address (Optional)</Label>
            <Input
              id="pat-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Fictional neighborhood / city"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pat-notes">Clinical Notes</Label>
            <Textarea
              id="pat-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Allergies, preferences, or visit summary"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editingPatient ? "Save Changes" : "Create Patient"}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Patient Detail Drawer */}
      <Dialog
        open={selectedPatient !== null}
        onClose={() => setSelectedId(null)}
        title={selectedPatient ? selectedPatient.name : "Patient Profile"}
        description={
          selectedPatient
            ? `${selectedPatient.code} · ${selectedPatient.gender}, ${selectedPatient.age} yrs`
            : undefined
        }
        variant="drawer"
      >
        {selectedPatient ? (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <Badge variant="amber">DEMO DATA</Badge>
              <Button
                variant="secondary"
                className="text-xs"
                onClick={() => openEditForm(selectedPatient)}
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit Profile
              </Button>
            </div>

            <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
              <p>
                <span className="font-medium text-slate-800">Phone:</span>{" "}
                {selectedPatient.phone}
              </p>
              <p>
                <span className="font-medium text-slate-800">Email:</span>{" "}
                {selectedPatient.email}
              </p>
              {selectedPatient.dob ? (
                <p>
                  <span className="font-medium text-slate-800">DOB:</span>{" "}
                  {selectedPatient.dob}
                </p>
              ) : null}
              {selectedPatient.address ? (
                <p>
                  <span className="font-medium text-slate-800">Address:</span>{" "}
                  {selectedPatient.address}
                </p>
              ) : null}
              <p>
                <span className="font-medium text-slate-800">Notes:</span>{" "}
                {selectedPatient.notes}
              </p>
            </div>

            {/* Invoices Summary */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-slate-200 p-3">
                <p className="flex items-center gap-1 text-[11px] font-medium uppercase text-slate-500">
                  <CreditCard className="h-3.5 w-3.5 text-teal-600" />
                  Billed
                </p>
                <p className="mt-1 text-base font-semibold text-slate-900">
                  {formatInr(patientHistory.totalBilled)}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <p className="text-[11px] font-medium uppercase text-slate-500">
                  Outstanding
                </p>
                <p className="mt-1 text-base font-semibold text-rose-700">
                  {formatInr(
                    Math.max(
                      0,
                      patientHistory.totalBilled - patientHistory.totalPaid
                    )
                  )}
                </p>
              </div>
            </div>

            {/* Visit & Appointment Timeline */}
            <div className="space-y-2">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <CalendarDays className="h-3.5 w-3.5 text-teal-600" />
                Appointment Timeline ({patientHistory.appointments.length})
              </h3>
              {patientHistory.appointments.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No appointments recorded yet.
                </p>
              ) : (
                <ul className="space-y-2 border-l-2 border-teal-200 pl-3">
                  {patientHistory.appointments.map((apt) => (
                    <li key={apt.id} className="text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-800">
                          {apt.date} · {apt.time}
                        </span>
                        <Badge variant="teal">{apt.status}</Badge>
                      </div>
                      <p className="text-slate-600">{apt.reason}</p>
                      <p className="text-slate-400">
                        {dentistMap.get(apt.dentistId)?.name}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Treatment History */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <Stethoscope className="h-3.5 w-3.5 text-teal-600" />
                  Treatment History ({patientHistory.treatments.length})
                </h3>
                <Link
                  href={`/clinic/admin/treatments?patientId=${selectedPatient.id}`}
                  className="text-xs font-medium text-teal-700 hover:text-teal-800"
                >
                  Open Dental Chart →
                </Link>
              </div>
              {patientHistory.treatments.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No treatments recorded yet.
                </p>
              ) : (
                <ul className="space-y-2">
                  {patientHistory.treatments.map((trt) => (
                    <li
                      key={trt.id}
                      className="rounded-lg border border-slate-200 p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-800">
                          {trt.procedure}
                        </span>
                        <span className="font-medium text-slate-700">
                          {formatInr(trt.feeInr)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-slate-500">
                        Tooth {trt.toothNumber} · {trt.date} · {trt.status}
                      </p>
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
