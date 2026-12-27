"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { COMMERCE_BRAND } from "@/lib/commerce-navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button, Input, Label } from "@/components/ui/FormControls";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@dentalpro.demo");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/commerce/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Invalid credentials.");
        return;
      }
      router.replace("/commerce/admin/dashboard");
      router.refresh();
    } catch {
      setError("Unable to reach authentication endpoint.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 py-12">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <Link
            href="/commerce"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Customer Portal
          </Link>
          <Badge variant="amber">DEMO DATA</Badge>
        </div>

        <Card className="border-slate-800 bg-white">
          <CardHeader>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-600 text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <CardTitle>{COMMERCE_BRAND.productName} — Admin Login</CardTitle>
                <CardDescription>{COMMERCE_BRAND.businessName}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              {error ? (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
                  {error}
                </div>
              ) : null}

              <div className="space-y-1.5">
                <Label htmlFor="c-admin-email">Admin Email</Label>
                <Input
                  id="c-admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="c-admin-pass">Password</Label>
                <Input
                  id="c-admin-pass"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter demo password"
                  required
                />
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                <Lock className="h-4 w-4" />
                {submitting ? "Signing in..." : "Sign In to Admin Portal"}
              </Button>
            </form>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
              <p className="font-semibold text-slate-800">
                Demo Walkthrough Credentials
              </p>
              <p className="mt-1 font-mono">
                Email: admin@dentalpro.demo
                <br />
                Password: DemoAdmin@2026
              </p>
              <button
                type="button"
                onClick={() => {
                  setEmail("admin@dentalpro.demo");
                  setPassword("DemoAdmin@2026");
                }}
                className="mt-2 text-xs font-semibold text-sky-700 hover:text-sky-800"
              >
                Fill Demo Credentials →
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
