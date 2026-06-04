import { getCustomers } from "@/actions/customers";
import { getProducts } from "@/actions/products";
import { QuickBilling } from "@/components/billing/quick-billing";

export default async function BillingPage() {
  const [customers, products] = await Promise.all([
    getCustomers(),
    getProducts(),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Quick Billing</h1>
        <p className="text-muted-foreground">
          Create GST invoices in under 30 seconds
        </p>
      </div>
      <QuickBilling customers={customers} products={products} />
    </div>
  );
}
