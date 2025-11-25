import { Header } from "@/components/header";
import { TestHarnessContent } from "@/components/test-harness/test-harness-content";

interface TestPageProps {
  params: Promise<{ id: string }>;
}

export default async function TestPage({ params }: TestPageProps) {
  const { id } = await params;

  return (
    <>
      <Header title="Test Harness" />
      <main className="flex-1 overflow-hidden">
        <TestHarnessContent serverId={id} />
      </main>
    </>
  );
}
