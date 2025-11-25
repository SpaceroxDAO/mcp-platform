/**
 * IT Helpdesk Demo Server Configuration
 */
import type { ServerConfig } from "../../schemas/index.js";

export const itHelpdeskServerConfig: ServerConfig = {
  id: "it-helpdesk-demo-server",
  name: "IT Helpdesk Demo Server",
  description:
    "Demo MCP server showcasing IT support ticket management tools and UI components",

  customer: {
    id: "demo-customer-002",
    organizationName: "Demo Tech Corp",
    contactEmail: "demo@techcorp.example.com",
    tier: "professional",
    active: true,
  },

  branding: {
    displayName: "IT Support Assistant",
    description:
      "AI-powered IT helpdesk and support ticket management assistant",
    primaryColor: "#7c3aed",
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
      toolId: "get_open_tickets",
      enabled: true,
    },
    {
      toolId: "get_ticket_details",
      enabled: true,
    },
    {
      toolId: "update_ticket_status",
      enabled: true,
    },
    {
      toolId: "assign_ticket",
      enabled: true,
    },
  ],

  uiComponents: [
    {
      componentId: "ticket-list-card",
      enabled: true,
    },
    {
      componentId: "ticket-detail-view",
      enabled: true,
    },
    {
      componentId: "ticket-update-form",
      enabled: true,
    },
  ],

  dataSources: [
    {
      dataSourceId: "it-helpdesk-demo",
      enabled: true,
      alias: "tickets",
    },
  ],

  mcpVersion: "1.0",
  version: "0.1.0",
  enabled: true,
  environment: "development",

  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};
