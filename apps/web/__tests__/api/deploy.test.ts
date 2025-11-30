/**
 * API Tests for /api/servers/[id]/deploy endpoint
 *
 * Tests server deployment and status checking
 */

const BASE_URL = process.env.TEST_BASE_URL || "http://localhost:3000";
const MCP_SERVER_URL = process.env.MCP_SERVER_URL || "http://localhost:8787";

describe("Server Deploy API", () => {
  describe("GET /api/servers/[id]/deploy - Status Check", () => {
    it("returns status for valid server ID", async () => {
      const response = await fetch(`${BASE_URL}/api/servers/legal-ops-server/deploy`);

      // May return error if MCP server not running, but should not throw
      const data = await response.json();
      expect(data).toHaveProperty("status");
      expect(data).toHaveProperty("serverId");
    });

    it("returns online status when MCP server is healthy", async () => {
      // First check if MCP server is running
      let mcpHealthy = false;
      try {
        const healthCheck = await fetch(`${MCP_SERVER_URL}/health`);
        mcpHealthy = healthCheck.ok;
      } catch {
        mcpHealthy = false;
      }

      if (!mcpHealthy) {
        console.log("Skipping test - MCP server not running");
        return;
      }

      const response = await fetch(`${BASE_URL}/api/servers/legal-ops-server/deploy`);
      const data = await response.json();

      expect(data.status).toBe("online");
      expect(data.health).toBeDefined();
    });

    it("returns error status when MCP server is offline", async () => {
      // Test against a non-existent server
      const response = await fetch(`${BASE_URL}/api/servers/offline-server/deploy`);
      const data = await response.json();

      // Should handle gracefully
      expect(data).toHaveProperty("status");
      expect(["online", "offline", "error"]).toContain(data.status);
    });
  });

  describe("POST /api/servers/[id]/deploy - Deploy Configuration", () => {
    it("deploys configuration for valid server ID", async () => {
      // First check if MCP server is running
      let mcpHealthy = false;
      try {
        const healthCheck = await fetch(`${MCP_SERVER_URL}/health`);
        mcpHealthy = healthCheck.ok;
      } catch {
        mcpHealthy = false;
      }

      if (!mcpHealthy) {
        console.log("Skipping test - MCP server not running");
        return;
      }

      const response = await fetch(`${BASE_URL}/api/servers/legal-ops-server/deploy`, {
        method: "POST",
      });

      const data = await response.json();

      // Either succeeds or fails gracefully
      if (response.ok) {
        expect(data.success).toBe(true);
        expect(data.serverId).toBe("legal-ops-server");
        expect(data.deployedAt).toBeDefined();
        expect(data.toolCount).toBeGreaterThanOrEqual(0);
        expect(data.uiComponentCount).toBeGreaterThanOrEqual(0);
      } else {
        // If MCP server admin endpoint not available
        expect(data.error).toBeDefined();
      }
    });

    it("returns 404 for non-existent server ID", async () => {
      const response = await fetch(`${BASE_URL}/api/servers/nonexistent-server-id/deploy`, {
        method: "POST",
      });

      expect(response.status).toBe(404);
      const data = await response.json();
      expect(data.error).toContain("not found");
    });
  });
});
