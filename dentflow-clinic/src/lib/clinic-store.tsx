"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type {
  Appointment,
  AppointmentStatus,
  AppointmentType,
  ClinicDemoDataset,
  ClinicStockMovement,
  InventoryItem,
  Invoice,
  InvoiceLineItem,
  Patient,
  PaymentEntry,
  TreatmentRecord,
  TreatmentStatus,
} from "./clinic-types";
import { createClinicSeedData } from "./clinic-seed";

const STORAGE_KEY = "dentflow_clinic_demo_v1";
const FALLBACK_TODAY_ISO = "2026-12-25";

function getClientTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function saveDataset(dataset: ClinicDemoDataset) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(dataset));
  } catch {
    // Ignore storage write errors
  }
}

export interface NewPatientInput {
  name: string;
  phone: string;
  email?: string;
  age?: number;
  gender?: "Female" | "Male" | "Other";
  dob?: string;
  address?: string;
  notes?: string;
}

export interface NewAppointmentInput {
  patientId: string;
  dentistId: string;
  date: string;
  time: string;
  durationMin?: number;
  appointmentType: AppointmentType;
  reason: string;
  notes?: string;
}

export interface NewTreatmentInput {
  patientId: string;
  dentistId: string;
  categoryId: string;
  appointmentId?: string;
  toothNumber: string;
  procedure: string;
  date: string;
  status: TreatmentStatus;
  feeInr: number;
  notes: string;
}

export interface NewInvoiceInput {
  patientId: string;
  date: string;
  items: InvoiceLineItem[];
  discountInr: number;
  description?: string;
}

export interface RecordPaymentInput {
  amountInr: number;
  date: string;
  method: PaymentEntry["method"];
  note?: string;
}

export interface InventoryItemInput {
  sku: string;
  name: string;
  category: string;
  unit: string;
  stock: number;
  reorderLevel: number;
  unitCostInr: number;
}

type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

interface ClinicDataContextValue {
  data: ClinicDemoDataset;
  todayIso: string;
  isHydrated: boolean;
  resetDemoData: () => void;
  addPatient: (input: NewPatientInput) => ActionResult<Patient>;
  updatePatient: (
    id: string,
    patch: Partial<NewPatientInput>
  ) => ActionResult<Patient>;
  addAppointment: (input: NewAppointmentInput) => ActionResult<Appointment>;
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  rescheduleAppointment: (
    id: string,
    date: string,
    time: string
  ) => ActionResult<Appointment>;
  addTreatmentRecord: (input: NewTreatmentInput) => ActionResult<TreatmentRecord>;
  updateTreatmentStatus: (id: string, status: TreatmentStatus) => void;
  createInvoice: (input: NewInvoiceInput) => ActionResult<Invoice>;
  recordInvoicePayment: (
    invoiceId: string,
    input: RecordPaymentInput
  ) => ActionResult<Invoice>;
  addInventoryItem: (input: InventoryItemInput) => ActionResult<InventoryItem>;
  updateInventoryItem: (
    id: string,
    patch: Partial<InventoryItemInput>
  ) => ActionResult<InventoryItem>;
  adjustInventoryStock: (
    itemId: string,
    reason: ClinicStockMovement["reason"],
    quantityDelta: number,
    note?: string
  ) => ActionResult<InventoryItem>;
}

const ClinicDataContext = createContext<ClinicDataContextValue | null>(null);

function hasDoctorConflict(
  appointments: Appointment[],
  dentistId: string,
  date: string,
  time: string,
  excludeId?: string
): boolean {
  return appointments.some(
    (apt) =>
      apt.id !== excludeId &&
      apt.dentistId === dentistId &&
      apt.date === date &&
      apt.time === time &&
      apt.status !== "Cancelled" &&
      apt.status !== "No-show"
  );
}

