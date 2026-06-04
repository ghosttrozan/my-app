import { getCustomers } from "@/actions/customers";
import { CustomerManager } from "@/components/customers/customer-manager";

export default async function CustomersPage() {
  const customers = await getCustomers();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Customers</h1>
        <p className="text-muted-foreground">Manage your customer directory</p>
      </div>
      <CustomerManager initialCustomers={customers} />
    </div>
  );
}
