import { Suspense } from "react";
import { OrdersView } from "@/components/commerce/OrdersView";

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading orders...</div>}>
      <OrdersView />
    </Suspense>
  );
}
