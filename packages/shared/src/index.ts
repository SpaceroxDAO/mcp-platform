/**
 * @mcp-platform/shared
 *
 * Shared types, schemas, and utilities for MCP Platform.
 * This package is used by both the MCP server and the admin dashboard.
 */

// Platform constants
export const PLATFORM_NAME = "MCP Platform";
export const PLATFORM_VERSION = "0.1.0";

// =============================================================================
// Schema exports (Zod schemas + inferred types)
// =============================================================================
export * from "./schemas/index.js";

// =============================================================================
// Type exports (additional types not from schemas)
// =============================================================================
export type {
  // OpenAI Widget types
  DisplayMode,
  Theme,
  DeviceType,
  SafeAreaInsets,
  UserAgent,
  OpenAiGlobals,
  OpenAiAPI,
  OpenAiWindow,

  // MCP Protocol types
  MCPTool,
  MCPResource,
  MCPResourceTemplate,
  MCPToolResult,

  // Utility types
  RequireKeys,
  OptionalKeys,
  DeepPartial,
  ArrayElement,
} from "./types/index.js";

// =============================================================================
// Demo data exports
// =============================================================================
export {
  // Legal Ops Demo - Data sources and contracts
  demoDataSources,
  demoContracts,
  getContractsByStatus,
  getContractById,
  getPendingContracts,
  updateContractStatus,
  type DemoContract,

  // Legal Ops Demo - Tools
  demoTools,

  // Legal Ops Demo - UI Components
  demoUIComponents,

  // Legal Ops Demo - Server Config
  demoServerConfig,

  // IT Helpdesk Demo - Data sources and tickets
  itHelpdeskDataSources,
  itTickets,
  getTicketsByStatus,
  getTicketById,
  getOpenTickets,
  getTicketsByAssignee,
  type ITTicket,

  // IT Helpdesk Demo - Tools
  itHelpdeskTools,

  // IT Helpdesk Demo - UI Components
  itHelpdeskUIComponents,

  // IT Helpdesk Demo - Server Config
  itHelpdeskServerConfig,

  // Demo Scenarios Registry
  demoScenarios,
  getDemoScenario,
  type DemoScenario,
} from "./demo-data/index.js";

// =============================================================================
// Utility exports
// =============================================================================
export {
  // Schema inference for UI component field mapping
  inferSchemaFromData,
  getValueAtPath,
  validatePath,
  pathToLabel,
  suggestDisplayType,
  formatSampleValue,
  type SchemaNode,
  type SchemaInferenceResult,
  type FieldSuggestion,
  type PathValidationResult,
  type DisplayType,
} from "./utils/schema-inference.js";
