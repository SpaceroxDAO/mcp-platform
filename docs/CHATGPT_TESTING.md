# ChatGPT Integration Testing Guide

This guide explains how to test the MCP server integration with ChatGPT end-to-end.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Local Setup](#local-setup)
- [Adding to ChatGPT](#adding-to-chatgpt)
- [Test Script](#test-script)
- [Recording Results](#recording-results)
- [Common Issues](#common-issues)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Accounts
- **ChatGPT Plus/Pro/Team account** with access to Developer Mode / Connectors
- Access to create custom GPTs or add MCP connectors

### Required Tools
- Node.js >= 18
- ngrok (or similar tunneling tool like Cloudflare Tunnel, localtunnel)

### Install ngrok
```bash
# macOS (Homebrew)
brew install ngrok

# Or download from https://ngrok.com/download
```

Sign up for a free ngrok account and authenticate:
```bash
ngrok config add-authtoken YOUR_AUTH_TOKEN
```

---

## Local Setup

### Step 1: Start the MCP Server

```bash
# Terminal 1: Start the MCP server
cd apps/server
npm run dev
```

Verify it's running:
```bash
curl http://localhost:8787/health
# Should return: {"status":"healthy",...}
```

### Step 2: Start ngrok Tunnel

```bash
# Terminal 2: Create a secure tunnel
ngrok http 8787
```

ngrok will display output like:
```
Session Status                online
Account                       your-email@example.com
Forwarding                    https://abc123.ngrok-free.app -> http://localhost:8787
```

**Copy the HTTPS URL** (e.g., `https://abc123.ngrok-free.app`)

### Step 3: Verify the Tunnel

Test that the tunnel works:
```bash
curl https://abc123.ngrok-free.app/health
# Should return same result as localhost
```

---

## Adding to ChatGPT

### Method 1: ChatGPT Connectors (Recommended)

1. Open ChatGPT at https://chat.openai.com
2. Click on your profile → **Settings**
3. Navigate to **Connectors** or **Data Controls** → **Connected Apps**
4. Click **Create Connector** or **Add Connection**

Fill in the details:
- **Name**: `Acme Legal Ops (Dev)`
- **Description**: `Contract management, review, and approval workflows`
- **Server URL**: `https://abc123.ngrok-free.app/mcp`
- **Authentication**: None (for local testing)

5. Click **Create** or **Connect**

### Method 2: Custom GPT with Actions

1. Go to https://chat.openai.com/gpts/editor
2. Create a new GPT or edit an existing one
3. Go to **Configure** → **Actions**
4. Click **Create new action**
5. For the schema, use:

```yaml
openapi: 3.1.0
info:
  title: Legal Ops MCP Server
  version: 1.0.0
servers:
  - url: https://abc123.ngrok-free.app
paths:
  /mcp:
    get:
      operationId: mcpConnect
      summary: Connect to MCP server via SSE
      responses:
        '200':
          description: SSE connection established
```

Note: Full MCP integration may require additional configuration.

---

## Test Script

Run through these tests in order to verify the integration:

### Test 1: Tool Discovery

**Prompt:**
```
What can you help me with for managing contracts?
```

**Expected Behavior:**
- ChatGPT should mention contract-related capabilities
- May list available tools: get_pending_contracts, get_contract_details, approve_contract

**Pass Criteria:**
- [ ] ChatGPT acknowledges contract management capabilities
- [ ] No errors or connection issues

---

### Test 2: List Pending Contracts

**Prompt:**
```
Show me all pending contracts
```

**Expected Behavior:**
- `get_pending_contracts` tool is called
- UI card renders with contract list
- Shows contract title, value, priority, department

**Pass Criteria:**
- [ ] Tool is invoked correctly
- [ ] UI widget renders (not just text)
- [ ] Contract data displays accurately
- [ ] Action buttons (View Details, Approve) are visible

---

### Test 3: Filter by Priority

**Prompt:**
```
Show me only high priority contracts
```

**Expected Behavior:**
- `get_pending_contracts` tool called with `priority: "high"`
- Only high/urgent priority contracts shown

**Pass Criteria:**
- [ ] Filtering works correctly
- [ ] Only high/urgent contracts displayed

---

### Test 4: View Contract Details

**Prompt:**
```
Show me the details for the Acme Corp contract
```

OR click "View Details" button on a contract card.

**Expected Behavior:**
- `get_contract_details` tool is called
- Detail view widget renders
- Shows full contract information including key terms, attachments

**Pass Criteria:**
- [ ] Detail view renders correctly
- [ ] All contract fields displayed
- [ ] Key terms list visible
- [ ] Attachments section visible

---

### Test 5: Approve Contract

**Option A - Via Button:**
Click the "Approve" button on a pending_approval contract

**Option B - Via Prompt:**
```
Approve the Master Services Agreement with Acme Corp
```

**Expected Behavior:**
- `approve_contract` tool is called
- Approval confirmation widget renders
- Shows success message with approval details

**Pass Criteria:**
- [ ] Approval tool is invoked
- [ ] Success confirmation displayed
- [ ] Animated checkmark renders
- [ ] Approval details (approvedBy, approvedAt) shown

---

### Test 6: Error Handling - Invalid Contract

**Prompt:**
```
Show me contract xyz-invalid-12345
```

**Expected Behavior:**
- `get_contract_details` called with invalid ID
- Returns `found: false`
- Shows "Contract not found" message gracefully

**Pass Criteria:**
- [ ] No crash or error dialog
- [ ] Graceful "not found" message
- [ ] Can continue conversation

---

### Test 7: Follow-up Conversation

After viewing a contract list:

**Prompt:**
```
Tell me more about the second one
```

**Expected Behavior:**
- ChatGPT understands context
- Calls `get_contract_details` for correct contract

**Pass Criteria:**
- [ ] Contextual understanding works
- [ ] Correct contract is fetched

---

### Test 8: Action Button - Request Changes

Click "Request Changes" on a contract.

**Expected Behavior:**
- Follow-up message is sent to chat
- User can complete the message with specific changes

**Pass Criteria:**
- [ ] Message appears in chat input
- [ ] User can edit and send

---

### Test 9: Widget Responsiveness

Test on different window sizes or mobile view.

**Pass Criteria:**
- [ ] Widget adapts to narrow widths
- [ ] Text remains readable
- [ ] Buttons remain clickable

---

### Test 10: Multiple Tool Calls

**Prompt:**
```
Show me pending contracts, and also the details for contract-001
```

**Expected Behavior:**
- Both tools may be called
- Multiple results displayed

**Pass Criteria:**
- [ ] Both requests handled
- [ ] Results displayed coherently

---

## Recording Results

After completing tests, record results in `docs/CHATGPT_TEST_RESULTS.md`.

See the template file for the format.

---

## Common Issues

### Connection Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| "Connector won't connect" | ngrok not running | Restart ngrok, verify URL |
| "Connection refused" | Server not running | Start with `npm run dev` |
| "SSL certificate error" | Using http instead of https | Use ngrok https URL |
| "Timeout" | Slow connection | Check network, increase timeout |

### Widget Rendering Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| UI doesn't render | Wrong mimeType | Ensure `text/html+skybridge` |
| Just shows text | Widget not found | Check `/public/widgets/` files |
| Data not showing | JSON parsing error | Check `window.openai.toolOutput` |
| Buttons don't work | Event handlers | Check console for errors |

### Tool Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| "Tool not found" | Stale connector | Refresh in ChatGPT settings |
| Wrong tool called | Ambiguous prompt | Be more specific |
| Missing parameters | Schema issue | Check inputSchema in tool config |

---

## Troubleshooting

### Check Server Logs

Watch server console for incoming requests:
```bash
# Look for MCP protocol messages
# Tool calls will show in the logs
```

### Verify Tool Registration

```bash
curl https://YOUR-NGROK-URL/admin/config | jq '.tools'
```

### Test Tool Manually

```bash
curl -X POST https://YOUR-NGROK-URL/api/tools/test \
  -H "Content-Type: application/json" \
  -d '{"toolId": "get_pending_contracts", "inputs": {}}'
```

### Check Widget HTML

```bash
curl https://YOUR-NGROK-URL/public/widgets/contract-list-card.html | head -20
```

### Debug in Browser

1. Open ChatGPT in Chrome
2. Open DevTools (F12)
3. Go to Network tab
4. Filter by your ngrok domain
5. Look for request/response details

### ngrok Web Inspector

ngrok provides a web inspector at http://localhost:4040

- See all requests
- Replay failed requests
- Inspect headers and body

---

## Tips for Successful Testing

1. **Keep ngrok running** - URL changes when you restart
2. **Watch the server logs** - Shows what ChatGPT is requesting
3. **Use specific prompts** - Helps ChatGPT pick the right tool
4. **Test one thing at a time** - Easier to isolate issues
5. **Clear ChatGPT context** - Start new chat for clean tests
6. **Screenshot successes** - Document what works for reference

---

## Next Steps

After successful local testing:

1. **Deploy to production** - Use a permanent URL
2. **Add authentication** - Secure the endpoint
3. **Monitor usage** - Track tool calls and errors
4. **Gather feedback** - Note UX improvements needed
