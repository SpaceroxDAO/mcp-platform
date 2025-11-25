import { DemoGuide } from "@/components/demo/demo-guide";
import { Header } from "@/components/header";

export default function DemoPage() {
  return (
    <>
      <Header title="Guided Demo" />
      <main className="flex-1 overflow-auto">
        <DemoGuide />
      </main>
    </>
  );
}
