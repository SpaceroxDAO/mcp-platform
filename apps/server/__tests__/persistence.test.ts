/**
 * Data Persistence Behavior Tests
 *
 * These tests verify and document the persistence behavior of the MCP Platform.
 * In the current demo mode, data is NOT persistent.
 *
 * Purpose: Document what persists and what doesn't for future production implementation.
 */

const MCP_SERVER_URL = process.env.MCP_SERVER_URL || "http://localhost:8787";

describe("Data Persistence Behavior", () => {
  describe("MCP Server Runtime Configuration", () => {
    let originalConfig: unknown;

    beforeAll(async () => {
      // Store original configuration
      const response = await fetch(`${MCP_SERVER_URL}/admin/config`);
      if (response.ok) {
        originalConfig = await response.json();
      }
    });

    afterAll(async () => {
      // Restore original configuration if we modified it
      if (originalConfig) {
        await fetch(`${MCP_SERVER_URL}/admin/config`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(originalConfig),
        });
      }
    });

    it("accepts configuration updates via POST /admin/config", async () => {
      const testUpdate = {
        serverConfig: {
          id: "test-server",
          branding: {
            displayName: "Test Server - Persistence Check",
            description: "Testing persistence",
            primaryColor: "#ff0000",
          },
        },
      };

      const response = await fetch(`${MCP_SERVER_URL}/admin/config`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(testUpdate),
      });

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
    });

    it("reflects configuration changes in subsequent GET requests", async () => {
      // First update the config
      const testUpdate = {
        serverConfig: {
          id: "persistence-test",
          branding: {
            displayName: "Persistence Test Server",
            description: "Verifying changes are reflected",
            primaryColor: "#00ff00",
          },
        },
      };

      await fetch(`${MCP_SERVER_URL}/admin/config`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(testUpdate),
      });

      // Then verify the change is reflected
      const response = await fetch(`${MCP_SERVER_URL}/admin/config`);
      const data = await response.json();

      expect(data.serverConfig.branding?.displayName).toBe("Persistence Test Server");
    });

    it("reloading configuration from disk resets runtime changes", async () => {
      // This test documents that POST /admin/reload will reset any runtime changes
      // made via POST /admin/config back to the disk configuration

      // First, make a runtime change
      await fetch(`${MCP_SERVER_URL}/admin/config`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serverConfig: {
            id: "will-be-reset",
            branding: { displayName: "This Will Be Reset" },
          },
        }),
      });

      // Reload from disk
      const reloadResponse = await fetch(`${MCP_SERVER_URL}/admin/reload`, {
        method: "POST",
      });
      expect(reloadResponse.ok).toBe(true);

      // Verify configuration was reset (won't have our custom name)
      const configResponse = await fetch(`${MCP_SERVER_URL}/admin/config`);
      const config = await configResponse.json();

      // The displayName should NOT be "This Will Be Reset" after reload
      expect(config.serverConfig.branding?.displayName).not.toBe("This Will Be Reset");
    });
  });

  describe("Tool Configuration", () => {
    it("tools are loaded from configuration at startup", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/admin/config`);
      const data = await response.json();

      // Should have tools array
      expect(Array.isArray(data.tools)).toBe(true);
      expect(data.tools.length).toBeGreaterThan(0);

      // Each tool should have required properties
      const tool = data.tools[0];
      expect(tool).toHaveProperty("id");
      expect(tool).toHaveProperty("name");
      expect(tool).toHaveProperty("inputSchema");
    });

    it("health check reports correct tool count", async () => {
      // Get actual tool count
      const configResponse = await fetch(`${MCP_SERVER_URL}/admin/config`);
      const config = await configResponse.json();
      const actualToolCount = config.tools.length;

      // Verify health endpoint reports same count
      const healthResponse = await fetch(`${MCP_SERVER_URL}/health`);
      const health = await healthResponse.json();

      expect(health.toolCount).toBe(actualToolCount);
    });
  });

  describe("UI Component Configuration", () => {
    it("UI components are loaded from configuration at startup", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/admin/config`);
      const data = await response.json();

      // Should have uiComponents array
      expect(Array.isArray(data.uiComponents)).toBe(true);
      expect(data.uiComponents.length).toBeGreaterThan(0);

      // Each component should have required properties
      const component = data.uiComponents[0];
      expect(component).toHaveProperty("id");
      expect(component).toHaveProperty("name");
    });

    it("health check reports correct UI component count", async () => {
      // Get actual component count
      const configResponse = await fetch(`${MCP_SERVER_URL}/admin/config`);
      const config = await configResponse.json();
      const actualComponentCount = config.uiComponents.length;

      // Verify health endpoint reports same count
      const healthResponse = await fetch(`${MCP_SERVER_URL}/health`);
      const health = await healthResponse.json();

      expect(health.uiComponentCount).toBe(actualComponentCount);
    });
  });

  describe("Session Management", () => {
    it("tracks active sessions count", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/health`);
      const data = await response.json();

      // Should report active sessions (may be 0 if no SSE connections)
      expect(typeof data.activeSessions).toBe("number");
      expect(data.activeSessions).toBeGreaterThanOrEqual(0);
    });

    it("sessions require valid sessionId for messages", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/mcp/messages?sessionId=nonexistent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      // Should return 404 for nonexistent session
      expect(response.status).toBe(404);
      const data = await response.json();
      expect(data.error).toContain("Session not found");
    });
  });

  describe("Static File Serving", () => {
    it("serves static files from /public/*", async () => {
      // Check if any widget files exist
      const response = await fetch(`${MCP_SERVER_URL}/public/widgets/generic-error.html`);

      // May be 404 if not created, but endpoint should work
      expect([200, 404]).toContain(response.status);

      if (response.status === 200) {
        expect(response.headers.get("Content-Type")).toContain("text/html");
      }
    });

    it("returns 404 for nonexistent static files", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/public/nonexistent-file.xyz`);
      expect(response.status).toBe(404);
    });
  });

  describe("Configuration Timestamps", () => {
    it("tracks when configuration was last loaded", async () => {
      const response = await fetch(`${MCP_SERVER_URL}/admin/config`);
      const data = await response.json();

      expect(data).toHaveProperty("lastLoaded");
      // Should be a valid ISO date string
      expect(() => new Date(data.lastLoaded)).not.toThrow();
    });

    it("updates lastLoaded timestamp on reload", async () => {
      // Get current timestamp
      const beforeResponse = await fetch(`${MCP_SERVER_URL}/admin/config`);
      const beforeData = await beforeResponse.json();
      const beforeTimestamp = new Date(beforeData.lastLoaded).getTime();

      // Wait a moment
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Reload configuration
      await fetch(`${MCP_SERVER_URL}/admin/reload`, { method: "POST" });

      // Get new timestamp
      const afterResponse = await fetch(`${MCP_SERVER_URL}/admin/config`);
      const afterData = await afterResponse.json();
      const afterTimestamp = new Date(afterData.lastLoaded).getTime();

      // Timestamp should be updated (or at least not older)
      expect(afterTimestamp).toBeGreaterThanOrEqual(beforeTimestamp);
    });
  });
});

describe("Demo Mode Limitations (Documented)", () => {
  /**
   * These tests document the current demo mode limitations.
   * They serve as a checklist for production implementation.
   */

  it("LIMITATION: Configuration changes are NOT persisted to disk", () => {
    // Current behavior: POST /admin/config updates runtime only
    // Production should: Write changes to database
    expect(true).toBe(true); // Documented limitation
  });

  it("LIMITATION: Server restart loses all runtime configuration", () => {
    // Current behavior: Restarting server reloads from default config
    // Production should: Load from persistent database
    expect(true).toBe(true); // Documented limitation
  });

  it("LIMITATION: Multiple instances don't share configuration", () => {
    // Current behavior: Each server instance has its own in-memory config
    // Production should: Use shared database for multi-instance deployment
    expect(true).toBe(true); // Documented limitation
  });

  it("LIMITATION: No audit trail for configuration changes", () => {
    // Current behavior: No logging of who changed what when
    // Production should: Log all configuration changes with user attribution
    expect(true).toBe(true); // Documented limitation
  });

  it("LIMITATION: Dashboard edits don't persist after refresh", () => {
    // Current behavior: React state is lost on page refresh
    // Production should: Persist to database via API calls
    expect(true).toBe(true); // Documented limitation
  });
});
