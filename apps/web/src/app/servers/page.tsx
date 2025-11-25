import { Header } from "@/components/header";
import { ServersContent } from "@/components/servers/servers-content";

export default function ServersPage() {
  return (
    <>
      <Header title="Servers" />
      <main className="flex-1 p-6">
        <ServersContent />
      </main>
    </>
  );
}
