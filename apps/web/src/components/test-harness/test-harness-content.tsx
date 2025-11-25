"use client";

import { useState, useRef, useEffect } from "react";
import {
  Send,
  Bot,
  User,
  Wrench,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Trash2,
  AlertCircle,
  CheckCircle,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";
import { getTools, getUIComponents } from "@/lib/api";
import { type Tool, type UIComponent } from "@mcp-platform/shared";

interface TestHarnessContentProps {
  serverId: string;
}

interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
  toolCall?: {
    name: string;
    arguments: Record<string, unknown>;
    result?: unknown;
    error?: string;
    duration?: number;
  };
  uiComponent?: {
    id: string;
    html: string;
  };
}

export function TestHarnessContent({ serverId }: TestHarnessContentProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "system",
      content: "Welcome to the Test Harness! This simulates how ChatGPT would interact with your MCP server. Try asking about contracts or use the quick actions below.",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [tools, setTools] = useState<Tool[]>([]);
  const [uiComponents, setUiComponents] = useState<UIComponent[]>([]);
  const [showDebug, setShowDebug] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Load tools and UI components
  useEffect(() => {
    async function loadData() {
      const [toolsData, componentsData] = await Promise.all([
        getTools(),
        getUIComponents(),
      ]);
      setTools(toolsData);
      setUiComponents(componentsData);
    }
    loadData();
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const addMessage = (message: Omit<Message, "id" | "timestamp">) => {
    setMessages((prev) => [
      ...prev,
      {
        ...message,
        id: `msg-${Date.now()}`,
        timestamp: new Date(),
      },
    ]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;

    const userMessage = input.trim();
    setInput("");

    // Add user message
    addMessage({ role: "user", content: userMessage });

    // Process the message
    setIsProcessing(true);

    try {
      // Simulate AI processing to determine which tool to call
      const toolToCall = determineToolFromInput(userMessage, tools);

      if (toolToCall) {
        await executeToolCall(toolToCall.tool, toolToCall.args);
      } else {
        // Generic response if no tool matches
        addMessage({
          role: "assistant",
          content: "I'm not sure which action to take. Try asking about contracts, approvals, or use one of the quick action buttons below.",
        });
      }
    } catch (error) {
      addMessage({
        role: "assistant",
        content: `Error: ${error instanceof Error ? error.message : "Something went wrong"}`,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const executeToolCall = async (tool: Tool, args: Record<string, unknown>) => {
    const startTime = Date.now();

    // Add a "thinking" message
    addMessage({
      role: "assistant",
      content: `Calling tool: ${tool.name}...`,
      toolCall: {
        name: tool.name,
        arguments: args,
      },
    });

    try {
      // Call the actual MCP server
      const response = await fetch("/api/tools/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toolId: tool.id,
          arguments: args,
        }),
      });

      const result = await response.json();
      const duration = Date.now() - startTime;

      // Update the last message with the result
      setMessages((prev) => {
        const lastMsg = prev[prev.length - 1];
        if (lastMsg.toolCall) {
          return [
            ...prev.slice(0, -1),
            {
              ...lastMsg,
              toolCall: {
                ...lastMsg.toolCall,
                result: result.result || result,
                error: result.error,
                duration,
              },
            },
          ];
        }
        return prev;
      });

      // Add response with UI component if available
      const uiComponentId = tool.uiComponentId;
      const component = uiComponents.find((c) => c.id === uiComponentId);

      if (component && result.result) {
        addMessage({
          role: "assistant",
          content: formatResultAsText(result.result, tool),
          uiComponent: {
            id: component.id,
            html: renderUIComponent(component, result.result),
          },
        });
      } else {
        addMessage({
          role: "assistant",
          content: formatResultAsText(result.result || result, tool),
        });
      }
    } catch (error) {
      const duration = Date.now() - startTime;

      // Update the last message with the error
      setMessages((prev) => {
        const lastMsg = prev[prev.length - 1];
        if (lastMsg.toolCall) {
          return [
            ...prev.slice(0, -1),
            {
              ...lastMsg,
              toolCall: {
                ...lastMsg.toolCall,
                error: error instanceof Error ? error.message : "Failed to call tool",
                duration,
              },
            },
          ];
        }
        return prev;
      });

      addMessage({
        role: "assistant",
        content: `Failed to execute ${tool.name}: ${error instanceof Error ? error.message : "Unknown error"}`,
      });
    }
  };

  const clearMessages = () => {
    setMessages([
      {
        id: "welcome",
        role: "system",
        content: "Chat cleared. Ready for new interactions.",
        timestamp: new Date(),
      },
    ]);
  };

  return (
    <div className="h-full flex">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Chat Messages */}
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          <div className="max-w-3xl mx-auto space-y-4">
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                showDebug={showDebug}
              />
            ))}
            {isProcessing && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Processing...</span>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Quick Actions */}
        <div className="border-t bg-muted/30 p-3">
          <div className="max-w-3xl mx-auto">
            <p className="text-xs text-muted-foreground mb-2">Quick Actions:</p>
            <div className="flex flex-wrap gap-2">
              {tools.slice(0, 5).map((tool) => (
                <Button
                  key={tool.id}
                  variant="outline"
                  size="sm"
                  disabled={isProcessing}
                  onClick={() => executeToolCall(tool, {})}
                >
                  <Wrench className="mr-1 h-3 w-3" />
                  {tool.name}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Input Area */}
        <div className="border-t p-4">
          <form onSubmit={handleSubmit} className="max-w-3xl mx-auto flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message... (e.g., 'Show me pending contracts')"
              disabled={isProcessing}
              className="flex-1"
            />
            <Button type="submit" disabled={isProcessing || !input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>

      {/* Debug Panel */}
      <div className="w-80 border-l bg-muted/20 flex flex-col">
        <div className="p-3 border-b flex items-center justify-between">
          <h3 className="font-semibold text-sm">Debug Panel</h3>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={clearMessages}>
              <Trash2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setShowDebug(!showDebug)}
            >
              {showDebug ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        <ScrollArea className="flex-1 p-3">
          <div className="space-y-4">
            {/* Available Tools */}
            <div>
              <h4 className="text-xs font-medium text-muted-foreground mb-2">
                Available Tools ({tools.length})
              </h4>
              <div className="space-y-1">
                {tools.map((tool) => (
                  <div
                    key={tool.id}
                    className="text-xs p-2 rounded bg-background border"
                  >
                    <div className="font-medium">{tool.name}</div>
                    <div className="text-muted-foreground truncate">
                      {tool.description}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* UI Components */}
            <div>
              <h4 className="text-xs font-medium text-muted-foreground mb-2">
                UI Components ({uiComponents.length})
              </h4>
              <div className="space-y-1">
                {uiComponents.map((component) => (
                  <div
                    key={component.id}
                    className="text-xs p-2 rounded bg-background border"
                  >
                    <div className="font-medium">{component.name}</div>
                    <Badge variant="secondary" className="text-[10px]">
                      {component.templateType}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}

function MessageBubble({
  message,
  showDebug,
}: {
  message: Message;
  showDebug: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (message.role === "system") {
    return (
      <div className="text-center">
        <span className="text-sm text-muted-foreground bg-muted px-3 py-1 rounded-full">
          {message.content}
        </span>
      </div>
    );
  }

  const isUser = message.role === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser ? "bg-primary text-primary-foreground" : "bg-muted"
        }`}
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>

      <div className={`flex-1 space-y-2 ${isUser ? "text-right" : ""}`}>
        <div
          className={`inline-block rounded-lg px-4 py-2 ${
            isUser
              ? "bg-primary text-primary-foreground"
              : "bg-muted"
          }`}
        >
          {message.content}
        </div>

        {/* Tool Call Debug Info */}
        {message.toolCall && showDebug && (
          <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs gap-1"
              >
                <Wrench className="h-3 w-3" />
                {message.toolCall.name}
                {message.toolCall.duration && (
                  <Badge variant="secondary" className="text-[10px] ml-1">
                    {message.toolCall.duration}ms
                  </Badge>
                )}
                {message.toolCall.error ? (
                  <AlertCircle className="h-3 w-3 text-red-500" />
                ) : message.toolCall.result ? (
                  <CheckCircle className="h-3 w-3 text-green-500" />
                ) : (
                  <RefreshCw className="h-3 w-3 animate-spin" />
                )}
                {isExpanded ? (
                  <ChevronUp className="h-3 w-3" />
                ) : (
                  <ChevronDown className="h-3 w-3" />
                )}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="mt-2 p-3 rounded bg-muted/50 text-xs font-mono overflow-auto max-h-48">
                <div className="text-muted-foreground mb-1">Arguments:</div>
                <pre>{JSON.stringify(message.toolCall.arguments, null, 2)}</pre>
                {message.toolCall.result !== undefined && (
                  <>
                    <div className="text-muted-foreground mt-2 mb-1">Result:</div>
                    <pre>{JSON.stringify(message.toolCall.result, null, 2)}</pre>
                  </>
                )}
                {message.toolCall.error !== undefined && (
                  <>
                    <div className="text-red-500 mt-2 mb-1">Error:</div>
                    <pre className="text-red-500">{message.toolCall.error}</pre>
                  </>
                )}
              </div>
            </CollapsibleContent>
          </Collapsible>
        )}

        {/* Rendered UI Component */}
        {message.uiComponent && (
          <div className="mt-3 rounded-lg border overflow-hidden bg-white shadow-sm">
            <div
              dangerouslySetInnerHTML={{ __html: message.uiComponent.html }}
            />
          </div>
        )}

        <div className="text-xs text-muted-foreground">
          {message.timestamp.toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
}

// Helper to determine which tool to call based on user input
function determineToolFromInput(
  input: string,
  tools: Tool[]
): { tool: Tool; args: Record<string, unknown> } | null {
  const lowerInput = input.toLowerCase();

  // Simple keyword matching
  if (lowerInput.includes("pending") || lowerInput.includes("contracts") || lowerInput.includes("list")) {
    const tool = tools.find((t) => t.id === "get_pending_contracts");
    if (tool) return { tool, args: {} };
  }

  if (lowerInput.includes("detail") || lowerInput.includes("contract-")) {
    const tool = tools.find((t) => t.id === "get_contract_details");
    // Extract contract ID if mentioned
    const match = input.match(/contract-\d+/i);
    if (tool) return { tool, args: { contractId: match?.[0] || "contract-001" } };
  }

  if (lowerInput.includes("approve")) {
    const tool = tools.find((t) => t.id === "approve_contract");
    const match = input.match(/contract-\d+/i);
    if (tool) return { tool, args: { contractId: match?.[0] || "contract-001" } };
  }

  if (lowerInput.includes("reject")) {
    const tool = tools.find((t) => t.id === "reject_contract");
    const match = input.match(/contract-\d+/i);
    if (tool) return { tool, args: { contractId: match?.[0] || "contract-001", reason: "Rejected via test harness" } };
  }

  return null;
}

// Helper to format tool results as readable text
function formatResultAsText(result: unknown, tool: Tool): string {
  if (!result) return "No result returned.";

  if (Array.isArray(result)) {
    return `Found ${result.length} items.`;
  }

  if (typeof result === "object") {
    const obj = result as Record<string, unknown>;
    if (obj.success !== undefined) {
      return obj.success ? "Operation completed successfully." : `Operation failed: ${obj.error || "Unknown error"}`;
    }
    if (obj.title || obj.name) {
      return `Retrieved: ${obj.title || obj.name}`;
    }
  }

  return "Operation completed.";
}

// Helper to render a UI component with data
function renderUIComponent(component: UIComponent, data: unknown): string {
  // Simplified rendering - in production, this would use the actual template engine
  const templateType = component.templateType;

  switch (templateType) {
    case "approval-card":
      return renderApprovalCard(data);
    case "list-view":
      return renderListView(data);
    default:
      return `<div class="p-4">${JSON.stringify(data, null, 2)}</div>`;
  }
}

function renderApprovalCard(data: unknown): string {
  const item = data as Record<string, unknown>;
  return `
    <div style="font-family: system-ui, -apple-system, sans-serif;">
      <div style="padding: 16px; border-bottom: 1px solid #e5e7eb;">
        <h3 style="margin: 0; font-size: 18px; font-weight: 600;">${item.title || "Contract"}</h3>
        <p style="margin: 4px 0 0; font-size: 14px; color: #6b7280;">${item.description || ""}</p>
      </div>
      <div style="padding: 16px;">
        <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f3f4f6;">
          <span style="color: #6b7280;">Status</span>
          <span style="font-weight: 500;">${item.status || "N/A"}</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f3f4f6;">
          <span style="color: #6b7280;">Value</span>
          <span style="font-weight: 500;">$${Number(item.value || 0).toLocaleString()}</span>
        </div>
      </div>
      <div style="padding: 16px; background: #f9fafb; display: flex; gap: 8px; justify-content: flex-end;">
        <button style="padding: 8px 16px; background: #ef4444; color: white; border: none; border-radius: 6px; cursor: pointer;">Reject</button>
        <button style="padding: 8px 16px; background: #3b82f6; color: white; border: none; border-radius: 6px; cursor: pointer;">Approve</button>
      </div>
    </div>
  `;
}

function renderListView(data: unknown): string {
  const items = Array.isArray(data) ? data : [];
  const itemsHtml = items
    .slice(0, 5)
    .map(
      (item: Record<string, unknown>) => `
    <div style="padding: 12px 16px; border-bottom: 1px solid #f3f4f6; display: flex; justify-content: space-between; align-items: center;">
      <div>
        <div style="font-weight: 500;">${item.title || item.name || "Item"}</div>
        <div style="font-size: 13px; color: #6b7280;">${item.description || ""}</div>
      </div>
      <span style="padding: 4px 10px; background: #fef3c7; color: #92400e; border-radius: 9999px; font-size: 12px;">${item.status || ""}</span>
    </div>
  `
    )
    .join("");

  return `
    <div style="font-family: system-ui, -apple-system, sans-serif;">
      <div style="padding: 16px; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between;">
        <h3 style="margin: 0; font-size: 18px; font-weight: 600;">Results</h3>
        <span style="color: #6b7280;">${items.length} items</span>
      </div>
      <div style="max-height: 300px; overflow-y: auto;">
        ${itemsHtml || '<div style="padding: 32px; text-align: center; color: #6b7280;">No items</div>'}
      </div>
    </div>
  `;
}
