import { DashboardShell } from '@/components/dashboard/DashboardShell';

export default function DashboardPage() {
  return (
    <DashboardShell>
      <div className="p-6">
        <h2 className="text-foreground font-semibold">Main Content</h2>
      </div>
    </DashboardShell>
  );
}
