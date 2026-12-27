import { Suspense } from "react";
import { CustomerOrdersView } from "@/components/commerce/CustomerOrdersView";

export default function CustomerOrdersPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading cart & orders...</div>}>
      <CustomerOrdersView />
    </Suspense>
  );
}
