/**
 * Demo Data exports for MCP Platform
 *
 * This module exports sample data for multiple demo use cases:
 * - Legal Ops: Contract management and approval workflows
 * - IT Helpdesk: Support ticket management and resolution
 */

// =============================================================================
// Legal Ops Demo (Original)
// =============================================================================

// Date utilities
export * from "./date-utils.js";

// Demo Scenarios (for different demo presentations)
export {
  type DemoScenarioType,
  type ScenarioConfig,
  getScenarioConfig,
  availableScenarios,
  generateBusyDayScenario,
  generateUnderControlScenario,
  generateFireDrillScenario,
} from "./demo-scenarios.js";

// Data sources
export {
  demoDataSources,
  demoContracts,
  generateDemoContracts,
  refreshContractDates,
  getContractsByStatus,
  getContractById,
  getPendingContracts,
  updateContractStatus,
  type DemoContract,
} from "./data-sources.js";

// Tools
export { demoTools } from "./tools.js";

// UI Components
export { demoUIComponents } from "./ui-components.js";

// Server Config
export { demoServerConfig } from "./server-config.js";

// =============================================================================
// IT Helpdesk Demo
// =============================================================================

export {
  // Data sources and tickets
  itHelpdeskDataSources,
  itTickets,
  generateITTickets,
  refreshTicketDates,
  getTicketsByStatus,
  getTicketById,
  getOpenTickets,
  getTicketsByAssignee,
  type ITTicket,

  // Tools
  itHelpdeskTools,

  // UI Components
  itHelpdeskUIComponents,

  // Server Config
  itHelpdeskServerConfig,
} from "./it-helpdesk/index.js";

// =============================================================================
// Demo Scenarios Registry
// =============================================================================

import { demoServerConfig } from "./server-config.js";
import { demoTools } from "./tools.js";
import { demoUIComponents } from "./ui-components.js";
import { demoDataSources } from "./data-sources.js";
import { itHelpdeskServerConfig } from "./it-helpdesk/server-config.js";
import { itHelpdeskTools } from "./it-helpdesk/tools.js";
import { itHelpdeskUIComponents } from "./it-helpdesk/ui-components.js";
import { itHelpdeskDataSources } from "./it-helpdesk/data-sources.js";

export interface DemoScenario {
  id: string;
  name: string;
  description: string;
  icon: string;
  primaryColor: string;
  serverConfig: typeof demoServerConfig;
  tools: typeof demoTools;
  uiComponents: typeof demoUIComponents;
  dataSources: typeof demoDataSources;
}

export const demoScenarios: DemoScenario[] = [
  {
    id: "legal-ops",
    name: "Legal Ops",
    description: "Contract management and approval workflows",
    icon: "Scale",
    primaryColor: "#2563eb",
    serverConfig: demoServerConfig,
    tools: demoTools,
    uiComponents: demoUIComponents,
    dataSources: demoDataSources,
  },
  {
    id: "it-helpdesk",
    name: "IT Helpdesk",
    description: "Support ticket management and resolution",
    icon: "Headphones",
    primaryColor: "#7c3aed",
    serverConfig: itHelpdeskServerConfig,
    tools: itHelpdeskTools,
    uiComponents: itHelpdeskUIComponents,
    dataSources: itHelpdeskDataSources,
  },
];

export function getDemoScenario(id: string): DemoScenario | undefined {
  return demoScenarios.find((s) => s.id === id);
}
