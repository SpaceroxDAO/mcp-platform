/**
 * API Layer for Demo Data
 *
 * This provides a simple abstraction over the shared demo data.
 * In production, this would be replaced with actual API calls.
 */

import {
  demoServerConfig,
  demoTools,
  demoUIComponents,
  demoDataSources,
  demoContracts,
  itHelpdeskServerConfig,
  itHelpdeskTools,
  itHelpdeskUIComponents,
  itHelpdeskDataSources,
  itTickets,
  demoScenarios,
  type ServerConfig,
  type Tool,
  type UIComponent,
  type DataSource,
  type DemoScenario,
} from "@mcp-platform/shared";

// Simulated server status
export interface ServerStatus {
  id: string;
  name: string;
  endpoint: string;
  status: "online" | "offline" | "degraded";
  toolCount: number;
  uiComponentCount: number;
  lastPing: string;
  uptime: string;
}

// Activity log entry
export interface ActivityLogEntry {
  id: string;
  type: "tool_call" | "server_update" | "config_change" | "error";
  message: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

// Dashboard stats
export interface DashboardStats {
  totalTools: number;
  totalUIComponents: number;
  totalDataSources: number;
  apiCallsToday: number;
  activeServers: number;
}

/**
 * Get the demo server configuration
 */
export async function getServerConfig(): Promise<ServerConfig> {
  // Simulate API delay
  await delay(100);
  return demoServerConfig;
}

/**
 * Get all servers - both Legal Ops and IT Helpdesk demos
 */
export async function getServers(): Promise<ServerStatus[]> {
  await delay(100);
  return [
    {
      id: "legal-ops-server",
      name: demoServerConfig.branding?.displayName || "Legal Ops Assistant",
      endpoint: "http://localhost:8787/mcp",
      status: "online",
      toolCount: demoTools.length,
      uiComponentCount: demoUIComponents.length,
      lastPing: new Date().toISOString(),
      uptime: "99.9%",
    },
    {
      id: "it-helpdesk-server",
      name: itHelpdeskServerConfig.branding?.displayName || "IT Support Assistant",
      endpoint: "http://localhost:8788/mcp",
      status: "online",
      toolCount: itHelpdeskTools.length,
      uiComponentCount: itHelpdeskUIComponents.length,
      lastPing: new Date().toISOString(),
      uptime: "99.7%",
    },
  ];
}

/**
 * Get a specific server by ID
 */
export async function getServer(id: string): Promise<ServerStatus | null> {
  const servers = await getServers();
  return servers.find((s) => s.id === id) || null;
}

/**
 * Get tools - optionally filtered by server
 */
export async function getTools(serverId?: string): Promise<Tool[]> {
  await delay(100);
  if (serverId === "it-helpdesk-server") {
    return itHelpdeskTools;
  }
  if (serverId === "legal-ops-server") {
    return demoTools;
  }
  // Return all tools combined
  return [...demoTools, ...itHelpdeskTools];
}

/**
 * Get a specific tool by ID
 */
export async function getTool(id: string): Promise<Tool | null> {
  const allTools = [...demoTools, ...itHelpdeskTools];
  return allTools.find((t) => t.id === id) || null;
}

/**
 * Get UI components - optionally filtered by server
 */
export async function getUIComponents(serverId?: string): Promise<UIComponent[]> {
  await delay(100);
  if (serverId === "it-helpdesk-server") {
    return itHelpdeskUIComponents;
  }
  if (serverId === "legal-ops-server") {
    return demoUIComponents;
  }
  // Return all components combined
  return [...demoUIComponents, ...itHelpdeskUIComponents];
}

/**
 * Get a specific UI component by ID
 */
export async function getUIComponent(id: string): Promise<UIComponent | null> {
  const allComponents = [...demoUIComponents, ...itHelpdeskUIComponents];
  return allComponents.find((c) => c.id === id) || null;
}

/**
 * Get data sources - optionally filtered by server
 */
export async function getDataSources(serverId?: string): Promise<DataSource[]> {
  await delay(100);
  if (serverId === "it-helpdesk-server") {
    return itHelpdeskDataSources;
  }
  if (serverId === "legal-ops-server") {
    return demoDataSources;
  }
  // Return all data sources combined
  return [...demoDataSources, ...itHelpdeskDataSources];
}

/**
 * Get a specific data source by ID
 */
export async function getDataSource(id: string): Promise<DataSource | null> {
  const allSources = [...demoDataSources, ...itHelpdeskDataSources];
  return allSources.find((s) => s.id === id) || null;
}

/**
 * Get dashboard stats
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  await delay(100);
  const allTools = [...demoTools, ...itHelpdeskTools];
  const allUIComponents = [...demoUIComponents, ...itHelpdeskUIComponents];
  const allDataSources = [...demoDataSources, ...itHelpdeskDataSources];

  return {
    totalTools: allTools.length,
    totalUIComponents: allUIComponents.length,
    totalDataSources: allDataSources.length,
    apiCallsToday: 0, // Not tracked in demo mode
    activeServers: 2, // Legal Ops + IT Helpdesk
  };
}

/**
 * Get recent activity log
 */
export async function getActivityLog(): Promise<ActivityLogEntry[]> {
  await delay(100);
  const now = new Date();
  return [
    {
      id: "1",
      type: "tool_call",
      message: "get_pending_contracts called successfully",
      timestamp: new Date(now.getTime() - 5 * 60000).toISOString(),
      metadata: { toolId: "get_pending_contracts", duration: "245ms" },
    },
    {
      id: "2",
      type: "tool_call",
      message: "get_contract_details called for contract-001",
      timestamp: new Date(now.getTime() - 12 * 60000).toISOString(),
      metadata: { toolId: "get_contract_details", contractId: "contract-001" },
    },
    {
      id: "3",
      type: "server_update",
      message: "Server health check passed",
      timestamp: new Date(now.getTime() - 30 * 60000).toISOString(),
    },
    {
      id: "4",
      type: "config_change",
      message: "UI component contract-list-card updated",
      timestamp: new Date(now.getTime() - 2 * 3600000).toISOString(),
      metadata: { componentId: "contract-list-card", field: "styling" },
    },
    {
      id: "5",
      type: "tool_call",
      message: "approve_contract called for contract-003",
      timestamp: new Date(now.getTime() - 4 * 3600000).toISOString(),
      metadata: { toolId: "approve_contract", contractId: "contract-003" },
    },
  ];
}

/**
 * Get demo contracts (for testing)
 */
export async function getContracts() {
  await delay(100);
  return demoContracts;
}

/**
 * Get tools for a specific server
 */
export async function getToolsForServer(serverId: string): Promise<Tool[]> {
  return getTools(serverId);
}

/**
 * Get UI components for a specific server
 */
export async function getUIComponentsForServer(serverId: string): Promise<UIComponent[]> {
  return getUIComponents(serverId);
}

/**
 * Get demo scenarios
 */
export async function getDemoScenarios(): Promise<DemoScenario[]> {
  await delay(100);
  return demoScenarios;
}

/**
 * Deploy server configuration
 */
export async function deployServer(serverId: string): Promise<{
  success: boolean;
  message: string;
  error?: string;
}> {
  try {
    const response = await fetch(`/api/servers/${serverId}/deploy`, {
      method: "POST",
    });
    return await response.json();
  } catch (error) {
    return {
      success: false,
      message: "Failed to deploy",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Get deployment status for a server
 */
export async function getDeploymentStatus(serverId: string): Promise<{
  status: "online" | "offline" | "error";
  health?: {
    activeSessions: number;
    toolCount: number;
    uiComponentCount: number;
  };
  error?: string;
}> {
  try {
    const response = await fetch(`/api/servers/${serverId}/deploy`);
    const data = await response.json();
    return {
      status: data.status,
      health: data.health,
      error: data.error,
    };
  } catch (error) {
    return {
      status: "error",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// Helper function to simulate API delay
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
