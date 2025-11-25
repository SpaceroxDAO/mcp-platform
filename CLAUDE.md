# CLAUDE.md - Project Context for AI Assistants

This file provides context for AI assistants (like Claude) working on this codebase.

## Project Overview

**MCP Platform** is a SaaS solution for building and managing MCP (Model Context Protocol) Apps that work with ChatGPT and other MCP-compatible clients.

### Core Purpose
Enable enterprises to surface human-in-the-loop decisions directly in AI chat interfaces with rich, interactive UI components instead of plain text.

### Key Value Proposition
- **Before**: AI shows walls of text for approvals, decisions, reviews
- **After**: AI shows beautiful, actionable UI cards with full context

## Architecture

```
ChatGPT/MCP Client
        ↓ (SSE/MCP Protocol)
   MCP Server (Node.js, port 8787)
        ↑ (Admin API)
Admin Dashboard (Next.js, port 3000)
```

### Monorepo Structure

```
mcp-platform/
├── packages/shared/     # @mcp-platform/shared - Types, schemas, demo data
├── apps/server/         # @mcp-platform/server - MCP server implementation
└── apps/web/           # @mcp-platform/web - Admin dashboard
```

## Key Concepts

### 1. Servers
A server configuration represents a deployed MCP server instance. Each server has:
- Branding (name, colors)
- Enabled tools
- Enabled UI components
- Data source connections

### 2. Tools
MCP tools that ChatGPT can call. Each tool has:
- Input schema (JSON Schema)
- Data source connection
- Linked UI component for rendering results
- Widget metadata for ChatGPT display

### 3. UI Components
Templates that define how tool results render in ChatGPT:
- Field mappings (data → display)
- Action buttons (user interactions)
- Styling configuration
- Template types: list-view, detail-view, form, confirmation, error

### 4. Data Sources
Backend connections that tools use to fetch/modify data:
- Demo mode: In-memory sample data
- Future: REST APIs, databases, webhooks

## Demo Scenarios

### Legal Ops (legal-ops-server)
- **Tools**: get_pending_contracts, get_contract_details, approve_contract
- **UI Components**: contract-list-card, contract-detail-view, approval-confirmation
- **Use Case**: Contract review and approval workflows

### IT Helpdesk (it-helpdesk-server)
- **Tools**: get_open_tickets, get_ticket_details, update_ticket_status, assign_ticket
- **UI Components**: ticket-list-card, ticket-detail-view, ticket-update-form
- **Use Case**: IT support ticket management

## Development Guidelines

### Running Locally
```bash
npm install
npm run build
npm run dev  # Starts both server (8787) and web (3000)
```

### Adding a New Demo Scenario

1. Create data types in `packages/shared/src/demo-data/your-scenario/`
2. Define tools in `tools.ts`
3. Define UI components in `ui-components.ts`
4. Create server config in `server-config.ts`
5. Export from `packages/shared/src/demo-data/index.ts`
6. Add to `demoScenarios` array
7. Update API layer in `apps/web/src/lib/api.ts`

### Key Files to Know

| File | Purpose |
|------|---------|
| `packages/shared/src/schemas/` | Zod schemas for all types |
| `packages/shared/src/demo-data/` | Sample data for demos |
| `apps/server/src/mcp-server.ts` | MCP protocol implementation |
| `apps/server/src/config-manager.ts` | Runtime configuration |
| `apps/web/src/lib/api.ts` | API layer for demo data |
| `apps/web/src/lib/demo-mode-context.tsx` | Demo mode state management |

### UI Component Schema

UI components use a specific schema for field mappings:

```typescript
{
  fieldKey: string;           // Unique identifier
  label: string;              // Display label
  sourcePath: string;         // JSONPath to data
  displayType: "text" | "badge" | "status" | "currency" | "date" | "datetime" | "json" | ...;
  format?: string;            // Format string (for dates, currency)
  required: boolean;
  order: number;
  visible: boolean;
}
```

Action buttons support these types:
- `call_tool`: Invoke another MCP tool
- `send_message`: Send a message to chat
- `open_url`: Open external URL
- `copy_to_clipboard`: Copy value
- `request_display_mode`: Change display (fullscreen, etc.)

## Testing

### Test Harness
Navigate to `/servers/[id]/test` for a built-in chat simulator that:
- Simulates ChatGPT conversations
- Executes tools and renders UI components
- Shows debug information

### Manual Testing
1. Start dev servers
2. Open dashboard at localhost:3000
3. Navigate to a server's test harness
4. Try prompts like:
   - "Show me pending contracts"
   - "What tickets are assigned to me?"
   - "Approve contract-001"

## Common Tasks

### Modify a UI Component
1. Find component in `packages/shared/src/demo-data/*/ui-components.ts`
2. Update fieldMappings, actionButtons, or styling
3. Rebuild: `npm run build`
4. Changes reflect in dashboard and test harness

### Add a New Tool
1. Add to tools array in appropriate scenario
2. Ensure inputSchema follows JSON Schema spec
3. Link to a uiComponentId for rendering
4. Add handler logic in `apps/server/src/mcp-server.ts` if needed

### Change Demo Data
1. Edit data arrays in `packages/shared/src/demo-data/*/data-sources.ts`
2. Rebuild shared package
3. Reset demo data in dashboard if needed

## Troubleshooting

### Build Errors
- Run `npm run build` from root to build all packages
- Check TypeScript errors in shared package first
- Ensure displayType values match schema enums

### Server Not Responding
- Check port 8787 is available
- Verify with `curl http://localhost:8787/health`
- Check server logs for errors

### UI Not Rendering
- Verify uiComponentId matches between tool and component
- Check fieldMappings sourcePath matches data structure
- Use test harness debug panel for insights

## Future Roadmap (Not Implemented)

- [ ] Database persistence (PostgreSQL)
- [ ] User authentication (NextAuth)
- [ ] Real-time updates (WebSocket)
- [ ] Custom data source connectors
- [ ] Visual UI component builder
- [ ] Multi-tenant support
- [ ] Analytics and logging
