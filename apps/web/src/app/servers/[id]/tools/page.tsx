import { Header } from "@/components/header";
import { ToolsListContent } from "@/components/tools/tools-list-content";

interface ToolsPageProps {
  params: Promise<{ id: string }>;
}

export default async function ToolsPage({ params }: ToolsPageProps) {
  const { id } = await params;

  return (
    <>
      <Header title="Tools" />
      <main className="flex-1 p-6">
        <ToolsListContent serverId={id} />
      </main>
    </>
  );
}
