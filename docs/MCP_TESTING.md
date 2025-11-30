# MCP Server Testing Guide

This document provides comprehensive testing instructions for the MCP server, including setup for MCP Inspector, manual test checklists, and expected results.

## Table of Contents

- [MCP Inspector Setup](#mcp-inspector-setup)
- [Server Info Checklist](#server-info-checklist)
- [Tools Checklist](#tools-checklist)
- [Resources Checklist](#resources-checklist)
- [Tool-by-Tool Testing](#tool-by-tool-testing)
- [Error Handling Tests](#error-handling-tests)
- [Widget Integration Tests](#widget-integration-tests)

---

## MCP Inspector Setup

### Prerequisites

1. Ensure Node.js >= 18 is installed
2. Build and start the MCP server

### Starting the Server

```bash
# From project root
cd apps/server

# Build the server (if not already built)
npm run build

# Start the server in development mode
npm run dev

# Or start the production build
npm run start
```

The server will start on `http://localhost:8787`.

### Running MCP Inspector

```bash
# In a new terminal, run the MCP Inspector
npx @modelcontextprotocol/inspector http://localhost:8787/mcp
```

The inspector will open in your browser and connect to the SSE endpoint.

### Alternative: Using the Inspector Web UI

1. Visit https://inspector.modelcontextprotocol.io
2. Enter the server URL: `http://localhost:8787/mcp`
3. Click "Connect"

---

## Server Info Checklist

Verify the server is properly configured by checking these endpoints:

### GET / (Server Info)

```bash
curl http://localhost:8787/
```

- [ ] `name` is "MCP Platform"
- [ ] `version` is correct (e.g., "0.1.0")
- [ ] `server` shows branding name (e.g., "Legal Ops Assistant")
- [ ] `endpoints` lists mcp, messages, health
- [ ] `tools` array lists available tools with id and name
- [ ] `uiComponents` array lists UI components

### GET /health (Health Check)

```bash
curl http://localhost:8787/health
```

- [ ] `status` is "healthy"
- [ ] `activeSessions` is a number (0 when no connections)
- [ ] `toolCount` matches expected tool count
- [ ] `uiComponentCount` matches expected UI component count
- [ ] `timestamp` is valid ISO date

---

## Tools Checklist

Use MCP Inspector to verify all tools are properly registered.

### Expected Tools (Legal Ops Demo)

| Tool ID | Name | Required Params | Has `_meta` |
|---------|------|-----------------|-------------|
| `get_pending_contracts` | Get Pending Contracts | none | Yes |
| `get_contract_details` | Get Contract Details | contractId | Yes |
| `approve_contract` | Approve Contract | contractId | Yes |

### For Each Tool, Verify:

- [ ] Tool appears in tools list
- [ ] Has clear `name` for display
- [ ] Has detailed `description` for AI understanding
- [ ] Has valid `inputSchema` with all parameters documented
- [ ] Has `_meta` object with:
  - [ ] `openai/outputTemplate` pointing to widget URI
  - [ ] `openai/toolInvocation/invoking` message
  - [ ] `openai/toolInvocation/invoked` message
  - [ ] `openai/widgetAccessible: true`
  - [ ] `openai/resultCanProduceWidget: true`
- [ ] Has appropriate `annotations`:
  - [ ] `destructiveHint` (true for modify operations)
  - [ ] `readOnlyHint` (true for read-only operations)
  - [ ] `openWorldHint` (true if affects external systems)

---

## Resources Checklist

Use MCP Inspector to verify all UI resources are registered.

### Expected Resources (Legal Ops Demo)

| Resource URI | Name | MIME Type |
|--------------|------|-----------|
| `ui://widget/contract-list-card.html` | Contract List Card | text/html+skybridge |
| `ui://widget/contract-detail-view.html` | Contract Detail View | text/html+skybridge |
| `ui://widget/approval-confirmation.html` | Approval Confirmation | text/html+skybridge |

### For Each Resource, Verify:

- [ ] Resource appears in resources list
- [ ] Has `uri` in format `ui://widget/{id}.html`
- [ ] Has `name` matching component name
- [ ] Has `mimeType` of `text/html+skybridge`
- [ ] Has `_meta` with `openai/outputTemplate`
- [ ] Content is valid HTML (no syntax errors)
- [ ] HTML includes proper doctype
- [ ] HTML includes Tailwind CSS for styling
- [ ] HTML handles `window.openai.toolOutput` data

---

## Tool-by-Tool Testing

### 1. get_pending_contracts

**Purpose:** List contracts awaiting review or approval

#### Test Cases

**TC-1.1: Basic Call (No Parameters)**
```json
{
  "name": "get_pending_contracts",
  "arguments": {}
}
```

Expected Result:
- [ ] Returns `content` array with text summary
- [ ] Returns `structuredContent` with:
  - [ ] `contracts` array
  - [ ] `count` number matching array length
- [ ] Returns `_meta` with `openai/outputTemplate`
- [ ] Each contract has: id, title, status, priority, value, department

**TC-1.2: Filter by Status**
```json
{
  "name": "get_pending_contracts",
  "arguments": {
    "status": "pending_approval"
  }
}
```

Expected Result:
- [ ] All returned contracts have `status: "pending_approval"`
- [ ] Text content mentions filtered results

**TC-1.3: Filter by Priority**
```json
{
  "name": "get_pending_contracts",
  "arguments": {
    "priority": "high"
  }
}
```

Expected Result:
- [ ] All returned contracts have `priority: "high"`

**TC-1.4: Limit Results**
```json
{
  "name": "get_pending_contracts",
  "arguments": {
    "limit": 2
  }
}
```

Expected Result:
- [ ] Returns at most 2 contracts
- [ ] `count` is 2 or less

**TC-1.5: Combined Filters**
```json
{
  "name": "get_pending_contracts",
  "arguments": {
    "status": "pending_review",
    "priority": "high",
    "limit": 5
  }
}
```

Expected Result:
- [ ] All filters are applied
- [ ] Results sorted by priority then date

---

### 2. get_contract_details

**Purpose:** Get full details for a specific contract

#### Test Cases

**TC-2.1: Valid Contract ID**
```json
{
  "name": "get_contract_details",
  "arguments": {
    "contractId": "contract-001"
  }
}
```

Expected Result:
- [ ] Returns `found: true`
- [ ] Returns `contract` object with full details:
  - [ ] id, title, status, priority
  - [ ] value (number)
  - [ ] department
  - [ ] parties array
  - [ ] keyTerms array
  - [ ] attachments array
  - [ ] createdAt, dueDate
- [ ] Text content mentions contract title
- [ ] `_meta` points to detail widget

**TC-2.2: Invalid Contract ID**
```json
{
  "name": "get_contract_details",
  "arguments": {
    "contractId": "nonexistent-id"
  }
}
```

Expected Result:
- [ ] Returns `found: false`
- [ ] Returns `contract: null`
- [ ] Text content indicates contract not found
- [ ] Does NOT throw error (graceful handling)

**TC-2.3: Missing Required Parameter**
```json
{
  "name": "get_contract_details",
  "arguments": {}
}
```

Expected Result:
- [ ] Returns error or `found: false`
- [ ] Error message mentions missing contractId

---

### 3. approve_contract

**Purpose:** Approve a pending contract

#### Test Cases

**TC-3.1: Approve Valid Contract**
```json
{
  "name": "approve_contract",
  "arguments": {
    "contractId": "contract-002"
  }
}
```

Expected Result:
- [ ] Returns `success: true`
- [ ] Returns `message` confirming approval
- [ ] Returns `approval` object with:
  - [ ] `approvedAt` (ISO date string)
  - [ ] `approvedBy` (user name)
- [ ] Text content confirms approval

**TC-3.2: Approve with Notes**
```json
{
  "name": "approve_contract",
  "arguments": {
    "contractId": "contract-002",
    "approvalNotes": "Reviewed and approved - all terms acceptable",
    "notifyParties": true
  }
}
```

Expected Result:
- [ ] Returns `success: true`
- [ ] Message includes approval notes
- [ ] Message mentions notification sent

**TC-3.3: Approve Non-Pending Contract**
```json
{
  "name": "approve_contract",
  "arguments": {
    "contractId": "contract-003"
  }
}
```

Note: Depends on contract-003's status in demo data.

Expected Result:
- [ ] If already approved: Returns `success: false`
- [ ] Message explains why approval failed
- [ ] Helpful error guidance

**TC-3.4: Approve Nonexistent Contract**
```json
{
  "name": "approve_contract",
  "arguments": {
    "contractId": "fake-contract"
  }
}
```

Expected Result:
- [ ] Returns `success: false`
- [ ] Message indicates contract not found
- [ ] Does NOT throw unhandled error

**TC-3.5: Missing Contract ID**
```json
{
  "name": "approve_contract",
  "arguments": {}
}
```

Expected Result:
- [ ] Returns error
- [ ] Error message indicates missing required parameter

---

## Error Handling Tests

### Unknown Tool

```json
{
  "name": "unknown_tool_name",
  "arguments": {}
}
```

Expected Result:
- [ ] Returns error (not crash)
- [ ] Error message indicates tool not found
- [ ] Possibly lists available tools

### Invalid JSON Arguments

Expected Result:
- [ ] Server handles gracefully
- [ ] Returns appropriate error message

### Session Management

**Missing Session ID:**
```bash
curl -X POST http://localhost:8787/mcp/messages \
  -H "Content-Type: application/json" \
  -d '{}'
```

Expected Result:
- [ ] Returns 400 status
- [ ] Error indicates missing sessionId

**Invalid Session ID:**
```bash
curl -X POST "http://localhost:8787/mcp/messages?sessionId=invalid" \
  -H "Content-Type: application/json" \
  -d '{}'
```

Expected Result:
- [ ] Returns 404 status
- [ ] Error indicates session not found

---

## Widget Integration Tests

### Widget HTML Validation

For each widget file in `apps/server/public/widgets/`:

- [ ] `contract-list-card.html` - Valid HTML, no JS errors
- [ ] `contract-detail-view.html` - Valid HTML, no JS errors
- [ ] `approval-confirmation.html` - Valid HTML, no JS errors
- [ ] `generic-error.html` - Valid HTML, no JS errors

### Widget Data Binding

Each widget should handle `window.openai.toolOutput`:

**contract-list-card.html expects:**
```javascript
{
  contracts: [
    {
      id: "string",
      title: "string",
      status: "string",
      priority: "string",
      value: number,
      department: "string",
      dueDate: "ISO date string"
    }
  ],
  count: number
}
```

**contract-detail-view.html expects:**
```javascript
{
  found: boolean,
  contract: {
    id: "string",
    title: "string",
    status: "string",
    priority: "string",
    value: number,
    department: "string",
    parties: ["string"],
    keyTerms: [{ term: "string", value: "string" }],
    attachments: [{ name: "string", type: "string" }],
    createdAt: "ISO date string",
    dueDate: "ISO date string"
  }
}
```

**approval-confirmation.html expects:**
```javascript
{
  success: boolean,
  message: "string",
  contract: { ... },
  approval: {
    approvedAt: "ISO date string",
    approvedBy: "string"
  }
}
```

---

## Running Automated Tests

### API Tests

```bash
# From project root
npm run test:api
```

Tests all HTTP endpoints including MCP server routes.

### MCP Protocol Tests

```bash
# Run the MCP-specific tests
cd apps/server
npx jest __tests__/
```

Tests tool registration, execution, and resource handling.

---

## Test Results Template

Copy and use this template to record test results:

```markdown
## Test Run: [DATE]

### Environment
- Node version: [VERSION]
- Server build: [COMMIT/VERSION]
- Tester: [NAME]

### Server Info
- [ ] PASS / FAIL - Server info endpoint
- [ ] PASS / FAIL - Health check endpoint

### Tools
- [ ] PASS / FAIL - get_pending_contracts (all test cases)
- [ ] PASS / FAIL - get_contract_details (all test cases)
- [ ] PASS / FAIL - approve_contract (all test cases)

### Resources
- [ ] PASS / FAIL - All resources listed
- [ ] PASS / FAIL - All widget HTML valid

### Error Handling
- [ ] PASS / FAIL - Unknown tool handling
- [ ] PASS / FAIL - Missing parameters
- [ ] PASS / FAIL - Invalid session handling

### Notes
[Any issues, unexpected behaviors, or suggestions]
```

---

## Troubleshooting

### Server Won't Start

1. Check port 8787 is not in use: `lsof -i :8787`
2. Verify build completed: `ls apps/server/dist/`
3. Check for TypeScript errors: `cd apps/server && npm run build`

### MCP Inspector Won't Connect

1. Verify server is running: `curl http://localhost:8787/health`
2. Check CORS headers are set
3. Try direct SSE connection test

### Tools Not Appearing

1. Check config is loaded: `curl http://localhost:8787/admin/config`
2. Verify tools are enabled in configuration
3. Check server console for loading errors

### Widgets Not Rendering

1. Verify widget HTML files exist in `public/widgets/`
2. Check for HTML syntax errors
3. Verify `window.openai.toolOutput` handling in widget JS
