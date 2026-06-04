import type { BillingCartItem, GstBreakdown, InvoiceLineItem } from "@/types";

export function calculateLineItem(
  item: Pick<BillingCartItem, "productName" | "hsnCode" | "gstRate" | "price" | "quantity"> & {
    productId: string;
  }
): InvoiceLineItem {
  const taxableAmount = item.price * item.quantity;
  const gstAmount = (taxableAmount * item.gstRate) / 100;
  const cgst = gstAmount / 2;
  const sgst = gstAmount / 2;

  return {
    productId: item.productId,
    productName: item.productName,
    hsnCode: item.hsnCode,
    gstRate: item.gstRate,
    quantity: item.quantity,
    price: item.price,
    taxableAmount,
    cgst,
    sgst,
    lineTotal: taxableAmount + cgst + sgst,
  };
}

export function calculateInvoiceTotals(items: InvoiceLineItem[]) {
  const subtotal = items.reduce((s, i) => s + i.taxableAmount, 0);
  const totalCgst = items.reduce((s, i) => s + i.cgst, 0);
  const totalSgst = items.reduce((s, i) => s + i.sgst, 0);
  const grandTotal = subtotal + totalCgst + totalSgst;

  const breakdownMap = new Map<number, GstBreakdown>();
  for (const item of items) {
    const existing = breakdownMap.get(item.gstRate);
    if (existing) {
      existing.taxableAmount += item.taxableAmount;
      existing.cgst += item.cgst;
      existing.sgst += item.sgst;
    } else {
      breakdownMap.set(item.gstRate, {
        rate: item.gstRate,
        taxableAmount: item.taxableAmount,
        cgst: item.cgst,
        sgst: item.sgst,
      });
    }
  }

  return {
    subtotal,
    totalCgst,
    totalSgst,
    grandTotal,
    gstBreakdown: Array.from(breakdownMap.values()).sort((a, b) => a.rate - b.rate),
  };
}

export function formatInvoiceNumber(seq: number): string {
  return `INV-${String(seq).padStart(6, "0")}`;
}
