import { Header } from "@/components/header";
import { DashboardContent } from "@/components/dashboard/dashboard-content";

export default function DashboardPage() {
  return (
    <>
      <Header title="Dashboard" />
      <main className="flex-1 p-6">
        <DashboardContent />
      </main>
    </>
  );
}
