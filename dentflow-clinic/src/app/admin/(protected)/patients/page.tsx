import { Suspense } from "react";
import { PatientsView } from "@/components/clinic/PatientsView";

export default function AdminPatientsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading patients...</div>}>
      <PatientsView />
    </Suspense>
  );
}
