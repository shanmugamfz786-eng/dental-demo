"use client";

import { useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import { COMMERCE_BRAND } from "@/lib/commerce-navigation";
import { useCommerceData } from "@/lib/commerce-store";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button, Input, Label } from "@/components/ui/FormControls";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toast";

export default function AdminSettingsPage() {
  const { data, resetDemoData } = useCommerceData();
  const { showToast } = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [companyPhone, setCompanyPhone] = useState("+91 22 4000 0200 (Demo)");
  const [companyAddress, setCompanyAddress] = useState(
    "Unit 8, MedTech Park, Andheri East, Mumbai (Fictional)"
  );
  const [defaultDemoTax, setDefaultDemoTax] = useState("12");
  const [goldDiscount, setGoldDiscount] = useState("5");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    showToast({
      title: "Demo commerce settings saved",
      description: `Default illustrative tax: ${defaultDemoTax}%, Gold tier extra discount: ${goldDiscount}%.`,
      tone: "success",
    });
  };

  const handleConfirmReset = () => {
    resetDemoData();
    setConfirmOpen(false);
    showToast({
      title: "Demo data reset",
      description:
        "DentalPro Supplies sample products, dealers, orders, and invoices have been restored.",
      tone: "success",
    });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        title="Settings"
        description="Fictional wholesale business profile, demo pricing configuration, and data reset."
        badge="DEMO DATA"
      />

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Company Profile & Pricing</CardTitle>
              <CardDescription>Fictional wholesale configuration</CardDescription>
            </div>
            <Badge variant="amber">DEMO DATA</Badge>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-3.5 text-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 text-xs">
                <span className="text-slate-500">Product & Brand</span>
                <span className="font-medium text-slate-900">
                  {COMMERCE_BRAND.productName} by {COMMERCE_BRAND.vendorName}
                </span>
              </div>
              <div>
                <Label htmlFor="c-phone">Business Phone (Fictional)</Label>
                <Input
                  id="c-phone"
                  value={companyPhone}
                  onChange={(e) => setCompanyPhone(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="c-addr">Warehouse Address (Fictional)</Label>
                <Input
                  id="c-addr"
                  value={companyAddress}
                  onChange={(e) => setCompanyAddress(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="c-tax">Illustrative Demo Tax (%)</Label>
                  <Input
                    id="c-tax"
                    type="number"
                    min={0}
                    value={defaultDemoTax}
                    onChange={(e) => setDefaultDemoTax(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="c-gold">Gold Tier Extra Discount (%)</Label>
                  <Input
                    id="c-gold"
                    type="number"
                    min={0}
                    value={goldDiscount}
                    onChange={(e) => setGoldDiscount(e.target.value)}
                  />
                </div>
              </div>
              <Button type="submit" variant="secondary" className="w-full">
                <Save className="h-3.5 w-3.5" />
                Save Demo Settings
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Demo Data Management</CardTitle>
              <CardDescription>
                Reset seeded wholesale data between walkthroughs
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-relaxed text-slate-600">
              Restore all fictional products ({data.products.length}), dealers (
              {data.dealers.length}), orders ({data.orders.length}), invoices,
              quotations, and stock movements to their clean initial state.
            </p>
            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
              <span className="text-xs font-medium text-slate-600">
                Restore original sample dataset
              </span>
              <Button variant="secondary" onClick={() => setConfirmOpen(true)}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Demo Data
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Reset Demo Data?"
        description="This will overwrite any local demo edits and restore the original fictional DentalPro Supplies dataset."
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleConfirmReset}>
            Confirm Reset
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
