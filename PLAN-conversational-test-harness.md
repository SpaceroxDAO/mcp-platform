# Plan: Conversational Test Harness with Claude AI

## Overview

Transform the test harness from naive keyword matching to a fully conversational AI experience powered by Claude, with conversation state tracking and suggested follow-up questions.

---

## Architecture

```
User Input
    ↓
┌─────────────────────────────────────┐
│  Conversation Context Manager       │
│  - Message history                  │
│  - Shown entities (contracts, etc)  │
│  - Last tool result                 │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│  Claude AI (Anthropic API)          │
│  - System prompt with tools         │
│  - Tool definitions (JSON schema)   │
│  - Conversation history             │
│  - Returns: tool calls + response   │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│  Tool Executor                      │
│  - Calls /api/tools/test            │
│  - Returns structured data          │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│  Response Renderer                  │
│  - Natural language response        │
│  - UI Component (if applicable)     │
│  - Suggested follow-up questions    │
└─────────────────────────────────────┘
```

---

## Implementation Phases

### Phase 1: API Setup & Configuration

**Files to create/modify:**
- `apps/web/.env.local` - Add `ANTHROPIC_API_KEY`
- `apps/web/src/app/api/chat/route.ts` - New API route for Claude
- `apps/web/src/lib/ai-config.ts` - AI configuration and prompts

**Tasks:**
1. Create new `/api/chat` endpoint that proxies to Claude
2. Add environment variable for API key
3. Create system prompt with tool definitions
4. Add error handling for missing API key

**System Prompt Structure:**
```
You are an AI assistant helping users interact with enterprise tools.
You have access to the following tools:
- get_pending_contracts: Lists contracts awaiting review
- get_contract_details: Gets details for a specific contract
- approve_contract: Approves a contract
- [etc.]

When a user asks about data, use the appropriate tool.
Always respond conversationally and reference the actual data returned.
```

---

### Phase 2: Conversation Context Manager

**Files to create:**
- `apps/web/src/lib/conversation-context.ts` - Context management

**Context State:**
```typescript
interface ConversationContext {
  messages: Message[];
  shownEntities: {
    contracts: Array<{ id: string; title: string; }>;
    tickets: Array<{ id: string; title: string; }>;
  };
  lastToolCall: {
    toolId: string;
    result: unknown;
  } | null;
  serverId: string;
}
```

**Tasks:**
1. Track all messages in conversation
2. Extract and store entity references from tool results
3. Enable pronoun resolution ("it", "the first one", "that contract")
4. Pass context to Claude for informed responses

---

### Phase 3: Claude Integration in Test Harness

**Files to modify:**
- `apps/web/src/components/test-harness/test-harness-content.tsx`

**New Flow:**
```typescript
const handleSubmit = async (userMessage: string) => {
  // 1. Add user message to UI
  addMessage({ role: "user", content: userMessage });

  // 2. Call Claude API with conversation context
  const response = await fetch("/api/chat", {
    method: "POST",
    body: JSON.stringify({
      messages: conversationHistory,
      serverId,
      context: conversationContext,
    }),
  });

  // 3. Process Claude's response
  const { toolCalls, textResponse, suggestedQuestions } = await response.json();

  // 4. Execute any tool calls
  for (const toolCall of toolCalls) {
    const result = await executeToolCall(toolCall.tool, toolCall.args);
    // Update context with result
  }

  // 5. Display response with UI component
  addMessage({
    role: "assistant",
    content: textResponse,
    uiComponent: renderUIFromToolResult(result),
    suggestedQuestions,
  });
};
```

---

### Phase 4: Suggested Follow-up Questions

**UI Component:**
```tsx
{message.suggestedQuestions && (
  <div className="flex flex-wrap gap-2 mt-2">
    {message.suggestedQuestions.map((question) => (
      <Button
        key={question}
        variant="outline"
        size="sm"
        onClick={() => handleSuggestedQuestion(question)}
      >
        {question}
      </Button>
    ))}
  </div>
)}
```

**Question Generation:**
Claude will generate contextual suggestions based on:
- What data was just shown
- What actions are available
- Natural next steps in the workflow

**Examples:**
- After showing contract list: "Show details for Acme contract" | "Which ones are urgent?" | "Approve all pending"
- After showing contract details: "Approve this contract" | "What are the key risks?" | "Show similar contracts"
- After approval: "Show remaining contracts" | "Who else needs to approve?"

---

### Phase 5: Polish & Error Handling

**Tasks:**
1. Add typing indicator while Claude is thinking
2. Handle API errors gracefully (show retry button)
3. Handle missing API key (show configuration message)
4. Add loading states for tool execution
5. Smooth scroll to new messages

**Error States:**
- No API key: "Please configure your Anthropic API key in settings to enable AI chat"
- API error: "Something went wrong. [Retry]"
- Rate limit: "Please wait a moment before sending another message"

---

## File Structure

```
apps/web/src/
├── app/
│   └── api/
│       ├── chat/
│       │   └── route.ts          # NEW: Claude chat endpoint
│       └── tools/
│           └── test/
│               └── route.ts      # EXISTING: Tool execution
├── components/
│   └── test-harness/
│       ├── test-harness-content.tsx  # MODIFY: Add AI chat flow
│       ├── suggested-questions.tsx   # NEW: Follow-up chips
│       └── typing-indicator.tsx      # NEW: Loading animation
└── lib/
    ├── ai-config.ts              # NEW: Prompts and tool definitions
    └── conversation-context.ts   # NEW: Context management
```

