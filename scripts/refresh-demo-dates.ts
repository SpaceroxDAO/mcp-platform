#!/usr/bin/env npx tsx
/**
 * Refresh Demo Data Dates
 *
 * This script refreshes all demo data dates to be relative to the current time.
 * Run this before any demo to ensure dates look fresh and realistic.
 *
 * Usage:
 *   npm run refresh-demo-data
 *   npx tsx scripts/refresh-demo-dates.ts
 *   npx tsx scripts/refresh-demo-dates.ts --scenario=fire-drill
 */

// Use relative path to avoid package resolution issues with tsx
import {
  refreshContractDates,
  refreshTicketDates,
  demoContracts,
  itTickets,
  availableScenarios,
  getScenarioConfig,
  type DemoScenarioType,
} from "../packages/shared/src/demo-data/index.js";

console.log("=".repeat(60));
console.log("  Demo Data Date Refresh Script");
console.log("=".repeat(60));
console.log("");

const now = new Date();
console.log(`Current time: ${now.toLocaleString()}`);
console.log("");

// Refresh contract dates
console.log("Refreshing Legal Ops contract dates...");
refreshContractDates();
console.log(`  - ${demoContracts.length} contracts updated`);

// Show sample of updated dates
console.log("\n  Sample contract dates:");
demoContracts.slice(0, 3).forEach((contract) => {
  console.log(`    - ${contract.title}`);
  console.log(`      Created: ${new Date(contract.createdAt).toLocaleString()}`);
  console.log(`      Expires: ${new Date(contract.expiresAt).toLocaleString()}`);
});

// Refresh ticket dates
console.log("\nRefreshing IT Helpdesk ticket dates...");
refreshTicketDates();
console.log(`  - ${itTickets.length} tickets updated`);

// Show sample of updated dates
console.log("\n  Sample ticket dates:");
itTickets.slice(0, 3).forEach((ticket) => {
  console.log(`    - ${ticket.title.substring(0, 50)}...`);
  console.log(`      Created: ${new Date(ticket.createdAt).toLocaleString()}`);
  if (ticket.slaDeadline) {
    console.log(`      SLA: ${new Date(ticket.slaDeadline).toLocaleString()}`);
  }
});

console.log("");
console.log("=".repeat(60));
console.log("  Demo data refreshed successfully!");
console.log("");
console.log("  Note: Since dates are generated dynamically at runtime,");
console.log("  you only need to restart the server for changes to take effect.");
console.log("  The dates are always relative to 'now' when the module loads.");
console.log("");
console.log("  Available demo scenarios:");
availableScenarios.forEach((s) => {
  console.log(`    - ${s.type}: ${s.description}`);
});
console.log("");
console.log("  To use a specific scenario, import getScenarioConfig():");
console.log("    const config = getScenarioConfig('fire-drill');");
console.log("=".repeat(60));
console.log("");
