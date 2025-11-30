# Data Flow Documentation

This document describes how data flows through the MCP Platform, from user interactions to data persistence.

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Data Flow Diagrams](#data-flow-diagrams)
- [API Endpoint Inventory](#api-endpoint-inventory)
- [Data Persistence](#data-persistence)
- [Component Data Sources](#component-data-sources)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    External MCP Clients                         │
│              (ChatGPT, Claude, MCP Inspector)                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ SSE/HTTP (MCP Protocol)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     MCP Server (port 8787)                      │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Endpoints:                                               │  │
│  │  - GET  /mcp           (SSE connection)                  │  │
│  │  - POST /mcp/messages  (MCP messages)                    │  │
│  │  - GET  /health        (Health check)                    │  │
│  │  - GET  /admin/config  (Get configuration)               │  │
│  │  - POST /admin/config  (Update configuration)            │  │
│  │  - POST /admin/reload  (Reload from disk)                │  │
│  │  - GET  /public/*      (Static files/widgets)            │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              │                                  │
│                              ▼                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │               Runtime Configuration                       │  │
│  │  (In-memory: tools, UI components, server config)        │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ▲
                              │ HTTP (Admin API)
                              │
┌─────────────────────────────────────────────────────────────────┐
│                  Admin Dashboard (port 3000)                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Pages:                                                   │  │
│  │  - /                   (Dashboard)                       │  │
│  │  - /servers            (Server list)                     │  │
│  │  - /servers/[id]       (Server detail)                   │  │
│  │  - /servers/[id]/tools (Tool list & editor)              │  │
│  │  - /servers/[id]/ui-components (Component editor)        │  │
│  │  - /servers/[id]/test  (Test harness)                    │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              │                                  │
│                              ▼                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │               API Routes (Next.js)                        │  │
│  │  - /api/servers/[id]/deploy  (Deploy to MCP server)      │  │
│  │  - /api/tools/test           (Test tool execution)       │  │
│  │  - /api/ui-components/preview (Generate previews)        │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              │                                  │
│                              ▼                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │               Demo Data Layer (api.ts)                    │  │
│  │  (In-memory: imports from @mcp-platform/shared)          │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ▲
                              │ TypeScript imports
                              │
┌─────────────────────────────────────────────────────────────────┐
│                    Shared Package                               │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Demo Data (packages/shared/src/demo-data/):             │  │
│  │  - legal-ops/        (contracts, legal tools)            │  │
│  │  - it-helpdesk/      (tickets, helpdesk tools)           │  │
│  │                                                           │  │
│  │  Schemas (packages/shared/src/schemas/):                 │  │
│  │  - tool.ts, ui-component.ts, server-config.ts            │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagrams

### 1. User Browses Server Details

```
User Action                  Frontend                    Backend                   Data Source
─────────────────────────────────────────────────────────────────────────────────────────────
Click server link      →    Navigate to               →    (No API call)        →    Demo data
in dashboard                /servers/[id]                                             from shared
                                 │                                                    package
                                 ▼
                           Component loads
                           server-detail-content.tsx
                                 │
                                 ▼
                           Calls api.ts functions:
                           - getServer(id)
                           - getTools(serverId)
                           - getUIComponents(serverId)
                           - getDataSources(serverId)
                                 │
                                 ▼
                           api.ts returns demo data
                           from imported shared package
                                 │
                                 ▼
                           Component renders with data
```

### 2. User Tests a Tool

```
User Action                  Frontend                    API Route                Demo Handler
─────────────────────────────────────────────────────────────────────────────────────────────
Fill tool inputs       →    test-harness.tsx          →    POST                 →    Process in
and click "Execute"         collects inputs                /api/tools/test           route.ts
                                 │                              │
                                 ▼                              ▼
                           fetch('/api/tools/test', {    Read toolId and inputs
                             method: 'POST',             from request body
                             body: { toolId, inputs }           │
                           })                                   ▼
                                 │                        Switch on toolId:
                                 │                        - get_pending_contracts
                                 │                        - get_contract_details
                                 │                        - approve_contract
                                 │                        - search_contracts
                                 │                              │
                                 ▼                              ▼
                           Receive response              Return mock data from
                           and display result            demoContracts array
```

### 3. User Deploys Configuration

```
User Action                  Frontend                    API Route                MCP Server
─────────────────────────────────────────────────────────────────────────────────────────────
Click "Deploy"         →    server-detail-content.tsx →    POST                 →    POST
                            calls deployServer(id)         /api/servers/[id]/       /admin/config
                                 │                         deploy                        │
                                 ▼                              │                        ▼
                           api.ts:                         Fetch tools/components   config-manager.ts
                           deployServer(serverId)          from demo data           updateConfig()
                                 │                              │                        │
                                 ▼                              ▼                        ▼
                           POST /api/servers/[id]/deploy   Build config payload     Runtime config
                                 │                         from demo data           updated in memory
                                 ▼                              │
                           Handle response:                     ▼
                           - success: show toast          POST to MCP server
                           - error: show error            http://localhost:8787
                                                          /admin/config
```

### 4. ChatGPT Calls an MCP Tool

```
ChatGPT/Client              MCP Server                  Tool Handler              Data Source
─────────────────────────────────────────────────────────────────────────────────────────────
Connect via SSE       →    GET /mcp                  →    Create session       →    (Session mgmt)
                           (establish SSE)                SSEServerTransport
                                 │
                                 ▼
Send tool call        →    POST /mcp/messages        →    mcp-server.ts        →    Demo data
request                    ?sessionId=xxx                 handleCallTool()          or external
                                 │                              │                    data source
                                 ▼                              ▼
                           Route to session              Execute tool logic
                           transport                     based on tool ID
                                 │                              │
                                 ▼                              ▼
                           Process MCP message           Return tool result
                           via SDK                       with content array
                                 │
                                 ▼
Receive response      ←    SSE event sent              Tool result includes:
via SSE                    with tool result            - Text content
                                                       - Widget URL (if UI component)
```

### 5. Preview UI Component

```
User Action                  Frontend                    API Route                Generator
─────────────────────────────────────────────────────────────────────────────────────────────
View component        →    ui-component-editor.tsx    →    POST                 →    Build HTML
preview                    requests preview                /api/ui-components/       from template
                                 │                         preview
                                 ▼                              │
                           fetch('/api/ui-components/      Receive:
                             preview', {                   - templateType
                             method: 'POST',               - config (fields, actions)
                             body: {                       - data (sample values)
                               templateType,               - mode (sample/error/empty)
                               config,                          │
                               data,                            ▼
                               mode                        Generate HTML using
                             }                             template functions:
                           })                              - renderApprovalCard()
                                 │                         - renderListView()
                                 ▼                         - renderDetailView()
                           Display HTML in                 - renderForm()
                           iframe preview                       │
                                                                ▼
                                                          Return HTML string
                                                          Content-Type: text/html
```

---

## API Endpoint Inventory

### Dashboard API Routes (Next.js - port 3000)

| Route | Method | Purpose | Request Body | Response |
|-------|--------|---------|--------------|----------|
| `/api/servers/[id]/deploy` | GET | Check deployment status | - | `{ status, serverId, health? }` |
| `/api/servers/[id]/deploy` | POST | Deploy config to MCP server | - | `{ success, serverId, toolCount, uiComponentCount, deployedAt }` |
| `/api/tools/test` | POST | Execute tool with inputs | `{ toolId, inputs }` | Tool-specific response |
| `/api/ui-components/preview` | POST | Generate component preview | `{ templateType, config, data, mode? }` | HTML string |

### MCP Server Routes (Node.js - port 8787)

| Route | Method | Purpose | Request/Params | Response |
|-------|--------|---------|----------------|----------|
| `/` | GET | Server info | - | `{ name, version, endpoints, tools, uiComponents }` |
| `/health` | GET | Health check | - | `{ status, activeSessions, toolCount, timestamp }` |
| `/mcp` | GET | SSE connection | - | SSE stream |
| `/mcp/messages` | POST | MCP messages | `?sessionId=xxx` | MCP response |
| `/admin/config` | GET | Get configuration | - | `{ serverConfig, tools, uiComponents, lastLoaded }` |
| `/admin/config` | POST | Update configuration | Config updates | `{ success, message }` |
| `/admin/reload` | POST | Reload from disk | - | `{ success, message, toolCount }` |
| `/public/*` | GET | Static files | Path | File content |

### Demo Data Layer (api.ts)

| Function | Parameters | Returns | Data Source |
|----------|------------|---------|-------------|
| `getServers()` | - | `ServerStatus[]` | In-memory demo config |
| `getServer(id)` | `id: string` | `ServerStatus \| null` | In-memory demo config |
| `getTools(serverId?)` | `serverId?: string` | `Tool[]` | Shared package imports |
| `getTool(id)` | `id: string` | `Tool \| null` | Shared package imports |
| `getUIComponents(serverId?)` | `serverId?: string` | `UIComponent[]` | Shared package imports |
| `getUIComponent(id)` | `id: string` | `UIComponent \| null` | Shared package imports |
| `getDataSources(serverId?)` | `serverId?: string` | `DataSource[]` | Shared package imports |
| `getDashboardStats()` | - | `DashboardStats` | Hardcoded + counts |
| `getActivityLog()` | - | `ActivityLogEntry[]` | Generated mock data |
| `deployServer(serverId)` | `serverId: string` | Deploy result | POST to API route |
| `getDeploymentStatus(serverId)` | `serverId: string` | Status object | GET from API route |

---

## Data Persistence

### Current State (Demo Mode)

**No persistent storage** - All data is:

1. **Shared Package Data**: Hardcoded in TypeScript files
   - Location: `packages/shared/src/demo-data/`
   - Includes: tools, UI components, server configs, sample data
   - Persistence: None (read from compiled code)

2. **MCP Server Runtime Config**: In-memory only
   - Location: `apps/server/src/config-manager.ts`
   - Loaded from: `apps/server/config/default.json` or shared package
   - Persistence: Lost on server restart

3. **Dashboard State**: React state only
   - No local storage or session storage
   - Refreshing page resets all state

### Data Lifecycle

```
Application Start
       │
       ▼
┌──────────────────┐     ┌──────────────────┐
│  Shared Package  │────▶│   Dashboard      │
│  (compiled JS)   │     │   (in-memory)    │
└──────────────────┘     └──────────────────┘
       │
       ▼
┌──────────────────┐
│   MCP Server     │
│   (in-memory)    │
│                  │
│  loadConfig():   │
│  - default.json  │
│  - shared data   │
└──────────────────┘
       │
       ▼
   Runtime Changes
   (POST /admin/config)
       │
       ▼
   ❌ NOT PERSISTED
   Lost on restart
```

### What Persists vs What Doesn't

| Data | Persisted? | Location | Notes |
|------|------------|----------|-------|
| Tool definitions | Partially | shared package | Compiled into JS, changes require rebuild |
| UI component configs | Partially | shared package | Compiled into JS, changes require rebuild |
| Sample contract data | Partially | shared package | Compiled into JS |
| Server branding | Partially | shared package | Compiled into JS |
| Runtime config changes | No | In-memory | Lost on MCP server restart |
| Dashboard edits | No | React state | Lost on page refresh |
| Active MCP sessions | No | In-memory | Lost on MCP server restart |
| Test harness chat history | No | React state | Lost on page refresh |

### Testing Persistence Behavior

1. **Edit a tool in dashboard** → Changes shown in UI
2. **Refresh page** → Changes lost (unless deployed to MCP server)
3. **Deploy to MCP server** → Config sent to runtime
4. **Restart MCP server** → Runtime config lost
5. **Modify shared package & rebuild** → Changes persist in compiled code

---

## Component Data Sources

### Dashboard Pages and Their Data Sources

| Page | Component | Data Function(s) | Source |
|------|-----------|------------------|--------|
| `/` | `dashboard-content.tsx` | `getDashboardStats()`, `getServers()`, `getActivityLog()` | api.ts → shared |
| `/servers` | `servers-content.tsx` | `getServers()` | api.ts → shared |
| `/servers/[id]` | `server-detail-content.tsx` | `getServer()`, `getTools()`, `getUIComponents()`, `getDataSources()` | api.ts → shared |
| `/servers/[id]/tools` | `tools-list-content.tsx` | `getTools(serverId)` | api.ts → shared |
| `/servers/[id]/tools/[toolId]` | `tool-editor-content.tsx` | `getTool(id)` | api.ts → shared |
| `/servers/[id]/ui-components` | `ui-components-list-content.tsx` | `getUIComponents(serverId)` | api.ts → shared |
| `/servers/[id]/ui-components/[componentId]` | `ui-component-editor-content.tsx` | `getUIComponent(id)` | api.ts → shared |
| `/servers/[id]/test` | `test-harness-content.tsx` | `getTools(serverId)`, `getUIComponents(serverId)` | api.ts → shared |

### UI Components Calling API Routes

| Component | API Route | Purpose |
|-----------|-----------|---------|
| `server-detail-content.tsx` | `POST /api/servers/[id]/deploy` | Deploy configuration |
| `server-detail-content.tsx` | `GET /api/servers/[id]/deploy` | Check deployment status |
| `test-harness-content.tsx` | `POST /api/tools/test` | Execute tool for testing |
| `ui-component-editor-content.tsx` | `POST /api/ui-components/preview` | Generate preview |

---

## Future Considerations

### For Production Persistence

1. **Database Integration**
   - PostgreSQL for configs, tools, UI components
   - Redis for session management
   - File storage for generated widgets

2. **Required Changes**
   - Replace api.ts with actual database queries
   - Add user authentication
   - Implement config versioning
   - Add audit logging

3. **Migration Path**
   - api.ts functions become database queries
   - Shared package becomes seed data
   - MCP server loads from database instead of files
