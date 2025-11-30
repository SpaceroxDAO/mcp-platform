#!/usr/bin/env npx tsx

/**
 * Navigation Test Script
 *
 * Tests all routes in the MCP Platform to ensure they return 200 OK.
 * Run with: npm run test:navigation
 *
 * Prerequisites:
 * - Both servers must be running (npm run dev)
 * - Dashboard on port 3000
 * - MCP Server on port 8787
 */

const DASHBOARD_URL = process.env.DASHBOARD_URL || "http://localhost:3000";
const SERVER_URL = process.env.SERVER_URL || "http://localhost:8787";

// Demo server IDs from the demo data
const DEMO_SERVER_IDS = ["legal-ops-server", "it-helpdesk-server"];
const DEMO_TOOL_IDS = ["get_pending_contracts", "get_open_tickets"];
const DEMO_COMPONENT_IDS = ["contract-list-card", "ticket-list-card"];

interface RouteTest {
  name: string;
  url: string;
  expectedStatus?: number;
  requiresServer?: boolean;
}

// Dashboard Routes
const dashboardRoutes: RouteTest[] = [
  // Main pages
  { name: "Dashboard Home", url: "/" },
  { name: "Servers List", url: "/servers" },
  { name: "Demo Guide", url: "/demo" },

  // Server-specific pages
  ...DEMO_SERVER_IDS.flatMap((serverId) => [
    { name: `Server Detail: ${serverId}`, url: `/servers/${serverId}` },
    { name: `Server Tools: ${serverId}`, url: `/servers/${serverId}/tools` },
    { name: `Server UI Components: ${serverId}`, url: `/servers/${serverId}/ui-components` },
    { name: `Server Test Harness: ${serverId}`, url: `/servers/${serverId}/test` },
    { name: `Server Connect: ${serverId}`, url: `/servers/${serverId}/connect` },
  ]),

  // Tool editor pages
  ...DEMO_SERVER_IDS.flatMap((serverId, i) => [
    { name: `Tool Editor: ${DEMO_TOOL_IDS[i]}`, url: `/servers/${serverId}/tools/${DEMO_TOOL_IDS[i]}` },
  ]),

  // UI Component editor pages
  ...DEMO_SERVER_IDS.flatMap((serverId, i) => [
    { name: `Component Editor: ${DEMO_COMPONENT_IDS[i]}`, url: `/servers/${serverId}/ui-components/${DEMO_COMPONENT_IDS[i]}` },
  ]),
];

// MCP Server Routes
const serverRoutes: RouteTest[] = [
  { name: "Server Root", url: "/", requiresServer: true },
  { name: "Health Check", url: "/health", requiresServer: true },
  { name: "Admin Config", url: "/admin/config", requiresServer: true },
];

// API Routes (Dashboard)
const apiRoutes: RouteTest[] = [
  // These are POST endpoints, we just verify they exist (will return method not allowed or similar)
  // For now we skip these since they require POST with body
];

async function testRoute(route: RouteTest): Promise<{ success: boolean; status: number; error?: string }> {
  const baseUrl = route.requiresServer ? SERVER_URL : DASHBOARD_URL;
  const fullUrl = `${baseUrl}${route.url}`;

  try {
    const response = await fetch(fullUrl, {
      method: "GET",
      redirect: "follow",
    });

    const expectedStatus = route.expectedStatus || 200;
    const success = response.status === expectedStatus;

    return {
      success,
      status: response.status,
      error: success ? undefined : `Expected ${expectedStatus}, got ${response.status}`,
    };
  } catch (error) {
    return {
      success: false,
      status: 0,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

async function main() {
  console.log("╔════════════════════════════════════════════════════════════════╗");
  console.log("║           MCP Platform Navigation Test                          ║");
  console.log("╚════════════════════════════════════════════════════════════════╝");
  console.log();

  // Check if servers are running
  console.log("Checking server availability...\n");

  const dashboardCheck = await testRoute({ name: "Dashboard", url: "/" });
  const serverCheck = await testRoute({ name: "MCP Server", url: "/health", requiresServer: true });

  if (!dashboardCheck.success) {
    console.log("❌ Dashboard is not running at", DASHBOARD_URL);
    console.log("   Please start with: npm run dev\n");
  } else {
    console.log("✅ Dashboard is running at", DASHBOARD_URL);
  }

  if (!serverCheck.success) {
    console.log("❌ MCP Server is not running at", SERVER_URL);
    console.log("   Please start with: npm run dev\n");
  } else {
    console.log("✅ MCP Server is running at", SERVER_URL);
  }

  if (!dashboardCheck.success || !serverCheck.success) {
    console.log("\n⚠️  Some servers are not running. Results may be incomplete.\n");
  }

  console.log("\n" + "─".repeat(60) + "\n");

  // Test all routes
  const allRoutes = [...dashboardRoutes, ...serverRoutes];
  const results: { route: RouteTest; result: Awaited<ReturnType<typeof testRoute>> }[] = [];

  let passed = 0;
  let failed = 0;

  console.log("Testing routes...\n");

  for (const route of allRoutes) {
    const result = await testRoute(route);
    results.push({ route, result });

    const icon = result.success ? "✅" : "❌";
    const status = result.status > 0 ? `[${result.status}]` : "[ERR]";

    console.log(`${icon} ${status.padEnd(6)} ${route.name}`);

    if (result.error) {
      console.log(`         └─ ${result.error}`);
    }

    if (result.success) {
      passed++;
    } else {
      failed++;
    }
  }

  console.log("\n" + "─".repeat(60) + "\n");

  // Summary
  console.log("Summary:");
  console.log(`  ✅ Passed: ${passed}`);
  console.log(`  ❌ Failed: ${failed}`);
  console.log(`  Total: ${allRoutes.length}`);
  console.log();

  if (failed > 0) {
    console.log("Failed routes:");
    results
      .filter((r) => !r.result.success)
      .forEach((r) => {
        console.log(`  - ${r.route.name}: ${r.result.error}`);
      });
    console.log();
  }

  // Exit with error code if any tests failed
  process.exit(failed > 0 ? 1 : 0);
}

main();
