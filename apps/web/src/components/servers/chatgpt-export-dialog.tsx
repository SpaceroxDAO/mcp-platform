"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  ExternalLink,
  Copy,
  Check,
  ChevronRight,
  ChevronLeft,
  Globe,
  Shield,
  Zap,
  CheckCircle2,
  Settings,
  PlayCircle,
} from "lucide-react";
import { toast } from "sonner";
import type { Server, Tool, UIComponent } from "@mcp-platform/shared";

interface ChatGPTExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  server: Server;
  tools: Tool[];
  uiComponents: UIComponent[];
}

type Step = "overview" | "endpoint" | "configure" | "test";

export function ChatGPTExportDialog({
  open,
  onOpenChange,
  server,
  tools,
  uiComponents,
}: ChatGPTExportDialogProps) {
  const [step, setStep] = useState<Step>("overview");
  const [serverUrl, setServerUrl] = useState("https://your-server.com/mcp");
  const [copied, setCopied] = useState<string | null>(null);

  const enabledTools = tools.filter((t) => t.enabled);
  const enabledComponents = uiComponents.filter((c) => c.enabled);

  const copyToClipboard = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    toast.success(`${label} copied to clipboard`);
    setTimeout(() => setCopied(null), 2000);
  };

  const connectorConfig = {
    name: server.branding?.displayName || server.name,
    description: server.branding?.description || `MCP server for ${server.name}`,
    url: serverUrl,
  };

  const steps: { id: Step; title: string; icon: React.ReactNode }[] = [
    { id: "overview", title: "Overview", icon: <Zap className="h-4 w-4" /> },
    { id: "endpoint", title: "Endpoint", icon: <Globe className="h-4 w-4" /> },
    { id: "configure", title: "Configure", icon: <Settings className="h-4 w-4" /> },
    { id: "test", title: "Test", icon: <PlayCircle className="h-4 w-4" /> },
  ];

  const currentStepIndex = steps.findIndex((s) => s.id === step);

  const goNext = () => {
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < steps.length) {
      setStep(steps[nextIndex].id);
    }
  };

  const goPrev = () => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      setStep(steps[prevIndex].id);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
              <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z" />
            </svg>
            Export to ChatGPT
          </DialogTitle>
          <DialogDescription>
            Connect your MCP server to ChatGPT Apps for interactive AI conversations
          </DialogDescription>
        </DialogHeader>

        {/* Step indicator */}
        <div className="flex items-center justify-between px-2 py-4">
          {steps.map((s, index) => (
            <div key={s.id} className="flex items-center">
              <button
                onClick={() => setStep(s.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm transition-colors ${
                  step === s.id
                    ? "bg-primary text-primary-foreground"
                    : currentStepIndex > index
                    ? "bg-green-100 text-green-700"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {currentStepIndex > index ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  s.icon
                )}
                <span className="hidden sm:inline">{s.title}</span>
              </button>
              {index < steps.length - 1 && (
                <ChevronRight className="h-4 w-4 mx-2 text-muted-foreground" />
              )}
            </div>
          ))}
        </div>

        <Separator />

        {/* Step content */}
        <div className="py-4 space-y-4">
          {step === "overview" && (
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-semibold text-green-800 flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5" />
                  Ready to Export
                </h3>
                <p className="text-sm text-green-700 mt-1">
                  Your server configuration is ready to connect to ChatGPT Apps.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="border rounded-lg p-4">
                  <div className="text-2xl font-bold text-primary">{enabledTools.length}</div>
                  <div className="text-sm text-muted-foreground">Tools Available</div>
                  <div className="mt-2 text-xs text-muted-foreground">
                    {enabledTools.slice(0, 3).map((t) => t.name).join(", ")}
                    {enabledTools.length > 3 && ` +${enabledTools.length - 3} more`}
                  </div>
                </div>
                <div className="border rounded-lg p-4">
                  <div className="text-2xl font-bold text-primary">{enabledComponents.length}</div>
                  <div className="text-sm text-muted-foreground">UI Widgets</div>
                  <div className="mt-2 text-xs text-muted-foreground">
                    {enabledComponents.slice(0, 3).map((c) => c.name).join(", ")}
                    {enabledComponents.length > 3 && ` +${enabledComponents.length - 3} more`}
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium text-blue-800 flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Prerequisites
                </h4>
                <ul className="mt-2 text-sm text-blue-700 space-y-1">
                  <li className="flex items-center gap-2">
                    <Check className="h-3 w-3" /> ChatGPT Pro, Team, Enterprise, or Edu plan
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3 w-3" /> Developer Mode enabled in ChatGPT settings
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3 w-3" /> Public HTTPS endpoint for your MCP server
                  </li>
                </ul>
              </div>
            </div>
          )}

          {step === "endpoint" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="serverUrl">MCP Server URL</Label>
                <Input
                  id="serverUrl"
                  value={serverUrl}
                  onChange={(e) => setServerUrl(e.target.value)}
                  placeholder="https://your-server.com/mcp"
                />
                <p className="text-xs text-muted-foreground">
                  The public HTTPS URL where your MCP server is deployed
                </p>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <h4 className="font-medium text-amber-800">Local Development?</h4>
                <p className="text-sm text-amber-700 mt-1">
                  Use ngrok or Cloudflare Tunnel to expose your local server:
                </p>
                <div className="mt-2 bg-amber-100 rounded p-2 font-mono text-xs">
                  ngrok http 8787
                </div>
              </div>

              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-2">Deployment Options</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <a
                    href="https://vercel.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 p-2 rounded hover:bg-muted"
                  >
                    <ExternalLink className="h-3 w-3" /> Vercel
                  </a>
                  <a
                    href="https://railway.app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 p-2 rounded hover:bg-muted"
                  >
                    <ExternalLink className="h-3 w-3" /> Railway
                  </a>
                  <a
                    href="https://fly.io"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 p-2 rounded hover:bg-muted"
                  >
                    <ExternalLink className="h-3 w-3" /> Fly.io
                  </a>
                  <a
                    href="https://ngrok.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 p-2 rounded hover:bg-muted"
                  >
                    <ExternalLink className="h-3 w-3" /> ngrok (dev)
                  </a>
                </div>
              </div>
            </div>
          )}

          {step === "configure" && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Open ChatGPT and create a new connector with these settings:
              </p>

              <div className="space-y-3">
                <div className="border rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-xs text-muted-foreground">Connector Name</Label>
                      <p className="font-medium">{connectorConfig.name}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => copyToClipboard(connectorConfig.name, "Name")}
                    >
                      {copied === "Name" ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>

                <div className="border rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 pr-4">
                      <Label className="text-xs text-muted-foreground">Description</Label>
                      <p className="font-medium text-sm">{connectorConfig.description}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => copyToClipboard(connectorConfig.description, "Description")}
                    >
                      {copied === "Description" ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>

                <div className="border rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 pr-4">
                      <Label className="text-xs text-muted-foreground">Connector URL</Label>
                      <p className="font-medium font-mono text-sm break-all">{connectorConfig.url}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => copyToClipboard(connectorConfig.url, "URL")}
                    >
                      {copied === "URL" ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="bg-muted rounded-lg p-4">
                <h4 className="font-medium mb-2">Steps in ChatGPT:</h4>
                <ol className="text-sm space-y-2 list-decimal list-inside">
                  <li>Go to <strong>Settings</strong> → <strong>Apps & Connectors</strong></li>
                  <li>Enable <strong>Developer Mode</strong> in Advanced settings</li>
                  <li>Click <strong>Connectors</strong> → <strong>Create</strong></li>
                  <li>Paste the values above and click <strong>Save</strong></li>
                </ol>
              </div>

              <Button
                variant="outline"
                className="w-full"
                onClick={() => window.open("https://chatgpt.com/", "_blank")}
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                Open ChatGPT Settings
              </Button>
            </div>
          )}

          {step === "test" && (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-semibold text-green-800 flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5" />
                  You're All Set!
                </h3>
                <p className="text-sm text-green-700 mt-1">
                  Your connector should now be available in ChatGPT.
                </p>
              </div>

              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-3">Try These Prompts:</h4>
                <div className="space-y-2">
                  {enabledTools.slice(0, 3).map((tool) => (
                    <div
                      key={tool.id}
                      className="bg-muted rounded p-2 text-sm cursor-pointer hover:bg-muted/80"
                      onClick={() =>
                        copyToClipboard(
                          tool.description.split(".")[0],
                          "Prompt"
                        )
                      }
                    >
                      <span className="text-muted-foreground">"</span>
                      {tool.description.split(".")[0]}
                      <span className="text-muted-foreground">"</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium text-blue-800">Using Your Connector</h4>
                <ol className="mt-2 text-sm text-blue-700 space-y-1 list-decimal list-inside">
                  <li>Start a new ChatGPT conversation</li>
                  <li>Click <strong>+</strong> → <strong>More</strong> → Select your connector</li>
                  <li>Ask questions using natural language</li>
                  <li>Your UI widgets will render inline!</li>
                </ol>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => window.open("https://chatgpt.com/", "_blank")}
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Open ChatGPT
                </Button>
                <Button className="flex-1" onClick={() => onOpenChange(false)}>
                  Done
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        {step !== "test" && (
          <>
            <Separator />
            <div className="flex justify-between pt-2">
              <Button
                variant="outline"
                onClick={goPrev}
                disabled={currentStepIndex === 0}
              >
                <ChevronLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <Button onClick={goNext}>
                Next
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
