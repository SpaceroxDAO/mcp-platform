"use client";

import { useEffect, useState } from "react";
import {
  Copy,
  Check,
  ExternalLink,
  Terminal,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle,
  Plug,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getServer, getDeploymentStatus } from "@/lib/api";
import { toast } from "sonner";

interface ConnectPageContentProps {
  serverId: string;
}

type ConnectionStatus = "checking" | "online" | "offline" | "error";

export function ConnectPageContent({ serverId }: ConnectPageContentProps) {
  const [server, setServer] = useState<{ name: string; endpoint: string } | null>(null);
  const [status, setStatus] = useState<ConnectionStatus>("checking");
  const [copied, setCopied] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const mcpEndpoint = "http://localhost:8787/mcp";
  const ngrokPlaceholder = "https://your-subdomain.ngrok-free.app/mcp";

  useEffect(() => {
    async function loadData() {
      try {
        const serverData = await getServer(serverId);
        if (serverData) {
          setServer({ name: serverData.name, endpoint: serverData.endpoint });
        }

        // Check connection status
        const deployStatus = await getDeploymentStatus(serverId);
        setStatus(deployStatus.status === "online" ? "online" : "offline");
      } catch {
        setStatus("error");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [serverId]);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    toast.success(`${label} copied to clipboard`);
    setTimeout(() => setCopied(null), 2000);
  };

  const refreshStatus = async () => {
    setStatus("checking");
    try {
      const deployStatus = await getDeploymentStatus(serverId);
      setStatus(deployStatus.status === "online" ? "online" : "offline");
      toast.success("Status refreshed");
    } catch {
      setStatus("error");
      toast.error("Failed to check status");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Status Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className={`p-2 rounded-full ${
                  status === "online"
                    ? "bg-green-100 text-green-600"
                    : status === "offline"
                    ? "bg-red-100 text-red-600"
                    : "bg-yellow-100 text-yellow-600"
                }`}
              >
                {status === "online" && <CheckCircle className="h-5 w-5" />}
                {status === "offline" && <XCircle className="h-5 w-5" />}
                {status === "checking" && <RefreshCw className="h-5 w-5 animate-spin" />}
                {status === "error" && <AlertCircle className="h-5 w-5" />}
              </div>
              <div>
                <CardTitle>Server Status</CardTitle>
                <CardDescription>
                  {server?.name || "MCP Server"}
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge
                variant={
                  status === "online"
                    ? "default"
                    : status === "offline"
                    ? "destructive"
                    : "secondary"
                }
              >
                {status === "checking" ? "Checking..." : status}
              </Badge>
              <Button variant="ghost" size="icon" onClick={refreshStatus}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <Input
              value={mcpEndpoint}
              readOnly
              className="font-mono text-sm"
            />
            <Button
              variant="outline"
              size="icon"
              onClick={() => copyToClipboard(mcpEndpoint, "Endpoint URL")}
            >
              {copied === "Endpoint URL" ? (
                <Check className="h-4 w-4 text-green-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Connection Instructions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plug className="h-5 w-5" />
            Connect to ChatGPT
          </CardTitle>
          <CardDescription>
            Follow these steps to connect your MCP server to ChatGPT
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Step 1 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-7 h-7 rounded-full bg-primary text-primary-foreground text-sm font-medium">
                1
              </div>
              <h3 className="font-semibold">Enable Developer Mode</h3>
            </div>
            <div className="ml-9 space-y-2 text-sm text-muted-foreground">
              <p>In ChatGPT, go to <strong>Settings &gt; Beta features</strong> and enable <strong>Developer Mode</strong>.</p>
              <p>This allows you to add custom MCP connectors.</p>
            </div>
          </div>

          <Separator />

          {/* Step 2 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-7 h-7 rounded-full bg-primary text-primary-foreground text-sm font-medium">
                2
              </div>
              <h3 className="font-semibold">Expose Your Server (for local development)</h3>
            </div>
            <div className="ml-9 space-y-3 text-sm">
              <p className="text-muted-foreground">
                Since ChatGPT needs a public URL, use ngrok to expose your local server:
              </p>
              <div className="bg-muted rounded-lg p-3 font-mono text-xs">
                <div className="flex items-center justify-between">
                  <span>ngrok http 8787</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7"
                    onClick={() => copyToClipboard("ngrok http 8787", "ngrok command")}
                  >
                    {copied === "ngrok command" ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </Button>
                </div>
              </div>
              <Alert>
                <Terminal className="h-4 w-4" />
                <AlertTitle>Don&apos;t have ngrok?</AlertTitle>
                <AlertDescription>
                  Install it from{" "}
                  <a
                    href="https://ngrok.com/download"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-primary"
                  >
                    ngrok.com/download
                  </a>
                  {" "}or run <code className="bg-muted px-1 rounded">brew install ngrok</code> on macOS.
                </AlertDescription>
              </Alert>
            </div>
          </div>

          <Separator />

          {/* Step 3 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-7 h-7 rounded-full bg-primary text-primary-foreground text-sm font-medium">
                3
              </div>
              <h3 className="font-semibold">Add the Connector in ChatGPT</h3>
            </div>
            <div className="ml-9 space-y-3 text-sm text-muted-foreground">
              <ol className="list-decimal list-inside space-y-2">
                <li>In ChatGPT, go to <strong>Settings &gt; Connectors</strong></li>
                <li>Click <strong>Add connector</strong></li>
                <li>Enter a name (e.g., &quot;{server?.name || "Legal Ops Assistant"}&quot;)</li>
                <li>Paste your ngrok URL with <code>/mcp</code> path:</li>
              </ol>
              <div className="bg-muted rounded-lg p-3 font-mono text-xs">
                <div className="flex items-center justify-between">
                  <span>{ngrokPlaceholder}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7"
                    onClick={() => copyToClipboard(ngrokPlaceholder, "Placeholder URL")}
                  >
                    {copied === "Placeholder URL" ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </Button>
                </div>
              </div>
              <p className="text-xs italic">
                Replace with your actual ngrok URL (shown when you run ngrok)
              </p>
            </div>
          </div>

          <Separator />

          {/* Step 4 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-7 h-7 rounded-full bg-primary text-primary-foreground text-sm font-medium">
                4
              </div>
              <h3 className="font-semibold">Test the Connection</h3>
            </div>
            <div className="ml-9 space-y-2 text-sm text-muted-foreground">
              <p>Once connected, try asking ChatGPT:</p>
              <div className="bg-muted rounded-lg p-3 italic">
                &quot;Show me pending contracts that need approval&quot;
              </div>
              <p>ChatGPT should use your MCP tools to fetch and display the data.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Alternative: MCP Inspector */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Terminal className="h-5 w-5" />
            Test with MCP Inspector
          </CardTitle>
          <CardDescription>
            For quick testing without ChatGPT, use the MCP Inspector CLI
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-muted rounded-lg p-3 font-mono text-sm">
            <div className="flex items-center justify-between">
              <span>npx @anthropic/mcp-inspector {mcpEndpoint}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  copyToClipboard(
                    `npx @anthropic/mcp-inspector ${mcpEndpoint}`,
                    "Inspector command"
                  )
                }
              >
                {copied === "Inspector command" ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            This opens a web interface to explore your tools and resources without needing ChatGPT.
          </p>
        </CardContent>
      </Card>

      {/* Quick Links */}
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" asChild>
          <a
            href="https://help.openai.com/en/articles/8365585-connecting-chatgpt-to-third-party-services"
            target="_blank"
            rel="noopener noreferrer"
          >
            <ExternalLink className="mr-2 h-4 w-4" />
            ChatGPT Connector Docs
          </a>
        </Button>
        <Button variant="outline" asChild>
          <a
            href="https://modelcontextprotocol.io/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <ExternalLink className="mr-2 h-4 w-4" />
            MCP Documentation
          </a>
        </Button>
        <Button variant="outline" asChild>
          <a
            href="https://ngrok.com/docs"
            target="_blank"
            rel="noopener noreferrer"
          >
            <ExternalLink className="mr-2 h-4 w-4" />
            ngrok Docs
          </a>
        </Button>
      </div>
    </div>
  );
}
