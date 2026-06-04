"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { toast } from "sonner";
import { productSchema, type ProductInput } from "@/lib/validations";
import { createProduct, updateProduct, deleteProduct } from "@/actions/products";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface Product {
  _id: string;
  name: string;
  hsnCode: string;
  gstRate: number;
  price: number;
  stock: number;
}

export function ProductManager({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [pending, startTransition] = useTransition();

  const form = useForm<ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: { name: "", hsnCode: "", gstRate: 18, price: 0, stock: 0 },
  });

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.hsnCode.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditing(null);
    form.reset({ name: "", hsnCode: "", gstRate: 18, price: 0, stock: 0 });
    setOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    form.reset({
      name: p.name,
      hsnCode: p.hsnCode,
      gstRate: p.gstRate,
      price: p.price,
      stock: p.stock,
    });
    setOpen(true);
  };

  const onSubmit = (data: ProductInput) => {
    startTransition(async () => {
      const result = editing
        ? await updateProduct(editing._id, data)
        : await createProduct(data);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(editing ? "Product updated" : "Product added");
      setOpen(false);
      window.location.reload();
    });
  };

  const onDelete = (id: string) => {
    if (!confirm("Delete this product?")) return;
    startTransition(async () => {
      const result = await deleteProduct(id);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setProducts((prev) => prev.filter((p) => p._id !== id));
      toast.success("Product deleted");
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Add Product
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editing ? "Edit Product" : "Add Product"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label>Product Name</Label>
                <Input {...form.register("name")} />
              </div>
              <div>
                <Label>HSN Code</Label>
                <Input {...form.register("hsnCode")} />
              </div>
              <div>
                <Label>GST Rate (%)</Label>
                <Input type="number" {...form.register("gstRate", { valueAsNumber: true })} />
              </div>
              <div>
                <Label>Price</Label>
                <Input type="number" step="0.01" {...form.register("price", { valueAsNumber: true })} />
              </div>
              <div>
                <Label>Stock</Label>
                <Input type="number" {...form.register("stock", { valueAsNumber: true })} />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" className="w-full" disabled={pending}>
                  {editing ? "Update" : "Save"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Products ({filtered.length})</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-muted-foreground">
                <th className="pb-3 pr-4">Name</th>
                <th className="pb-3 pr-4">HSN</th>
                <th className="pb-3 pr-4">GST%</th>
                <th className="pb-3 pr-4">Price</th>
                <th className="pb-3 pr-4">Stock</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p._id} className="border-b border-white/5">
                  <td className="py-3 pr-4 font-medium">{p.name}</td>
                  <td className="py-3 pr-4">{p.hsnCode}</td>
                  <td className="py-3 pr-4">{p.gstRate}%</td>
                  <td className="py-3 pr-4">{formatCurrency(p.price)}</td>
                  <td className="py-3 pr-4">{p.stock}</td>
                  <td className="py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(p)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onDelete(p._id)}
                        disabled={pending}
                      >
                        <Trash2 className="h-4 w-4 text-red-400" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
