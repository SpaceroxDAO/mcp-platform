#!/usr/bin/env npx tsx
/**
 * MCP Server Integration Test Script
 *
 * Tests the MCP server via HTTP/SSE to verify:
 * - Server health and info
 * - Tool registration
 * - Tool execution
 * - Resource listing
 * - Widget HTML availability
 *
 * Run with: npm run test:mcp
 *
 * Prerequisites: MCP server running on localhost:8787
 */

const MCP_SERVER_URL = process.env.MCP_SERVER_URL || "http://localhost:8787";

interface TestResult {
  name: string;
  status: "pass" | "fail" | "skip";
  details?: string;
  duration: number;
}

const results: TestResult[] = [];

async function test(name: string, fn: () => Promise<void>): Promise<void> {
  const start = Date.now();
  try {
    await fn();
    results.push({ name, status: "pass", duration: Date.now() - start });
    console.log(`  \x1b[32m✓\x1b[0m ${name} \x1b[90m(${Date.now() - start}ms)\x1b[0m`);
  } catch (error) {
    const details = error instanceof Error ? error.message : String(error);
    results.push({ name, status: "fail", details, duration: Date.now() - start });
    console.log(`  \x1b[31m✖\x1b[0m ${name}`);
    console.log(`    \x1b[31m└─ ${details}\x1b[0m`);
  }
}

function expect<T>(actual: T) {
  return {
    toBe(expected: T) {
      if (actual !== expected) {
        throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
      }
    },
    toContain(substring: string) {
      if (typeof actual !== "string" || !actual.includes(substring)) {
        throw new Error(`Expected "${actual}" to contain "${substring}"`);
      }
    },
    toBeDefined() {
      if (actual === undefined || actual === null) {
        throw new Error(`Expected value to be defined, got ${actual}`);
      }
    },
    toBeGreaterThan(n: number) {
      if (typeof actual !== "number" || actual <= n) {
        throw new Error(`Expected ${actual} to be greater than ${n}`);
      }
    },
    toHaveProperty(prop: string) {
      if (typeof actual !== "object" || actual === null || !(prop in actual)) {
        throw new Error(`Expected object to have property "${prop}"`);
      }
    },
  };
}

