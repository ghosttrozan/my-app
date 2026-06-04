"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { toast } from "sonner";
import { customerSchema, type CustomerInput } from "@/lib/validations";
import {
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from "@/actions/customers";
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

interface Customer {
  _id: string;
  name: string;
  mobile: string;
  gstNumber?: string;
  address?: string;
}

export function CustomerManager({ initialCustomers }: { initialCustomers: Customer[] }) {
  const [customers, setCustomers] = useState(initialCustomers);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [pending, startTransition] = useTransition();

  const form = useForm<CustomerInput>({
    resolver: zodResolver(customerSchema),
    defaultValues: { name: "", mobile: "", gstNumber: "", address: "" },
  });

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.mobile.includes(search) ||
      (c.gstNumber ?? "").toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditing(null);
    form.reset({ name: "", mobile: "", gstNumber: "", address: "" });
    setOpen(true);
  };

  const openEdit = (c: Customer) => {
    setEditing(c);
    form.reset({
      name: c.name,
      mobile: c.mobile,
      gstNumber: c.gstNumber ?? "",
      address: c.address ?? "",
    });
    setOpen(true);
  };

  const onSubmit = (data: CustomerInput) => {
    startTransition(async () => {
      const result = editing
        ? await updateCustomer(editing._id, data)
        : await createCustomer(data);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(editing ? "Customer updated" : "Customer added");
      setOpen(false);
      window.location.reload();
    });
  };

  const onDelete = (id: string) => {
    if (!confirm("Delete this customer?")) return;
    startTransition(async () => {
      const result = await deleteCustomer(id);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setCustomers((prev) => prev.filter((c) => c._id !== id));
      toast.success("Customer deleted");
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search customers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Add Customer
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editing ? "Edit Customer" : "Add Customer"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
              <div>
                <Label>Name</Label>
                <Input {...form.register("name")} />
              </div>
              <div>
                <Label>Mobile</Label>
                <Input {...form.register("mobile")} />
              </div>
              <div>
                <Label>GST Number</Label>
                <Input {...form.register("gstNumber")} />
              </div>
              <div>
                <Label>Address</Label>
                <Input {...form.register("address")} />
              </div>
              <Button type="submit" className="w-full" disabled={pending}>
                {editing ? "Update" : "Save"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Customers ({filtered.length})</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-muted-foreground">
                <th className="pb-3 pr-4">Name</th>
                <th className="pb-3 pr-4">Mobile</th>
                <th className="pb-3 pr-4 hidden sm:table-cell">GST</th>
                <th className="pb-3 pr-4 hidden md:table-cell">Address</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c._id} className="border-b border-white/5">
                  <td className="py-3 pr-4 font-medium">{c.name}</td>
                  <td className="py-3 pr-4">{c.mobile}</td>
                  <td className="py-3 pr-4 hidden sm:table-cell">{c.gstNumber || "—"}</td>
                  <td className="py-3 pr-4 hidden md:table-cell max-w-[200px] truncate">
                    {c.address || "—"}
                  </td>
                  <td className="py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(c)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onDelete(c._id)}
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
          {filtered.length === 0 && (
            <p className="py-8 text-center text-muted-foreground">No customers found</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
