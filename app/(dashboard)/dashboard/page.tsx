import Link from "next/link";
import {
  IndianRupee,
  Users,
  Package,
  FileText,
  TrendingUp,
  Zap,
} from "lucide-react";
import { getDashboardStats, getSalesChartData } from "@/actions/dashboard";
import { getRecentInvoices } from "@/actions/invoices";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DashboardChart } from "@/components/dashboard/dashboard-chart";

const statCards = [
  { key: "todaySales", label: "Today's Sales", icon: IndianRupee, format: "currency" },
  { key: "monthlySales", label: "Monthly Sales", icon: TrendingUp, format: "currency" },
  { key: "totalCustomers", label: "Customers", icon: Users, format: "number" },
  { key: "totalProducts", label: "Products", icon: Package, format: "number" },
  { key: "totalBills", label: "Total Bills", icon: FileText, format: "number" },
] as const;

export default async function DashboardPage() {
  const [stats, chartData, recentInvoices] = await Promise.all([
    getDashboardStats(),
    getSalesChartData(),
    getRecentInvoices(6),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Your business at a glance</p>
        </div>
        <Link href="/billing">
          <Button>
            <Zap className="h-4 w-4" />
            Quick Bill
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          const value = stats[card.key];
          return (
            <div key={card.key}>
              <Card>
                <CardContent className="flex items-center gap-4 pt-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600/15 text-emerald-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{card.label}</p>
                    <p className="text-xl font-bold">
                      {card.format === "currency"
                        ? formatCurrency(value)
                        : value}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Sales Overview</CardTitle>
            <CardDescription>Last 30 days revenue</CardDescription>
          </CardHeader>
          <CardContent>
            <DashboardChart data={chartData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Invoices</CardTitle>
            <CardDescription>Latest transactions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentInvoices.length === 0 ? (
              <p className="text-sm text-muted-foreground">No invoices yet</p>
            ) : (
              recentInvoices.map(
                (inv: {
                  _id: string;
                  invoiceNumber: string;
                  customer: { name: string };
                  grandTotal: number;
                  invoiceDate: string;
                }) => (
                  <Link
                    key={inv._id}
                    href={`/invoices/${inv._id}`}
                    className="flex items-center justify-between rounded-lg border border-white/5 bg-white/5 px-3 py-2 text-sm transition-colors hover:bg-white/10"
                  >
                    <div>
                      <p className="font-medium">{inv.invoiceNumber}</p>
                      <p className="text-xs text-muted-foreground">
                        {inv.customer.name} · {formatDate(inv.invoiceDate)}
                      </p>
                    </div>
                    <p className="font-semibold text-emerald-400">
                      {formatCurrency(inv.grandTotal)}
                    </p>
                  </Link>
                )
              )
            )}
            <Link href="/invoices">
              <Button variant="outline" className="w-full" size="sm">
                View All
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