export function ClinicDataProvider({ children }: { children: ReactNode }) {
  const [todayIso, setTodayIso] = useState<string>(FALLBACK_TODAY_ISO);
  const [data, setData] = useState<ClinicDemoDataset>(() =>
    createClinicSeedData(FALLBACK_TODAY_ISO)
  );
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const clientToday = getClientTodayIso();
      setTodayIso(clientToday);
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as ClinicDemoDataset;
          if (
            parsed &&
            Array.isArray(parsed.patients) &&
            Array.isArray(parsed.appointments)
          ) {
            setData(parsed);
          }
        } else {
          const seeded = createClinicSeedData(clientToday);
          setData(seeded);
          saveDataset(seeded);
        }
      } catch {
        // Fall back to in-memory seed if localStorage is unavailable
      } finally {
        setIsHydrated(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const updateAndPersist = useCallback(
    (updater: (prev: ClinicDemoDataset) => ClinicDemoDataset) => {
      setData((prev) => {
        const next = updater(prev);
        saveDataset(next);
        return next;
      });
    },
    []
  );

  const resetDemoData = useCallback(() => {
    const clientToday = getClientTodayIso();
    const fresh = createClinicSeedData(clientToday);
    setTodayIso(clientToday);
    setData(fresh);
    saveDataset(fresh);
  }, []);

  const addPatient = useCallback(
    (input: NewPatientInput): ActionResult<Patient> => {
      const name = input.name.trim();
      const phone = input.phone.trim();
      if (!name) return { ok: false, error: "Patient name is required." };
      if (!phone || phone.length < 7) {
        return { ok: false, error: "A valid fictional phone number is required." };
      }

      const nextNum = 1001 + data.patients.length;
      const created: Patient = {
        id: `pat-${Date.now().toString(36)}`,
        code: `BS-${nextNum}`,
        name,
        phone,
        email: input.email?.trim() || `${name.toLowerCase().replace(/\s+/g, ".")}@demo.example`,
        age: input.age && input.age > 0 ? input.age : 30,
        gender: input.gender ?? "Other",
        dob: input.dob || undefined,
        address: input.address?.trim() || undefined,
        registeredDate: todayIso,
        lastVisitDate: todayIso,
        notes: input.notes?.trim() || "New demo patient record.",
      };

      updateAndPersist((prev) => ({
        ...prev,
        patients: [created, ...prev.patients],
      }));
      return { ok: true, data: created };
    },
    [data.patients.length, todayIso, updateAndPersist]
  );

  const updatePatient = useCallback(
    (id: string, patch: Partial<NewPatientInput>): ActionResult<Patient> => {
      const existing = data.patients.find((p) => p.id === id);
      if (!existing) return { ok: false, error: "Patient not found." };
      const name = patch.name !== undefined ? patch.name.trim() : existing.name;
      const phone =
        patch.phone !== undefined ? patch.phone.trim() : existing.phone;
      if (!name) return { ok: false, error: "Patient name is required." };
      if (!phone || phone.length < 7) {
        return { ok: false, error: "A valid fictional phone number is required." };
      }

      const updated: Patient = {
        ...existing,
        name,
        phone,
        email: patch.email !== undefined ? patch.email.trim() : existing.email,
        age: patch.age !== undefined ? patch.age : existing.age,
        gender: patch.gender ?? existing.gender,
        dob: patch.dob !== undefined ? patch.dob : existing.dob,
        address:
          patch.address !== undefined ? patch.address.trim() : existing.address,
        notes: patch.notes !== undefined ? patch.notes.trim() : existing.notes,
      };

      updateAndPersist((prev) => ({
        ...prev,
        patients: prev.patients.map((p) => (p.id === id ? updated : p)),
      }));
      return { ok: true, data: updated };
    },
    [data.patients, updateAndPersist]
  );

  const addAppointment = useCallback(
    (input: NewAppointmentInput): ActionResult<Appointment> => {
      if (!input.patientId) return { ok: false, error: "Select a patient." };
      if (!input.dentistId) return { ok: false, error: "Select a dentist." };
      if (!input.date || !input.time) {
        return { ok: false, error: "Date and time are required." };
      }
      if (!input.reason.trim()) {
        return { ok: false, error: "Appointment reason is required." };
      }

      if (
        hasDoctorConflict(
          data.appointments,
          input.dentistId,
          input.date,
          input.time
        )
      ) {
        return {
          ok: false,
          error:
            "This dentist already has an active appointment at that date and time.",
        };
      }

      const created: Appointment = {
        id: `apt-${Date.now().toString(36)}`,
        patientId: input.patientId,
        dentistId: input.dentistId,
        date: input.date,
        time: input.time,
        durationMin: input.durationMin ?? 30,
        appointmentType: input.appointmentType,
        reason: input.reason.trim(),
        notes: input.notes?.trim() || undefined,
        status: "Scheduled",
      };

      updateAndPersist((prev) => ({
        ...prev,
        appointments: [created, ...prev.appointments],
        patients: prev.patients.map((p) =>
          p.id === input.patientId ? { ...p, lastVisitDate: input.date } : p
        ),
      }));
      return { ok: true, data: created };
    },
    [data.appointments, updateAndPersist]
  );

  const updateAppointmentStatus = useCallback(
    (id: string, status: AppointmentStatus) => {
      updateAndPersist((prev) => ({
        ...prev,
        appointments: prev.appointments.map((apt) =>
          apt.id === id ? { ...apt, status } : apt
        ),
      }));
    },
    [updateAndPersist]
  );

  const rescheduleAppointment = useCallback(
    (id: string, date: string, time: string): ActionResult<Appointment> => {
      const existing = data.appointments.find((a) => a.id === id);
      if (!existing) return { ok: false, error: "Appointment not found." };
      if (!date || !time) {
        return { ok: false, error: "New date and time are required." };
      }
      if (
        hasDoctorConflict(
          data.appointments,
          existing.dentistId,
          date,
          time,
          existing.id
        )
      ) {
        return {
          ok: false,
          error:
            "Selected dentist already has an active appointment at that slot.",
        };
      }

      const updated: Appointment = {
        ...existing,
        date,
        time,
        status: existing.status === "Cancelled" ? "Scheduled" : existing.status,
      };

      updateAndPersist((prev) => ({
        ...prev,
        appointments: prev.appointments.map((a) => (a.id === id ? updated : a)),
      }));
      return { ok: true, data: updated };
    },
    [data.appointments, updateAndPersist]
  );

  const addTreatmentRecord = useCallback(
    (input: NewTreatmentInput): ActionResult<TreatmentRecord> => {
      if (!input.patientId) return { ok: false, error: "Select a patient." };
      if (!input.dentistId) return { ok: false, error: "Select a dentist." };
      if (!input.procedure.trim()) {
        return { ok: false, error: "Procedure / treatment name is required." };
      }
      if (!input.toothNumber.trim()) {
        return { ok: false, error: "Tooth number(s) or arch is required." };
      }
      if (input.feeInr < 0) {
        return { ok: false, error: "Fee cannot be negative." };
      }

      const created: TreatmentRecord = {
        id: `trt-${Date.now().toString(36)}`,
        patientId: input.patientId,
        dentistId: input.dentistId,
        categoryId: input.categoryId,
        appointmentId: input.appointmentId || undefined,
        toothNumber: input.toothNumber.trim(),
        procedure: input.procedure.trim(),
        date: input.date || todayIso,
        status: input.status,
        feeInr: input.feeInr,
        notes: input.notes.trim() || "Illustrative demo clinical note.",
      };

      updateAndPersist((prev) => ({
        ...prev,
        treatments: [created, ...prev.treatments],
        patients: prev.patients.map((p) =>
          p.id === input.patientId ? { ...p, lastVisitDate: created.date } : p
        ),
      }));
      return { ok: true, data: created };
    },
    [todayIso, updateAndPersist]
  );

  const updateTreatmentStatus = useCallback(
    (id: string, status: TreatmentStatus) => {
      updateAndPersist((prev) => ({
        ...prev,
        treatments: prev.treatments.map((t) =>
          t.id === id ? { ...t, status } : t
        ),
      }));
    },
    [updateAndPersist]
  );

  const createInvoice = useCallback(
    (input: NewInvoiceInput): ActionResult<Invoice> => {
      if (!input.patientId) return { ok: false, error: "Select a patient." };
      if (input.items.length === 0) {
        return { ok: false, error: "Add at least one line item." };
      }
      for (const item of input.items) {
        if (!item.description.trim() || item.quantity <= 0 || item.unitPriceInr < 0) {
          return {
            ok: false,
            error: "All line items must have a description, quantity > 0, and non-negative price.",
          };
        }
      }

      const subtotal = input.items.reduce(
        (sum, i) => sum + i.quantity * i.unitPriceInr,
        0
      );
      const discount = Math.max(0, Math.min(subtotal, input.discountInr || 0));
      const totalInr = Math.max(0, subtotal - discount);
      const nextNum = 42 + data.invoices.length;

      const created: Invoice = {
        id: `inv-${Date.now().toString(36)}`,
        invoiceNumber: `INV-2026-0${nextNum}`,
        patientId: input.patientId,
        date: input.date || todayIso,
        subtotalInr: subtotal,
        discountInr: discount,
        totalInr,
        paidInr: 0,
        status: totalInr === 0 ? "Paid" : "Pending",
        description:
          input.description?.trim() ||
          input.items.map((i) => i.description).join(", "),
        items: input.items,
        payments: [],
      };

      updateAndPersist((prev) => ({
        ...prev,
        invoices: [created, ...prev.invoices],
      }));
      return { ok: true, data: created };
    },
    [data.invoices.length, todayIso, updateAndPersist]
  );

  const recordInvoicePayment = useCallback(
    (invoiceId: string, input: RecordPaymentInput): ActionResult<Invoice> => {
      const existing = data.invoices.find((i) => i.id === invoiceId);
      if (!existing) return { ok: false, error: "Invoice not found." };
      const balance = Math.max(0, existing.totalInr - existing.paidInr);
      if (input.amountInr <= 0) {
        return { ok: false, error: "Payment amount must be greater than zero." };
      }
      if (input.amountInr > balance) {
        return {
          ok: false,
          error: `Payment exceeds remaining balance (${balance}).`,
        };
      }

      const entry: PaymentEntry = {
        id: `pay-${Date.now().toString(36)}`,
        amountInr: input.amountInr,
        date: input.date || todayIso,
        method: input.method,
        note: input.note?.trim() || undefined,
      };
      const nextPaid = existing.paidInr + input.amountInr;
      const nextStatus: Invoice["status"] =
        nextPaid >= existing.totalInr
          ? "Paid"
          : nextPaid > 0
            ? "Partial"
            : "Pending";

      const updated: Invoice = {
        ...existing,
        paidInr: nextPaid,
        status: nextStatus,
        payments: [...(existing.payments ?? []), entry],
      };

      updateAndPersist((prev) => ({
        ...prev,
        invoices: prev.invoices.map((i) => (i.id === invoiceId ? updated : i)),
      }));
      return { ok: true, data: updated };
    },
    [data.invoices, todayIso, updateAndPersist]
  );

  const addInventoryItem = useCallback(
    (input: InventoryItemInput): ActionResult<InventoryItem> => {
      const sku = input.sku.trim().toUpperCase();
      const name = input.name.trim();
      if (!sku || !name) {
        return { ok: false, error: "SKU and item name are required." };
      }
      if (input.stock < 0 || input.reorderLevel < 0 || input.unitCostInr < 0) {
        return {
          ok: false,
          error: "Stock, reorder level, and unit cost cannot be negative.",
        };
      }
      const created: InventoryItem = {
        id: `stk-${Date.now().toString(36)}`,
        sku,
        name,
        category: input.category.trim() || "General",
        unit: input.unit.trim() || "Unit",
        stock: input.stock,
        reorderLevel: input.reorderLevel,
        unitCostInr: input.unitCostInr,
      };
      updateAndPersist((prev) => ({
        ...prev,
        inventory: [created, ...prev.inventory],
      }));
      return { ok: true, data: created };
    },
    [updateAndPersist]
  );

  const updateInventoryItem = useCallback(
    (
      id: string,
      patch: Partial<InventoryItemInput>
    ): ActionResult<InventoryItem> => {
      const existing = data.inventory.find((i) => i.id === id);
      if (!existing) return { ok: false, error: "Inventory item not found." };
      const updated: InventoryItem = {
        ...existing,
        sku: patch.sku !== undefined ? patch.sku.trim().toUpperCase() : existing.sku,
        name: patch.name !== undefined ? patch.name.trim() : existing.name,
        category: patch.category !== undefined ? patch.category.trim() : existing.category,
        unit: patch.unit !== undefined ? patch.unit.trim() : existing.unit,
        stock: patch.stock !== undefined ? patch.stock : existing.stock,
        reorderLevel:
          patch.reorderLevel !== undefined
            ? patch.reorderLevel
            : existing.reorderLevel,
        unitCostInr:
          patch.unitCostInr !== undefined
            ? patch.unitCostInr
            : existing.unitCostInr,
      };
      if (updated.stock < 0 || updated.reorderLevel < 0 || updated.unitCostInr < 0) {
        return { ok: false, error: "Numeric values cannot be negative." };
      }
      updateAndPersist((prev) => ({
        ...prev,
        inventory: prev.inventory.map((i) => (i.id === id ? updated : i)),
      }));
      return { ok: true, data: updated };
    },
    [data.inventory, updateAndPersist]
  );

  const adjustInventoryStock = useCallback(
    (
      itemId: string,
      reason: ClinicStockMovement["reason"],
      quantityDelta: number,
      note?: string
    ): ActionResult<InventoryItem> => {
      const existing = data.inventory.find((i) => i.id === itemId);
      if (!existing) return { ok: false, error: "Inventory item not found." };
      if (quantityDelta === 0) {
        return { ok: false, error: "Adjustment quantity cannot be zero." };
      }
      const nextStock = existing.stock + quantityDelta;
      if (nextStock < 0) {
        return {
          ok: false,
          error: `Adjustment would result in negative stock (${nextStock}). Current stock: ${existing.stock}.`,
        };
      }

      const updated: InventoryItem = { ...existing, stock: nextStock };
      const movement: ClinicStockMovement = {
        id: `cmov-${Date.now().toString(36)}`,
        itemId,
        date: todayIso,
        reason,
        quantityDelta,
        note: note?.trim() || undefined,
      };

      updateAndPersist((prev) => ({
        ...prev,
        inventory: prev.inventory.map((i) => (i.id === itemId ? updated : i)),
        stockMovements: [movement, ...(prev.stockMovements ?? [])],
      }));
      return { ok: true, data: updated };
    },
    [data.inventory, todayIso, updateAndPersist]
  );

  return (
    <ClinicDataContext.Provider
      value={{
        data,
        todayIso,
        isHydrated,
        resetDemoData,
        addPatient,
        updatePatient,
        addAppointment,
        updateAppointmentStatus,
        rescheduleAppointment,
        addTreatmentRecord,
        updateTreatmentStatus,
        createInvoice,
        recordInvoicePayment,
        addInventoryItem,
        updateInventoryItem,
        adjustInventoryStock,
      }}
    >
      {children}
    </ClinicDataContext.Provider>
  );
}

export function useClinicData() {
  const ctx = useContext(ClinicDataContext);
  if (!ctx) {
    throw new Error("useClinicData must be used within a ClinicDataProvider");
  }
  return ctx;
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
