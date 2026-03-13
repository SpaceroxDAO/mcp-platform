# ChatGPT Integration Guide

This guide explains how to connect your MCP Platform server configurations to ChatGPT Apps, enabling your custom UI components to render directly inside ChatGPT conversations.

## Overview

MCP Platform creates server configurations with:
- **Tools** - Functions ChatGPT can call to fetch data or perform actions
- **UI Components** - Rich HTML widgets that render tool results visually
- **Field Mappings** - Dynamic data binding from tool outputs to UI elements

When connected to ChatGPT, your tools appear in the conversation interface and your UI components render as interactive widgets.

## Prerequisites

1. **ChatGPT Account**: Pro, Team, Enterprise, or Edu plan
2. **Developer Mode**: Enabled in ChatGPT settings
3. **Public HTTPS Endpoint**: Your MCP server must be accessible via HTTPS

## Step 1: Deploy Your MCP Server

### Local Development (with ngrok)

```bash
# Start your MCP Platform server
cd mcp-platform
npm run dev

# In a separate terminal, expose with ngrok
ngrok http 8787
```

This gives you a public URL like `https://abc123.ngrok-free.app`

### Production Deployment

Deploy your MCP server to any hosting provider:
- **Vercel**: `vercel deploy`
- **Railway**: `railway up`
- **Fly.io**: `fly launch`
- **AWS/GCP/Azure**: Container or serverless deployment

Ensure your server is accessible at `https://your-domain.com/mcp`

## Step 2: Configure ChatGPT Connector

1. Open **ChatGPT** → **Settings** → **Apps & Connectors**
2. Ensure **Developer Mode** is enabled (Advanced settings)
3. Click **Connectors** → **Create**

Fill in the connector details:

| Field | Value | Example |
|-------|-------|---------|
| **Name** | Your app name | Legal Ops Assistant |
| **Description** | What the connector does | Manage contract approvals and legal workflows |
| **URL** | Your MCP server endpoint | `https://abc123.ngrok-free.app/mcp` |

4. Click **Save**

ChatGPT will test the connection and display your available tools.

## Step 3: Using Your Connector

1. Start a new ChatGPT conversation
2. Click the **+** button next to the message composer
3. Select **More** → Choose your connector
4. Try natural language requests:
   - "Show me pending contracts"
   - "Get details for contract-001"
   - "Approve the Acme Corporation contract"

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        ChatGPT Interface                        │
├─────────────────────────────────────────────────────────────────┤
│  User: "Show me pending contracts"                              │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  [Rich UI Widget - Contract List Card]                   │   │
│  │  ┌─────────────────────────────────────────────────────┐ │   │
│  │  │ 📋 Pending Contracts (3)                            │ │   │
│  │  ├─────────────────────────────────────────────────────┤ │   │
│  │  │ ● Acme Corp NDA        HIGH    $50,000    Due: 3d   │ │   │
│  │  │ ● TechCo Agreement     MED     $25,000    Due: 5d   │ │   │
│  │  │ ● Partner License      LOW     $10,000    Due: 7d   │ │   │
│  │  └─────────────────────────────────────────────────────┘ │   │
│  │  [View Details] [Approve Selected]                       │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ MCP Protocol (SSE/HTTP)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     MCP Platform Server                         │
├─────────────────────────────────────────────────────────────────┤
│  Tools:                        UI Resources:                    │
│  ├─ get_pending_contracts      ├─ contract-list-card.html      │
│  ├─ get_contract_details       ├─ contract-detail-view.html    │
│  └─ approve_contract           └─ approval-confirmation.html   │
│                                                                 │
│  Data Sources:                                                  │
│  └─ Demo Mode / REST API / Database                            │
└─────────────────────────────────────────────────────────────────┘
```

## How Tool-to-Widget Linking Works

Each tool specifies which UI component should render its results:

```typescript
// Tool definition
{
  id: "get_pending_contracts",
  name: "Get Pending Contracts",
  uiComponentId: "contract-list-card",  // Links to UI component
  _meta: {
    "openai/outputTemplate": "ui://widget/contract-list-card.html",
    "openai/widgetAccessible": true,
    "openai/resultCanProduceWidget": true
  }
}
```

When ChatGPT calls this tool, the result is rendered using the linked widget.

## Widget Development

### Widget Runtime API

Widgets run in a sandboxed iframe with access to `window.openai`:

```javascript
// Inside your widget HTML
const { toolInput, toolOutput, theme, locale } = window.openai;

// Access tool result data
const contracts = toolOutput.structuredContent.contracts;

