"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { getSessionUserId } from "@/lib/session";
import { Customer } from "@/models/Customer";
import { customerSchema } from "@/lib/validations";

export async function getCustomers(search?: string) {
  const userId = await getSessionUserId();
  await connectDB();

  const filter: Record<string, unknown> = { userId };
  if (search?.trim()) {
    const q = search.trim();
    filter.$or = [
      { name: { $regex: q, $options: "i" } },
      { mobile: { $regex: q, $options: "i" } },
      { gstNumber: { $regex: q, $options: "i" } },
    ];
  }

  const customers = await Customer.find(filter).sort({ createdAt: -1 }).lean();
  return JSON.parse(JSON.stringify(customers));
}

export async function createCustomer(data: unknown) {
  const parsed = customerSchema.safeParse(data);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };

  try {
    const userId = await getSessionUserId();
    await connectDB();
    await Customer.create({ userId, ...parsed.data });
    revalidatePath("/customers");
    revalidatePath("/dashboard");
    revalidatePath("/billing");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to create customer" };
  }
}

export async function updateCustomer(id: string, data: unknown) {
  const parsed = customerSchema.safeParse(data);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };

  try {
    const userId = await getSessionUserId();
    await connectDB();
    const result = await Customer.findOneAndUpdate(
      { _id: id, userId },
      parsed.data,
      { new: true }
    );
    if (!result) return { success: false, error: "Customer not found" };
    revalidatePath("/customers");
    revalidatePath("/billing");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to update customer" };
  }
}

export async function deleteCustomer(id: string) {
  try {
    const userId = await getSessionUserId();
    await connectDB();
    const result = await Customer.findOneAndDelete({ _id: id, userId });
    if (!result) return { success: false, error: "Customer not found" };
    revalidatePath("/customers");
    revalidatePath("/dashboard");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to delete customer" };
  }
}
