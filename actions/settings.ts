"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { getSessionUserId } from "@/lib/session";
import { Settings } from "@/models/Settings";
import { settingsSchema } from "@/lib/validations";

export async function getSettings() {
  const userId = await getSessionUserId();
  await connectDB();

  let settings = await Settings.findOne({ userId }).lean();
  if (!settings) {
    const created = await Settings.create({
      userId,
      businessName: "My Business",
      invoiceCounter: 0,
    });
    settings = created.toObject();
  }
  return JSON.parse(JSON.stringify(settings));
}

export async function updateSettings(data: unknown) {
  const parsed = settingsSchema.safeParse(data);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };

  try {
    const userId = await getSessionUserId();
    await connectDB();
    await Settings.findOneAndUpdate(
      { userId },
      { $set: parsed.data },
      { upsert: true, new: true }
    );
    revalidatePath("/settings");
    revalidatePath("/billing");
    revalidatePath("/invoices");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to update settings" };
  }
}
