import { Header } from "@/components/header";
import { ToolEditorContent } from "@/components/tools/tool-editor-content";

interface ToolEditorPageProps {
  params: Promise<{ id: string; toolId: string }>;
}

export default async function ToolEditorPage({ params }: ToolEditorPageProps) {
  const { id, toolId } = await params;

  return (
    <>
      <Header title="Edit Tool" />
      <main className="flex-1 p-6">
        <ToolEditorContent serverId={id} toolId={toolId} />
      </main>
    </>
  );
}
