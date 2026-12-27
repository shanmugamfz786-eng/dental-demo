"use client";

import { useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import { CLINIC_BRAND } from "@/lib/clinic-navigation";
import { useClinicData } from "@/lib/clinic-store";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button, Input, Label, Select } from "@/components/ui/FormControls";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toast";

export default function AdminSettingsPage() {
  const { data, resetDemoData } = useClinicData();
  const { showToast } = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [clinicPhone, setClinicPhone] = useState("+91 80 4000 0100 (Demo)");
  const [clinicAddress, setClinicAddress] = useState(
    "14 Indiranagar 100ft Road, Bengaluru (Fictional)"
  );
  const [workingHours, setWorkingHours] = useState("Mon–Sat, 09:00 AM – 07:00 PM");
  const [slotDuration, setSlotDuration] = useState("30");

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    showToast({
      title: "Demo clinic preferences saved",
      description: `Slot duration set to ${slotDuration} minutes.`,
      tone: "success",
    });
  };

  const handleConfirmReset = () => {
    resetDemoData();
    setConfirmOpen(false);
    showToast({
      title: "Demo data reset",
      description:
        "BrightSmile Dental Care sample records have been restored to their initial state.",
      tone: "success",
    });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        title="Settings"
        description="Clinic profile, working hours, dentist roster, and demo environment controls."
        badge="DEMO DATA"
      />

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Clinic Profile & Hours</CardTitle>
              <CardDescription>Fictional walkthrough configuration</CardDescription>
            </div>
            <Badge variant="amber">DEMO DATA</Badge>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveConfig} className="space-y-3.5 text-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 text-xs">
                <span className="text-slate-500">Product & Brand</span>
                <span className="font-medium text-slate-900">
                  {CLINIC_BRAND.productName} by {CLINIC_BRAND.vendorName}
                </span>
              </div>
              <div>
                <Label htmlFor="set-phone">Clinic Phone (Fictional)</Label>
                <Input
                  id="set-phone"
                  value={clinicPhone}
                  onChange={(e) => setClinicPhone(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="set-addr">Clinic Address (Fictional)</Label>
                <Input
                  id="set-addr"
                  value={clinicAddress}
                  onChange={(e) => setClinicAddress(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="set-hours">Working Hours</Label>
                  <Input
                    id="set-hours"
                    value={workingHours}
                    onChange={(e) => setWorkingHours(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="set-slot">Default Slot (Min)</Label>
                  <Select
                    id="set-slot"
                    value={slotDuration}
                    onChange={(e) => setSlotDuration(e.target.value)}
                  >
                    <option value="15">15 min</option>
                    <option value="30">30 min</option>
                    <option value="45">45 min</option>
                    <option value="60">60 min</option>
                  </Select>
                </div>
              </div>
              <Button type="submit" variant="secondary" className="w-full">
                <Save className="h-3.5 w-3.5" />
                Save Demo Preferences
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Demo Data Management</CardTitle>
                <CardDescription>
                  Reset seeded clinic data between client walkthroughs
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm leading-relaxed text-slate-600">
                Restore all fictional dentists ({data.dentists.length}), patients
                ({data.patients.length}), appointments ({data.appointments.length}),
                treatments, invoices, and inventory items to their clean initial
                state.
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

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Clinician Roster ({data.dentists.length})</CardTitle>
                <CardDescription>Fictional doctors in this demo</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-slate-100 text-xs">
                {data.dentists.map((d) => (
                  <li key={d.id} className="flex items-center justify-between py-2">
                    <div>
                      <p className="font-medium text-slate-900">{d.name}</p>
                      <p className="text-slate-500">{d.specialty}</p>
                    </div>
                    <Badge variant="teal">{d.chair}</Badge>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Reset Demo Data?"
        description="This will overwrite any local demo edits and restore the original fictional BrightSmile Dental Care dataset."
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
