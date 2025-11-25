/**
 * MCP Platform Server
 *
 * Express server that exposes MCP endpoints for ChatGPT integration.
 *
 * Endpoints:
 * - GET  /mcp           - SSE endpoint for MCP protocol
 * - POST /mcp/messages  - Message endpoint for MCP protocol
 * - GET  /health        - Health check endpoint
 * - GET  /public/*      - Static file serving for UI assets
 */
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { URL } from "node:url";
import fs from "node:fs";

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { PLATFORM_NAME, PLATFORM_VERSION } from "@mcp-platform/shared";

import { createMCPServer } from "./mcp-server.js";
import { loadConfig, getConfig, updateConfig, reloadConfig, type RuntimeConfig } from "./config-manager.js";

// Load configuration at startup
const initialConfig = loadConfig();

// Configuration
const PORT = Number(process.env.PORT) || 8787;
const HOST = process.env.HOST || "0.0.0.0";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, "..", "public");

// MCP paths
const SSE_PATH = "/mcp";
const MESSAGE_PATH = "/mcp/messages";

// Session management
type SessionRecord = {
  server: Server;
  transport: SSEServerTransport;
  createdAt: Date;
};

const sessions = new Map<string, SessionRecord>();

/**
 * CORS headers for all responses
 */
function setCorsHeaders(res: ServerResponse): void {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept");
}

/**
 * Handle OPTIONS preflight requests
 */
function handleOptions(res: ServerResponse): void {
  setCorsHeaders(res);
  res.writeHead(204);
  res.end();
}

/**
 * Handle SSE connection request (GET /mcp)
 */
async function handleSseRequest(res: ServerResponse): Promise<void> {
  setCorsHeaders(res);

  const server = createMCPServer();
  const transport = new SSEServerTransport(MESSAGE_PATH, res);
  const sessionId = transport.sessionId;

  sessions.set(sessionId, {
    server,
    transport,
    createdAt: new Date(),
  });

  console.log(`New SSE session: ${sessionId} (${sessions.size} active sessions)`);

  transport.onclose = async () => {
    sessions.delete(sessionId);
    await server.close();
    console.log(`Session closed: ${sessionId} (${sessions.size} active sessions)`);
  };

  transport.onerror = (error) => {
    console.error(`SSE transport error (${sessionId}):`, error);
  };

  try {
    await server.connect(transport);
  } catch (error) {
    sessions.delete(sessionId);
    console.error(`Failed to start SSE session (${sessionId}):`, error);
    if (!res.headersSent) {
      res.writeHead(500);
      res.end("Failed to establish SSE connection");
    }
  }
}

/**
 * Handle message POST request (POST /mcp/messages)
 */
async function handlePostMessage(
  req: IncomingMessage,
  res: ServerResponse,
  url: URL
): Promise<void> {
  setCorsHeaders(res);

  const sessionId = url.searchParams.get("sessionId");

  if (!sessionId) {
    res.writeHead(400, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Missing sessionId query parameter" }));
    return;
  }

  const session = sessions.get(sessionId);

  if (!session) {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Session not found", sessionId }));
    return;
  }

  try {
    await session.transport.handlePostMessage(req, res);
  } catch (error) {
    console.error(`Failed to process message (${sessionId}):`, error);
    if (!res.headersSent) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Failed to process message" }));
    }
  }
}

/**
 * Handle health check request (GET /health)
 */
function handleHealthCheck(res: ServerResponse): void {
  setCorsHeaders(res);
  const config = getConfig();
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(
    JSON.stringify({
      status: "healthy",
      name: config.serverConfig.branding?.displayName || PLATFORM_NAME,
      version: PLATFORM_VERSION,
      activeSessions: sessions.size,
      configLastLoaded: config.lastLoaded.toISOString(),
      toolCount: config.tools.length,
      uiComponentCount: config.uiComponents.length,
      timestamp: new Date().toISOString(),
    })
  );
}

/**
 * Handle static file requests (GET /public/*)
 */
