"use server";

import { startOfDay, startOfMonth, endOfDay } from "date-fns";
import { connectDB } from "@/lib/db";
import { getSessionUserId } from "@/lib/session";
import { Invoice } from "@/models/Invoice";
import { Customer } from "@/models/Customer";
import { Product } from "@/models/Product";
import type { DashboardStats } from "@/types";

export async function getDashboardStats(): Promise<DashboardStats> {
  const userId = await getSessionUserId();
  await connectDB();

  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);
  const monthStart = startOfMonth(now);

  const [todayInvoices, monthInvoices, totalCustomers, totalProducts, totalBills] =
    await Promise.all([
      Invoice.find({
        userId,
        invoiceDate: { $gte: todayStart, $lte: todayEnd },
      }).lean(),
      Invoice.find({
        userId,
        invoiceDate: { $gte: monthStart, $lte: todayEnd },
      }).lean(),
      Customer.countDocuments({ userId }),
      Product.countDocuments({ userId }),
      Invoice.countDocuments({ userId }),
    ]);

  return {
    todaySales: todayInvoices.reduce((s, i) => s + i.grandTotal, 0),
    monthlySales: monthInvoices.reduce((s, i) => s + i.grandTotal, 0),
    totalCustomers,
    totalProducts,
    totalBills,
  };
}

export async function getSalesChartData() {
  const userId = await getSessionUserId();
  await connectDB();

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);
  thirtyDaysAgo.setHours(0, 0, 0, 0);

  const invoices = await Invoice.find({
    userId,
    invoiceDate: { $gte: thirtyDaysAgo },
  }).lean();

  const map = new Map<string, number>();
  for (let i = 0; i < 30; i++) {
    const d = new Date(thirtyDaysAgo);
    d.setDate(d.getDate() + i);
    map.set(d.toISOString().split("T")[0], 0);
  }

  for (const inv of invoices) {
    const key = new Date(inv.invoiceDate).toISOString().split("T")[0];
    if (map.has(key)) {
      map.set(key, (map.get(key) ?? 0) + inv.grandTotal);
    }
  }

  return Array.from(map.entries()).map(([date, sales]) => ({
    date: new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
    sales: Math.round(sales * 100) / 100,
  }));
}
