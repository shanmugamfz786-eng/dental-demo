import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAdminSession } from "@/lib/commerce-auth";
import { AdminShell } from "@/components/layout/CommerceAdminShell";

async function AdminAuthGate({ children }: { children: ReactNode }) {
  await connection();
  const session = await getAdminSession();
  if (!session) {
    redirect("/commerce/admin/login");
  }
  return <AdminShell adminEmail={session.email}>{children}</AdminShell>;
}

export default function AdminProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
          Verifying admin session...
        </div>
      }
    >
      <AdminAuthGate>{children}</AdminAuthGate>
    </Suspense>
  );
}
