#!/usr/bin/env npx tsx
/**
 * API Test Script
 *
 * Tests all API endpoints in both the web app and MCP server.
 * Run with: npm run test:api
 *
 * Prerequisites:
 * - npm run dev (both servers running)
 *
 * Environment variables:
 * - TEST_BASE_URL: Dashboard URL (default: http://localhost:3000)
 * - MCP_SERVER_URL: MCP server URL (default: http://localhost:8787)
 */

const TEST_BASE_URL = process.env.TEST_BASE_URL || "http://localhost:3000";
const MCP_SERVER_URL = process.env.MCP_SERVER_URL || "http://localhost:8787";

interface TestResult {
  name: string;
  endpoint: string;
  method: string;
  status: "pass" | "fail" | "skip";
  statusCode?: number;
  error?: string;
  duration: number;
}

const results: TestResult[] = [];

async function testEndpoint(
  name: string,
  url: string,
  options: RequestInit = {},
  expectedStatus: number = 200,
  validator?: (data: unknown) => boolean
): Promise<TestResult> {
  const method = options.method || "GET";
  const start = Date.now();

  try {
    const response = await fetch(url, {
      ...options,
      signal: AbortSignal.timeout(10000),
    });
    const duration = Date.now() - start;

    if (response.status !== expectedStatus) {
      return {
        name,
        endpoint: url,
        method,
        status: "fail",
        statusCode: response.status,
        error: `Expected ${expectedStatus}, got ${response.status}`,
        duration,
      };
    }

    if (validator) {
      try {
        const data = await response.json();
        if (!validator(data)) {
          return {
            name,
            endpoint: url,
            method,
            status: "fail",
            statusCode: response.status,
            error: "Validation failed",
            duration,
          };
        }
      } catch {
        // If no JSON but validation required, fail
        return {
          name,
          endpoint: url,
          method,
          status: "fail",
          statusCode: response.status,
          error: "Could not parse JSON for validation",
          duration,
        };
      }
    }

    return {
      name,
      endpoint: url,
      method,
      status: "pass",
      statusCode: response.status,
      duration,
    };
  } catch (error) {
    const duration = Date.now() - start;
    return {
      name,
      endpoint: url,
      method,
      status: "fail",
      error: error instanceof Error ? error.message : "Unknown error",
      duration,
    };
  }
}

async function checkServiceHealth(url: string, name: string): Promise<boolean> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    return response.ok;
  } catch {
    console.log(`\x1b[33m⚠ ${name} not available at ${url}\x1b[0m`);
    return false;
  }
}

