import { Header } from "@/components/header";
import { UIComponentsListContent } from "@/components/ui-components/ui-components-list-content";

interface UIComponentsPageProps {
  params: Promise<{ id: string }>;
}

export default async function UIComponentsPage({ params }: UIComponentsPageProps) {
  const { id } = await params;

  return (
    <>
      <Header title="UI Components" />
      <main className="flex-1 p-6">
        <UIComponentsListContent serverId={id} />
      </main>
    </>
  );
}
