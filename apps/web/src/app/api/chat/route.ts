import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import {
  generateSystemPrompt,
  toolToClaudeFormat,
  serverConfigs,
  parseSuggestedQuestions,
  type ConversationContext,
} from "@/lib/ai-config";
import { getTools } from "@/lib/api";
import { type Tool } from "@mcp-platform/shared";

// Types for the request/response
interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatRequest {
  messages: ChatMessage[];
  serverId: string;
  context: ConversationContext;
  tools?: Tool[]; // Allow client to pass tools for dynamically created servers
}

interface ToolCallResult {
  toolId: string;
  toolName: string;
  args: Record<string, unknown>;
}

/**
 * Chat API endpoint - processes messages through Claude
 */
export async function POST(request: NextRequest) {
  // Check for API key
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error: "missing_api_key",
        message:
          "Anthropic API key not configured. Please add ANTHROPIC_API_KEY to your .env.local file.",
      },
      { status: 503 }
    );
  }

  try {
    const body: ChatRequest = await request.json();
    const { messages, serverId, context, tools: clientTools } = body;

    // Get server config
    const serverConfig = serverConfigs[serverId] || {
      name: "MCP Server",
      description: "An MCP server for enterprise tools.",
      welcomeMessage: "How can I help you today?",
    };

    // Use client-provided tools if available (for dynamically created servers),
    // otherwise fall back to API lookup
    const tools = clientTools && clientTools.length > 0
      ? clientTools
      : await getTools(serverId);
    const claudeTools = tools.map(toolToClaudeFormat);

    // Generate system prompt with context
    const systemPrompt = generateSystemPrompt(
      serverConfig.name,
      serverConfig.description,
      context
    );

    // Initialize Anthropic client
    const anthropic = new Anthropic({ apiKey });

    // Convert our messages to Anthropic format
    const anthropicMessages = messages.map((msg) => ({
      role: msg.role as "user" | "assistant",
      content: msg.content,
    }));

    // Call Claude
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: systemPrompt,
      tools: claudeTools,
      messages: anthropicMessages,
    });

    // Process the response
    const toolCalls: ToolCallResult[] = [];
    let textContent = "";

    for (const block of response.content) {
      if (block.type === "text") {
        textContent += block.text;
      } else if (block.type === "tool_use") {
        toolCalls.push({
          toolId: block.name,
          toolName: tools.find((t) => t.id === block.name)?.name || block.name,
          args: block.input as Record<string, unknown>,
        });
      }
    }

    // Parse suggested questions from text response
    const { cleanResponse, suggestions } = parseSuggestedQuestions(textContent);

    // If there are tool calls and Claude expects to continue, we need to handle tool results
    if (toolCalls.length > 0 && response.stop_reason === "tool_use") {
      return NextResponse.json({
        type: "tool_calls",
        toolCalls,
        partialResponse: cleanResponse,
        suggestedQuestions: suggestions,
        needsToolResults: true,
      });
    }

    // Otherwise, return the final response
    return NextResponse.json({
      type: "response",
      response: cleanResponse,
      suggestedQuestions: suggestions,
      toolCalls,
      needsToolResults: false,
    });
  } catch (error) {
    console.error("Chat API error:", error);

    // Handle specific Anthropic errors
    if (error instanceof Anthropic.APIError) {
      if (error.status === 401) {
        return NextResponse.json(
          {
            error: "invalid_api_key",
            message: "Invalid Anthropic API key. Please check your configuration.",
          },
          { status: 401 }
        );
      }
      if (error.status === 429) {
        return NextResponse.json(
          {
            error: "rate_limited",
            message: "Rate limited. Please wait a moment before sending another message.",
          },
          { status: 429 }
        );
      }
    }

    return NextResponse.json(
      {
        error: "internal_error",
        message: error instanceof Error ? error.message : "An unexpected error occurred",
      },
      { status: 500 }
    );
  }
}

/**
 * Continue conversation after tool execution
 * Called when we need to send tool results back to Claude
 */
export async function PUT(request: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "missing_api_key", message: "Anthropic API key not configured." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const { messages, serverId, context, toolResults } = body;

    const serverConfig = serverConfigs[serverId] || {
      name: "MCP Server",
      description: "An MCP server for enterprise tools.",
    };

    const tools = await getTools(serverId);
    const claudeTools = tools.map(toolToClaudeFormat);

    const systemPrompt = generateSystemPrompt(
      serverConfig.name,
      serverConfig.description,
      context
    );

    const anthropic = new Anthropic({ apiKey });

    // Build messages including tool results
    const anthropicMessages = [...messages];

    // Add tool results
    if (toolResults && toolResults.length > 0) {
      anthropicMessages.push({
        role: "user",
        content: toolResults.map((tr: { toolUseId: string; result: unknown }) => ({
          type: "tool_result",
          tool_use_id: tr.toolUseId,
          content: JSON.stringify(tr.result),
        })),
      });
    }

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: systemPrompt,
      tools: claudeTools,
      messages: anthropicMessages,
    });

    // Process response
    let textContent = "";
    const toolCalls: ToolCallResult[] = [];

    for (const block of response.content) {
      if (block.type === "text") {
        textContent += block.text;
      } else if (block.type === "tool_use") {
        toolCalls.push({
          toolId: block.name,
          toolName: tools.find((t) => t.id === block.name)?.name || block.name,
          args: block.input as Record<string, unknown>,
        });
      }
    }

    const { cleanResponse, suggestions } = parseSuggestedQuestions(textContent);

    return NextResponse.json({
      type: "response",
      response: cleanResponse,
      suggestedQuestions: suggestions,
      toolCalls,
      needsToolResults: response.stop_reason === "tool_use",
    });
  } catch (error) {
    console.error("Chat continuation error:", error);
    return NextResponse.json(
      {
        error: "internal_error",
        message: error instanceof Error ? error.message : "An unexpected error occurred",
      },
      { status: 500 }
    );
  }
}