---

## Claude Tool Definitions

```typescript
const tools = [
  {
    name: "get_pending_contracts",
    description: "Retrieves a list of contracts awaiting review or approval",
    input_schema: {
      type: "object",
      properties: {
        status: {
          type: "string",
          enum: ["pending_review", "pending_approval"],
          description: "Filter by specific status"
        },
        priority: {
          type: "string",
          enum: ["low", "medium", "high", "urgent"],
          description: "Filter by priority level"
        }
      }
    }
  },
  {
    name: "get_contract_details",
    description: "Gets detailed information about a specific contract",
    input_schema: {
      type: "object",
      properties: {
        contractId: {
          type: "string",
          description: "The contract ID (e.g., 'contract-001')"
        }
      },
      required: ["contractId"]
    }
  },
  {
    name: "approve_contract",
    description: "Approves a contract that is pending approval",
    input_schema: {
      type: "object",
      properties: {
        contractId: {
          type: "string",
          description: "The contract ID to approve"
        },
        approvalNotes: {
          type: "string",
          description: "Optional notes for the approval"
        }
      },
      required: ["contractId"]
    }
  }
  // ... similar for IT Helpdesk tools
];
```

---

## System Prompt

```markdown
You are an AI assistant embedded in an enterprise MCP (Model Context Protocol) platform.
You help users interact with business tools through natural conversation.

## Current Server: {{serverName}}

## Available Tools:
{{toolDefinitions}}

## Guidelines:
1. Use tools to fetch real data - don't make up information
2. Reference specific data from tool results in your responses
3. Be conversational and helpful
4. When users refer to "it", "that", "the first one", etc., resolve to the correct entity from context
5. After showing results, suggest relevant follow-up actions
6. Keep responses concise but informative

## Context:
- Previously shown contracts: {{shownContracts}}
- Previously shown tickets: {{shownTickets}}
- Last action: {{lastAction}}

## Response Format:
Always respond with natural language. If you called a tool, summarize the results conversationally.
End your response with 2-3 suggested follow-up questions as a JSON array.

Example:
"I found 5 pending contracts. The highest priority one is the Acme Corp MSA worth $250,000.
Would you like me to show you the details or approve any of these?"

suggestedQuestions: ["Show me the Acme contract details", "Which contracts are urgent?", "Approve the Acme contract"]
```

---

## Demo Conversation Flow

```
User: "What contracts need my attention?"

Claude: [calls get_pending_contracts]
Response: "You have 5 contracts pending review or approval:

1. **Acme Corp MSA** - $250,000 (High Priority, Pending Approval)
2. **TechStart NDA** - $0 (Medium Priority, Pending Review)
3. **DataFlow SOW** - $85,000 (Urgent, Pending Approval)
4. **GlobalSoft Renewal** - $120,000 (High Priority, Pending Approval)
5. **CloudHost Amendment** - $45,000 (Medium Priority, Pending Review)

The DataFlow SOW is marked urgent and should be addressed first."

[Shows list-view UI component]
[Shows suggested questions: "Tell me about the DataFlow SOW" | "Approve the urgent contract" | "Show high priority only"]

---

User: "Tell me more about the Acme one"

Claude: [calls get_contract_details with contractId: "contract-001"]
Response: "Here are the details for the **Acme Corp Master Services Agreement**:

- **Value:** $250,000
- **Type:** MSA (Master Services Agreement)
- **Department:** Engineering
- **Risk Level:** Medium
- **Expires:** December 2025

**Key Terms:**
• 36-month term with auto-renewal
• 99.9% uptime SLA
• Data processing addendum included
• 30-day termination notice
• Liability cap at 2x annual fees

This contract has been requested by Sarah Johnson and is ready for your approval."

[Shows detail-view UI component]
[Shows suggested questions: "Approve this contract" | "What are the risks?" | "Go back to the list"]

---

User: "Looks good, approve it"

Claude: [calls approve_contract with contractId: "contract-001"]
Response: "Done! I've approved the **Acme Corp MSA**.

✓ Contract approved by Demo User
✓ Notification sent to Sarah Johnson (requester)
✓ Notification sent to Acme Corporation (counterparty)

You now have 4 remaining contracts that need attention."

[Shows confirmation UI component]
[Shows suggested questions: "Show remaining contracts" | "What's next most urgent?" | "Show my approval history"]
```

---

## Testing Checklist

- [ ] Basic question → tool call → response flow
- [ ] Follow-up questions with context ("tell me more about that")
- [ ] Pronoun resolution ("approve it" after viewing details)
- [ ] Ordinal references ("the first one", "the urgent one")
- [ ] Error handling (invalid contract ID, network errors)
- [ ] Suggested questions appear and work when clicked
- [ ] UI components render correctly with tool results
- [ ] Conversation history maintained across messages
- [ ] Works for both Legal Ops and IT Helpdesk servers

---

## Estimated Implementation Time

| Phase | Description | Estimate |
|-------|-------------|----------|
| 1 | API Setup & Configuration | 30 min |
| 2 | Conversation Context Manager | 45 min |
| 3 | Claude Integration | 1 hour |
| 4 | Suggested Questions UI | 30 min |
| 5 | Polish & Error Handling | 45 min |
| **Total** | | **~3.5 hours** |

---

## Questions Resolved

1. ✅ LLM: Claude API
2. ✅ API key required for AI features
3. ✅ Suggested follow-up questions included