// Call another tool from the widget
await window.openai.callTool("get_contract_details", { contractId: "123" });

// Send a follow-up message
await window.openai.sendFollowUpMessage("I'd like to approve this contract");
```

### Widget Template Structure

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-white p-4">
  <div id="app"></div>

  <script>
    // Get data from ChatGPT runtime
    const data = window.openai?.toolOutput?.structuredContent || {};
    const theme = window.openai?.theme || 'light';

    // Render your UI
    document.getElementById('app').innerHTML = `
      <div class="rounded-lg border p-4 ${theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white'}">
        <h2>Results</h2>
        <pre>${JSON.stringify(data, null, 2)}</pre>
      </div>
    `;
  </script>
</body>
</html>
```

## Field Mapping Configuration

MCP Platform's field mapping system converts tool output to widget data:

```typescript
// UI Component field mappings
{
  fieldMappings: [
    {
      fieldKey: "title",
      label: "Contract Title",
      sourcePath: "contracts[0].title",      // JSONPath to data
      displayType: "text"
    },
    {
      fieldKey: "value",
      label: "Contract Value",
      sourcePath: "contracts[0].value",
      displayType: "currency",
      format: "USD"
    },
    {
      fieldKey: "dueDate",
      label: "Due Date",
      sourcePath: "contracts[0].dueDate",
      displayType: "datetime"
    },
    {
      fieldKey: "status",
      label: "Status",
      sourcePath: "contracts[0].status",
      displayType: "status"                  // Renders as colored badge
    }
  ]
}
```

## Security Considerations

1. **Never embed secrets** in `structuredContent`, `content`, or `_meta` - all are user-visible
2. **Server-side auth** - All authorization must happen on your MCP server
3. **Review tool calls** - ChatGPT shows payloads for confirmation before execution
4. **Use `readOnlyHint`** - Mark read-only tools to skip confirmation prompts:

```typescript
annotations: {
  readOnlyHint: true,  // Skips confirmation for read-only tools
  destructiveHint: false
}
```

## Troubleshooting

### Connection Issues

1. **Verify HTTPS**: ChatGPT requires HTTPS endpoints
2. **Check CORS**: Ensure your server allows ChatGPT's origin
3. **Test with MCP Inspector**: Use the official MCP debugging tool
4. **Check logs**: Your server console shows incoming requests

### Widget Not Rendering

1. **Verify MIME type**: Must be `text/html+skybridge`
2. **Check resource URI**: Must match `openai/outputTemplate` metadata
3. **Test HTML**: Widget HTML must be valid and self-contained

### Tool Not Appearing

1. **Refresh connector**: Settings → Connectors → Refresh
2. **Check enabled status**: Tool must be enabled in your config
3. **Verify description**: Good descriptions help the model discover tools

## Example: Complete Server Configuration

```typescript
// Server configuration exported from MCP Platform
{
  server: {
    id: "legal-ops-server",
    name: "Legal Ops",
    branding: {
      displayName: "Legal Operations Assistant",
      description: "Contract management and approval workflows"
    }
  },

  tools: [
    {
      id: "get_pending_contracts",
      name: "Get Pending Contracts",
      description: "Retrieve contracts awaiting review and approval",
      enabled: true,
      uiComponentId: "contract-list-card",
      inputSchema: {
        type: "object",
        properties: {
          status: { type: "string", enum: ["pending", "approved", "rejected"] },
          limit: { type: "number", default: 10 }
        }
      },
      annotations: { readOnlyHint: true }
    }
  ],

  uiComponents: [
    {
      id: "contract-list-card",
      name: "Contract List Card",
      templateType: "list-view",
      enabled: true,
      fieldMappings: [
        { fieldKey: "title", sourcePath: "contracts[].title", displayType: "text" },
        { fieldKey: "value", sourcePath: "contracts[].value", displayType: "currency" },
        { fieldKey: "status", sourcePath: "contracts[].status", displayType: "status" }
      ],
      actionButtons: [
        {
          id: "view-details",
          label: "View Details",
          type: "call_tool",
          config: { toolId: "get_contract_details" }
        }
      ]
    }
  ]
}
```

## Resources

- [OpenAI Apps SDK Documentation](https://developers.openai.com/apps-sdk/)
- [Connect from ChatGPT](https://developers.openai.com/apps-sdk/deploy/connect-chatgpt/)
- [Build Your MCP Server](https://developers.openai.com/apps-sdk/build/mcp-server/)
- [MCP Protocol Specification](https://platform.openai.com/docs/mcp)
- [FastMCP ChatGPT Integration](https://gofastmcp.com/integrations/chatgpt)
