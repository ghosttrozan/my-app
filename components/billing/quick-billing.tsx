"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, Plus, Trash2, FileCheck } from "lucide-react";
import { toast } from "sonner";
import { useBillingStore } from "@/store/billing-store";
import { createInvoice } from "@/actions/invoices";
import { calculateLineItem, calculateInvoiceTotals } from "@/lib/invoice-utils";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Customer {
  _id: string;
  name: string;
  mobile: string;
}

interface Product {
  _id: string;
  name: string;
  hsnCode: string;
  gstRate: number;
  price: number;
  stock: number;
}

export function QuickBilling({
  customers,
  products,
}: {
  customers: Customer[];
  products: Product[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [productSearch, setProductSearch] = useState("");
  const [qty, setQty] = useState(1);
  const [selectedProductId, setSelectedProductId] = useState<string>("");

  const {
    customerId,
    customerName,
    items,
    setCustomer,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  } = useBillingStore();

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.hsnCode.toLowerCase().includes(productSearch.toLowerCase())
  );

  const lineItems = useMemo(
    () => items.map((item) => calculateLineItem(item)),
    [items]
  );

  const totals = useMemo(
    () => (lineItems.length ? calculateInvoiceTotals(lineItems) : null),
    [lineItems]
  );

  const handleAddProduct = () => {
    const product = products.find((p) => p._id === selectedProductId);
    if (!product) {
      toast.error("Select a product");
      return;
    }
    if (qty < 1) {
      toast.error("Quantity must be at least 1");
      return;
    }
    if (qty > product.stock) {
      toast.error(`Only ${product.stock} in stock`);
      return;
    }
    addItem({
      productId: product._id,
      productName: product.name,
      hsnCode: product.hsnCode,
      gstRate: product.gstRate,
      price: product.price,
      quantity: qty,
      stock: product.stock,
    });
    setQty(1);
    toast.success("Product added");
  };

  const handleGenerate = () => {
    if (!customerId) {
      toast.error("Select a customer first");
      return;
    }
    if (items.length === 0) {
      toast.error("Add at least one product");
      return;
    }

    startTransition(async () => {
      const result = await createInvoice(customerId, items);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(`Invoice ${result.invoiceNumber} created!`);
      clearCart();
      router.push(`/invoices/${result.invoiceId}`);
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Step 1 — Select Customer</CardTitle>
          </CardHeader>
          <CardContent>
            <Select
              value={customerId ?? ""}
              onValueChange={(id) => {
                const c = customers.find((x) => x._id === id);
                if (c) setCustomer(c._id, c.name);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Choose customer..." />
              </SelectTrigger>
              <SelectContent>
                {customers.map((c) => (
                  <SelectItem key={c._id} value={c._id}>
                    {c.name} — {c.mobile}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {customerName && (
              <p className="mt-2 text-sm text-emerald-400">Selected: {customerName}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Step 2–4 — Add Products</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Search product..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
              />
            </div>
            <Select value={selectedProductId} onValueChange={setSelectedProductId}>
              <SelectTrigger>
                <SelectValue placeholder="Select product" />
              </SelectTrigger>
              <SelectContent>
                {filteredProducts.map((p) => (
                  <SelectItem key={p._id} value={p._id}>
                    {p.name} — {formatCurrency(p.price)} (Stock: {p.stock})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              <Input
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                className="w-24"
                placeholder="Qty"
              />
              <Button onClick={handleAddProduct} className="flex-1">
                <Plus className="h-4 w-4" />
                Add to Bill
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Bill Items</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            {items.length === 0 ? (
              <p className="text-sm text-muted-foreground">No items added yet</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-muted-foreground">
                    <th className="pb-2 text-left">Item</th>
                    <th className="pb-2 text-right">Qty</th>
                    <th className="pb-2 text-right">Total</th>
                    <th className="pb-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => {
                    const line = calculateLineItem(item);
                    return (
                      <tr key={item.productId} className="border-b border-white/5">
                        <td className="py-2">
                          <p className="font-medium">{item.productName}</p>
                          <p className="text-xs text-muted-foreground">
                            GST {item.gstRate}%
                          </p>
                        </td>
                        <td className="py-2 text-right">
                          <Input
                            type="number"
                            min={1}
                            max={item.stock}
                            className="ml-auto w-16 text-right"
                            value={item.quantity}
                            onChange={(e) =>
                              updateQuantity(item.productId, Number(e.target.value))
                            }
                          />
                        </td>
                        <td className="py-2 text-right font-medium">
                          {formatCurrency(line.lineTotal)}
                        </td>
                        <td className="py-2 text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeItem(item.productId)}
                          >
                            <Trash2 className="h-4 w-4 text-red-400" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <Card className="sticky top-20">
          <CardHeader>
            <CardTitle>Invoice Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {totals ? (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatCurrency(totals.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">CGST</span>
                  <span>{formatCurrency(totals.totalCgst)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">SGST</span>
                  <span>{formatCurrency(totals.totalSgst)}</span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-3 text-lg font-bold">
                  <span>Grand Total</span>
                  <span className="text-emerald-400">
                    {formatCurrency(totals.grandTotal)}
                  </span>
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Add products to see totals</p>
            )}
            <Button
              className="w-full"
              size="lg"
              disabled={pending || !customerId || items.length === 0}
              onClick={handleGenerate}
            >
              <FileCheck className="h-4 w-4" />
              {pending ? "Generating..." : "Generate Invoice"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
