"use client";

import { formatCurrency, formatDate } from "@/lib/utils";

export interface InvoiceDocumentProps {
  invoiceNumber: string;
  invoiceDate: string;
  business: {
    businessName: string;
    gstNumber?: string;
    address?: string;
    phone?: string;
    logo?: string;
  };
  customer: {
    name: string;
    mobile: string;
    gstNumber?: string;
    address?: string;
  };
  items: Array<{
    productName: string;
    hsnCode: string;
    gstRate: number;
    quantity: number;
    price: number;
    taxableAmount: number;
    cgst: number;
    sgst: number;
    lineTotal: number;
  }>;
  subtotal: number;
  totalCgst: number;
  totalSgst: number;
  grandTotal: number;
  gstBreakdown: Array<{
    rate: number;
    taxableAmount: number;
    cgst: number;
    sgst: number;
  }>;
  printMode?: boolean;
}

export function InvoiceDocument({
  invoiceNumber,
  invoiceDate,
  business,
  customer,
  items,
  subtotal,
  totalCgst,
  totalSgst,
  grandTotal,
  gstBreakdown,
  printMode = false,
}: InvoiceDocumentProps) {
  return (
    <div
      id="invoice-print"
      className={
        printMode
          ? "invoice-a4 mx-auto bg-white text-black p-8 print:p-0"
          : "rounded-2xl border border-white/10 bg-white/5 p-6 text-foreground backdrop-blur"
      }
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-dashed border-gray-300 pb-6 print:border-gray-400">
        <div className="flex gap-4">
          {business.logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={business.logo}
              alt="Logo"
              className="h-16 w-16 rounded-lg object-contain"
            />
          )}
          <div>
            <h1 className="text-2xl font-bold text-emerald-600 print:text-emerald-700">
              {business.businessName}
            </h1>
            {business.gstNumber && (
              <p className="text-sm text-gray-600">GSTIN: {business.gstNumber}</p>
            )}
            {business.address && (
              <p className="text-sm text-gray-600">{business.address}</p>
            )}
            {business.phone && (
              <p className="text-sm text-gray-600">Phone: {business.phone}</p>
            )}
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-xl font-bold">TAX INVOICE</h2>
          <p className="text-sm text-gray-600">{invoiceNumber}</p>
          <p className="text-sm text-gray-600">{formatDate(invoiceDate)}</p>
        </div>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase text-gray-500">Bill To</p>
          <p className="font-semibold">{customer.name}</p>
          <p className="text-sm text-gray-600">Mobile: {customer.mobile}</p>
          {customer.gstNumber && (
            <p className="text-sm text-gray-600">GSTIN: {customer.gstNumber}</p>
          )}
          {customer.address && (
            <p className="text-sm text-gray-600">{customer.address}</p>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-emerald-600 text-left text-white print:bg-emerald-700">
              <th className="p-2">#</th>
              <th className="p-2">Item</th>
              <th className="p-2">HSN</th>
              <th className="p-2 text-right">Qty</th>
              <th className="p-2 text-right">Rate</th>
              <th className="p-2 text-right">GST%</th>
              <th className="p-2 text-right">Taxable</th>
              <th className="p-2 text-right">CGST</th>
              <th className="p-2 text-right">SGST</th>
              <th className="p-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => (
              <tr key={i} className="border-b border-gray-200">
                <td className="p-2">{i + 1}</td>
                <td className="p-2 font-medium">{item.productName}</td>
                <td className="p-2">{item.hsnCode}</td>
                <td className="p-2 text-right">{item.quantity}</td>
                <td className="p-2 text-right">{formatCurrency(item.price)}</td>
                <td className="p-2 text-right">{item.gstRate}%</td>
                <td className="p-2 text-right">{formatCurrency(item.taxableAmount)}</td>
                <td className="p-2 text-right">{formatCurrency(item.cgst)}</td>
                <td className="p-2 text-right">{formatCurrency(item.sgst)}</td>
                <td className="p-2 text-right font-medium">
                  {formatCurrency(item.lineTotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase text-gray-500">
            GST Breakdown
          </p>
          {gstBreakdown.map((row) => (
            <p key={row.rate} className="text-sm text-gray-600">
              {row.rate}% — Taxable {formatCurrency(row.taxableAmount)} | CGST{" "}
              {formatCurrency(row.cgst)} | SGST {formatCurrency(row.sgst)}
            </p>
          ))}
        </div>
        <div className="space-y-1 text-right">
          <p className="text-sm">Subtotal: {formatCurrency(subtotal)}</p>
          <p className="text-sm">CGST: {formatCurrency(totalCgst)}</p>
          <p className="text-sm">SGST: {formatCurrency(totalSgst)}</p>
          <p className="text-lg font-bold text-emerald-600">
            Grand Total: {formatCurrency(grandTotal)}
          </p>
        </div>
      </div>

      <div className="mt-12 hidden print:block">
        <div className="w-48 border-t border-gray-400 pt-2">
          <p className="text-sm text-gray-600">Authorized Signature</p>
        </div>
      </div>
    </div>
  );
}

export function printInvoice() {
  window.print();
}
