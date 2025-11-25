import { Header } from "@/components/header";
import { ConnectPageContent } from "@/components/connect/connect-page-content";

interface ConnectPageProps {
  params: Promise<{ id: string }>;
}

export default async function ConnectPage({ params }: ConnectPageProps) {
  const { id } = await params;

  return (
    <>
      <Header title="Connect to ChatGPT" />
      <main className="flex-1 p-6">
        <ConnectPageContent serverId={id} />
      </main>
    </>
  );
}
