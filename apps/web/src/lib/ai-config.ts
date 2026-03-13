/**
 * AI Configuration for Conversational Test Harness
 *
 * Defines tool schemas and system prompts for Claude integration
 */

import type { Tool } from "@mcp-platform/shared";

/**
 * Convert our internal Tool type to Claude's tool format
 */
export function toolToClaudeFormat(tool: Tool) {
  return {
    name: tool.id,
    description: tool.description,
    input_schema: tool.inputSchema,
  };
}

/**
 * Context about shown entities for pronoun resolution
 */
export interface ConversationContext {
  shownContracts: Array<{ id: string; title: string; counterparty?: string }>;
  shownTickets: Array<{ id: string; title: string }>;
  lastToolCall: {
    toolId: string;
    result: unknown;
  } | null;
}

/**
 * Generate system prompt for Claude based on server context
 */
export function generateSystemPrompt(
  serverName: string,
  serverDescription: string,
  context: ConversationContext
): string {
  const contextSection = buildContextSection(context);

  return `You are an AI assistant embedded in an enterprise MCP (Model Context Protocol) platform demo.
You help users interact with business tools through natural conversation.

## Current Server: ${serverName}
${serverDescription}

## Guidelines:
1. Use tools to fetch real data - don't make up information
2. Reference specific data from tool results in your responses
3. Be conversational, professional, and helpful
4. When users refer to "it", "that", "the first one", "the Acme one", etc., resolve to the correct entity from the context below
5. Keep responses concise but informative
6. When showing lists, highlight the most important or urgent items
7. After completing actions, summarize what was done and suggest next steps

## Important Response Rules:
- Always respond with natural language summarizing the tool results
- Don't just say "here are the results" - actually describe what you found
- For lists, mention the count and highlight notable items
- For details, summarize key information conversationally
- For actions (approve, update, etc.), confirm what was done

${contextSection}

## Suggested Questions:
After your response, always include a JSON block with 2-3 suggested follow-up questions.
Format: <!-- SUGGESTIONS: ["question 1", "question 2", "question 3"] -->
Make suggestions contextual and actionable based on what was just shown.`;
}

/**
 * Build the context section showing previously shown entities
 */
function buildContextSection(context: ConversationContext): string {
  const parts: string[] = ["## Current Context:"];

  if (context.shownContracts.length > 0) {
    parts.push("Previously shown contracts:");
    context.shownContracts.forEach((c, i) => {
      parts.push(`  ${i + 1}. ${c.title} (ID: ${c.id})${c.counterparty ? ` - ${c.counterparty}` : ""}`);
    });
  }

  if (context.shownTickets.length > 0) {
    parts.push("Previously shown tickets:");
    context.shownTickets.forEach((t, i) => {
      parts.push(`  ${i + 1}. ${t.title} (ID: ${t.id})`);
    });
  }

  if (context.lastToolCall) {
    parts.push(`Last action: Called ${context.lastToolCall.toolId}`);
  }

  if (context.shownContracts.length === 0 && context.shownTickets.length === 0) {
    parts.push("No entities shown yet in this conversation.");
  }

  return parts.join("\n");
}

/**
 * Server-specific configurations
 */
export const serverConfigs: Record<
  string,
  { name: string; description: string; welcomeMessage: string }
> = {
  "legal-ops-server": {
    name: "Legal Ops Assistant",
    description:
      "This server helps manage legal contracts - reviewing pending contracts, viewing details, and processing approvals.",
    welcomeMessage:
      "I'm your Legal Ops assistant. I can help you review pending contracts, show contract details, and process approvals. What would you like to do?",
  },
  "it-helpdesk-server": {
    name: "IT Support Assistant",
    description:
      "This server helps manage IT support tickets - viewing open tickets, checking ticket details, updating status, and assigning tickets to team members.",
    welcomeMessage:
      "I'm your IT Support assistant. I can help you manage support tickets - view open tickets, check details, update status, or assign tickets. How can I help?",
  },
};

/**
 * Parse suggested questions from Claude's response
 */
export function parseSuggestedQuestions(response: string): {
  cleanResponse: string;
  suggestions: string[];
} {
  const suggestionMatch = response.match(
    /<!-- SUGGESTIONS: (\[[\s\S]*?\]) -->/
  );

  if (suggestionMatch) {
    try {
      const suggestions = JSON.parse(suggestionMatch[1]);
      const cleanResponse = response
        .replace(/<!-- SUGGESTIONS: \[[\s\S]*?\] -->/, "")
        .trim();
      return { cleanResponse, suggestions };
    } catch {
      // If parsing fails, return original response with no suggestions
    }
  }

  return { cleanResponse: response, suggestions: [] };
}

/**
 * Extract entities from tool results for context tracking
 */
export function extractEntitiesFromResult(
  toolId: string,
  result: unknown
): { contracts?: ConversationContext["shownContracts"]; tickets?: ConversationContext["shownTickets"] } {
  if (!result || typeof result !== "object") return {};

  const data = result as Record<string, unknown>;

  // Handle contract list
  if (toolId === "get_pending_contracts" && Array.isArray(data.contracts)) {
    return {
      contracts: data.contracts.map((c: Record<string, unknown>) => ({
        id: c.id as string,
        title: c.title as string,
        counterparty: c.counterparty as string | undefined,
      })),
    };
  }

  // Handle single contract details
  if (toolId === "get_contract_details" && data.contract) {
    const c = data.contract as Record<string, unknown>;
    return {
      contracts: [
        {
          id: c.id as string,
          title: c.title as string,
          counterparty: c.counterparty as string | undefined,
        },
      ],
    };
  }

  // Handle ticket list
  if (toolId === "get_open_tickets" && Array.isArray(data.tickets)) {
    return {
      tickets: data.tickets.map((t: Record<string, unknown>) => ({
        id: t.id as string,
        title: t.title as string,
      })),
    };
  }

  // Handle single ticket details
  if (toolId === "get_ticket_details" && data.ticket) {
    const t = data.ticket as Record<string, unknown>;
    return {
      tickets: [
        {
          id: t.id as string,
          title: t.title as string,
        },
      ],
    };
  }

  return {};
}
