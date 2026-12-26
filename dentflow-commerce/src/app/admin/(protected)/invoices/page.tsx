import { Suspense } from "react";
import { InvoicesView } from "@/components/commerce/InvoicesView";

export default function AdminInvoicesPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading invoices...</div>}>
      <InvoicesView />
    </Suspense>
  );
}
