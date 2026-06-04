"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { getSessionUserId } from "@/lib/session";
import { Product } from "@/models/Product";
import { productSchema } from "@/lib/validations";

export async function getProducts(search?: string) {
  const userId = await getSessionUserId();
  await connectDB();

  const filter: Record<string, unknown> = { userId };
  if (search?.trim()) {
    const q = search.trim();
    filter.$or = [
      { name: { $regex: q, $options: "i" } },
      { hsnCode: { $regex: q, $options: "i" } },
    ];
  }

  const products = await Product.find(filter).sort({ createdAt: -1 }).lean();
  return JSON.parse(JSON.stringify(products));
}

export async function createProduct(data: unknown) {
  const parsed = productSchema.safeParse(data);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };

  try {
    const userId = await getSessionUserId();
    await connectDB();
    await Product.create({ userId, ...parsed.data });
    revalidatePath("/products");
    revalidatePath("/dashboard");
    revalidatePath("/billing");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to create product" };
  }
}

export async function updateProduct(id: string, data: unknown) {
  const parsed = productSchema.safeParse(data);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };

  try {
    const userId = await getSessionUserId();
    await connectDB();
    const result = await Product.findOneAndUpdate(
      { _id: id, userId },
      parsed.data,
      { new: true }
    );
    if (!result) return { success: false, error: "Product not found" };
    revalidatePath("/products");
    revalidatePath("/billing");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to update product" };
  }
}

export async function deleteProduct(id: string) {
  try {
    const userId = await getSessionUserId();
    await connectDB();
    const result = await Product.findOneAndDelete({ _id: id, userId });
    if (!result) return { success: false, error: "Product not found" };
    revalidatePath("/products");
    revalidatePath("/dashboard");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to delete product" };
  }
}
