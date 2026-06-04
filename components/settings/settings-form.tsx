"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { settingsSchema, type SettingsInput } from "@/lib/validations";
import { updateSettings } from "@/actions/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface SettingsData {
  businessName: string;
  gstNumber?: string;
  address?: string;
  phone?: string;
  logo?: string;
}

export function SettingsForm({ settings }: { settings: SettingsData }) {
  const [pending, startTransition] = useTransition();
  const [logoPreview, setLogoPreview] = useState(settings.logo ?? "");

  const form = useForm<SettingsInput>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      businessName: settings.businessName,
      gstNumber: settings.gstNumber ?? "",
      address: settings.address ?? "",
      phone: settings.phone ?? "",
      logo: settings.logo ?? "",
    },
  });

  const handleLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 500000) {
      toast.error("Logo must be under 500KB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setLogoPreview(result);
      form.setValue("logo", result);
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = (data: SettingsInput) => {
    startTransition(async () => {
      const result = await updateSettings(data);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Settings saved");
    });
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Business Profile</CardTitle>
        <CardDescription>
          These details appear on all invoices and printouts
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label>Business Logo</Label>
            <div className="mt-2 flex items-center gap-4">
              {logoPreview && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoPreview}
                  alt="Logo"
                  className="h-16 w-16 rounded-lg border border-white/10 object-contain"
                />
              )}
              <Input type="file" accept="image/*" onChange={handleLogo} />
            </div>
          </div>
          <div>
            <Label>Business Name</Label>
            <Input {...form.register("businessName")} />
          </div>
          <div>
            <Label>GST Number</Label>
            <Input {...form.register("gstNumber")} placeholder="22AAAAA0000A1Z5" />
          </div>
          <div>
            <Label>Address</Label>
            <Input {...form.register("address")} />
          </div>
          <div>
            <Label>Phone Number</Label>
            <Input {...form.register("phone")} />
          </div>
          <Button type="submit" disabled={pending}>
            {pending ? "Saving..." : "Save Settings"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
