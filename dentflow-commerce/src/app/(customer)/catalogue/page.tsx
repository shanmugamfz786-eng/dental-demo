import { Suspense } from "react";
import { CatalogueView } from "@/components/commerce/CatalogueView";

export default function CustomerCataloguePage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading catalogue...</div>}>
      <CatalogueView />
    </Suspense>
  );
}
