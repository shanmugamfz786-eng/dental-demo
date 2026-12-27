"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CalendarDays,
  Clock,
  List,
  Plus,
  Search,
  UserCheck,
} from "lucide-react";
import { useClinicData } from "@/lib/clinic-store";
import type {
  Appointment,
  AppointmentStatus,
  AppointmentType,
} from "@/lib/clinic-types";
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

const STATUS_BADGE: Record<AppointmentStatus, BadgeVariant> = {
  Scheduled: "blue",
  Confirmed: "teal",
  "Checked In": "amber",
  Completed: "emerald",
  Cancelled: "rose",
  "No-show": "neutral",
};

const ALL_STATUSES: AppointmentStatus[] = [
  "Scheduled",
  "Confirmed",
  "Checked In",
  "Completed",
  "Cancelled",
  "No-show",
];

const APPOINTMENT_TYPES: AppointmentType[] = [
  "Consultation",
  "Routine Checkup",
  "Procedure",
  "Follow-up",
  "Emergency",
];

export function AppointmentsView() {
  const searchParams = useSearchParams();
  const initialDateParam = searchParams.get("date");
  const initialStatusParam = searchParams.get("status");
  const highlightId = searchParams.get("highlight");

  const {
    data,
    todayIso,
    addAppointment,
    updateAppointmentStatus,
    rescheduleAppointment,
  } = useClinicData();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState<string>(
    initialDateParam === "today" ? "today" : "all"
  );
  const [doctorFilter, setDoctorFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>(
    initialStatusParam === "pending" ? "pending" : "all"
  );
  const [viewMode, setViewMode] = useState<"list" | "schedule">("list");

  // Create appointment modal
  const [createOpen, setCreateOpen] = useState(false);
  const [formPatientId, setFormPatientId] = useState("");
  const [formDentistId, setFormDentistId] = useState("");
  const [formDate, setFormDate] = useState("");
  const [formTime, setFormTime] = useState("10:00");
  const [formType, setFormType] = useState<AppointmentType>("Consultation");
  const [formReason, setFormReason] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  // Detail / Reschedule / Cancel
  const [selectedId, setSelectedId] = useState<string | null>(highlightId);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [rescheduleError, setRescheduleError] = useState<string | null>(null);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);

  const patientMap = useMemo(
    () => new Map(data.patients.map((p) => [p.id, p])),
    [data.patients]
  );
  const dentistMap = useMemo(
    () => new Map(data.dentists.map((d) => [d.id, d])),
    [data.dentists]
  );

  const filteredAppointments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.appointments]
      .filter((apt) => {
        const patient = patientMap.get(apt.patientId);
        if (q) {
          const matchesName = patient?.name.toLowerCase().includes(q);
          const matchesPhone = patient?.phone.toLowerCase().includes(q);
          const matchesReason = apt.reason.toLowerCase().includes(q);
          if (!matchesName && !matchesPhone && !matchesReason) return false;
        }
        if (doctorFilter !== "all" && apt.dentistId !== doctorFilter) {
          return false;
        }
        if (statusFilter === "pending") {
          if (apt.status !== "Scheduled" && apt.status !== "Confirmed") {
            return false;
          }
        } else if (statusFilter !== "all" && apt.status !== statusFilter) {
          return false;
        }
        if (dateFilter === "today") return apt.date === todayIso;
        if (dateFilter === "upcoming") return apt.date >= todayIso;
        if (dateFilter === "past") return apt.date < todayIso;
        return true;
      })
      .sort((a, b) => {
        const dateCmp = a.date.localeCompare(b.date);
        return dateCmp !== 0 ? dateCmp : a.time.localeCompare(b.time);
      });
  }, [
    data.appointments,
    dateFilter,
    doctorFilter,
    patientMap,
    search,
    statusFilter,
    todayIso,
  ]);

  const scheduleGroups = useMemo(() => {
    const groups = new Map<string, Appointment[]>();
    for (const apt of filteredAppointments) {
      const list = groups.get(apt.date) ?? [];
      list.push(apt);
      groups.set(apt.date, list);
    }
    return Array.from(groups.entries());
  }, [filteredAppointments]);

  const selectedAppointment = useMemo(
    () => data.appointments.find((a) => a.id === selectedId) ?? null,
    [data.appointments, selectedId]
  );

  const openCreateModal = () => {
    setFormPatientId(data.patients[0]?.id ?? "");
    setFormDentistId(data.dentists[0]?.id ?? "");
    setFormDate(todayIso);
    setFormTime("12:00");
    setFormType("Consultation");
    setFormReason("");
    setFormNotes("");
    setFormError(null);
    setCreateOpen(true);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addAppointment({
      patientId: formPatientId,
      dentistId: formDentistId,
      date: formDate,
      time: formTime,
      appointmentType: formType,
      reason: formReason,
      notes: formNotes,
    });
    if (!res.ok) {
      setFormError(res.error);
      return;
    }
    setCreateOpen(false);
    setSelectedId(res.data.id);
    showToast({
      title: "Appointment scheduled",
      description: `Booked for ${res.data.date} at ${res.data.time}.`,
      tone: "success",
    });
  };

  const handleStatusChange = (id: string, status: AppointmentStatus) => {
    updateAppointmentStatus(id, status);
    showToast({
      title: "Status updated",
      description: `Appointment marked as ${status}.`,
      tone: "success",
    });
  };

  const openReschedule = (apt: Appointment) => {
    setRescheduleDate(apt.date);
    setRescheduleTime(apt.time);
    setRescheduleError(null);
    setRescheduleOpen(true);
  };

  const handleRescheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppointment) return;
    const res = rescheduleAppointment(
      selectedAppointment.id,
      rescheduleDate,
      rescheduleTime
    );
    if (!res.ok) {
      setRescheduleError(res.error);
      return;
    }
    setRescheduleOpen(false);
    showToast({
      title: "Appointment rescheduled",
      description: `Moved to ${res.data.date} at ${res.data.time}.`,
      tone: "success",
    });
  };

  const handleConfirmCancel = () => {
    if (!selectedAppointment) return;
    updateAppointmentStatus(selectedAppointment.id, "Cancelled");
    setCancelConfirmOpen(false);
    showToast({
      title: "Appointment cancelled",
      description: "The slot has been released.",
      tone: "info",
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Appointments"
        description="Book, confirm, check in, reschedule, and track BrightSmile Dental Care appointments."
        badge="DEMO DATA"
        actions={
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium ${
                  viewMode === "list"
                    ? "bg-teal-50 text-teal-800"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                List
              </button>
              <button
                type="button"
                onClick={() => setViewMode("schedule")}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium ${
                  viewMode === "schedule"
                    ? "bg-teal-50 text-teal-800"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <CalendarDays className="h-3.5 w-3.5" />
                Schedule
              </button>
            </div>
            <Button onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              New Appointment
            </Button>
          </div>
        }
      />

      {/* Filters */}
      <Card>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patient name or phone..."
              className="pl-9"
              aria-label="Search appointments"
            />
          </div>
          <Select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter by date"
          >
            <option value="all">All Dates</option>
            <option value="today">Today ({todayIso})</option>
            <option value="upcoming">Upcoming</option>
            <option value="past">Past</option>
          </Select>
          <Select
            value={doctorFilter}
            onChange={(e) => setDoctorFilter(e.target.value)}
            aria-label="Filter by doctor"
          >
            <option value="all">All Dentists</option>
            {data.dentists.map((doc) => (
              <option key={doc.id} value={doc.id}>
                {doc.name}
              </option>
            ))}
          </Select>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending (Scheduled / Confirmed)</option>
            {ALL_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </Select>
        </CardContent>
      </Card>

      {/* Content */}
      {filteredAppointments.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<CalendarDays className="h-5 w-5" />}
              title="No matching appointments"
              description="Try adjusting your search or filter criteria, or schedule a new demo appointment."
              action={
                <Button variant="secondary" onClick={openCreateModal}>
                  Book Appointment
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : viewMode === "list" ? (
        <Card>
          <CardContent className="p-0 sm:p-0">
            {/* Mobile card list */}
            <div className="divide-y divide-slate-100 md:hidden">
              {filteredAppointments.map((apt) => {
                const patient = patientMap.get(apt.patientId);
                const dentist = dentistMap.get(apt.dentistId);
                return (
                  <button
                    key={apt.id}
                    type="button"
                    onClick={() => setSelectedId(apt.id)}
                    className="flex w-full flex-col gap-2 p-4 text-left transition-colors hover:bg-slate-50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-slate-900">
                        {patient?.name ?? "Unknown Patient"}
                      </span>
                      <Badge variant={STATUS_BADGE[apt.status]}>
                        {apt.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-600">
                      {apt.date} at {apt.time} · {apt.appointmentType}
                    </p>
                    <p className="text-xs text-slate-500">
                      {dentist?.name} · {apt.reason}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="border-b border-slate-200 px-4 py-3">
                      Date & Time
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3">
                      Patient
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3">
                      Dentist
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3">
                      Type & Reason
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3">
                      Status
                    </th>
                    <th className="border-b border-slate-200 px-4 py-3 text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredAppointments.map((apt) => {
                    const patient = patientMap.get(apt.patientId);
                    const dentist = dentistMap.get(apt.dentistId);
                    return (
                      <tr
                        key={apt.id}
                        onClick={() => setSelectedId(apt.id)}
                        className="cursor-pointer transition-colors hover:bg-slate-50"
                      >
                        <td className="px-4 py-3 whitespace-nowrap">
                          <p className="font-medium text-slate-900">
                            {apt.date}
                          </p>
                          <p className="font-mono text-xs text-slate-500">
                            {apt.time} ({apt.durationMin}m)
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-900">
                            {patient?.name ?? "Unknown"}
                          </p>
                          <p className="text-xs text-slate-500">
                            {patient?.phone}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {dentist?.name ?? "Assigned Dentist"}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-800">
                            {apt.appointmentType}
                          </p>
                          <p className="text-xs text-slate-500">{apt.reason}</p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={STATUS_BADGE[apt.status]}>
                            {apt.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="text-xs font-medium text-teal-700">
                            Manage →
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
      ) : (
        <div className="space-y-4">
          {scheduleGroups.map(([dateKey, list]) => (
            <Card key={dateKey}>
              <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-3">
                <p className="text-sm font-semibold text-slate-900">
                  {dateKey}{" "}
                  {dateKey === todayIso ? (
                    <Badge variant="teal" className="ml-2">
                      Today
                    </Badge>
                  ) : null}
                </p>
              </div>
              <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((apt) => {
                  const patient = patientMap.get(apt.patientId);
                  const dentist = dentistMap.get(apt.dentistId);
                  return (
                    <button
                      key={apt.id}
                      type="button"
                      onClick={() => setSelectedId(apt.id)}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-left transition-all hover:border-teal-300 hover:shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-teal-700">
                          <Clock className="h-3.5 w-3.5" />
                          {apt.time}
                        </span>
                        <Badge variant={STATUS_BADGE[apt.status]}>
                          {apt.status}
                        </Badge>
                      </div>
                      <div className="mt-2">
                        <p className="font-semibold text-slate-900">
                          {patient?.name ?? "Unknown"}
                        </p>
                        <p className="text-xs text-slate-600">{apt.reason}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {dentist?.name}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Appointment Dialog */}
      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Book Demo Appointment"
        description="Schedule a fictional patient visit and check dentist availability."
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {formError ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
              {formError}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="apt-patient">Patient *</Label>
            <Select
              id="apt-patient"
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

          <div className="space-y-1.5">
            <Label htmlFor="apt-dentist">Dentist *</Label>
            <Select
              id="apt-dentist"
              value={formDentistId}
              onChange={(e) => setFormDentistId(e.target.value)}
            >
              {data.dentists.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} — {d.specialty}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="apt-date">Date *</Label>
              <Input
                id="apt-date"
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="apt-time">Time *</Label>
              <Input
                id="apt-time"
                type="time"
                value={formTime}
                onChange={(e) => setFormTime(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="apt-type">Appointment Type *</Label>
            <Select
              id="apt-type"
              value={formType}
              onChange={(e) => setFormType(e.target.value as AppointmentType)}
            >
              {APPOINTMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="apt-reason">Reason *</Label>
            <Input
              id="apt-reason"
              value={formReason}
              onChange={(e) => setFormReason(e.target.value)}
              placeholder="e.g., Routine checkup and scaling"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="apt-notes">Notes (Optional)</Label>
            <Textarea
              id="apt-notes"
              rows={2}
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder="Chair preferences or pre-visit notes"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Book Appointment</Button>
          </div>
        </form>
      </Dialog>

      {/* Appointment Detail Drawer */}
      <Dialog
        open={selectedAppointment !== null}
        onClose={() => setSelectedId(null)}
        title="Appointment Details"
        description={
          selectedAppointment
            ? `${selectedAppointment.date} at ${selectedAppointment.time}`
            : undefined
        }
        variant="drawer"
      >
        {selectedAppointment ? (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <Badge variant={STATUS_BADGE[selectedAppointment.status]}>
                {selectedAppointment.status}
              </Badge>
              <span className="text-xs text-slate-500">
                {selectedAppointment.durationMin} min ·{" "}
                {selectedAppointment.appointmentType}
              </span>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div>
                <p className="text-xs text-slate-500">Patient</p>
                <p className="font-semibold text-slate-900">
                  {patientMap.get(selectedAppointment.patientId)?.name ??
                    "Unknown"}
                </p>
                <p className="text-xs text-slate-600">
                  {patientMap.get(selectedAppointment.patientId)?.phone}
                </p>
              </div>
              <div className="border-t border-slate-200 pt-2">
                <p className="text-xs text-slate-500">Dentist</p>
                <p className="font-medium text-slate-900">
                  {dentistMap.get(selectedAppointment.dentistId)?.name ??
                    "Assigned Dentist"}
                </p>
              </div>
              <div className="border-t border-slate-200 pt-2">
                <p className="text-xs text-slate-500">Reason</p>
                <p className="text-slate-800">{selectedAppointment.reason}</p>
                {selectedAppointment.notes ? (
                  <p className="mt-1 text-xs text-slate-500">
                    Note: {selectedAppointment.notes}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Update Status
              </p>
              <div className="grid grid-cols-2 gap-2">
                {ALL_STATUSES.map((st) => (
                  <Button
                    key={st}
                    variant={
                      selectedAppointment.status === st ? "primary" : "secondary"
                    }
                    className="justify-start text-xs"
                    onClick={() =>
                      handleStatusChange(selectedAppointment.id, st)
                    }
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    {st}
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-4">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => openReschedule(selectedAppointment)}
              >
                Reschedule
              </Button>
              {selectedAppointment.status !== "Cancelled" ? (
                <Button
                  variant="danger"
                  className="flex-1"
                  onClick={() => setCancelConfirmOpen(true)}
                >
                  Cancel Visit
                </Button>
              ) : null}
            </div>
          </div>
        ) : null}
      </Dialog>

      {/* Reschedule Dialog */}
      <Dialog
        open={rescheduleOpen}
        onClose={() => setRescheduleOpen(false)}
        title="Reschedule Appointment"
        description="Choose a new date and time slot."
      >
        <form onSubmit={handleRescheduleSubmit} className="space-y-4">
          {rescheduleError ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
              {rescheduleError}
            </div>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="res-date">New Date</Label>
              <Input
                id="res-date"
                type="date"
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="res-time">New Time</Label>
              <Input
                id="res-time"
                type="time"
                value={rescheduleTime}
                onChange={(e) => setRescheduleTime(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => setRescheduleOpen(false)}
            >
              Back
            </Button>
            <Button type="submit">Save Slot</Button>
          </div>
        </form>
      </Dialog>

      {/* Cancel Confirmation Dialog */}
      <Dialog
        open={cancelConfirmOpen}
        onClose={() => setCancelConfirmOpen(false)}
        title="Cancel Appointment?"
        description="This will mark the appointment as Cancelled and free the dentist slot."
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="secondary"
            onClick={() => setCancelConfirmOpen(false)}
          >
            Keep Appointment
          </Button>
          <Button variant="danger" onClick={handleConfirmCancel}>
            Confirm Cancel
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