async function runTests() {
  console.log("\n\x1b[1m=== MCP Server Integration Tests ===\x1b[0m\n");

  // Check if server is running
  try {
    await fetch(`${MCP_SERVER_URL}/health`, { signal: AbortSignal.timeout(5000) });
  } catch {
    console.log(`\x1b[31m✖ MCP Server not available at ${MCP_SERVER_URL}\x1b[0m`);
    console.log("  Start the server with: cd apps/server && npm run dev\n");
    process.exit(1);
  }

  // Server Info Tests
  console.log("\x1b[1m--- Server Info ---\x1b[0m");

  await test("GET / returns server info", async () => {
    const res = await fetch(`${MCP_SERVER_URL}/`);
    const data = await res.json();
    expect(data.name).toBeDefined();
    expect(data.endpoints).toBeDefined();
  });

  await test("GET /health returns healthy status", async () => {
    const res = await fetch(`${MCP_SERVER_URL}/health`);
    const data = await res.json();
    expect(data.status).toBe("healthy");
    expect(data.activeSessions).toBeDefined();
  });

  // Admin Config Tests (if available)
  console.log("\n\x1b[1m--- Configuration ---\x1b[0m");

  const adminConfigRes = await fetch(`${MCP_SERVER_URL}/admin/config`);
  const hasAdminConfig = adminConfigRes.status === 200;

  if (hasAdminConfig) {
    await test("GET /admin/config returns tools array", async () => {
      const res = await fetch(`${MCP_SERVER_URL}/admin/config`);
      const data = await res.json();
      expect(Array.isArray(data.tools)).toBe(true);
    });

    await test("GET /admin/config returns uiComponents array", async () => {
      const res = await fetch(`${MCP_SERVER_URL}/admin/config`);
      const data = await res.json();
      expect(Array.isArray(data.uiComponents)).toBe(true);
    });

    await test("Config contains expected Legal Ops tools", async () => {
      const res = await fetch(`${MCP_SERVER_URL}/admin/config`);
      const data = await res.json();
      const toolIds = data.tools.map((t: { id: string }) => t.id);
      if (!toolIds.includes("get_pending_contracts")) {
        throw new Error("Missing get_pending_contracts tool");
      }
    });
  } else {
    console.log("  \x1b[33m(Admin config endpoint not available - skipping config tests)\x1b[0m");
  }

  // Widget HTML Tests
  console.log("\n\x1b[1m--- Widget HTML Files ---\x1b[0m");

  const widgets = [
    "contract-list-card.html",
    "contract-detail-view.html",
    "approval-confirmation.html",
    "generic-error.html",
  ];

  for (const widget of widgets) {
    await test(`GET /public/widgets/${widget} returns HTML`, async () => {
      const res = await fetch(`${MCP_SERVER_URL}/public/widgets/${widget}`);
      if (res.status === 404) {
        throw new Error(`Widget not found: ${widget}`);
      }
      expect(res.status).toBe(200);
      const html = await res.text();
      if (!html.includes("<!DOCTYPE html>") && !html.includes("<html")) {
        throw new Error("Invalid HTML - missing doctype or html tag");
      }
    });
  }

  // MCP SSE Connection Test
  console.log("\n\x1b[1m--- MCP Protocol ---\x1b[0m");

  await test("GET /mcp establishes SSE connection", async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);

    try {
      const res = await fetch(`${MCP_SERVER_URL}/mcp`, {
        headers: { Accept: "text/event-stream" },
        signal: controller.signal,
      });
      expect(res.status).toBe(200);
      expect(res.headers.get("Content-Type")).toContain("text/event-stream");
    } catch (error) {
      if ((error as Error).name !== "AbortError") throw error;
      // AbortError is expected since SSE keeps connection open
    } finally {
      clearTimeout(timeout);
      controller.abort();
    }
  });

  await test("POST /mcp/messages requires sessionId", async () => {
    try {
      const res = await fetch(`${MCP_SERVER_URL}/mcp/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
        signal: AbortSignal.timeout(5000),
      });
      expect(res.status).toBe(400);
    } catch (error) {
      // Connection errors are acceptable if server doesn't support this endpoint in older builds
      if ((error as Error).message.includes("fetch failed") || (error as Error).name === "TimeoutError") {
        throw new Error("Endpoint not available (older server build)");
      }
      throw error;
    }
  });

  await test("POST /mcp/messages returns 404 for invalid session", async () => {
    try {
      const res = await fetch(`${MCP_SERVER_URL}/mcp/messages?sessionId=fake`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
        signal: AbortSignal.timeout(5000),
      });
      expect(res.status).toBe(404);
    } catch (error) {
      // Connection errors are acceptable if server doesn't support this endpoint in older builds
      if ((error as Error).message.includes("fetch failed") || (error as Error).name === "TimeoutError") {
        throw new Error("Endpoint not available (older server build)");
      }
      throw error;
    }
  });

  // Tool Testing via Dashboard API
  console.log("\n\x1b[1m--- Tool Execution (via Dashboard API) ---\x1b[0m");

  const dashboardUrl = process.env.TEST_BASE_URL || "http://localhost:3000";
  let dashboardAvailable = false;

  try {
    const dashCheck = await fetch(`${dashboardUrl}/api/tools/test`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toolId: "get_pending_contracts", inputs: {} }),
    });
    dashboardAvailable = dashCheck.ok;
  } catch {
    dashboardAvailable = false;
  }

  if (dashboardAvailable) {
    await test("get_pending_contracts returns contracts array", async () => {
      const res = await fetch(`${dashboardUrl}/api/tools/test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toolId: "get_pending_contracts", inputs: {} }),
      });
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(Array.isArray(data.contracts)).toBe(true);
    });

    await test("get_pending_contracts filters by priority", async () => {
      const res = await fetch(`${dashboardUrl}/api/tools/test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toolId: "get_pending_contracts", inputs: { priority: "high" } }),
      });
      const data = await res.json();
      expect(data.success).toBe(true);
      for (const contract of data.contracts) {
        expect(contract.priority).toBe("high");
      }
    });

    await test("get_contract_details returns contract for valid ID", async () => {
      const res = await fetch(`${dashboardUrl}/api/tools/test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toolId: "get_contract_details", inputs: { contractId: "contract-001" } }),
      });
      const data = await res.json();
      expect(data.found).toBe(true);
      expect(data.contract).toBeDefined();
    });

    await test("get_contract_details returns found=false for invalid ID", async () => {
      const res = await fetch(`${dashboardUrl}/api/tools/test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toolId: "get_contract_details", inputs: { contractId: "fake-id" } }),
      });
      const data = await res.json();
      expect(data.found).toBe(false);
    });

    await test("approve_contract succeeds for valid pending contract", async () => {
      const res = await fetch(`${dashboardUrl}/api/tools/test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toolId: "approve_contract",
          inputs: { contractId: "contract-001", approvalNotes: "Test approval" },
        }),
      });
      const data = await res.json();
      expect(data.success).toBe(true);
    });

    await test("approve_contract fails for nonexistent contract", async () => {
      const res = await fetch(`${dashboardUrl}/api/tools/test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toolId: "approve_contract",
          inputs: { contractId: "nonexistent" },
        }),
      });
      const data = await res.json();
      expect(data.success).toBe(false);
    });

    await test("Unknown tool returns 400 error", async () => {
      const res = await fetch(`${dashboardUrl}/api/tools/test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toolId: "unknown_tool", inputs: {} }),
      });
      expect(res.status).toBe(400);
    });
  } else {
    console.log("  \x1b[33m(Dashboard not available - skipping tool execution tests)\x1b[0m");
    console.log("  Start the dashboard with: cd apps/web && npm run dev");
  }

  // Summary
  console.log("\n\x1b[1m=== Test Summary ===\x1b[0m\n");

  const passed = results.filter((r) => r.status === "pass").length;
  const failed = results.filter((r) => r.status === "fail").length;

  console.log(`\x1b[32m✓ Passed: ${passed}\x1b[0m`);
  console.log(`\x1b[31m✖ Failed: ${failed}\x1b[0m`);
  console.log(`Total: ${results.length}\n`);

  if (failed > 0) {
    console.log("\x1b[1mFailed Tests:\x1b[0m");
    results
      .filter((r) => r.status === "fail")
      .forEach((r) => {
        console.log(`  - ${r.name}`);
        if (r.details) console.log(`    ${r.details}`);
      });
    console.log("");
    process.exit(1);
  }
}

runTests().catch(console.error);
