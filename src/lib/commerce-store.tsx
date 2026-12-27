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
  CartItem,
  CommerceDemoDataset,
  CommerceInvoice,
  CommercePaymentEntry,
  Dealer,
  DealerTier,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  ProductCategory,
  QuotationRequest,
  QuotationStatus,
  StockMovement,
} from "./commerce-types";
import { createCommerceSeedData } from "./commerce-seed";

const STORAGE_KEY = "dentflow_commerce_demo_v1";
const FALLBACK_TODAY_ISO = "2026-12-25";

function getClientTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function saveDataset(dataset: CommerceDemoDataset) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(dataset));
  } catch {
    // Ignore storage write errors
  }
}

export interface ProductInput {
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

export interface DealerInput {
  businessName: string;
  contactPerson: string;
  phone: string;
  email?: string;
  city: string;
  tier: DealerTier;
  creditLimitInr?: number;
  status?: "Active" | "Inactive";
}

export interface PlaceOrderInput {
  dealerId: string;
  deliveryAddress: string;
  notes?: string;
}

export interface CreateQuotationInput {
  dealerId: string;
  date: string;
  items: Array<{ productId: string; quantity: number }>;
  notes?: string;
}

export interface GenerateInvoiceInput {
  orderId: string;
  taxRatePct: number;
  discountInr: number;
}

export interface RecordCommercePaymentInput {
  amountInr: number;
  date: string;
  method: CommercePaymentEntry["method"];
  note?: string;
}

type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

interface CommerceDataContextValue {
  data: CommerceDemoDataset;
  todayIso: string;
  isHydrated: boolean;
  selectedDealerId: string | null;
  setSelectedDealerId: (id: string | null) => void;
  cart: CartItem[];
  addToCart: (productId: string, quantity?: number) => ActionResult<CartItem>;
  updateCartQuantity: (
    productId: string,
    quantity: number
  ) => ActionResult<CartItem>;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  placeDemoOrder: (input: PlaceOrderInput) => ActionResult<Order>;
  updateOrderStatus: (
    orderId: string,
    status: OrderStatus,
    note?: string
  ) => ActionResult<Order>;
  addOrderAdminNote: (orderId: string, adminNote: string) => void;
  reorderFromOrder: (orderId: string) => ActionResult<{ addedCount: number; skippedCount: number }>;
  resetDemoData: () => void;
  addProduct: (input: ProductInput) => ActionResult<Product>;
  updateProduct: (
    id: string,
    patch: Partial<ProductInput>
  ) => ActionResult<Product>;
  addDealer: (input: DealerInput) => ActionResult<Dealer>;
  updateDealer: (
    id: string,
    patch: Partial<DealerInput>
  ) => ActionResult<Dealer>;
  adjustProductStock: (
    productId: string,
    reason: "Received" | "Sold" | "Damaged" | "Correction",
    quantityDelta: number,
    reference?: string
  ) => ActionResult<Product>;
  createQuotation: (input: CreateQuotationInput) => ActionResult<QuotationRequest>;
  updateQuotationStatus: (id: string, status: QuotationStatus) => void;
  convertQuotationToOrder: (quotationId: string) => ActionResult<Order>;
  generateInvoiceFromOrder: (
    input: GenerateInvoiceInput
  ) => ActionResult<CommerceInvoice>;
  recordCommercePayment: (
    invoiceId: string,
    input: RecordCommercePaymentInput
  ) => ActionResult<CommerceInvoice>;
}

const CommerceDataContext = createContext<CommerceDataContextValue | null>(null);

export function CommerceDataProvider({ children }: { children: ReactNode }) {
  const [todayIso, setTodayIso] = useState<string>(FALLBACK_TODAY_ISO);
  const [data, setData] = useState<CommerceDemoDataset>(() =>
    createCommerceSeedData(FALLBACK_TODAY_ISO)
  );
  const [isHydrated, setIsHydrated] = useState(false);
  const [selectedDealerId, setSelectedDealerId] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const clientToday = getClientTodayIso();
      setTodayIso(clientToday);
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as CommerceDemoDataset;
          if (
            parsed &&
            Array.isArray(parsed.products) &&
            Array.isArray(parsed.orders)
          ) {
            setData(parsed);
          }
        } else {
          const seeded = createCommerceSeedData(clientToday);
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
    (updater: (prev: CommerceDemoDataset) => CommerceDemoDataset) => {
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
    const fresh = createCommerceSeedData(clientToday);
    setTodayIso(clientToday);
    setSelectedDealerId(null);
    setCart([]);
    setData(fresh);
    saveDataset(fresh);
  }, []);

