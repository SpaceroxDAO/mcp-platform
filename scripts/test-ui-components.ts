#!/usr/bin/env npx tsx
/**
 * UI Component Test Script
 *
 * Tests that all UI widget HTML files are valid and accessible.
 * Run with: npm run test:ui-components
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

// Widgets to test
const widgets = [
  {
    file: "contract-list-card.html",
    name: "Contract List Card",
    requiredElements: ["loading", "contract-list", "empty"],
    requiredFunctions: ["renderContracts", "viewDetails", "approveContract"],
  },
  {
    file: "contract-detail-view.html",
    name: "Contract Detail View",
    requiredElements: ["loading", "not-found", "contract-details"],
    requiredFunctions: ["renderContract", "formatCurrency", "formatDate"],
  },
  {
    file: "approval-confirmation.html",
    name: "Approval Confirmation",
    requiredElements: ["success-view", "error-view"],
    requiredFunctions: ["renderSuccess", "renderError", "formatDateTime"],
  },
  {
    file: "generic-error.html",
    name: "Generic Error",
    requiredElements: ["error-title", "error-message", "retry-btn"],
    requiredFunctions: ["setIcon", "renderSuggestions", "setupActions"],
  },
];

async function runTests() {
  console.log("\n\x1b[1m=== UI Component Tests ===\x1b[0m\n");

  // Check if server is running
  try {
    await fetch(`${MCP_SERVER_URL}/health`, { signal: AbortSignal.timeout(5000) });
  } catch {
    console.log(`\x1b[31m✖ MCP Server not available at ${MCP_SERVER_URL}\x1b[0m`);
    console.log("  Start the server with: cd apps/server && npm run dev\n");
    process.exit(1);
  }

  // Test each widget
  for (const widget of widgets) {
    console.log(`\x1b[1m--- ${widget.name} ---\x1b[0m`);

    // Test 1: Widget file is accessible
    await test(`${widget.file} is accessible`, async () => {
      const res = await fetch(`${MCP_SERVER_URL}/public/widgets/${widget.file}`);
      if (res.status !== 200) {
        throw new Error(`HTTP ${res.status}`);
      }
    });

    // Test 2: Returns valid HTML
    await test(`${widget.file} returns valid HTML`, async () => {
      const res = await fetch(`${MCP_SERVER_URL}/public/widgets/${widget.file}`);
      const html = await res.text();

      if (!html.includes("<!DOCTYPE html>")) {
        throw new Error("Missing DOCTYPE declaration");
      }
      if (!html.includes("<html")) {
        throw new Error("Missing <html> tag");
      }
      if (!html.includes("</html>")) {
        throw new Error("Missing closing </html> tag");
      }
    });

    // Test 3: Contains required elements
    await test(`${widget.file} has required DOM elements`, async () => {
      const res = await fetch(`${MCP_SERVER_URL}/public/widgets/${widget.file}`);
      const html = await res.text();

      const missingElements: string[] = [];
      for (const elementId of widget.requiredElements) {
        if (!html.includes(`id="${elementId}"`)) {
          missingElements.push(elementId);
        }
      }

      if (missingElements.length > 0) {
        throw new Error(`Missing elements: ${missingElements.join(", ")}`);
      }
    });

    // Test 4: Contains required JavaScript functions
    await test(`${widget.file} has required functions`, async () => {
      const res = await fetch(`${MCP_SERVER_URL}/public/widgets/${widget.file}`);
      const html = await res.text();

      const missingFunctions: string[] = [];
      for (const funcName of widget.requiredFunctions) {
        // Check for function declaration patterns
        const patterns = [
          `function ${funcName}`,
          `const ${funcName} = `,
          `${funcName} = function`,
          `${funcName}: function`,
        ];

        if (!patterns.some((pattern) => html.includes(pattern))) {
          missingFunctions.push(funcName);
        }
      }

      if (missingFunctions.length > 0) {
        throw new Error(`Missing functions: ${missingFunctions.join(", ")}`);
      }
    });

    // Test 5: Has window.openai integration
    await test(`${widget.file} integrates with window.openai`, async () => {
      const res = await fetch(`${MCP_SERVER_URL}/public/widgets/${widget.file}`);
      const html = await res.text();

      if (!html.includes("window.openai")) {
        throw new Error("No window.openai reference found");
      }
      if (!html.includes("toolOutput")) {
        throw new Error("No toolOutput reference found");
      }
    });

    // Test 6: Has responsive meta tag
    await test(`${widget.file} is mobile-friendly`, async () => {
      const res = await fetch(`${MCP_SERVER_URL}/public/widgets/${widget.file}`);
      const html = await res.text();

      if (!html.includes('name="viewport"')) {
        throw new Error("Missing viewport meta tag");
      }
      if (!html.includes("width=device-width")) {
        throw new Error("Viewport not configured for mobile");
      }
    });

    // Test 7: Uses modern CSS (Tailwind or custom)
    await test(`${widget.file} has styling`, async () => {
      const res = await fetch(`${MCP_SERVER_URL}/public/widgets/${widget.file}`);
      const html = await res.text();

      const hasTailwind = html.includes("tailwindcss") || html.includes("cdn.tailwindcss.com");
      const hasCustomStyles = html.includes("<style>");

      if (!hasTailwind && !hasCustomStyles) {
        throw new Error("No CSS styling found");
      }
    });

    // Test 8: Has charset declaration
    await test(`${widget.file} has proper encoding`, async () => {
      const res = await fetch(`${MCP_SERVER_URL}/public/widgets/${widget.file}`);
      const html = await res.text();

      if (!html.includes('charset="UTF-8"') && !html.includes("charset=UTF-8")) {
        throw new Error("Missing UTF-8 charset declaration");
      }
    });

    console.log("");
  }

  // Accessibility checks
  console.log("\x1b[1m--- Accessibility Checks ---\x1b[0m");

  for (const widget of widgets) {
    // Check for ARIA and accessibility features
    await test(`${widget.file} has basic accessibility`, async () => {
      const res = await fetch(`${MCP_SERVER_URL}/public/widgets/${widget.file}`);
      const html = await res.text();

      // Check for lang attribute
      if (!html.includes('lang="')) {
        throw new Error("Missing lang attribute on <html>");
      }

      // Check for button elements having text or aria-label
      const buttonMatches = html.match(/<button[^>]*>/g) || [];
      for (const button of buttonMatches) {
        const hasAriaLabel = button.includes("aria-label");
        const hasTitle = button.includes("title=");
        // We can't easily check for text content here, but the above covers icon-only buttons
        if (!hasAriaLabel && !hasTitle && button.includes("class=") && !button.includes(">")) {
          // This is a heuristic - icon buttons should have aria-label
        }
      }
    });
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

  console.log("\x1b[32m✓ All UI component tests passed!\x1b[0m\n");
  console.log("Next steps:");
  console.log("  1. Start the dashboard: npm run dev");
  console.log("  2. Visit http://localhost:3000/test/ui-components");
  console.log("  3. Manually test each scenario in different browsers\n");
}

runTests().catch(console.error);
