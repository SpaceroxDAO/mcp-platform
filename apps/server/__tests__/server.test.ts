/**
 * MCP Server Endpoint Tests
 *
 * Tests all MCP server HTTP endpoints:
 * - GET  /           - Server info
 * - GET  /health     - Health check
 * - GET  /mcp        - SSE endpoint for MCP protocol
 * - POST /mcp/messages - Message endpoint for MCP protocol
 * - GET  /public/*   - Static file serving
 * - GET  /admin/config - Get configuration
 * - POST /admin/config - Update configuration
 * - POST /admin/reload - Reload configuration
 */

const MCP_SERVER_URL = process.env.MCP_SERVER_URL || "http://localhost:8787";

describe("MCP Server Endpoints", () => {
  describe("GET / - Server Info", () => {
    it("returns server information", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/`);

      expect(response.status).toBe(200);
      expect(response.headers.get("Content-Type")).toContain("application/json");

      const data = await response.json();

      expect(data).toHaveProperty("name");
      expect(data).toHaveProperty("version");
      expect(data).toHaveProperty("endpoints");
      expect(data.endpoints).toHaveProperty("mcp");
      expect(data.endpoints).toHaveProperty("messages");
      expect(data.endpoints).toHaveProperty("health");
      expect(data).toHaveProperty("tools");
      expect(data).toHaveProperty("uiComponents");
      expect(Array.isArray(data.tools)).toBe(true);
      expect(Array.isArray(data.uiComponents)).toBe(true);
    });

    it("lists available tools", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/`);
      const data = await response.json();

      // Should have tools with id and name
      if (data.tools.length > 0) {
        expect(data.tools[0]).toHaveProperty("id");
        expect(data.tools[0]).toHaveProperty("name");
      }
    });

    it("lists available UI components", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/`);
      const data = await response.json();

      // Should have UI components with id and name
      if (data.uiComponents.length > 0) {
        expect(data.uiComponents[0]).toHaveProperty("id");
        expect(data.uiComponents[0]).toHaveProperty("name");
      }
    });
  });

  describe("GET /health - Health Check", () => {
    it("returns 200 OK", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/health`);

      expect(response.status).toBe(200);
    });

    it("returns health status object", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/health`);
      const data = await response.json();

      expect(data).toHaveProperty("status", "healthy");
      expect(data).toHaveProperty("name");
      expect(data).toHaveProperty("version");
      expect(data).toHaveProperty("activeSessions");
      expect(typeof data.activeSessions).toBe("number");
      expect(data).toHaveProperty("timestamp");
      expect(data).toHaveProperty("toolCount");
      expect(data).toHaveProperty("uiComponentCount");
    });

    it("includes CORS headers", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/health`);

      expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
    });
  });

  describe("OPTIONS - CORS Preflight", () => {
    it("handles OPTIONS requests for CORS", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/health`, {
        method: "OPTIONS",
      });

      expect(response.status).toBe(204);
      expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
      expect(response.headers.get("Access-Control-Allow-Methods")).toContain("GET");
      expect(response.headers.get("Access-Control-Allow-Methods")).toContain("POST");
    });
  });

  describe("GET /admin/config - Get Configuration", () => {
    it("returns current configuration", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/admin/config`);

      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty("serverConfig");
      expect(data).toHaveProperty("tools");
      expect(data).toHaveProperty("uiComponents");
      expect(data).toHaveProperty("lastLoaded");
      expect(Array.isArray(data.tools)).toBe(true);
      expect(Array.isArray(data.uiComponents)).toBe(true);
    });

    it("returns valid server config structure", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/admin/config`);
      const data = await response.json();

      expect(data.serverConfig).toBeDefined();
      // Server config may have branding
      if (data.serverConfig.branding) {
        expect(typeof data.serverConfig.branding.displayName).toBe("string");
      }
    });

    it("returns tool definitions with expected shape", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/admin/config`);
      const data = await response.json();

      if (data.tools.length > 0) {
        const tool = data.tools[0];
        expect(tool).toHaveProperty("id");
        expect(tool).toHaveProperty("name");
        // Tools should have input schema
        expect(tool).toHaveProperty("inputSchema");
      }
    });

    it("returns UI component definitions with expected shape", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/admin/config`);
      const data = await response.json();

      if (data.uiComponents.length > 0) {
        const component = data.uiComponents[0];
        expect(component).toHaveProperty("id");
        expect(component).toHaveProperty("name");
      }
    });
  });

  describe("POST /admin/reload - Reload Configuration", () => {
    it("reloads configuration successfully", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/admin/reload`, {
        method: "POST",
      });

      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty("success", true);
      expect(data).toHaveProperty("message", "Configuration reloaded");
      expect(data).toHaveProperty("configLastLoaded");
      expect(data).toHaveProperty("toolCount");
      expect(data).toHaveProperty("uiComponentCount");
    });
  });

  describe("POST /admin/config - Update Configuration", () => {
    it("accepts configuration updates", async () => {
      // Get current config first
      const getResponse = await fetch(`${MCP_SERVER_URL}/admin/config`);
      const currentConfig = await getResponse.json();

      // Post the same config back (no changes)
      const response = await fetch(`${MCP_SERVER_URL}/admin/config`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serverConfig: currentConfig.serverConfig,
        }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty("success", true);
      expect(data).toHaveProperty("message", "Configuration updated");
    });

    it("returns error for invalid JSON", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/admin/config`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "invalid json",
      });

      expect(response.status).toBe(400);
      const data = await response.json();

      expect(data).toHaveProperty("success", false);
      expect(data).toHaveProperty("error");
    });
  });

  describe("GET /public/* - Static Files", () => {
    it("returns 404 for non-existent static file", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/public/nonexistent.html`);

      expect(response.status).toBe(404);
    });

    it("serves widgets directory files with correct content type", async () => {
      // Try to fetch a widget file that should exist
      const response = await fetch(`${MCP_SERVER_URL}/public/widgets/generic-error.html`);

      // May be 404 if not created, but if exists should be HTML
      if (response.status === 200) {
        expect(response.headers.get("Content-Type")).toContain("text/html");
        const html = await response.text();
        expect(html).toContain("<!DOCTYPE html>");
      }
    });

    it("prevents path traversal attacks", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/public/../package.json`);

      // Should either return 403 Forbidden or 404 Not Found
      expect([403, 404]).toContain(response.status);
    });
  });

  describe("GET /mcp - SSE Endpoint", () => {
    it("establishes SSE connection", async () => {
      // Note: Full SSE testing requires EventSource which isn't available in Node
      // We test the basic connection behavior
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1000);

      try {
        const response = await fetch(`${MCP_SERVER_URL}/mcp`, {
          signal: controller.signal,
          headers: {
            Accept: "text/event-stream",
          },
        });

        // Connection should be established (200 OK)
        // The request will hang as SSE keeps connection open
        expect(response.status).toBe(200);
        expect(response.headers.get("Content-Type")).toContain("text/event-stream");
      } catch (error: unknown) {
        // Abort error is expected since we close the connection
        if (error instanceof Error && error.name !== "AbortError") {
          throw error;
        }
      } finally {
        clearTimeout(timeoutId);
        controller.abort();
      }
    });
  });

  describe("POST /mcp/messages - Message Endpoint", () => {
    it("returns 400 without sessionId", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/mcp/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      expect(response.status).toBe(400);
      const data = await response.json();

      expect(data).toHaveProperty("error");
      expect(data.error).toContain("sessionId");
    });

    it("returns 404 for invalid sessionId", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/mcp/messages?sessionId=invalid-session-id`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      expect(response.status).toBe(404);
      const data = await response.json();

      expect(data).toHaveProperty("error");
      expect(data.error).toContain("Session not found");
    });
  });

  describe("404 Handling", () => {
    it("returns 404 for unknown routes", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/unknown/route`);

      expect(response.status).toBe(404);
      const data = await response.json();

      expect(data).toHaveProperty("error", "Not Found");
      expect(data).toHaveProperty("path", "/unknown/route");
    });
  });
});
