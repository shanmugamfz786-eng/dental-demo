import { Suspense } from "react";
import { AppointmentsView } from "@/components/clinic/AppointmentsView";

export default function AdminAppointmentsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading appointments...</div>}>
      <AppointmentsView />
    </Suspense>
  );
}
