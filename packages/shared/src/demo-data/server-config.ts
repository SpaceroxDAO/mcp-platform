/**
 * Demo Server Configuration for Legal Ops use case
 */
import type { ServerConfig } from "../schemas/index.js";

export const demoServerConfig: ServerConfig = {
  id: "legal-ops-demo-server",
  name: "Legal Ops Demo Server",
  description:
    "Demo MCP server showcasing contract management tools and UI components",

  customer: {
    id: "demo-customer-001",
    organizationName: "Demo Legal Corp",
    contactEmail: "demo@legalcorp.example.com",
    tier: "professional",
    active: true,
  },

  branding: {
    displayName: "Legal Ops Assistant",
    description:
      "AI-powered contract management and legal operations assistant",
    primaryColor: "#2563eb",
  },

  endpoint: {
    baseUrl: "http://localhost:8000",
    ssePath: "/mcp",
    messagePath: "/mcp/messages",
    healthPath: "/health",
    corsEnabled: true,
    corsOrigins: [],
  },

  rateLimit: {
    enabled: true,
    requestsPerMinute: 60,
    maxConcurrentSessions: 100,
    sessionTimeoutMinutes: 30,
  },

  logging: {
    level: "info",
    logToolInvocations: true,
    logToolResults: false,
    logSessionEvents: true,
    retentionDays: 30,
  },

  tools: [
    {
      toolId: "get_pending_contracts",
      enabled: true,
    },
    {
      toolId: "get_contract_details",
      enabled: true,
    },
    {
      toolId: "approve_contract",
      enabled: true,
    },
  ],

  uiComponents: [
    {
      componentId: "contract-list-card",
      enabled: true,
    },
    {
      componentId: "contract-detail-view",
      enabled: true,
    },
  ],

  dataSources: [
    {
      dataSourceId: "legal-ops-demo",
      enabled: true,
      alias: "contracts",
    },
  ],

  mcpVersion: "1.0",
  version: "0.1.0",
  enabled: true,
  environment: "development",

  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};
