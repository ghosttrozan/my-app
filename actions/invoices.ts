"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { getSessionUserId } from "@/lib/session";
import { Invoice } from "@/models/Invoice";
import { Customer } from "@/models/Customer";
import { Product } from "@/models/Product";
import { Settings } from "@/models/Settings";
import {
  calculateInvoiceTotals,
  calculateLineItem,
  formatInvoiceNumber,
} from "@/lib/invoice-utils";
import type { BillingCartItem } from "@/types";

export async function createInvoice(customerId: string, cartItems: BillingCartItem[]) {
  if (!customerId || cartItems.length === 0) {
    return { success: false, error: "Customer and items are required" };
  }

  try {
    const userId = await getSessionUserId();
    await connectDB();

    const customer = await Customer.findOne({ _id: customerId, userId });
    if (!customer) return { success: false, error: "Customer not found" };

    for (const item of cartItems) {
      const product = await Product.findOne({ _id: item.productId, userId });
      if (!product) return { success: false, error: `Product ${item.productName} not found` };
      if (product.stock < item.quantity) {
        return { success: false, error: `Insufficient stock for ${item.productName}` };
      }
    }

    const lineItems = cartItems.map((item) => calculateLineItem(item));
    const totals = calculateInvoiceTotals(lineItems);

    const settings = await Settings.findOneAndUpdate(
      { userId },
      { $inc: { invoiceCounter: 1 } },
      { new: true, upsert: true }
    );

    const invoiceNumber = formatInvoiceNumber(settings.invoiceCounter);

    const invoice = await Invoice.create({
      userId,
      invoiceNumber,
      customerId: customer._id,
      customer: {
        name: customer.name,
        mobile: customer.mobile,
        gstNumber: customer.gstNumber,
        address: customer.address,
      },
      items: lineItems,
      ...totals,
      invoiceDate: new Date(),
    });

    for (const item of cartItems) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity },
      });
    }

    revalidatePath("/invoices");
    revalidatePath("/dashboard");
    revalidatePath("/reports");
    revalidatePath("/billing");

    return {
      success: true,
      invoiceId: invoice._id.toString(),
      invoiceNumber,
    };
  } catch (e) {
    console.error(e);
    return { success: false, error: "Failed to create invoice" };
  }
}

export async function getInvoices(filters?: {
  search?: string;
  from?: string;
  to?: string;
}) {
  const userId = await getSessionUserId();
  await connectDB();

  const query: Record<string, unknown> = { userId };

  if (filters?.from || filters?.to) {
    query.invoiceDate = {};
    if (filters.from) {
      (query.invoiceDate as Record<string, Date>).$gte = new Date(filters.from);
    }
    if (filters.to) {
      const to = new Date(filters.to);
      to.setHours(23, 59, 59, 999);
      (query.invoiceDate as Record<string, Date>).$lte = to;
    }
  }

  let invoices = await Invoice.find(query).sort({ invoiceDate: -1 }).lean();

  if (filters?.search?.trim()) {
    const q = filters.search.toLowerCase();
    invoices = invoices.filter(
      (inv) =>
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.customer.name.toLowerCase().includes(q) ||
        inv.customer.mobile.includes(q)
    );
  }

  return JSON.parse(JSON.stringify(invoices));
}

export async function getInvoiceById(id: string) {
  const userId = await getSessionUserId();
  await connectDB();
  const invoice = await Invoice.findOne({ _id: id, userId }).lean();
  if (!invoice) return null;
  return JSON.parse(JSON.stringify(invoice));
}

export async function deleteInvoice(id: string) {
  try {
    const userId = await getSessionUserId();
    await connectDB();
    const invoice = await Invoice.findOneAndDelete({ _id: id, userId });
    if (!invoice) return { success: false, error: "Invoice not found" };

    for (const item of invoice.items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: item.quantity },
      });
    }

    revalidatePath("/invoices");
    revalidatePath("/dashboard");
    revalidatePath("/reports");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to delete invoice" };
  }
}

export async function getRecentInvoices(limit = 5) {
  const userId = await getSessionUserId();
  await connectDB();
  const invoices = await Invoice.find({ userId })
    .sort({ invoiceDate: -1 })
    .limit(limit)
    .lean();
  return JSON.parse(JSON.stringify(invoices));
}