  const addToCart = useCallback(
    (productId: string, quantity?: number): ActionResult<CartItem> => {
      const product = data.products.find((p) => p.id === productId);
      if (!product) return { ok: false, error: "Product not found." };
      if (product.stock <= 0) {
        return { ok: false, error: "This product is currently out of stock." };
      }

      const moq = product.moq ?? 1;
      const existing = cart.find((c) => c.productId === productId);
      const addQty = quantity ?? moq;
      const nextQty = (existing ? existing.quantity : 0) + addQty;

      if (nextQty < moq) {
        return {
          ok: false,
          error: `Minimum order quantity (MOQ) is ${moq}.`,
        };
      }
      if (nextQty > product.stock) {
        return {
          ok: false,
          error: `Only ${product.stock} units available in demo stock.`,
        };
      }

      const item: CartItem = { productId, quantity: nextQty };
      setCart((prev) => {
        const idx = prev.findIndex((c) => c.productId === productId);
        if (idx >= 0) {
          return prev.map((c) => (c.productId === productId ? item : c));
        }
        return [...prev, item];
      });
      return { ok: true, data: item };
    },
    [cart, data.products]
  );

  const updateCartQuantity = useCallback(
    (productId: string, quantity: number): ActionResult<CartItem> => {
      const product = data.products.find((p) => p.id === productId);
      if (!product) return { ok: false, error: "Product not found." };
      const moq = product.moq ?? 1;
      if (quantity < moq) {
        return {
          ok: false,
          error: `Quantity cannot be less than MOQ (${moq}).`,
        };
      }
      if (quantity > product.stock) {
        return {
          ok: false,
          error: `Requested quantity exceeds available stock (${product.stock}).`,
        };
      }
      const item: CartItem = { productId, quantity };
      setCart((prev) =>
        prev.map((c) => (c.productId === productId ? item : c))
      );
      return { ok: true, data: item };
    },
    [data.products]
  );

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((c) => c.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const placeDemoOrder = useCallback(
    (input: PlaceOrderInput): ActionResult<Order> => {
      const dealer = data.dealers.find((d) => d.id === input.dealerId);
      if (!dealer) return { ok: false, error: "Select a demo dealer." };
      if (cart.length === 0) {
        return { ok: false, error: "Cart is empty." };
      }
      if (!input.deliveryAddress.trim()) {
        return { ok: false, error: "Fictional delivery address is required." };
      }

      const orderItems: OrderItem[] = [];
      for (const line of cart) {
        const product = data.products.find((p) => p.id === line.productId);
        if (!product) return { ok: false, error: "Cart contains unknown SKU." };
        const moq = product.moq ?? 1;
        if (line.quantity < moq) {
          return {
            ok: false,
            error: `${product.name} requires a minimum of ${moq}.`,
          };
        }
        if (line.quantity > product.stock) {
          return {
            ok: false,
            error: `Insufficient stock for ${product.name} (${product.stock} available).`,
          };
        }
        orderItems.push({
          productId: product.id,
          quantity: line.quantity,
          unitPriceInr: getDealerApplicablePrice(product, dealer.tier),
        });
      }

      const subtotal = orderItems.reduce(
        (sum, i) => sum + i.quantity * i.unitPriceInr,
        0
      );
      const estimatedTax = Math.round(subtotal * 0.12);
      const totalInr = subtotal + estimatedTax;
      const orderNum = `ORD-2026-${202 + data.orders.length}`;

      const created: Order = {
        id: `ord-${Date.now().toString(36)}`,
        orderNumber: orderNum,
        dealerId: dealer.id,
        date: todayIso,
        status: "Placed",
        items: orderItems,
        subtotalInr: subtotal,
        estimatedTaxInr: estimatedTax,
        totalInr,
        deliveryAddress: input.deliveryAddress.trim(),
        notes: input.notes?.trim() || undefined,
        stockDeducted: true,
        statusHistory: [
          {
            status: "Placed",
            date: todayIso,
            note: "Demo bulk order submitted; stock deducted.",
          },
        ],
      };

      const newMovements: StockMovement[] = orderItems.map((item, idx) => ({
        id: `mov-${Date.now().toString(36)}-${idx}`,
        productId: item.productId,
        date: todayIso,
        type: "Outbound",
        quantityDelta: -item.quantity,
        reference: orderNum,
      }));

      updateAndPersist((prev) => ({
        ...prev,
        orders: [created, ...prev.orders],
        products: prev.products.map((p) => {
          const ordered = orderItems.find((i) => i.productId === p.id);
          return ordered ? { ...p, stock: p.stock - ordered.quantity } : p;
        }),
        stockMovements: [...newMovements, ...prev.stockMovements],
      }));

      setCart([]);
      return { ok: true, data: created };
    },
    [cart, data.dealers, data.orders.length, data.products, todayIso, updateAndPersist]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus, note?: string): ActionResult<Order> => {
      const existing = data.orders.find((o) => o.id === orderId);
      if (!existing) return { ok: false, error: "Order not found." };
      if (existing.status === "Delivered" && status === "Cancelled") {
        return {
          ok: false,
          error: "Delivered orders cannot be cancelled.",
        };
      }

      const shouldRestoreStock =
        status === "Cancelled" &&
        existing.status !== "Cancelled" &&
        existing.status !== "Draft" &&
        existing.stockDeducted !== false;

      const updated: Order = {
        ...existing,
        status,
        stockDeducted: shouldRestoreStock ? false : existing.stockDeducted,
        statusHistory: [
          ...(existing.statusHistory ?? [
            { status: existing.status, date: existing.date },
          ]),
          { status, date: todayIso, note },
        ],
      };

      const restoredMovements: StockMovement[] = shouldRestoreStock
        ? existing.items.map((item, idx) => ({
            id: `mov-rst-${Date.now().toString(36)}-${idx}`,
            productId: item.productId,
            date: todayIso,
            type: "Inbound",
            quantityDelta: item.quantity,
            reference: `Cancelled ${existing.orderNumber}`,
          }))
        : [];

      updateAndPersist((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o.id === orderId ? updated : o)),
        products: shouldRestoreStock
          ? prev.products.map((p) => {
              const line = existing.items.find((i) => i.productId === p.id);
              return line ? { ...p, stock: p.stock + line.quantity } : p;
            })
          : prev.products,
        stockMovements:
          restoredMovements.length > 0
            ? [...restoredMovements, ...prev.stockMovements]
            : prev.stockMovements,
      }));

      return { ok: true, data: updated };
    },
    [data.orders, todayIso, updateAndPersist]
  );

  const addOrderAdminNote = useCallback(
    (orderId: string, adminNote: string) => {
      updateAndPersist((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, adminNote: adminNote.trim() } : o
        ),
      }));
    },
    [updateAndPersist]
  );

  const reorderFromOrder = useCallback(
    (
      orderId: string
    ): ActionResult<{ addedCount: number; skippedCount: number }> => {
      const order = data.orders.find((o) => o.id === orderId);
      if (!order) return { ok: false, error: "Original order not found." };

      setSelectedDealerId(order.dealerId);
      const nextCart: CartItem[] = [];
      let skippedCount = 0;

      for (const item of order.items) {
        const product = data.products.find((p) => p.id === item.productId);
        if (!product || product.stock < (product.moq ?? 1)) {
          skippedCount += 1;
          continue;
        }
        const qty = Math.min(
          product.stock,
          Math.max(product.moq ?? 1, item.quantity)
        );
        nextCart.push({ productId: product.id, quantity: qty });
      }

      setCart(nextCart);
      return {
        ok: true,
        data: { addedCount: nextCart.length, skippedCount },
      };
    },
    [data.orders, data.products]
  );

  const addProduct = useCallback(
    (input: ProductInput): ActionResult<Product> => {
      const sku = input.sku.trim().toUpperCase();
      const name = input.name.trim();
      const brand = input.brand.trim();
      if (!sku) return { ok: false, error: "Product SKU is required." };
      if (!name) return { ok: false, error: "Product name is required." };
      if (!brand) return { ok: false, error: "Brand name is required." };
      if (input.sellingPriceInr <= 0 || input.dealerPriceInr <= 0) {
        return { ok: false, error: "Prices must be greater than zero." };
      }
      if (input.stock < 0 || input.reorderLevel < 0) {
        return { ok: false, error: "Stock and reorder level cannot be negative." };
      }
      if (data.products.some((p) => p.sku.toUpperCase() === sku)) {
        return { ok: false, error: "A product with this SKU already exists." };
      }

      const created: Product = {
        id: `prd-${Date.now().toString(36)}`,
        sku,
        name,
        brand,
        category: input.category,
        description: input.description.trim() || "Demo dental supply item.",
        unit: input.unit.trim() || "Unit",
        sellingPriceInr: input.sellingPriceInr,
        dealerPriceInr: input.dealerPriceInr,
        stock: input.stock,
        reorderLevel: input.reorderLevel,
        moq: input.moq && input.moq > 0 ? input.moq : 1,
        packSize: input.packSize?.trim() || undefined,
        specifications: input.specifications?.trim() || undefined,
      };

      updateAndPersist((prev) => ({
        ...prev,
        products: [created, ...prev.products],
      }));
      return { ok: true, data: created };
    },
    [data.products, updateAndPersist]
  );

  const updateProduct = useCallback(
    (id: string, patch: Partial<ProductInput>): ActionResult<Product> => {
      const existing = data.products.find((p) => p.id === id);
      if (!existing) return { ok: false, error: "Product not found." };

      const sku =
        patch.sku !== undefined ? patch.sku.trim().toUpperCase() : existing.sku;
      const name = patch.name !== undefined ? patch.name.trim() : existing.name;
      const brand =
        patch.brand !== undefined ? patch.brand.trim() : existing.brand;
      const sellingPriceInr =
        patch.sellingPriceInr !== undefined
          ? patch.sellingPriceInr
          : existing.sellingPriceInr;
      const dealerPriceInr =
        patch.dealerPriceInr !== undefined
          ? patch.dealerPriceInr
          : existing.dealerPriceInr;
      const stock = patch.stock !== undefined ? patch.stock : existing.stock;
      const reorderLevel =
        patch.reorderLevel !== undefined
          ? patch.reorderLevel
          : existing.reorderLevel;

      if (!sku || !name || !brand) {
        return { ok: false, error: "SKU, name, and brand are required." };
      }
      if (sellingPriceInr <= 0 || dealerPriceInr <= 0) {
        return { ok: false, error: "Prices must be greater than zero." };
      }
      if (stock < 0 || reorderLevel < 0) {
        return { ok: false, error: "Stock and reorder level cannot be negative." };
      }

      const updated: Product = {
        ...existing,
        sku,
        name,
        brand,
        category: patch.category ?? existing.category,
        description:
          patch.description !== undefined
            ? patch.description.trim()
            : existing.description,
        unit: patch.unit !== undefined ? patch.unit.trim() : existing.unit,
        sellingPriceInr,
        dealerPriceInr,
        stock,
        reorderLevel,
        moq: patch.moq !== undefined ? patch.moq : existing.moq,
        packSize:
          patch.packSize !== undefined
            ? patch.packSize.trim()
            : existing.packSize,
        specifications:
          patch.specifications !== undefined
            ? patch.specifications.trim()
            : existing.specifications,
      };

      updateAndPersist((prev) => ({
        ...prev,
        products: prev.products.map((p) => (p.id === id ? updated : p)),
      }));
      return { ok: true, data: updated };
    },
    [data.products, updateAndPersist]
  );

  const addDealer = useCallback(
    (input: DealerInput): ActionResult<Dealer> => {
      const businessName = input.businessName.trim();
      const contactPerson = input.contactPerson.trim();
      const phone = input.phone.trim();
      const city = input.city.trim();

      if (!businessName) {
        return { ok: false, error: "Business name is required." };
      }
      if (!contactPerson) {
        return { ok: false, error: "Contact person is required." };
      }
      if (!phone || phone.length < 7) {
        return {
          ok: false,
          error: "A valid fictional phone number is required.",
        };
      }

      const nextNum = 101 + data.dealers.length;
      const created: Dealer = {
        id: `dlr-${Date.now().toString(36)}`,
        code: `DLR-${nextNum}`,
        businessName,
        contactPerson,
        phone,
        email:
          input.email?.trim() ||
          `${contactPerson.toLowerCase().replace(/\s+/g, ".")}@demo.example`,
        city: city || "Bengaluru",
        tier: input.tier,
        creditLimitInr:
          input.creditLimitInr && input.creditLimitInr >= 0
            ? input.creditLimitInr
            : 100000,
        status: input.status ?? "Active",
      };

      updateAndPersist((prev) => ({
        ...prev,
        dealers: [created, ...prev.dealers],
      }));
      return { ok: true, data: created };
    },
    [data.dealers.length, updateAndPersist]
  );

  const updateDealer = useCallback(
    (id: string, patch: Partial<DealerInput>): ActionResult<Dealer> => {
      const existing = data.dealers.find((d) => d.id === id);
      if (!existing) return { ok: false, error: "Dealer not found." };

      const businessName =
        patch.businessName !== undefined
          ? patch.businessName.trim()
          : existing.businessName;
      const contactPerson =
        patch.contactPerson !== undefined
          ? patch.contactPerson.trim()
          : existing.contactPerson;
      const phone =
        patch.phone !== undefined ? patch.phone.trim() : existing.phone;

      if (!businessName || !contactPerson || !phone) {
        return {
          ok: false,
          error: "Business name, contact person, and phone are required.",
        };
      }

      const updated: Dealer = {
        ...existing,
        businessName,
        contactPerson,
        phone,
        email:
          patch.email !== undefined ? patch.email.trim() : existing.email,
        city: patch.city !== undefined ? patch.city.trim() : existing.city,
        tier: patch.tier ?? existing.tier,
        creditLimitInr:
          patch.creditLimitInr !== undefined
            ? patch.creditLimitInr
            : existing.creditLimitInr,
        status: patch.status ?? existing.status ?? "Active",
      };

      updateAndPersist((prev) => ({
        ...prev,
        dealers: prev.dealers.map((d) => (d.id === id ? updated : d)),
      }));
      return { ok: true, data: updated };
    },
    [data.dealers, updateAndPersist]
  );

  const adjustProductStock = useCallback(
    (
      productId: string,
      reason: "Received" | "Sold" | "Damaged" | "Correction",
      quantityDelta: number,
      reference?: string
    ): ActionResult<Product> => {
      const existing = data.products.find((p) => p.id === productId);
      if (!existing) return { ok: false, error: "Product not found." };
      if (quantityDelta === 0) {
        return { ok: false, error: "Adjustment quantity cannot be zero." };
      }
      const nextStock = existing.stock + quantityDelta;
      if (nextStock < 0) {
        return {
          ok: false,
          error: `Adjustment would result in negative stock (${nextStock}). Current: ${existing.stock}.`,
        };
      }
      const updated: Product = { ...existing, stock: nextStock };
      const movement: StockMovement = {
        id: `mov-${Date.now().toString(36)}`,
        productId,
        date: todayIso,
        type: reason,
        quantityDelta,
        reference: reference?.trim() || `${reason} Adjustment`,
      };
      updateAndPersist((prev) => ({
        ...prev,
        products: prev.products.map((p) => (p.id === productId ? updated : p)),
        stockMovements: [movement, ...prev.stockMovements],
      }));
      return { ok: true, data: updated };
    },
    [data.products, todayIso, updateAndPersist]
  );

  const createQuotation = useCallback(
    (input: CreateQuotationInput): ActionResult<QuotationRequest> => {
      const dealer = data.dealers.find((d) => d.id === input.dealerId);
      if (!dealer) return { ok: false, error: "Select a dealer." };
      if (input.items.length === 0) {
        return { ok: false, error: "Add at least one product line." };
      }
      const lineItems: OrderItem[] = [];
      for (const line of input.items) {
        const prod = data.products.find((p) => p.id === line.productId);
        if (!prod || line.quantity <= 0) {
          return { ok: false, error: "All lines must have a valid product and quantity > 0." };
        }
        lineItems.push({
          productId: prod.id,
          quantity: line.quantity,
          unitPriceInr: getDealerApplicablePrice(prod, dealer.tier),
        });
      }
      const estimatedTotalInr = lineItems.reduce(
        (sum, l) => sum + l.quantity * l.unitPriceInr,
        0
      );
      const nextNum = 82 + data.quotations.length;
      const created: QuotationRequest = {
        id: `qt-${Date.now().toString(36)}`,
        quoteNumber: `QT-2026-0${nextNum}`,
        dealerId: dealer.id,
        date: input.date || todayIso,
        itemCount: lineItems.length,
        items: lineItems,
        notes: input.notes?.trim() || undefined,
        estimatedTotalInr,
        status: "Draft",
      };
      updateAndPersist((prev) => ({
        ...prev,
        quotations: [created, ...prev.quotations],
      }));
      return { ok: true, data: created };
    },
    [data.dealers, data.products, data.quotations.length, todayIso, updateAndPersist]
  );

  const updateQuotationStatus = useCallback(
    (id: string, status: QuotationStatus) => {
      updateAndPersist((prev) => ({
        ...prev,
        quotations: prev.quotations.map((q) =>
          q.id === id ? { ...q, status } : q
        ),
      }));
    },
    [updateAndPersist]
  );

  const convertQuotationToOrder = useCallback(
    (quotationId: string): ActionResult<Order> => {
      const quote = data.quotations.find((q) => q.id === quotationId);
      if (!quote) return { ok: false, error: "Quotation not found." };
      if (quote.status === "Converted") {
        return { ok: false, error: "This quotation has already been converted." };
      }
      if (quote.status !== "Accepted") {
        return {
          ok: false,
          error: "Only Accepted quotations can be converted to an order.",
        };
      }
      const items = quote.items ?? [];
      if (items.length === 0) {
        return {
          ok: false,
          error: "Quotation has no line items to convert.",
        };
      }
      for (const item of items) {
        const prod = data.products.find((p) => p.id === item.productId);
        if (!prod || prod.stock < item.quantity) {
          return {
            ok: false,
            error: `Insufficient stock for ${prod?.name ?? item.productId}.`,
          };
        }
      }

      const subtotal = items.reduce(
        (sum, i) => sum + i.quantity * i.unitPriceInr,
        0
      );
      const estimatedTax = Math.round(subtotal * 0.12);
      const orderNum = `ORD-2026-${202 + data.orders.length}`;
      const newOrder: Order = {
        id: `ord-${Date.now().toString(36)}`,
        orderNumber: orderNum,
        dealerId: quote.dealerId,
        date: todayIso,
        status: "Placed",
        items,
        subtotalInr: subtotal,
        estimatedTaxInr: estimatedTax,
        totalInr: subtotal + estimatedTax,
        notes: `Converted from ${quote.quoteNumber}`,
        stockDeducted: true,
        statusHistory: [
          {
            status: "Placed",
            date: todayIso,
            note: `Converted from ${quote.quoteNumber}; stock deducted.`,
          },
        ],
      };

      const movements: StockMovement[] = items.map((item, idx) => ({
        id: `mov-qt-${Date.now().toString(36)}-${idx}`,
        productId: item.productId,
        date: todayIso,
        type: "Outbound",
        quantityDelta: -item.quantity,
        reference: orderNum,
      }));

      updateAndPersist((prev) => ({
        ...prev,
        orders: [newOrder, ...prev.orders],
        quotations: prev.quotations.map((q) =>
          q.id === quotationId ? { ...q, status: "Converted" } : q
        ),
        products: prev.products.map((p) => {
          const line = items.find((i) => i.productId === p.id);
          return line ? { ...p, stock: p.stock - line.quantity } : p;
        }),
        stockMovements: [...movements, ...prev.stockMovements],
      }));
      return { ok: true, data: newOrder };
    },
    [data.orders.length, data.products, data.quotations, todayIso, updateAndPersist]
  );

  const generateInvoiceFromOrder = useCallback(
    (input: GenerateInvoiceInput): ActionResult<CommerceInvoice> => {
      const order = data.orders.find((o) => o.id === input.orderId);
      if (!order) return { ok: false, error: "Order not found." };
      if (order.status === "Cancelled" || order.status === "Draft") {
        return {
          ok: false,
          error: "Cannot generate an invoice for a Draft or Cancelled order.",
        };
      }
      if (data.invoices.some((i) => i.orderId === order.id)) {
        return {
          ok: false,
          error: "An invoice already exists for this order.",
        };
      }

      const subtotal = order.items.reduce(
        (sum, i) => sum + i.quantity * i.unitPriceInr,
        0
      );
      const discount = Math.max(0, Math.min(subtotal, input.discountInr || 0));
      const taxable = Math.max(0, subtotal - discount);
      const taxRate = Math.max(0, input.taxRatePct || 0);
      const taxInr = Math.round((taxable * taxRate) / 100);
      const totalInr = taxable + taxInr;
      const nextNum = 311 + data.invoices.length;

      const created: CommerceInvoice = {
        id: `cinv-${Date.now().toString(36)}`,
        invoiceNumber: `DINV-2026-${nextNum}`,
        orderId: order.id,
        dealerId: order.dealerId,
        date: todayIso,
        items: order.items,
        subtotalInr: subtotal,
        taxRatePct: taxRate,
        taxInr,
        discountInr: discount,
        totalInr,
        paidInr: 0,
        status: totalInr === 0 ? "Paid" : "Pending",
        payments: [],
      };

      updateAndPersist((prev) => ({
        ...prev,
        invoices: [created, ...prev.invoices],
      }));
      return { ok: true, data: created };
    },
    [data.invoices, data.orders, todayIso, updateAndPersist]
  );

  const recordCommercePayment = useCallback(
    (
      invoiceId: string,
      input: RecordCommercePaymentInput
    ): ActionResult<CommerceInvoice> => {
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

      const entry: CommercePaymentEntry = {
        id: `cpay-${Date.now().toString(36)}`,
        amountInr: input.amountInr,
        date: input.date || todayIso,
        method: input.method,
        note: input.note?.trim() || undefined,
      };
      const nextPaid = existing.paidInr + input.amountInr;
      const nextStatus: CommerceInvoice["status"] =
        nextPaid >= existing.totalInr
          ? "Paid"
          : nextPaid > 0
            ? "Partial"
            : "Pending";

      const updated: CommerceInvoice = {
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

  return (
    <CommerceDataContext.Provider
      value={{
        data,
        todayIso,
        isHydrated,
        selectedDealerId,
        setSelectedDealerId,
        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        placeDemoOrder,
        updateOrderStatus,
        addOrderAdminNote,
        reorderFromOrder,
        resetDemoData,
        addProduct,
        updateProduct,
        addDealer,
        updateDealer,
        adjustProductStock,
        createQuotation,
        updateQuotationStatus,
        convertQuotationToOrder,
        generateInvoiceFromOrder,
        recordCommercePayment,
      }}
    >
      {children}
    </CommerceDataContext.Provider>
  );
}

export function useCommerceData() {
  const ctx = useContext(CommerceDataContext);
  if (!ctx) {
    throw new Error(
      "useCommerceData must be used within a CommerceDataProvider"
    );
  }
  return ctx;
}

export function getDealerApplicablePrice(
  product: Product,
  tier: DealerTier | null
): number {
  if (!tier) return product.sellingPriceInr;
  if (tier === "Standard") return product.sellingPriceInr;
  if (tier === "Silver") return product.dealerPriceInr;
  // Gold tier: illustrative 5% additional discount on dealer price
  return Math.round(product.dealerPriceInr * 0.95);
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
