import { ReportsPanel } from "@/components/reports/reports-panel";

export const dynamic = "force-dynamic";

export default function ReportsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Reports</h1>
        <p className="text-muted-foreground">
          Daily sales, monthly sales, and GST reports with export
        </p>
      </div>
      <ReportsPanel />
    </div>
  );
}
