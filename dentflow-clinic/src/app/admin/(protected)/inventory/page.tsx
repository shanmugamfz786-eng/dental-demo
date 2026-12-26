import { Suspense } from "react";
import { InventoryView } from "@/components/clinic/InventoryView";

export default function AdminInventoryPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading inventory...</div>}>
      <InventoryView />
    </Suspense>
  );
}
