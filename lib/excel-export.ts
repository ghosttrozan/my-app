import * as XLSX from "xlsx";
import { formatDate } from "@/lib/utils";

interface InvoiceRow {
  invoiceNumber: string;
  invoiceDate: string | Date;
  customer: { name: string; mobile: string };
  subtotal: number;
  totalCgst: number;
  totalSgst: number;
  grandTotal: number;
}

export function exportInvoicesToExcel(
  invoices: InvoiceRow[],
  filename: string
) {
  const rows = invoices.map((inv) => ({
    "Invoice No": inv.invoiceNumber,
    Date: formatDate(inv.invoiceDate),
    Customer: inv.customer.name,
    Mobile: inv.customer.mobile,
    Subtotal: inv.subtotal,
    CGST: inv.totalCgst,
    SGST: inv.totalSgst,
    "Grand Total": inv.grandTotal,
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Sales");
  XLSX.writeFile(wb, filename);
}

export function exportGstReportToExcel(
  data: {
    period: string;
    byRate: Record<number, { taxable: number; cgst: number; sgst: number }>;
    totalTaxable: number;
    totalCgst: number;
    totalSgst: number;
    totalSales: number;
  },
  filename: string
) {
  const rateRows = Object.entries(data.byRate).map(([rate, v]) => ({
    "GST Rate": `${rate}%`,
    Taxable: v.taxable,
    CGST: v.cgst,
    SGST: v.sgst,
    Total: v.taxable + v.cgst + v.sgst,
  }));

  const summary = [
    { Label: "Period", Value: data.period },
    { Label: "Total Taxable", Value: data.totalTaxable },
    { Label: "Total CGST", Value: data.totalCgst },
    { Label: "Total SGST", Value: data.totalSgst },
    { Label: "Total Sales", Value: data.totalSales },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summary), "Summary");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rateRows), "GST by Rate");
  XLSX.writeFile(wb, filename);
}

export function exportReportPdf(
  title: string,
  rows: Record<string, string | number>[],
  filename: string
) {
  import("jspdf").then(({ jsPDF }) => {
    import("jspdf-autotable").then((autoTable) => {
      const doc = new jsPDF();
      doc.setFontSize(16);
      doc.text(title, 14, 20);
      autoTable.default(doc, {
        startY: 28,
        head: [Object.keys(rows[0] ?? {})],
        body: rows.map((r) => Object.values(r)),
        styles: { fontSize: 9 },
      });
      doc.save(filename);
    });
  });
}
