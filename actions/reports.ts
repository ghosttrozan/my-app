"use server";

import { startOfDay, endOfDay, startOfMonth, endOfMonth, format } from "date-fns";
import { connectDB } from "@/lib/db";
import { getSessionUserId } from "@/lib/session";
import { Invoice } from "@/models/Invoice";

export async function getDailySalesReport(dateStr: string) {
  const userId = await getSessionUserId();
  await connectDB();

  const date = new Date(dateStr);
  const invoices = await Invoice.find({
    userId,
    invoiceDate: { $gte: startOfDay(date), $lte: endOfDay(date) },
  })
    .sort({ invoiceDate: -1 })
    .lean();

  return JSON.parse(JSON.stringify(invoices));
}

export async function getMonthlySalesReport(year: number, month: number) {
  const userId = await getSessionUserId();
  await connectDB();

  const start = startOfMonth(new Date(year, month - 1));
  const end = endOfMonth(start);

  const invoices = await Invoice.find({
    userId,
    invoiceDate: { $gte: start, $lte: end },
  })
    .sort({ invoiceDate: -1 })
    .lean();

  return JSON.parse(JSON.stringify(invoices));
}

export async function getGstReport(year: number, month: number) {
  const invoices = await getMonthlySalesReport(year, month);

  const summary = {
    totalTaxable: 0,
    totalCgst: 0,
    totalSgst: 0,
    totalSales: 0,
    byRate: {} as Record<number, { taxable: number; cgst: number; sgst: number }>,
    invoices: invoices as Array<{
      invoiceNumber: string;
      invoiceDate: string;
      customer: { name: string };
      grandTotal: number;
      gstBreakdown: Array<{
        rate: number;
        taxableAmount: number;
        cgst: number;
        sgst: number;
      }>;
    }>,
    period: format(startOfMonth(new Date(year, month - 1)), "MMMM yyyy"),
  };

  for (const inv of invoices) {
    summary.totalSales += inv.grandTotal;
    summary.totalTaxable += inv.subtotal;
    summary.totalCgst += inv.totalCgst;
    summary.totalSgst += inv.totalSgst;

    for (const row of inv.gstBreakdown) {
      if (!summary.byRate[row.rate]) {
        summary.byRate[row.rate] = { taxable: 0, cgst: 0, sgst: 0 };
      }
      summary.byRate[row.rate].taxable += row.taxableAmount;
      summary.byRate[row.rate].cgst += row.cgst;
      summary.byRate[row.rate].sgst += row.sgst;
    }
  }

  return summary;
}
