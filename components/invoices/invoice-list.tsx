"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Eye } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Invoice {
  _id: string;
  invoiceNumber: string;
  customer: { name: string; mobile: string };
  grandTotal: number;
  invoiceDate: string;
}

export function InvoiceList({ initialInvoices }: { initialInvoices: Invoice[] }) {
  const [search, setSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const filtered = initialInvoices.filter((inv) => {
    const matchSearch =
      !search.trim() ||
      inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
      inv.customer.name.toLowerCase().includes(search.toLowerCase()) ||
      inv.customer.mobile.includes(search);

    const date = new Date(inv.invoiceDate);
    const matchFrom = !from || date >= new Date(from);
    const matchTo = !to || date <= new Date(to + "T23:59:59");

    return matchSearch && matchFrom && matchTo;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search invoice or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-auto" />
        <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-auto" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Invoice History ({filtered.length})</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-muted-foreground">
                <th className="pb-3 pr-4">Invoice</th>
                <th className="pb-3 pr-4">Customer</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4 text-right">Amount</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((inv) => (
                <tr key={inv._id} className="border-b border-white/5">
                  <td className="py-3 pr-4 font-medium">{inv.invoiceNumber}</td>
                  <td className="py-3 pr-4">
                    {inv.customer.name}
                    <span className="block text-xs text-muted-foreground">
                      {inv.customer.mobile}
                    </span>
                  </td>
                  <td className="py-3 pr-4">{formatDate(inv.invoiceDate)}</td>
                  <td className="py-3 pr-4 text-right font-semibold text-emerald-400">
                    {formatCurrency(inv.grandTotal)}
                  </td>
                  <td className="py-3 text-right">
                    <Link href={`/invoices/${inv._id}`}>
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                        View
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="py-8 text-center text-muted-foreground">No invoices found</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
