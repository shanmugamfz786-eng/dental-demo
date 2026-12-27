import { Suspense } from "react";
import { BillingView } from "@/components/clinic/BillingView";

export default function AdminBillingPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading billing...</div>}>
      <BillingView />
    </Suspense>
  );
}
