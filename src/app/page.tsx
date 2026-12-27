import Link from "next/link";
import { ArrowRight, Lock, ShoppingBag, Stethoscope } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export default function SuiteHomePage() {
  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#f4f7f9] px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-5xl space-y-8">
        <header className="space-y-3 text-center">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Badge variant="teal">Gen-Z Neural-X</Badge>
            <Badge variant="amber">DEMO DATA ONLY</Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            DentFlow Dental Industry Demo Suite
          </h1>
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Select a platform below to explore the public Customer Portal or
            sign in to the protected Admin Portal using the demo credentials.
          </p>
        </header>

        <section className="grid gap-6 md:grid-cols-2">
          {/* Box 1: DentFlow Clinic */}
          <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-xs font-bold text-white">
                    DF
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      DentFlow Clinic
                    </h2>
                    <p className="text-xs text-slate-500">
                      BrightSmile Dental Care
                    </p>
                  </div>
                </div>
                <Badge variant="teal">Clinic Suite</Badge>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                Dental clinic &amp; hospital management demo featuring online
                appointment booking, patient timelines, FDI dental chart,
                billing, and consumable inventory.
              </p>

              <ul className="mt-4 space-y-1.5 text-xs text-slate-700">
                <li>
                  • <strong>Customer Portal:</strong> Online booking, specialist
                  roster, visit &amp; billing history
                </li>
                <li>
                  • <strong>Admin Portal:</strong> Dashboard KPIs, 24 demo
                  patients, FDI odontogram, invoices &amp; CSV reports
                </li>
              </ul>

              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                <p className="font-semibold text-slate-900">Demo Admin Login</p>
                <p className="mt-1 font-mono text-[11px]">
                  Email: admin@brightsmile.demo · Pass: DemoAdmin@2026
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Link
                href="/clinic"
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
              >
                <Stethoscope className="h-4 w-4" />
                Customer Portal
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/clinic/admin/login"
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
              >
                <Lock className="h-4 w-4" />
                Admin Login
              </Link>
            </div>
          </article>

          {/* Box 2: DentFlow Commerce */}
          <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600 text-xs font-bold text-white">
                    DC
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      DentFlow Commerce
                    </h2>
                    <p className="text-xs text-slate-500">DentalPro Supplies</p>
                  </div>
                </div>
                <Badge variant="sky">B2B Wholesale</Badge>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                B2B dental products storefront, dealer tier pricing, bulk cart
                ordering, quotation conversion, and warehouse stock tracking.
              </p>

              <ul className="mt-4 space-y-1.5 text-xs text-slate-700">
                <li>
                  • <strong>Customer Portal:</strong> 28 dental SKUs, dealer
                  tier pricing, bulk cart &amp; one-click reorder
                </li>
                <li>
                  • <strong>Admin Portal:</strong> Order fulfillment pipeline,
                  dealers, quotations, invoices &amp; stock logs
                </li>
              </ul>

              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                <p className="font-semibold text-slate-900">Demo Admin Login</p>
                <p className="mt-1 font-mono text-[11px]">
                  Email: admin@dentalpro.demo · Pass: DemoAdmin@2026
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Link
                href="/commerce"
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-700"
              >
                <ShoppingBag className="h-4 w-4" />
                Customer Portal
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/commerce/admin/login"
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
              >
                <Lock className="h-4 w-4" />
                Admin Login
              </Link>
            </div>
          </article>
        </section>

        <footer className="text-center text-xs text-slate-500">
          Gen-Z Neural-X · Fictional sample data for sales walkthroughs only.
        </footer>
      </div>
    </div>
  );
}
