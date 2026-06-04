"use client";

import { useState, useTransition } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { getDailySalesReport, getMonthlySalesReport, getGstReport } from "@/actions/reports";
import { exportInvoicesToExcel, exportGstReportToExcel } from "@/lib/excel-export";
import { generateInvoicePdf } from "@/lib/pdf-generator";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ReportsPanel() {
  const [pending, startTransition] = useTransition();
  const [dailyDate, setDailyDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [reportData, setReportData] = useState<{
    type: string;
    rows: Array<Record<string, string | number>>;
    title: string;
  } | null>(null);

  const loadDaily = () => {
    startTransition(async () => {
      const data = await getDailySalesReport(dailyDate);
      setReportData({
        type: "daily",
        title: `Daily Sales — ${formatDate(dailyDate)}`,
        rows: data.map(
          (inv: {
            invoiceNumber: string;
            customer: { name: string };
            grandTotal: number;
          }) => ({
            Invoice: inv.invoiceNumber,
            Customer: inv.customer.name,
            Total: inv.grandTotal,
          })
        ),
      });
    });
  };

  const loadMonthly = () => {
    startTransition(async () => {
      const data = await getMonthlySalesReport(year, month);
      setReportData({
        type: "monthly",
        title: `Monthly Sales — ${month}/${year}`,
        rows: data.map(
          (inv: {
            invoiceNumber: string;
            invoiceDate: string;
            customer: { name: string };
            grandTotal: number;
          }) => ({
            Invoice: inv.invoiceNumber,
            Date: formatDate(inv.invoiceDate),
            Customer: inv.customer.name,
            Total: inv.grandTotal,
          })
        ),
      });
    });
  };

  const loadGst = () => {
    startTransition(async () => {
      const data = await getGstReport(year, month);
      setReportData({
        type: "gst",
        title: `GST Report — ${data.period}`,
        rows: Object.entries(data.byRate).map(([rate, v]) => ({
          "GST Rate": `${rate}%`,
          Taxable: v.taxable,
          CGST: v.cgst,
          SGST: v.sgst,
          Total: v.taxable + v.cgst + v.sgst,
        })),
      });
    });
  };

  const exportExcel = async () => {
    if (reportData?.type === "gst") {
      const data = await getGstReport(year, month);
      exportGstReportToExcel(data, `gst-report-${month}-${year}.xlsx`);
      toast.success("GST Excel exported");
      return;
    }
    const invoices =
      reportData?.type === "daily"
        ? await getDailySalesReport(dailyDate)
        : await getMonthlySalesReport(year, month);
    exportInvoicesToExcel(
      invoices,
      `${reportData?.type}-sales-${Date.now()}.xlsx`
    );
    toast.success("Excel exported");
  };

  const exportPdf = () => {
    if (!reportData || reportData.rows.length === 0) {
      toast.error("Load a report first");
      return;
    }
    const doc = generateInvoicePdf({
      invoiceNumber: "REPORT",
      invoiceDate: new Date().toISOString(),
      business: {
        businessName: reportData.title,
        address: "Sales Report Summary",
      },
      customer: { name: "—", mobile: "—" },
      items: reportData.rows.slice(0, 20).map((row, i) => ({
        productId: String(i),
        productName: Object.values(row).join(" | "),
        hsnCode: "-",
        gstRate: 0,
        quantity: 1,
        price: 0,
        taxableAmount: 0,
        cgst: 0,
        sgst: 0,
        lineTotal: Number(row.Total ?? row.total ?? 0) || 0,
      })),
      subtotal: 0,
      totalCgst: 0,
      totalSgst: 0,
      grandTotal: reportData.rows.reduce(
        (s, r) => s + (Number(r.Total ?? r.total ?? 0) || 0),
        0
      ),
      gstBreakdown: [],
    });
    doc.save(`${reportData.type}-report.pdf`);
    toast.success("PDF exported");
  };

  const total =
    reportData?.rows.reduce(
      (s, r) => s + (Number(r.Total ?? r.total ?? 0) || 0),
      0
    ) ?? 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Daily Sales</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input type="date" value={dailyDate} onChange={(e) => setDailyDate(e.target.value)} />
            <Button className="w-full" onClick={loadDaily} disabled={pending}>
              Load Report
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Monthly Sales</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2">
              <Input
                type="number"
                min={1}
                max={12}
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
              />
              <Input
                type="number"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
              />
            </div>
            <Button className="w-full" onClick={loadMonthly} disabled={pending}>
              Load Report
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">GST Report</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2">
              <Input
                type="number"
                min={1}
                max={12}
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
              />
              <Input
                type="number"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
              />
            </div>
            <Button className="w-full" onClick={loadGst} disabled={pending}>
              Load GST Report
            </Button>
          </CardContent>
        </Card>
      </div>

      {reportData && (
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
            <div>
              <CardTitle>{reportData.title}</CardTitle>
              {reportData.type !== "gst" && (
                <p className="text-sm text-emerald-400">
                  Total: {formatCurrency(total)}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={exportPdf}>
                <Download className="h-4 w-4" />
                PDF
              </Button>
              <Button variant="outline" size="sm" onClick={exportExcel}>
                <FileSpreadsheet className="h-4 w-4" />
                Excel
              </Button>
            </div>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            {reportData.rows.length === 0 ? (
              <p className="text-muted-foreground">No data for this period</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-left text-muted-foreground">
                    {Object.keys(reportData.rows[0]).map((k) => (
                      <th key={k} className="pb-2 pr-4">
                        {k}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {reportData.rows.map((row, i) => (
                    <tr key={i} className="border-b border-white/5">
                      {Object.values(row).map((v, j) => (
                        <td key={j} className="py-2 pr-4">
                          {typeof v === "number" && (String(Object.keys(row)[j]).includes("Total") || String(Object.keys(row)[j]).includes("taxable") || String(Object.keys(row)[j]).includes("CGST") || String(Object.keys(row)[j]).includes("SGST"))
                            ? formatCurrency(v)
                            : String(v)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
