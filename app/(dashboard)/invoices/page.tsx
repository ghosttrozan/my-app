import Link from "next/link";
import { getInvoices } from "@/actions/invoices";
import { InvoiceList } from "@/components/invoices/invoice-list";
import { Button } from "@/components/ui/button";
import { Zap } from "lucide-react";

export default async function InvoicesPage() {
  const invoices = await getInvoices();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Invoice History</h1>
          <p className="text-muted-foreground">Search, view, reprint and download</p>
        </div>
        <Link href="/billing">
          <Button>
            <Zap className="h-4 w-4" />
            New Invoice
          </Button>
        </Link>
      </div>
      <InvoiceList initialInvoices={invoices} />
    </div>
  );
}
