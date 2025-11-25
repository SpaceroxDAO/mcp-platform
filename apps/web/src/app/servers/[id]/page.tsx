import { Header } from "@/components/header";
import { ServerDetailContent } from "@/components/servers/server-detail-content";

interface ServerDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ServerDetailPage({ params }: ServerDetailPageProps) {
  const { id } = await params;

  return (
    <>
      <Header title="Server Configuration" />
      <main className="flex-1 p-6">
        <ServerDetailContent serverId={id} />
      </main>
    </>
  );
}