function handleStaticFile(url: URL, res: ServerResponse): void {
  setCorsHeaders(res);

  // Remove /public prefix and decode
  const relativePath = decodeURIComponent(url.pathname.replace(/^\/public/, ""));
  const filePath = path.join(PUBLIC_DIR, relativePath);

  // Security: ensure path is within PUBLIC_DIR
  const resolvedPath = path.resolve(filePath);
  if (!resolvedPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  // Check if file exists
  if (!fs.existsSync(resolvedPath)) {
    res.writeHead(404);
    res.end("Not Found");
    return;
  }

  // Get content type
  const ext = path.extname(resolvedPath).toLowerCase();
  const contentTypes: Record<string, string> = {
    ".html": "text/html",
    ".js": "application/javascript",
    ".css": "text/css",
    ".json": "application/json",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".svg": "image/svg+xml",
  };
  const contentType = contentTypes[ext] || "application/octet-stream";

  // Read and serve file
  try {
    const content = fs.readFileSync(resolvedPath);
    res.writeHead(200, { "Content-Type": contentType });
    res.end(content);
  } catch (error) {
    console.error(`Error reading file ${resolvedPath}:`, error);
    res.writeHead(500);
    res.end("Internal Server Error");
  }
}

/**
 * Handle server info request (GET /)
 */
function handleServerInfo(res: ServerResponse): void {
  setCorsHeaders(res);
  const config = getConfig();
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(
    JSON.stringify({
      name: PLATFORM_NAME,
      version: PLATFORM_VERSION,
      server: config.serverConfig.branding?.displayName || PLATFORM_NAME,
      description: config.serverConfig.branding?.description || "",
      endpoints: {
        mcp: `http://localhost:${PORT}${SSE_PATH}`,
        messages: `http://localhost:${PORT}${MESSAGE_PATH}`,
        health: `http://localhost:${PORT}/health`,
        reload: `http://localhost:${PORT}/admin/reload`,
        config: `http://localhost:${PORT}/admin/config`,
      },
      tools: config.tools.map(t => ({ id: t.id, name: t.name })),
      uiComponents: config.uiComponents.map(c => ({ id: c.id, name: c.name })),
      documentation: "https://github.com/anthropics/claude-code",
    })
  );
}

/**
 * Handle reload request (POST /admin/reload)
 */
function handleReload(res: ServerResponse): void {
  setCorsHeaders(res);
  try {
    const config = reloadConfig();
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        success: true,
        message: "Configuration reloaded",
        configLastLoaded: config.lastLoaded.toISOString(),
        toolCount: config.tools.length,
        uiComponentCount: config.uiComponents.length,
      })
    );
  } catch (error) {
    console.error("Error reloading configuration:", error);
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Failed to reload configuration",
      })
    );
  }
}

/**
 * Handle config update request (POST /admin/config)
 */
async function handleConfigUpdate(req: IncomingMessage, res: ServerResponse): Promise<void> {
  setCorsHeaders(res);

  // Read body
  let body = "";
  for await (const chunk of req) {
    body += chunk;
  }

  try {
    const updates = JSON.parse(body);
    const config = updateConfig(updates);

    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        success: true,
        message: "Configuration updated",
        configLastLoaded: config.lastLoaded.toISOString(),
        toolCount: config.tools.length,
        uiComponentCount: config.uiComponents.length,
      })
    );
  } catch (error) {
    console.error("Error updating configuration:", error);
    res.writeHead(400, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Failed to update configuration",
      })
    );
  }
}

/**
 * Handle get config request (GET /admin/config)
 */
function handleGetConfig(res: ServerResponse): void {
  setCorsHeaders(res);
  const config = getConfig();
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(
    JSON.stringify({
      serverConfig: config.serverConfig,
      tools: config.tools,
      uiComponents: config.uiComponents,
      lastLoaded: config.lastLoaded.toISOString(),
    })
  );
}

/**
 * Main request handler
 */
