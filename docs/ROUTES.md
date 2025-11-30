# Route Map

Complete list of all routes in MCP Platform with their purpose, parameters, and navigation links.

## Table of Contents

- [Admin Dashboard Routes](#admin-dashboard-routes)
- [Dashboard API Routes](#dashboard-api-routes)
- [MCP Server Routes](#mcp-server-routes)
- [Navigation Flow](#navigation-flow)

---

## Admin Dashboard Routes

The admin dashboard (Next.js) runs on port 3000.

### Main Pages

| Route | Purpose | Links From | Links To |
|-------|---------|------------|----------|
| `/` | Dashboard home with stats, server list, activity | Sidebar | `/servers`, `/demo`, `/servers/[id]` |
| `/servers` | List all MCP server configurations | Sidebar, Dashboard | `/servers/[id]` |
| `/demo` | Demo guide with step-by-step walkthrough | Sidebar, Dashboard | Various demo pages |

### Server-Specific Pages

| Route | Purpose | Parameters | Links From | Links To |
|-------|---------|------------|------------|----------|
| `/servers/[id]` | Server detail with tabs for overview, tools, components | `id`: Server ID | `/servers`, Dashboard | Tools, UI Components, Test Harness |
| `/servers/[id]/tools` | List all tools for a server | `id`: Server ID | Server detail tabs | `/servers/[id]/tools/[toolId]` |
| `/servers/[id]/tools/[toolId]` | Edit a specific tool | `id`: Server ID, `toolId`: Tool ID | Tools list | Back to tools list |
| `/servers/[id]/ui-components` | List all UI components | `id`: Server ID | Server detail tabs | `/servers/[id]/ui-components/[componentId]` |
| `/servers/[id]/ui-components/[componentId]` | Edit a specific component | `id`: Server ID, `componentId`: Component ID | UI Components list | Back to components list |
| `/servers/[id]/test` | Test harness for simulating chat | `id`: Server ID | Server detail | Runs tools in chat |
| `/servers/[id]/connect` | Connection instructions for ChatGPT | `id`: Server ID | Server detail | External to ChatGPT |

### Demo Server IDs

The following server IDs are available in demo mode:

| ID | Name | Description |
|----|------|-------------|
| `legal-ops-server` | Legal Ops Assistant | Contract management and approval workflows |
| `it-helpdesk-server` | IT Helpdesk | Support ticket management and resolution |

### Demo Tool IDs

**Legal Ops:**
- `get_pending_contracts` - List pending contracts
- `get_contract_details` - Get contract details
- `approve_contract` - Approve a contract

**IT Helpdesk:**
- `get_open_tickets` - List open support tickets
- `get_ticket_details` - Get ticket details
- `update_ticket_status` - Update ticket status
- `assign_ticket` - Assign ticket to agent

### Demo UI Component IDs

**Legal Ops:**
- `contract-list-card` - List of contracts
- `contract-detail-view` - Contract details
- `approval-confirmation` - Approval confirmation

**IT Helpdesk:**
- `ticket-list-card` - List of tickets
- `ticket-detail-view` - Ticket details
- `ticket-update-form` - Ticket update form

---

## Dashboard API Routes

Internal API endpoints for the admin dashboard.

| Route | Method | Purpose | Request Body | Response |
|-------|--------|---------|--------------|----------|
| `/api/servers/[id]/deploy` | POST | Deploy server configuration | Deploy options | Deploy status |
| `/api/tools/test` | POST | Test a tool with sample input | Tool ID, input params | Tool execution result |
| `/api/ui-components/preview` | POST | Generate component preview | Component config | Preview HTML |

---

## MCP Server Routes

The MCP server (Node.js) runs on port 8787.

### Core Endpoints

| Route | Method | Purpose | Parameters |
|-------|--------|---------|------------|
| `/` | GET | Server info and available endpoints | - |
| `/health` | GET | Health check | - |
| `/mcp` | GET | SSE connection for MCP protocol | - |
| `/mcp/messages` | POST | Message endpoint for MCP protocol | `sessionId` query param |

### Admin Endpoints

| Route | Method | Purpose | Request Body |
|-------|--------|---------|--------------|
| `/admin/config` | GET | Get current configuration | - |
| `/admin/config` | POST | Update configuration | Configuration updates |
| `/admin/reload` | POST | Reload configuration from files | - |

### Static Files

| Route | Method | Purpose |
|-------|--------|---------|
| `/public/*` | GET | Serve static assets (widgets, templates) |

### Available Static Files

```
/public/
├── templates/
│   ├── approval-card.html
│   ├── detail-view.html
│   ├── form.html
│   └── list-view.html
└── widgets/
    ├── approval-confirmation.html
    ├── contract-detail-view.html
    ├── contract-list-card.html
    └── generic-error.html
```

---

## Navigation Flow

### Main Navigation Hierarchy

```
Dashboard (/)
├── Servers (/servers)
│   └── Server Detail (/servers/[id])
│       ├── Tools Tab → Tools List (/servers/[id]/tools)
│       │   └── Tool Editor (/servers/[id]/tools/[toolId])
│       ├── UI Components Tab → Components List (/servers/[id]/ui-components)
│       │   └── Component Editor (/servers/[id]/ui-components/[componentId])
│       ├── Test Harness (/servers/[id]/test)
│       └── Connect (/servers/[id]/connect)
└── Demo Guide (/demo)
```

### Sidebar Navigation

The sidebar provides quick access to:
- **Dashboard** - Home page with stats
- **Servers** - Server list
- **Demo Guide** - Step-by-step demo walkthrough
- **Settings** - Coming soon (disabled)

### Back Navigation

Every page has a back button that returns to the logical parent:
- Tool Editor → Tools List
- Component Editor → Components List
- Tools List → Server Detail
- UI Components List → Server Detail
- Server Detail → Servers List

### Coming Soon (Not Implemented)

The following routes are planned but not yet implemented:
- `/settings` - Global settings page
- `/data-sources/[id]` - Data source configuration
- User profile pages
- Help & Support pages

---

## Testing Routes

Run the navigation test script to verify all routes:

```bash
# Start dev servers first
npm run dev

# In another terminal, run tests
npm run test:navigation
```

The test script will:
1. Check that both servers are running
2. Test all dashboard routes for 200 OK status
3. Test all MCP server routes
4. Report any broken routes

---

## Environment Variables

### Dashboard (apps/web)

| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_MCP_SERVER_URL` | `http://localhost:8787` | MCP server URL |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | Dashboard URL |

### MCP Server (apps/server)

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `8787` | Server port |
| `HOST` | `0.0.0.0` | Bind address |
| `CORS_ORIGIN` | `*` | Allowed CORS origins |
