import { notFound } from "next/navigation";
import { getInvoiceById } from "@/actions/invoices";
import { getSettings } from "@/actions/settings";
import { InvoiceDocument } from "@/components/invoices/invoice-document";
import { InvoiceActions } from "@/components/invoices/invoice-actions";

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [invoice, settings] = await Promise.all([
    getInvoiceById(id),
    getSettings(),
  ]);

  if (!invoice) notFound();

  const docProps = {
    invoiceNumber: invoice.invoiceNumber,
    invoiceDate: invoice.invoiceDate,
    business: {
      businessName: settings.businessName,
      gstNumber: settings.gstNumber,
      address: settings.address,
      phone: settings.phone,
      logo: settings.logo,
    },
    customer: invoice.customer,
    items: invoice.items,
    subtotal: invoice.subtotal,
    totalCgst: invoice.totalCgst,
    totalSgst: invoice.totalSgst,
    grandTotal: invoice.grandTotal,
    gstBreakdown: invoice.gstBreakdown,
  };

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{invoice.invoiceNumber}</h1>
          <p className="text-muted-foreground">Invoice details</p>
        </div>
        <InvoiceActions invoiceId={id} pdfData={docProps} />
      </div>
      <InvoiceDocument {...docProps} printMode />
    </div>
  );
}
