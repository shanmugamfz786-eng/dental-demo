import { Suspense } from "react";
import { TreatmentsView } from "@/components/clinic/TreatmentsView";

export default function AdminTreatmentsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading dental chart...</div>}>
      <TreatmentsView />
    </Suspense>
  );
}