async function handleRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (!req.url) {
    res.writeHead(400);
    res.end("Missing URL");
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const method = req.method || "GET";

  // Log request
  console.log(`${method} ${url.pathname}`);

  // Handle OPTIONS (CORS preflight)
  if (method === "OPTIONS") {
    handleOptions(res);
    return;
  }

  // Route requests
  if (method === "GET" && url.pathname === "/") {
    handleServerInfo(res);
    return;
  }

  if (method === "GET" && url.pathname === "/health") {
    handleHealthCheck(res);
    return;
  }

  if (method === "GET" && url.pathname === SSE_PATH) {
    await handleSseRequest(res);
    return;
  }

  if (method === "POST" && url.pathname === MESSAGE_PATH) {
    await handlePostMessage(req, res, url);
    return;
  }

  if (method === "GET" && url.pathname.startsWith("/public/")) {
    handleStaticFile(url, res);
    return;
  }

  // Admin routes
  if (method === "POST" && url.pathname === "/admin/reload") {
    handleReload(res);
    return;
  }

  if (method === "GET" && url.pathname === "/admin/config") {
    handleGetConfig(res);
    return;
  }

  if (method === "POST" && url.pathname === "/admin/config") {
    await handleConfigUpdate(req, res);
    return;
  }

  // 404 for unknown routes
  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Not Found", path: url.pathname }));
}

// Create HTTP server
const httpServer = createServer(async (req, res) => {
  try {
    await handleRequest(req, res);
  } catch (error) {
    console.error("Unhandled error:", error);
    if (!res.headersSent) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Internal Server Error" }));
    }
  }
});

// Handle client errors
httpServer.on("clientError", (err: Error, socket) => {
  console.error("HTTP client error:", err);
  socket.end("HTTP/1.1 400 Bad Request\r\n\r\n");
});

// Start server
httpServer.listen(PORT, HOST, () => {
  const config = getConfig();
  console.log("");
  console.log("=".repeat(60));
  console.log(`  ${PLATFORM_NAME} v${PLATFORM_VERSION}`);
  console.log(`  ${config.serverConfig.branding?.displayName || "MCP Server"}`);
  console.log("=".repeat(60));
  console.log("");
  console.log("Server running at:");
  console.log(`  http://localhost:${PORT}`);
  console.log("");
  console.log("Configuration:");
  console.log(`  Tools: ${config.tools.length}`);
  console.log(`  UI Components: ${config.uiComponents.length}`);
  console.log("");
  console.log("MCP Endpoints:");
  console.log(`  MCP SSE:     GET  http://localhost:${PORT}${SSE_PATH}`);
  console.log(`  MCP Message: POST http://localhost:${PORT}${MESSAGE_PATH}?sessionId=...`);
  console.log("");
  console.log("Admin Endpoints:");
  console.log(`  Health:      GET  http://localhost:${PORT}/health`);
  console.log(`  Get Config:  GET  http://localhost:${PORT}/admin/config`);
  console.log(`  Set Config:  POST http://localhost:${PORT}/admin/config`);
  console.log(`  Reload:      POST http://localhost:${PORT}/admin/reload`);
  console.log(`  Static:      GET  http://localhost:${PORT}/public/*`);
  console.log("");
  console.log("To test with MCP Inspector:");
  console.log(`  npx @anthropic/mcp-inspector http://localhost:${PORT}${SSE_PATH}`);
  console.log("");
  console.log("To connect from ChatGPT:");
  console.log(`  1. Expose this server via ngrok: ngrok http ${PORT}`);
  console.log("  2. Add the ngrok URL to ChatGPT Settings > Connectors");
  console.log("=".repeat(60));
  console.log("");
});

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("\nShutting down...");
  httpServer.close(() => {
    console.log("Server closed");
    process.exit(0);
  });
});

process.on("SIGTERM", () => {
  console.log("\nShutting down...");
  httpServer.close(() => {
    console.log("Server closed");
    process.exit(0);
  });
});
