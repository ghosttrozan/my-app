import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatCurrency, formatDate } from "@/lib/utils";

interface InvoicePdfData {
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
}

export function generateInvoicePdf(data: InvoicePdfData): jsPDF {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFontSize(18);
  doc.setTextColor(16, 185, 129);
  doc.text(data.business.businessName, 14, 20);

  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);
  let y = 26;
  if (data.business.gstNumber) {
    doc.text(`GSTIN: ${data.business.gstNumber}`, 14, y);
    y += 5;
  }
  if (data.business.address) {
    doc.text(data.business.address, 14, y, { maxWidth: 90 });
    y += 5;
  }
  if (data.business.phone) {
    doc.text(`Phone: ${data.business.phone}`, 14, y);
  }

  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text("TAX INVOICE", pageWidth - 14, 20, { align: "right" });
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);
  doc.text(`Invoice: ${data.invoiceNumber}`, pageWidth - 14, 28, { align: "right" });
  doc.text(`Date: ${formatDate(data.invoiceDate)}`, pageWidth - 14, 34, { align: "right" });

  doc.setDrawColor(220, 220, 220);
  doc.line(14, 42, pageWidth - 14, 42);

  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.text("Bill To:", 14, 50);
  doc.setFontSize(9);
  doc.text(data.customer.name, 14, 56);
  doc.text(`Mobile: ${data.customer.mobile}`, 14, 61);
  if (data.customer.gstNumber) doc.text(`GSTIN: ${data.customer.gstNumber}`, 14, 66);
  if (data.customer.address) doc.text(data.customer.address, 14, 71, { maxWidth: 90 });

  autoTable(doc, {
    startY: 78,
    head: [["#", "Item", "HSN", "Qty", "Rate", "GST%", "Taxable", "CGST", "SGST", "Total"]],
    body: data.items.map((item, i) => [
      i + 1,
      item.productName,
      item.hsnCode,
      item.quantity,
      formatCurrency(item.price).replace("₹", ""),
      `${item.gstRate}%`,
      formatCurrency(item.taxableAmount).replace("₹", ""),
      formatCurrency(item.cgst).replace("₹", ""),
      formatCurrency(item.sgst).replace("₹", ""),
      formatCurrency(item.lineTotal).replace("₹", ""),
    ]),
    styles: { fontSize: 8 },
    headStyles: { fillColor: [16, 185, 129] },
    margin: { left: 14, right: 14 },
  });

  const finalY = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable
    .finalY + 8;

  doc.setFontSize(9);
  doc.text("GST Breakdown:", 14, finalY);
  let gy = finalY + 6;
  for (const row of data.gstBreakdown) {
    doc.text(
      `${row.rate}% — Taxable: ${formatCurrency(row.taxableAmount)} | CGST: ${formatCurrency(row.cgst)} | SGST: ${formatCurrency(row.sgst)}`,
      14,
      gy
    );
    gy += 5;
  }

  const totalsY = gy + 4;
  doc.text(`Subtotal: ${formatCurrency(data.subtotal)}`, pageWidth - 14, totalsY, {
    align: "right",
  });
  doc.text(`CGST: ${formatCurrency(data.totalCgst)}`, pageWidth - 14, totalsY + 6, {
    align: "right",
  });
  doc.text(`SGST: ${formatCurrency(data.totalSgst)}`, pageWidth - 14, totalsY + 12, {
    align: "right",
  });
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text(`Grand Total: ${formatCurrency(data.grandTotal)}`, pageWidth - 14, totalsY + 22, {
    align: "right",
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text("Authorized Signature", 14, 275);
  doc.line(14, 272, 60, 272);

  return doc;
}

export function downloadInvoicePdf(data: InvoicePdfData, filename?: string) {
  const doc = generateInvoicePdf(data);
  doc.save(filename ?? `${data.invoiceNumber}.pdf`);
}
