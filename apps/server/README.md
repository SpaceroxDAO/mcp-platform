# MCP Platform Server

MCP server that exposes tools and UI components for ChatGPT integration.

## Quick Start

```bash
# From the monorepo root
npm install
npm run build

# Start the server
cd apps/server
npm run dev
```

The server will start at `http://localhost:8787`

## Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Server info and available endpoints |
| `/health` | GET | Health check with active session count |
| `/mcp` | GET | SSE endpoint for MCP protocol |
| `/mcp/messages` | POST | Message endpoint for MCP protocol |
| `/public/*` | GET | Static file serving for UI assets |

## Testing with MCP Inspector

The easiest way to test the MCP server is using the MCP Inspector:

```bash
# Start the server
npm run dev

# In another terminal, run the inspector
npx @modelcontextprotocol/inspector http://localhost:8787/mcp
```

This opens a web UI where you can:
- See all registered tools
- See all registered resources (UI templates)
- Call tools and see their results
- View the widget HTML that would render in ChatGPT

## Testing with ChatGPT

To connect this server to ChatGPT:

1. **Start the server**
   ```bash
   npm run dev
   ```

2. **Expose via ngrok** (or any tunnel service)
   ```bash
   ngrok http 8787
   ```

3. **Add to ChatGPT**
   - Go to ChatGPT Settings > Connectors
   - Add your ngrok URL: `https://your-id.ngrok-free.app/mcp`
   - Enable developer mode if needed

4. **Test in conversation**
   - Ask: "What contracts are pending approval?"
   - Ask: "Show me details for contract-001"
   - Ask: "Approve the Acme Corp MSA"

## Available Tools

### get_pending_contracts
Lists contracts awaiting review or approval.

**Input:**
- `status` (optional): Filter by "pending_review" or "pending_approval"
- `priority` (optional): Filter by "low", "medium", "high", "urgent"
- `department` (optional): Filter by department name
- `limit` (optional): Max number of results (default: 10)

### get_contract_details
Gets detailed information about a specific contract.

**Input:**
- `contractId` (required): The contract ID to retrieve

### approve_contract
Approves a contract pending approval.

**Input:**
- `contractId` (required): The contract ID to approve
- `approvalNotes` (optional): Notes to include with approval
- `notifyParties` (optional): Send notification emails (default: true)

## UI Components

### contract-list-card
Displays a list of contracts with status badges and quick actions.
- Shows title, counterparty, status, priority, value
- "View Details" button calls get_contract_details
- "Approve" button appears for pending_approval contracts

### contract-detail-view
Shows full contract details with key terms and attachments.
- Complete contract information
- Risk assessment badge
- Key terms list
- Attachment list
- Approve/Request Changes buttons

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `8787` | Server port |
| `HOST` | `0.0.0.0` | Server host |

## Project Structure

```
apps/server/
├── src/
│   ├── index.ts          # Express server setup
│   ├── mcp-server.ts     # MCP server configuration
│   ├── tools/
│   │   └── index.ts      # Tool registry and execution
│   ├── resources/
│   │   └── index.ts      # UI resource registry
│   └── data-sources/
│       ├── index.ts
│       └── demo.ts       # Demo data (contracts)
├── public/
│   └── widgets/
│       ├── contract-list-card.html
│       └── contract-detail-view.html
└── README.md
```

## Development

```bash
# Watch mode (auto-restart on changes)
npm run dev

# Build for production
npm run build

# Run production build
npm start
```
