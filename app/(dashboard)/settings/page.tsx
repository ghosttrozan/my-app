import { getSettings } from "@/actions/settings";
import { SettingsForm } from "@/components/settings/settings-form";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const settings = await getSettings();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground">
          Update business details for invoices
        </p>
      </div>
      <SettingsForm settings={settings} />
    </div>
  );
}
