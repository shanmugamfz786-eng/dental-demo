"use client";

import { useMemo, useState } from "react";
import { CalendarDays, CheckCircle2 } from "lucide-react";
import { useClinicData } from "@/lib/clinic-store";
import type { AppointmentType } from "@/lib/clinic-types";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  Button,
  Input,
  Label,
  Select,
  Textarea,
} from "@/components/ui/FormControls";
import { useToast } from "@/components/ui/Toast";

export default function CustomerAppointmentsPage() {
  const { data, todayIso, addAppointment } = useClinicData();
  const { showToast } = useToast();

  const [patientId, setPatientId] = useState(data.patients[0]?.id ?? "");
  const [dentistId, setDentistId] = useState(data.dentists[0]?.id ?? "");
  const [date, setDate] = useState(todayIso);
  const [time, setTime] = useState("11:00");
  const [appointmentType, setAppointmentType] =
    useState<AppointmentType>("Consultation");
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [bookedConfirmation, setBookedConfirmation] = useState<string | null>(
    null
  );

  const dentistMap = useMemo(
    () => new Map(data.dentists.map((d) => [d.id, d])),
    [data.dentists]
  );

  const myAppointments = useMemo(
    () =>
      data.appointments
        .filter((a) => a.patientId === patientId)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [data.appointments, patientId]
  );

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addAppointment({
      patientId,
      dentistId,
      date,
      time,
      appointmentType,
      reason,
      notes,
    });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setError(null);
    setReason("");
    setNotes("");
    setBookedConfirmation(
      `Appointment booked for ${res.data.date} at ${res.data.time}.`
    );
    showToast({
      title: "Appointment requested",
      description: `Scheduled for ${res.data.date} at ${res.data.time}.`,
      tone: "success",
    });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        title="Book an Appointment"
        description="Schedule a visit with BrightSmile Dental Care (fictional demo booking)."
        badge="Customer Portal"
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <div>
              <CardTitle>Request Demo Appointment</CardTitle>
              <CardDescription>
                Select your demo profile, preferred dentist, and time slot.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleBook} className="space-y-4">
              {error ? (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
                  {error}
                </div>
              ) : null}
              {bookedConfirmation ? (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  {bookedConfirmation}
                </div>
              ) : null}

              <div className="space-y-1.5">
                <Label htmlFor="cust-patient">Demo Patient Profile *</Label>
                <Select
                  id="cust-patient"
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                >
                  {data.patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.code})
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cust-dentist">Preferred Dentist *</Label>
                <Select
                  id="cust-dentist"
                  value={dentistId}
                  onChange={(e) => setDentistId(e.target.value)}
                >
                  {data.dentists.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} — {d.specialty}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="cust-date">Date *</Label>
                  <Input
                    id="cust-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cust-time">Time *</Label>
                  <Input
                    id="cust-time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cust-type">Visit Type</Label>
                  <Select
                    id="cust-type"
                    value={appointmentType}
                    onChange={(e) =>
                      setAppointmentType(e.target.value as AppointmentType)
                    }
                  >
                    <option value="Consultation">Consultation</option>
                    <option value="Routine Checkup">Routine Checkup</option>
                    <option value="Procedure">Procedure</option>
                    <option value="Follow-up">Follow-up</option>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cust-reason">Reason for Visit *</Label>
                <Input
                  id="cust-reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g., Routine dental checkup & cleaning"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cust-notes">Additional Notes (Optional)</Label>
                <Textarea
                  id="cust-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <Button type="submit" className="w-full sm:w-auto">
                <CalendarDays className="h-4 w-4" />
                Confirm Demo Booking
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>My Scheduled Visits</CardTitle>
              <CardDescription>
                Appointments for the selected demo profile
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {myAppointments.length === 0 ? (
              <p className="text-xs text-slate-500">
                No appointments found for this demo profile.
              </p>
            ) : (
              <ul className="space-y-2.5 text-xs">
                {myAppointments.map((apt) => (
                  <li
                    key={apt.id}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">
                        {apt.date} · {apt.time}
                      </span>
                      <Badge variant="teal">{apt.status}</Badge>
                    </div>
                    <p className="mt-1 text-slate-700">{apt.reason}</p>
                    <p className="text-slate-500">
                      {dentistMap.get(apt.dentistId)?.name}
                    </p>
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
