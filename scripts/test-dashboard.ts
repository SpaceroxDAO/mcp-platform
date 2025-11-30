#!/usr/bin/env npx tsx
/**
 * Dashboard Functional Test Script
 *
 * Tests all dashboard pages and API endpoints.
 * Run with: npm run test:dashboard
 *
 * Prerequisites: Dashboard running on localhost:3000
 */

const DASHBOARD_URL = process.env.TEST_BASE_URL || "http://localhost:3000";
const MCP_SERVER_URL = process.env.MCP_SERVER_URL || "http://localhost:8787";

interface TestResult {
  name: string;
  category: string;
  status: "pass" | "fail" | "skip";
  details?: string;
  duration: number;
}

const results: TestResult[] = [];

async function test(
  category: string,
  name: string,
  fn: () => Promise<void>
): Promise<void> {
  const start = Date.now();
  try {
    await fn();
    results.push({ category, name, status: "pass", duration: Date.now() - start });
    console.log(`  \x1b[32m✓\x1b[0m ${name} \x1b[90m(${Date.now() - start}ms)\x1b[0m`);
  } catch (error) {
    const details = error instanceof Error ? error.message : String(error);
    results.push({ category, name, status: "fail", details, duration: Date.now() - start });
    console.log(`  \x1b[31m✖\x1b[0m ${name}`);
    console.log(`    \x1b[31m└─ ${details}\x1b[0m`);
  }
}

async function fetchPage(path: string): Promise<{ status: number; html: string }> {
  const res = await fetch(`${DASHBOARD_URL}${path}`, {
    signal: AbortSignal.timeout(10000),
    headers: { Accept: "text/html" },
  });
  const html = await res.text();
  return { status: res.status, html };
}

async function checkServiceHealth(url: string, name: string): Promise<boolean> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    return res.ok;
  } catch {
    console.log(`\x1b[33m⚠ ${name} not available at ${url}\x1b[0m`);
    return false;
  }
}

