import { COMMERCE_BRAND } from "@/lib/commerce-navigation";

interface BrandMarkProps {
  logoSrc?: string;
}

export function BrandMark({ logoSrc }: BrandMarkProps) {
  return (
    <div className="flex items-center gap-2.5">
      {logoSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logoSrc}
          alt={COMMERCE_BRAND.productName}
          className="h-9 w-9 rounded-lg object-contain"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-600 text-xs font-bold tracking-wider text-white shadow-xs"
        >
          DC
        </div>
      )}
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold tracking-tight text-slate-900">
          {COMMERCE_BRAND.productName}
        </p>
        <p className="truncate text-[11px] font-medium text-slate-500">
          by {COMMERCE_BRAND.vendorName}
        </p>
      </div>
    </div>
  );
}