async function runTests() {
  console.log("\n\x1b[1m=== API Endpoint Tests ===\x1b[0m\n");

  // Check service availability
  console.log("Checking services...\n");
  const dashboardUp = await checkServiceHealth(`${TEST_BASE_URL}/`, "Dashboard");
  const mcpServerUp = await checkServiceHealth(`${MCP_SERVER_URL}/health`, "MCP Server");

  if (!dashboardUp && !mcpServerUp) {
    console.log("\x1b[31m✖ Neither service is running. Start servers with: npm run dev\x1b[0m\n");
    process.exit(1);
  }

  // Dashboard API Tests
  if (dashboardUp) {
    console.log("\x1b[1m--- Dashboard API Routes ---\x1b[0m\n");

    // Test /api/tools/test
    results.push(
      await testEndpoint(
        "POST /api/tools/test - get_pending_contracts",
        `${TEST_BASE_URL}/api/tools/test`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ toolId: "get_pending_contracts", inputs: {} }),
        },
        200,
        (data: unknown) => {
          const d = data as { success?: boolean; contracts?: unknown[] };
          return d.success === true && Array.isArray(d.contracts);
        }
      )
    );

    results.push(
      await testEndpoint(
        "POST /api/tools/test - get_contract_details",
        `${TEST_BASE_URL}/api/tools/test`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ toolId: "get_contract_details", inputs: { contractId: "contract-001" } }),
        },
        200,
        (data: unknown) => {
          const d = data as { found?: boolean };
          return d.found === true;
        }
      )
    );

    results.push(
      await testEndpoint(
        "POST /api/tools/test - unknown tool returns 400",
        `${TEST_BASE_URL}/api/tools/test`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ toolId: "unknown_tool", inputs: {} }),
        },
        400
      )
    );

    // Test /api/ui-components/preview
    results.push(
      await testEndpoint(
        "POST /api/ui-components/preview - approval-card",
        `${TEST_BASE_URL}/api/ui-components/preview`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            templateType: "approval-card",
            config: {
              fields: [{ id: "title", label: "Title", path: "data.title", format: "text" }],
              actions: [],
              styles: { primaryColor: "#3b82f6" },
            },
            data: { data: { title: "Test" } },
          }),
        },
        200
      )
    );

    // Test /api/servers/[id]/deploy
    results.push(
      await testEndpoint(
        "GET /api/servers/legal-ops-server/deploy - status check",
        `${TEST_BASE_URL}/api/servers/legal-ops-server/deploy`,
        {},
        200,
        (data: unknown) => {
          const d = data as { status?: string; serverId?: string };
          return typeof d.status === "string" && d.serverId === "legal-ops-server";
        }
      )
    );

    results.push(
      await testEndpoint(
        "POST /api/servers/nonexistent/deploy - returns 404",
        `${TEST_BASE_URL}/api/servers/nonexistent-server-id/deploy`,
        { method: "POST" },
        404
      )
    );
  } else {
    console.log("\x1b[33mSkipping Dashboard API tests (not running)\x1b[0m\n");
  }

  // MCP Server Tests
  if (mcpServerUp) {
    console.log("\n\x1b[1m--- MCP Server Routes ---\x1b[0m\n");

    results.push(
      await testEndpoint(
        "GET / - server info",
        `${MCP_SERVER_URL}/`,
        {},
        200,
        (data: unknown) => {
          const d = data as { name?: string; endpoints?: unknown };
          // Basic validation - name and endpoints are required
          return typeof d.name === "string" && d.endpoints !== undefined;
        }
      )
    );

    results.push(
      await testEndpoint(
        "GET /health - health check",
        `${MCP_SERVER_URL}/health`,
        {},
        200,
        (data: unknown) => {
          const d = data as { status?: string };
          return d.status === "healthy";
        }
      )
    );

    // Admin endpoints - may not be available in older builds
    // Check if admin endpoint exists first
    const adminCheck = await fetch(`${MCP_SERVER_URL}/admin/config`);
    if (adminCheck.status !== 404) {
      results.push(
        await testEndpoint(
          "GET /admin/config - get configuration",
          `${MCP_SERVER_URL}/admin/config`,
          {},
          200,
          (data: unknown) => {
            const d = data as { tools?: unknown[]; uiComponents?: unknown[] };
            return Array.isArray(d.tools) && Array.isArray(d.uiComponents);
          }
        )
      );

      results.push(
        await testEndpoint(
          "POST /admin/reload - reload configuration",
          `${MCP_SERVER_URL}/admin/reload`,
          { method: "POST" },
          200,
          (data: unknown) => {
            const d = data as { success?: boolean };
            return d.success === true;
          }
        )
      );
    } else {
      console.log("  \x1b[33m(Skipping admin endpoint tests - not available in current build)\x1b[0m\n");
    }

    results.push(
      await testEndpoint(
        "POST /mcp/messages - missing sessionId returns 400",
        `${MCP_SERVER_URL}/mcp/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        },
        400
      )
    );

    results.push(
      await testEndpoint(
        "POST /mcp/messages - invalid session returns 404",
        `${MCP_SERVER_URL}/mcp/messages?sessionId=invalid`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        },
        404
      )
    );

    results.push(
      await testEndpoint("GET /unknown/route - returns 404", `${MCP_SERVER_URL}/unknown/route`, {}, 404)
    );
  } else {
    console.log("\x1b[33mSkipping MCP Server tests (not running)\x1b[0m\n");
  }

  // Print results
  console.log("\n\x1b[1m=== Test Results ===\x1b[0m\n");

  const passed = results.filter((r) => r.status === "pass");
  const failed = results.filter((r) => r.status === "fail");
  const skipped = results.filter((r) => r.status === "skip");

  for (const result of results) {
    const icon = result.status === "pass" ? "\x1b[32m✓\x1b[0m" : result.status === "fail" ? "\x1b[31m✖\x1b[0m" : "\x1b[33m○\x1b[0m";
    const duration = `\x1b[90m(${result.duration}ms)\x1b[0m`;
    console.log(`${icon} ${result.name} ${duration}`);
    if (result.error) {
      console.log(`  \x1b[31m└─ ${result.error}\x1b[0m`);
    }
  }

  console.log("\n\x1b[1m--- Summary ---\x1b[0m");
  console.log(`\x1b[32m✓ Passed: ${passed.length}\x1b[0m`);
  console.log(`\x1b[31m✖ Failed: ${failed.length}\x1b[0m`);
  if (skipped.length > 0) {
    console.log(`\x1b[33m○ Skipped: ${skipped.length}\x1b[0m`);
  }
  console.log(`Total: ${results.length}\n`);

  // Exit with error code if any tests failed
  process.exit(failed.length > 0 ? 1 : 0);
}

// Run tests
runTests().catch(console.error);
