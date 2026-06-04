"use client";

import { Printer, Download, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { downloadInvoicePdf } from "@/lib/pdf-generator";
import { printInvoice } from "@/components/invoices/invoice-document";
import { deleteInvoice } from "@/actions/invoices";
import type { InvoiceDocumentProps } from "@/components/invoices/invoice-document";

export function InvoiceActions({
  invoiceId,
  pdfData,
}: {
  invoiceId: string;
  pdfData: InvoiceDocumentProps;
}) {
  const router = useRouter();

  const handleDelete = async () => {
    if (!confirm("Delete this invoice? Stock will be restored.")) return;
    const result = await deleteInvoice(invoiceId);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Invoice deleted");
    router.push("/invoices");
  };

  return (
    <div className="no-print flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => printInvoice()}>
        <Printer className="h-4 w-4" />
        Print
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          downloadInvoicePdf(
            {
              invoiceNumber: pdfData.invoiceNumber,
              invoiceDate: pdfData.invoiceDate,
              business: pdfData.business,
              customer: pdfData.customer,
              items: pdfData.items,
              subtotal: pdfData.subtotal,
              totalCgst: pdfData.totalCgst,
              totalSgst: pdfData.totalSgst,
              grandTotal: pdfData.grandTotal,
              gstBreakdown: pdfData.gstBreakdown,
            },
            `${pdfData.invoiceNumber}.pdf`
          )
        }
      >
        <Download className="h-4 w-4" />
        Download PDF
      </Button>
      <Button variant="destructive" onClick={handleDelete}>
        <Trash2 className="h-4 w-4" />
        Delete
      </Button>
    </div>
  );
}
