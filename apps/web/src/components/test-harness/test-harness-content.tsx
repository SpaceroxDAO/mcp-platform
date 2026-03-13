"use client";

import { useState, useRef, useEffect, useCallback } from "react";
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
  Sparkles,
  AlertTriangle,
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
import { useDemoDataStore } from "@/lib/demo-data-store";
import { type Tool, type UIComponent } from "@mcp-platform/shared";
import {
  type ConversationContext,
  extractEntitiesFromResult,
  serverConfigs,
} from "@/lib/ai-config";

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
  suggestedQuestions?: string[];
  isThinking?: boolean;
}

interface ChatAPIResponse {
  type: "tool_calls" | "response";
  response?: string;
  partialResponse?: string;
  toolCalls?: Array<{
    toolId: string;
    toolName: string;
    args: Record<string, unknown>;
  }>;
  suggestedQuestions?: string[];
  needsToolResults?: boolean;
  error?: string;
  message?: string;
}

export function TestHarnessContent({ serverId }: TestHarnessContentProps) {
  const serverConfig = serverConfigs[serverId] || {
    name: "MCP Server",
    welcomeMessage: "How can I help you today?",
  };

  const {
    getToolsForServer,
    getUIComponentsForServer,
    isLoaded,
  } = useDemoDataStore();

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "system",
      content: serverConfig.welcomeMessage,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [showDebug, setShowDebug] = useState(true);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [aiError, setAiError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Get tools and UI components from demo store
  const tools = isLoaded ? getToolsForServer(serverId) : [];
  const uiComponents = isLoaded ? getUIComponentsForServer(serverId) : [];

  // Conversation context for Claude
  const [conversationContext, setConversationContext] = useState<ConversationContext>({
    shownContracts: [],
    shownTickets: [],
    lastToolCall: null,
  });

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const addMessage = useCallback((message: Omit<Message, "id" | "timestamp">) => {
    const newMessage = {
      ...message,
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newMessage]);
    return newMessage.id;
  }, []);

  const updateMessage = useCallback((id: string, updates: Partial<Message>) => {
    setMessages((prev) =>
      prev.map((msg) => (msg.id === id ? { ...msg, ...updates } : msg))
    );
  }, []);

  // Execute a tool call and return the result
  const executeToolCall = useCallback(
    async (toolId: string, args: Record<string, unknown>) => {
      const tool = tools.find((t) => t.id === toolId);
      const startTime = Date.now();

      try {
        // If the tool has a mockResponse, pass it to the API
        // This enables no-code onboarding - tools defined via UI can include mock data
        const response = await fetch("/api/tools/test", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            toolId,
            inputs: args,
            mockResponse: tool?.mockResponse, // Pass mockResponse for dynamically created tools
          }),
        });

        const result = await response.json();
        const duration = Date.now() - startTime;

        return { result, duration, tool, error: null };
      } catch (error) {
        const duration = Date.now() - startTime;
        return {
          result: null,
          duration,
          tool,
          error: error instanceof Error ? error.message : "Unknown error",
        };
      }
    },
    [tools]
  );

  // Process message through Claude AI
  const processWithAI = async (userMessage: string) => {
    // Build conversation history for Claude (only user/assistant messages)
    const chatHistory = messages
      .filter((m) => m.role === "user" || m.role === "assistant")
      .filter((m) => !m.isThinking)
      .map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

    // Add the new user message
    chatHistory.push({ role: "user", content: userMessage });

    try {
      // Call Claude API - pass tools for dynamically created servers
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: chatHistory,
          serverId,
          context: conversationContext,
          tools, // Pass tools from demo store for dynamically created servers
        }),
      });

      const data: ChatAPIResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to process message");
      }

      return data;
    } catch (error) {
      throw error;
    }
  };

  // Main submit handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;

    const userMessage = input.trim();
    setInput("");
    setAiError(null);

    // Add user message
    addMessage({ role: "user", content: userMessage });

    setIsProcessing(true);

    // Add thinking indicator
    const thinkingId = addMessage({
      role: "assistant",
      content: "Thinking...",
      isThinking: true,
    });

    try {
      if (aiEnabled) {
        // Process with Claude AI
        const aiResponse = await processWithAI(userMessage);

        // Remove thinking indicator
        setMessages((prev) => prev.filter((m) => m.id !== thinkingId));

        if (aiResponse.toolCalls && aiResponse.toolCalls.length > 0) {
          // Claude wants to call tools
          for (const toolCall of aiResponse.toolCalls) {
            // Add tool call message
            const toolMsgId = addMessage({
              role: "assistant",
              content: `Calling ${toolCall.toolName}...`,
              toolCall: {
                name: toolCall.toolName,
                arguments: toolCall.args,
              },
            });

            // Execute the tool
            const { result, duration, tool, error } = await executeToolCall(
              toolCall.toolId,
              toolCall.args
            );

            // Update tool call message with result
            updateMessage(toolMsgId, {
              toolCall: {
                name: toolCall.toolName,
                arguments: toolCall.args,
                result: result,
                error: error || undefined,
                duration,
              },
            });

            if (result && !error) {
              // Update conversation context with shown entities
              const entities = extractEntitiesFromResult(toolCall.toolId, result);
              setConversationContext((prev) => ({
                ...prev,
                shownContracts: entities.contracts || prev.shownContracts,
                shownTickets: entities.tickets || prev.shownTickets,
                lastToolCall: { toolId: toolCall.toolId, result },
              }));

              // Render UI component if available
              const uiComponentId = tool?.uiComponentId;
              const component = uiComponents.find((c) => c.id === uiComponentId);

              // Now ask Claude to summarize the result
              const summaryResponse = await continueWithToolResult(
                userMessage,
                toolCall.toolId,
                result
              );

              // Add the response with UI component
              addMessage({
                role: "assistant",
                content: summaryResponse.response || "Here are the results.",
                uiComponent: component
                  ? {
                      id: component.id,
                      html: renderUIComponent(component, result),
                    }
                  : undefined,
                suggestedQuestions: summaryResponse.suggestedQuestions,
              });
            } else {
              addMessage({
                role: "assistant",
                content: `Sorry, I encountered an error: ${error}`,
              });
            }
          }
        } else {
          // Claude responded without tool calls
          addMessage({
            role: "assistant",
            content: aiResponse.response || "I'm not sure how to help with that.",
            suggestedQuestions: aiResponse.suggestedQuestions,
          });
        }
      } else {
        // Fallback to simple pattern matching (legacy mode)
        setMessages((prev) => prev.filter((m) => m.id !== thinkingId));
        await processWithPatternMatching(userMessage);
      }
    } catch (error) {
      // Remove thinking indicator
      setMessages((prev) => prev.filter((m) => m.id !== thinkingId));

      const errorMessage =
        error instanceof Error ? error.message : "Something went wrong";

      if (errorMessage.includes("API key")) {
        setAiError(errorMessage);
        setAiEnabled(false);
        addMessage({
          role: "assistant",
          content:
            "AI chat is not configured. Please add your Anthropic API key to enable conversational features. Using basic mode for now.",
        });
      } else {
        addMessage({
          role: "assistant",
          content: `Error: ${errorMessage}`,
        });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  // Continue conversation after tool execution
  const continueWithToolResult = async (
    originalMessage: string,
    toolId: string,
    result: unknown
  ): Promise<ChatAPIResponse> => {
    const chatHistory = messages
      .filter((m) => m.role === "user" || m.role === "assistant")
      .filter((m) => !m.isThinking)
      .map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

    chatHistory.push({ role: "user", content: originalMessage });
    chatHistory.push({
      role: "assistant",
      content: `I called the ${toolId} tool and got this result: ${JSON.stringify(result)}. Let me summarize this for you.`,
    });

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: chatHistory,
          serverId,
          context: {
            ...conversationContext,
            lastToolCall: { toolId, result },
          },
          tools, // Pass tools for dynamically created servers
        }),
      });

      return await response.json();
    } catch {
      return { type: "response", response: "Here are the results." };
    }
  };

  // Legacy pattern matching for when AI is disabled
  const processWithPatternMatching = async (userMessage: string) => {
    const lowerInput = userMessage.toLowerCase();
    let toolToCall: { tool: Tool; args: Record<string, unknown> } | null = null;

    // Simple keyword matching
    if (
      lowerInput.includes("pending") ||
      lowerInput.includes("contracts") ||
      lowerInput.includes("list")
    ) {
      const tool = tools.find((t) => t.id === "get_pending_contracts");
      if (tool) toolToCall = { tool, args: {} };
    } else if (
      lowerInput.includes("ticket") ||
      lowerInput.includes("open") ||
      lowerInput.includes("support")
    ) {
      const tool = tools.find((t) => t.id === "get_open_tickets");
      if (tool) toolToCall = { tool, args: {} };
    } else if (lowerInput.includes("detail") || lowerInput.includes("contract-")) {
      const tool = tools.find((t) => t.id === "get_contract_details");
      const match = userMessage.match(/contract-\d+/i);
      if (tool) toolToCall = { tool, args: { contractId: match?.[0] || "contract-001" } };
    } else if (lowerInput.includes("approve")) {
      const tool = tools.find((t) => t.id === "approve_contract");
      const match = userMessage.match(/contract-\d+/i);
      if (tool) toolToCall = { tool, args: { contractId: match?.[0] || "contract-001" } };
    }

    if (toolToCall) {
      const { result, duration, tool, error } = await executeToolCall(
        toolToCall.tool.id,
        toolToCall.args
      );

      addMessage({
        role: "assistant",
        content: `Calling ${toolToCall.tool.name}...`,
        toolCall: {
          name: toolToCall.tool.name,
          arguments: toolToCall.args,
          result,
          error: error || undefined,
          duration,
        },
      });

      if (result && !error) {
        const uiComponentId = tool?.uiComponentId;
        const component = uiComponents.find((c) => c.id === uiComponentId);

        addMessage({
          role: "assistant",
          content: formatResultAsText(result),
          uiComponent: component
            ? { id: component.id, html: renderUIComponent(component, result) }
            : undefined,
        });
      }
    } else {
      addMessage({
        role: "assistant",
        content:
          "I'm not sure which action to take. Try asking about contracts, tickets, or use one of the quick action buttons below.",
      });
    }
  };

  // Handle clicking a suggested question
  const handleSuggestedQuestion = (question: string) => {
    setInput(question);
    // Auto-submit after a brief delay
    setTimeout(() => {
      const form = document.querySelector("form");
      if (form) {
        form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
      }
    }, 100);
  };

  const clearMessages = () => {
    setMessages([
      {
        id: "welcome",
        role: "system",
        content: serverConfig.welcomeMessage,
        timestamp: new Date(),
      },
    ]);
    setConversationContext({
      shownContracts: [],
      shownTickets: [],
      lastToolCall: null,
    });
    setAiError(null);
  };

  return (
    <div className="h-full flex">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* AI Status Banner */}
        {aiError && (
          <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-2 flex items-center gap-2 text-sm text-yellow-800">
            <AlertTriangle className="h-4 w-4" />
            <span>{aiError}</span>
            <Button
              variant="link"
              size="sm"
              className="text-yellow-800 underline p-0 h-auto"
              onClick={() => setAiEnabled(true)}
            >
              Retry
            </Button>
          </div>
        )}

        {/* Chat Messages */}
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          <div className="max-w-3xl mx-auto space-y-4">
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                showDebug={showDebug}
                onSuggestedQuestionClick={handleSuggestedQuestion}
              />
            ))}
            {isProcessing && messages[messages.length - 1]?.isThinking && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Thinking...</span>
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
                  onClick={() => {
                    setInput(`Show me ${tool.name.toLowerCase().replace("get ", "")}`);
                    setTimeout(() => {
                      const form = document.querySelector("form");
                      if (form) {
                        form.dispatchEvent(
                          new Event("submit", { cancelable: true, bubbles: true })
                        );
                      }
                    }, 100);
                  }}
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
              placeholder={
                aiEnabled
                  ? "Ask anything about contracts, tickets, or actions..."
                  : "Type a message... (e.g., 'Show me pending contracts')"
              }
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
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={clearMessages}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setShowDebug(!showDebug)}
            >
              {showDebug ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        <ScrollArea className="flex-1 p-3">
          <div className="space-y-4">
            {/* AI Status */}
            <div>
              <h4 className="text-xs font-medium text-muted-foreground mb-2">
                AI Chat
              </h4>
              <div className="flex items-center gap-2 p-2 rounded bg-background border">
                <Sparkles
                  className={`h-4 w-4 ${aiEnabled ? "text-green-500" : "text-gray-400"}`}
                />
                <span className="text-xs">
                  {aiEnabled ? "Claude AI Enabled" : "Basic Mode"}
                </span>
                <Badge
                  variant={aiEnabled ? "default" : "secondary"}
                  className="text-[10px] ml-auto"
                >
                  {aiEnabled ? "ON" : "OFF"}
                </Badge>
              </div>
            </div>

            <Separator />

            {/* Conversation Context */}
            <div>
              <h4 className="text-xs font-medium text-muted-foreground mb-2">
                Context
              </h4>
              <div className="text-xs p-2 rounded bg-background border space-y-1">
                <div>
                  Contracts shown: {conversationContext.shownContracts.length}
                </div>
                <div>Tickets shown: {conversationContext.shownTickets.length}</div>
                {conversationContext.lastToolCall && (
                  <div className="text-muted-foreground">
                    Last: {conversationContext.lastToolCall.toolId}
                  </div>
                )}
              </div>
            </div>

            <Separator />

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
  onSuggestedQuestionClick,
}: {
  message: Message;
  showDebug: boolean;
  onSuggestedQuestionClick?: (question: string) => void;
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

  if (message.isThinking) {
    return (
      <div className="flex gap-3">
        <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-muted">
          <Bot className="h-4 w-4" />
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-sm">Thinking...</span>
        </div>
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
          className={`inline-block rounded-lg px-4 py-2 max-w-[85%] ${
            isUser ? "bg-primary text-primary-foreground" : "bg-muted"
          }`}
        >
          <div className="whitespace-pre-wrap">{message.content}</div>
        </div>

        {/* Tool Call Debug Info */}
        {message.toolCall && showDebug && (
          <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">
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

        {/* Suggested Follow-up Questions */}
        {message.suggestedQuestions && message.suggestedQuestions.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {message.suggestedQuestions.map((question, idx) => (
              <Button
                key={idx}
                variant="outline"
                size="sm"
                className="text-xs h-7"
                onClick={() => onSuggestedQuestionClick?.(question)}
              >
                {question}
              </Button>
            ))}
          </div>
        )}

        <div className="text-xs text-muted-foreground">
          {message.timestamp.toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
}

// Helper to format tool results as readable text (fallback)
function formatResultAsText(result: unknown): string {
  if (!result) return "No result returned.";

  if (typeof result === "object") {
    const obj = result as Record<string, unknown>;
    if (obj.success !== undefined) {
      return obj.success
        ? "Operation completed successfully."
        : `Operation failed: ${obj.error || "Unknown error"}`;
    }
    if (obj.count !== undefined) {
      return `Found ${obj.count} items.`;
    }
    if (obj.title || obj.name) {
      return `Retrieved: ${obj.title || obj.name}`;
    }
  }

  return "Operation completed.";
}

// Helper to render a UI component with data
function renderUIComponent(component: UIComponent, data: unknown): string {
  const templateType = component.templateType;

  switch (templateType) {
    case "approval-card":
    case "confirmation":
      return renderApprovalCard(data);
    case "list-view":
      return renderListView(data);
    case "detail-view":
      return renderDetailView(data);
    default:
      return renderListView(data);
  }
}

function renderApprovalCard(data: unknown): string {
  const item = data as Record<string, unknown>;

  if (item.success && item.message) {
    // This is a confirmation response
    return `
      <div style="font-family: system-ui, -apple-system, sans-serif;">
        <div style="padding: 24px; text-align: center;">
          <div style="width: 48px; height: 48px; background: #dcfce7; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px;">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2">
              <polyline points="20,6 9,17 4,12"></polyline>
            </svg>
          </div>
          <h3 style="margin: 0; font-size: 18px; font-weight: 600; color: #16a34a;">Success!</h3>
          <p style="margin: 8px 0 0; color: #6b7280;">${item.message}</p>
        </div>
      </div>
    `;
  }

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
    </div>
  `;
}

function renderDetailView(data: unknown): string {
  const obj = data as Record<string, unknown>;
  const item = (obj.contract || obj.ticket || obj) as Record<string, unknown>;

  const keyTerms = Array.isArray(item.keyTerms)
    ? item.keyTerms
        .map((term: string) => `<li style="margin: 4px 0;">${term}</li>`)
        .join("")
    : "";

  return `
    <div style="font-family: system-ui, -apple-system, sans-serif;">
      <div style="padding: 16px; border-bottom: 1px solid #e5e7eb;">
        <h3 style="margin: 0; font-size: 18px; font-weight: 600;">${item.title || "Details"}</h3>
        <p style="margin: 4px 0 0; font-size: 14px; color: #6b7280;">${item.counterparty || (item.requester as Record<string, unknown>)?.name || ""}</p>
      </div>
      <div style="padding: 16px;">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
          <div>
            <div style="font-size: 12px; color: #6b7280;">Status</div>
            <div style="font-weight: 500;">${item.status || "N/A"}</div>
          </div>
          <div>
            <div style="font-size: 12px; color: #6b7280;">Priority</div>
            <div style="font-weight: 500;">${item.priority || "N/A"}</div>
          </div>
          ${
            item.value
              ? `
          <div>
            <div style="font-size: 12px; color: #6b7280;">Value</div>
            <div style="font-weight: 500;">$${Number(item.value).toLocaleString()}</div>
          </div>
          `
              : ""
          }
          ${
            item.riskLevel
              ? `
          <div>
            <div style="font-size: 12px; color: #6b7280;">Risk Level</div>
            <div style="font-weight: 500;">${item.riskLevel}</div>
          </div>
          `
              : ""
          }
          ${
            item.department
              ? `
          <div>
            <div style="font-size: 12px; color: #6b7280;">Department</div>
            <div style="font-weight: 500;">${item.department}</div>
          </div>
          `
              : ""
          }
        </div>
        ${
          item.summary
            ? `
        <div style="margin-top: 16px;">
          <div style="font-size: 12px; color: #6b7280; margin-bottom: 4px;">Summary</div>
          <div style="font-size: 14px;">${item.summary}</div>
        </div>
        `
            : ""
        }
        ${
          keyTerms
            ? `
        <div style="margin-top: 16px;">
          <div style="font-size: 12px; color: #6b7280; margin-bottom: 4px;">Key Terms</div>
          <ul style="margin: 0; padding-left: 20px; font-size: 14px;">${keyTerms}</ul>
        </div>
        `
            : ""
        }
      </div>
    </div>
  `;
}

function renderListView(data: unknown): string {
  let items: Record<string, unknown>[] = [];
  if (Array.isArray(data)) {
    items = data;
  } else if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj.contracts)) {
      items = obj.contracts;
    } else if (Array.isArray(obj.tickets)) {
      items = obj.tickets;
    } else if (Array.isArray(obj.items)) {
      items = obj.items;
    } else if (Array.isArray(obj.results)) {
      items = obj.results;
    }
  }

  const getStatusColor = (status: string) => {
    const s = status?.toLowerCase() || "";
    if (s.includes("approved") || s.includes("resolved")) return "#dcfce7; color: #16a34a";
    if (s.includes("urgent") || s.includes("escalated")) return "#fee2e2; color: #dc2626";
    if (s.includes("high")) return "#ffedd5; color: #ea580c";
    return "#fef3c7; color: #92400e";
  };

  const itemsHtml = items
    .slice(0, 10)
    .map(
      (item: Record<string, unknown>) => `
    <div style="padding: 12px 16px; border-bottom: 1px solid #f3f4f6; display: flex; justify-content: space-between; align-items: center;">
      <div style="flex: 1; min-width: 0;">
        <div style="font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${item.title || item.name || "Item"}</div>
        <div style="font-size: 13px; color: #6b7280;">${item.counterparty || item.category || ""}</div>
      </div>
      <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
        ${item.priority ? `<span style="padding: 2px 8px; background: ${getStatusColor(item.priority as string)}; border-radius: 9999px; font-size: 11px;">${item.priority}</span>` : ""}
        <span style="padding: 4px 10px; background: ${getStatusColor(item.status as string)}; border-radius: 9999px; font-size: 12px;">${item.status || ""}</span>
      </div>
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
      <div style="max-height: 400px; overflow-y: auto;">
        ${itemsHtml || '<div style="padding: 32px; text-align: center; color: #6b7280;">No items</div>'}
      </div>
    </div>
  `;
}
