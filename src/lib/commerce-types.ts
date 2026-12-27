export type ProductCategory =
  | "Instruments"
  | "Consumables"
  | "Equipment"
  | "Infection Control"
  | "Orthodontic Supplies";

export type DealerTier = "Standard" | "Silver" | "Gold";

export type OrderStatus =
  | "Draft"
  | "Placed"
  | "Processing"
  | "Dispatched"
  | "Delivered"
  | "Cancelled";

export type InvoiceStatus = "Paid" | "Partial" | "Pending";

export type QuotationStatus =
  | "Draft"
  | "Sent"
  | "Accepted"
  | "Rejected"
  | "Expired"
  | "Converted";

export type StockMovementType =
  | "Inbound"
  | "Outbound"
  | "Adjustment"
  | "Received"
  | "Sold"
  | "Damaged"
  | "Correction";

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: ProductCategory;
  description: string;
  unit: string;
  sellingPriceInr: number;
  dealerPriceInr: number;
  stock: number;
  reorderLevel: number;
  moq?: number;
  packSize?: string;
  specifications?: string;
}

export interface Dealer {
  id: string;
  code: string;
  businessName: string;
  contactPerson: string;
  phone: string;
  email?: string;
  city: string;
  tier: DealerTier;
  creditLimitInr?: number;
  status?: "Active" | "Inactive";
}

export interface OrderItem {
  productId: string;
  quantity: number;
  unitPriceInr: number;
}

export interface OrderStatusEvent {
  status: OrderStatus;
  date: string;
  note?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  dealerId: string;
  date: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotalInr?: number;
  estimatedTaxInr?: number;
  totalInr: number;
  deliveryAddress?: string;
  notes?: string;
  adminNote?: string;
  stockDeducted?: boolean;
  statusHistory?: OrderStatusEvent[];
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface CommercePaymentEntry {
  id: string;
  amountInr: number;
  date: string;
  method: "Bank Transfer" | "UPI (Demo)" | "Cheque (Demo)" | "Cash";
  note?: string;
}

export interface CommerceInvoice {
  id: string;
  invoiceNumber: string;
  orderId: string;
  dealerId: string;
  date: string;
  items?: OrderItem[];
  subtotalInr?: number;
  taxRatePct?: number;
  taxInr?: number;
  discountInr?: number;
  totalInr: number;
  paidInr: number;
  status: InvoiceStatus;
  payments?: CommercePaymentEntry[];
}

export interface QuotationRequest {
  id: string;
  quoteNumber: string;
  dealerId: string;
  date: string;
  itemCount: number;
  items?: OrderItem[];
  notes?: string;
  estimatedTotalInr: number;
  status: QuotationStatus;
}

export interface StockMovement {
  id: string;
  productId: string;
  date: string;
  type: StockMovementType;
  quantityDelta: number;
  reference: string;
}

export interface CommerceDemoDataset {
  products: Product[];
  dealers: Dealer[];
  orders: Order[];
  invoices: CommerceInvoice[];
  quotations: QuotationRequest[];
  stockMovements: StockMovement[];
}
