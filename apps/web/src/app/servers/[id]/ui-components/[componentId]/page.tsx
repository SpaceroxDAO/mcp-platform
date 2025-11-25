import { Header } from "@/components/header";
import { UIComponentEditorContent } from "@/components/ui-components/ui-component-editor-content";

interface UIComponentEditorPageProps {
  params: Promise<{ id: string; componentId: string }>;
}

export default async function UIComponentEditorPage({ params }: UIComponentEditorPageProps) {
  const { id, componentId } = await params;

  return (
    <>
      <Header title="Edit UI Component" />
      <main className="flex-1 overflow-hidden">
        <UIComponentEditorContent serverId={id} componentId={componentId} />
      </main>
    </>
  );
}