async function runTests() {
  console.log("\n\x1b[1m=== Dashboard Functional Tests ===\x1b[0m\n");

  // Check services
  console.log("Checking services...\n");
  const dashboardUp = await checkServiceHealth(DASHBOARD_URL, "Dashboard");
  const mcpServerUp = await checkServiceHealth(`${MCP_SERVER_URL}/health`, "MCP Server");

  if (!dashboardUp) {
    console.log("\x1b[31m✖ Dashboard not available. Start with: npm run dev\x1b[0m\n");
    process.exit(1);
  }

  // =====================
  // Dashboard Home Tests
  // =====================
  console.log("\x1b[1m--- Dashboard Home ---\x1b[0m");

  await test("Dashboard Home", "Page loads successfully", async () => {
    const { status } = await fetchPage("/");
    if (status !== 200) throw new Error(`HTTP ${status}`);
  });

  await test("Dashboard Home", "Contains dashboard content", async () => {
    const { html } = await fetchPage("/");
    if (!html.includes("Dashboard")) {
      throw new Error("Missing Dashboard title");
    }
  });

  // =====================
  // Servers Page Tests
  // =====================
  console.log("\n\x1b[1m--- Servers Page ---\x1b[0m");

  await test("Servers", "Page loads successfully", async () => {
    const { status } = await fetchPage("/servers");
    if (status !== 200) throw new Error(`HTTP ${status}`);
  });

  await test("Servers", "Contains servers content", async () => {
    const { html } = await fetchPage("/servers");
    if (!html.includes("Servers") && !html.includes("server")) {
      throw new Error("Missing Servers content");
    }
  });

  // =====================
  // Server Detail Tests
  // =====================
  console.log("\n\x1b[1m--- Server Detail (Legal Ops) ---\x1b[0m");

  await test("Server Detail", "Page loads for legal-ops-server", async () => {
    const { status } = await fetchPage("/servers/legal-ops-server");
    if (status !== 200) throw new Error(`HTTP ${status}`);
  });

  await test("Server Detail", "Contains server configuration content", async () => {
    const { html } = await fetchPage("/servers/legal-ops-server");
    if (!html.includes("Legal") && !html.includes("Server")) {
      throw new Error("Missing server detail content");
    }
  });

  // =====================
  // Tools Page Tests
  // =====================
  console.log("\n\x1b[1m--- Tools Page ---\x1b[0m");

  await test("Tools", "Page loads for legal-ops-server", async () => {
    const { status } = await fetchPage("/servers/legal-ops-server/tools");
    if (status !== 200) throw new Error(`HTTP ${status}`);
  });

  await test("Tools", "Tool detail page loads", async () => {
    const { status } = await fetchPage("/servers/legal-ops-server/tools/get_pending_contracts");
    if (status !== 200) throw new Error(`HTTP ${status}`);
  });

  // =====================
  // UI Components Tests
  // =====================
  console.log("\n\x1b[1m--- UI Components Page ---\x1b[0m");

  await test("UI Components", "Page loads for legal-ops-server", async () => {
    const { status } = await fetchPage("/servers/legal-ops-server/ui-components");
    if (status !== 200) throw new Error(`HTTP ${status}`);
  });

  await test("UI Components", "Component detail page loads", async () => {
    const { status } = await fetchPage("/servers/legal-ops-server/ui-components/contract-list-card");
    if (status !== 200) throw new Error(`HTTP ${status}`);
  });

  // =====================
  // Connect Page Tests
  // =====================
  console.log("\n\x1b[1m--- Connect Page ---\x1b[0m");

  await test("Connect", "Page loads for legal-ops-server", async () => {
    const { status } = await fetchPage("/servers/legal-ops-server/connect");
    if (status !== 200) throw new Error(`HTTP ${status}`);
  });

  await test("Connect", "Contains connection instructions", async () => {
    const { html } = await fetchPage("/servers/legal-ops-server/connect");
    if (!html.includes("Connect") && !html.includes("MCP") && !html.includes("ChatGPT")) {
      throw new Error("Missing connection instructions");
    }
  });

  // =====================
  // Test Harness Tests
  // =====================
  console.log("\n\x1b[1m--- Test Harness ---\x1b[0m");

  await test("Test Harness", "Page loads for legal-ops-server", async () => {
    const { status } = await fetchPage("/servers/legal-ops-server/test");
    if (status !== 200) throw new Error(`HTTP ${status}`);
  });

  // =====================
  // Demo Page Tests
  // =====================
  console.log("\n\x1b[1m--- Demo Page ---\x1b[0m");

  await test("Demo", "Page loads successfully", async () => {
    const { status } = await fetchPage("/demo");
    if (status !== 200) throw new Error(`HTTP ${status}`);
  });

  // =====================
  // UI Component Tester Tests
  // =====================
  console.log("\n\x1b[1m--- UI Component Tester ---\x1b[0m");

  await test("UI Tester", "Page loads successfully", async () => {
    const { status } = await fetchPage("/test/ui-components");
    if (status !== 200) throw new Error(`HTTP ${status}`);
  });

  // =====================
  // API Endpoint Tests
  // =====================
  console.log("\n\x1b[1m--- Dashboard API Endpoints ---\x1b[0m");

  await test("API", "Tool test endpoint works", async () => {
    const res = await fetch(`${DASHBOARD_URL}/api/tools/test`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toolId: "get_pending_contracts", inputs: {} }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data.success) throw new Error("Tool test failed");
  });

  await test("API", "UI component preview endpoint works", async () => {
    const res = await fetch(`${DASHBOARD_URL}/api/ui-components/preview`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        templateType: "approval-card",
        config: {
          fields: [{ id: "test", label: "Test", path: "data.test", format: "text" }],
          actions: [],
          styles: {},
        },
        data: { data: { test: "value" } },
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
  });

  await test("API", "Server deploy status endpoint works", async () => {
    const res = await fetch(`${DASHBOARD_URL}/api/servers/legal-ops-server/deploy`, {
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data.serverId) throw new Error("Missing serverId in response");
  });

  // =====================
  // Navigation Tests
  // =====================
  console.log("\n\x1b[1m--- Navigation Consistency ---\x1b[0m");

  const pages = [
    "/",
    "/servers",
    "/servers/legal-ops-server",
    "/servers/legal-ops-server/tools",
    "/servers/legal-ops-server/ui-components",
    "/servers/legal-ops-server/connect",
    "/servers/legal-ops-server/test",
    "/demo",
    "/test/ui-components",
  ];

  for (const page of pages) {
    await test("Navigation", `${page} is accessible`, async () => {
      const { status } = await fetchPage(page);
      if (status !== 200) throw new Error(`HTTP ${status}`);
    });
  }

  // =====================
  // 404 Handling Tests
  // =====================
  console.log("\n\x1b[1m--- Error Handling ---\x1b[0m");

  await test("Errors", "Invalid server returns 404 or error page", async () => {
    const { status, html } = await fetchPage("/servers/nonexistent-server-xyz");
    // Accept either 404 or a graceful error in the HTML
    if (status === 404 || html.includes("not found") || html.includes("Not Found") || html.includes("error")) {
      return; // Pass
    }
    // Some frameworks return 200 with error content
    if (status === 200 && (html.includes("404") || html.includes("Error"))) {
      return; // Pass
    }
    throw new Error(`Expected error handling, got HTTP ${status}`);
  });

  // =====================
  // Summary
  // =====================
  console.log("\n\x1b[1m=== Test Summary ===\x1b[0m\n");

  const passed = results.filter((r) => r.status === "pass").length;
  const failed = results.filter((r) => r.status === "fail").length;

  // Group by category
  const categories = [...new Set(results.map((r) => r.category))];
  for (const category of categories) {
    const categoryResults = results.filter((r) => r.category === category);
    const categoryPassed = categoryResults.filter((r) => r.status === "pass").length;
    console.log(`${category}: ${categoryPassed}/${categoryResults.length} passed`);
  }

  console.log("");
  console.log(`\x1b[32m✓ Passed: ${passed}\x1b[0m`);
  console.log(`\x1b[31m✖ Failed: ${failed}\x1b[0m`);
  console.log(`Total: ${results.length}\n`);

  if (failed > 0) {
    console.log("\x1b[1mFailed Tests:\x1b[0m");
    results
      .filter((r) => r.status === "fail")
      .forEach((r) => {
        console.log(`  - [${r.category}] ${r.name}`);
        if (r.details) console.log(`    ${r.details}`);
      });
    console.log("");
    process.exit(1);
  }

  console.log("\x1b[32m✓ All dashboard tests passed!\x1b[0m\n");
}

runTests().catch(console.error);
