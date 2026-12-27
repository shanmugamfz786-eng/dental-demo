"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserCheck,
} from "lucide-react";
import { CLINIC_BRAND } from "@/lib/clinic-navigation";
import { formatInr, useClinicData } from "@/lib/clinic-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

function getInitials(name: string): string {
  const parts = name.replace(/^Dr\.\s*/i, "").trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export default function CustomerHomePage() {
  const { data } = useClinicData();

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      {/* Hero Section */}
      <section className="overflow-hidden rounded-2xl border border-teal-200/80 bg-gradient-to-br from-teal-50 via-white to-sky-50 p-6 shadow-xs sm:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-5">
          <div className="space-y-5 lg:col-span-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="teal">Customer Portal</Badge>
              <Badge variant="amber">DEMO DATA</Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Compassionate Dental Care at {CLINIC_BRAND.clinicName}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Book dental appointments online, explore our specialist services,
              and review your demo visits, treatment notes, and billing
              history in one clear portal.
            </p>
            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
              <Link
                href="/clinic/appointments"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-teal-700 sm:w-auto"
              >
                <CalendarDays className="h-4 w-4" />
                Book an Appointment
              </Link>
              <Link
                href="/clinic/my-account"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 sm:w-auto"
              >
                <UserCheck className="h-4 w-4 text-teal-700" />
                My Visits &amp; Billing
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Clean Dental Clinic Illustration */}
          <div className="hidden lg:col-span-2 lg:flex lg:justify-end">
            <div className="w-full max-w-xs rounded-2xl border border-teal-100 bg-white/90 p-5 shadow-xs">
              <svg
                viewBox="0 0 240 170"
                className="h-auto w-full"
                role="img"
                aria-label="BrightSmile Dental Care illustration"
              >
                <rect x="8" y="8" width="224" height="154" rx="16" fill="#f0fdfa" />
                <circle cx="120" cy="72" r="44" fill="#ccfbf1" />
                <path
                  d="M100 54c-9 0-16 8-15 19 1 14 7 35 15 35 5 0 7-13 12-18 4-4 12-4 16 0 5 5 7 18 12 18 8 0 14-21 15-35 1-11-6-19-15-19-6 0-12 4-20 4s-14-4-20-4z"
                  fill="#ffffff"
                  stroke="#0d9488"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M109 69c3 4 19 4 22 0"
                  fill="none"
                  stroke="#0d9488"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <rect x="40" y="128" width="160" height="18" rx="9" fill="#ffffff" stroke="#99f6e4" />
                <circle cx="56" cy="137" r="4" fill="#0d9488" />
                <rect x="68" y="134" width="74" height="6" rx="3" fill="#cbd5e1" />
                <rect x="152" y="134" width="34" height="6" rx="3" fill="#5eead4" />
              </svg>
              <p className="mt-3 text-center text-xs font-medium text-slate-600">
                {CLINIC_BRAND.clinicName} · {CLINIC_BRAND.productName}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Clinic Hours
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Monday – Saturday, 09:00 AM – 07:00 PM
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
              <Stethoscope className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                {data.dentists.length} Dental Specialists
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Preventive, Endodontics, Orthodontics &amp; Implants
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Illustrative Demo Estimates
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Clear treatment categories and sample fee guidance
              </p>
            </div>
          </div>
        </Card>
      </section>

      {/* Services & Treatments */}
      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Dental Services (Illustrative Demo Pricing)
            </h2>
            <p className="text-sm text-slate-500">
              Explore our care categories before booking your visit.
            </p>
          </div>
          <Link
            href="/clinic/appointments"
            className="text-xs font-semibold text-teal-700 hover:text-teal-800"
          >
            Book an appointment →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.treatmentCategories.map((cat) => (
            <Card
              key={cat.id}
              className="flex flex-col justify-between p-5 transition-colors hover:border-teal-200"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    {cat.name}
                  </h3>
                </div>
                <Badge variant="neutral">
                  From {formatInr(cat.defaultFeeInr)}
                </Badge>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                Illustrative demo estimate · Final care plan reviewed in clinic.
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* Meet Our Dentists */}
      <section>
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Our Dental Team (Fictional Demo Roster)</CardTitle>
            </div>
            <Badge variant="teal">{data.dentists.length} Specialists</Badge>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.dentists.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4"
              >
                <div className="flex items-start gap-3">
                  <div
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-600 text-xs font-semibold text-white"
                  >
                    {getInitials(doc.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {doc.name}
                    </p>
                    <p className="text-xs font-medium text-teal-700">
                      {doc.specialty}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-200/80 pt-2.5 text-[11px] text-slate-500">
                  <span>{doc.availability}</span>
                  <Badge variant="neutral">{doc.chair}</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
