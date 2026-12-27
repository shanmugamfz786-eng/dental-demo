export type AppointmentStatus =
  | "Scheduled"
  | "Confirmed"
  | "Checked In"
  | "Completed"
  | "Cancelled"
  | "No-show";

export type AppointmentType =
  | "Consultation"
  | "Routine Checkup"
  | "Procedure"
  | "Follow-up"
  | "Emergency";

export type TreatmentStatus = "Planned" | "In Progress" | "Completed";

export type InvoiceStatus = "Paid" | "Partial" | "Pending";

export interface Dentist {
  id: string;
  name: string;
  specialty: string;
  availability: string;
  chair: string;
}

export interface Patient {
  id: string;
  code: string;
  name: string;
  phone: string;
  email: string;
  age: number;
  gender: "Female" | "Male" | "Other";
  registeredDate: string;
  lastVisitDate: string;
  dob?: string;
  address?: string;
  notes: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  dentistId: string;
  date: string;
  time: string;
  durationMin: number;
  appointmentType: AppointmentType;
  reason: string;
  notes?: string;
  status: AppointmentStatus;
}

export interface TreatmentCategory {
  id: string;
  name: string;
  defaultFeeInr: number;
}

export interface TreatmentRecord {
  id: string;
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

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPriceInr: number;
}

export interface PaymentEntry {
  id: string;
  amountInr: number;
  date: string;
  method: "Cash" | "UPI (Demo)" | "Card (Demo)" | "Bank Transfer";
  note?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  patientId: string;
  date: string;
  subtotalInr?: number;
  discountInr?: number;
  totalInr: number;
  paidInr: number;
  status: InvoiceStatus;
  description: string;
  items?: InvoiceLineItem[];
  payments?: PaymentEntry[];
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  unit: string;
  stock: number;
  reorderLevel: number;
  unitCostInr: number;
}

export interface ClinicStockMovement {
  id: string;
  itemId: string;
  date: string;
  reason: "Received" | "Used" | "Damaged" | "Correction";
  quantityDelta: number;
  note?: string;
}

export interface ClinicDemoDataset {
  dentists: Dentist[];
  patients: Patient[];
  appointments: Appointment[];
  treatmentCategories: TreatmentCategory[];
  treatments: TreatmentRecord[];
  invoices: Invoice[];
  inventory: InventoryItem[];
  stockMovements?: ClinicStockMovement[];
}
