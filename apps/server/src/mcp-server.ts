/**
 * MCP Server Setup
 *
 * Initializes the MCP server with tools and resources.
 * This is the core MCP protocol handler.
 */
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListResourceTemplatesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import {
  PLATFORM_NAME,
  PLATFORM_VERSION,
} from "@mcp-platform/shared";
import { loadTools, type ToolRegistry } from "./tools/index.js";
import { loadUIResources, getResourceContent, type UIResourceRegistry } from "./resources/index.js";
import { getConfig, type RuntimeConfig } from "./config-manager.js";

/**
 * MCP Server configuration
 */
export interface MCPServerConfig {
  name: string;
  version: string;
}

/**
 * Create and configure an MCP server instance
 */
export function createMCPServer(config?: Partial<MCPServerConfig>): Server {
  // Get runtime configuration
  const runtimeConfig = getConfig();

  const serverConfig = {
    name: config?.name || runtimeConfig.serverConfig.branding?.displayName || PLATFORM_NAME,
    version: config?.version || PLATFORM_VERSION,
  };

  // Load tools and resources from runtime configuration
  const toolRegistry = loadTools(runtimeConfig.tools);
  const resourceRegistry = loadUIResources(runtimeConfig.uiComponents);

  // Create the MCP server
  const server = new Server(
    {
      name: serverConfig.name,
      version: serverConfig.version,
    },
    {
      capabilities: {
        resources: {},
        tools: {},
      },
    }
  );

  // Register request handlers
  registerResourceHandlers(server, resourceRegistry);
  registerToolHandlers(server, toolRegistry);

  console.log(`MCP Server "${serverConfig.name}" v${serverConfig.version} initialized`);

  return server;
}

/**
 * Register resource-related request handlers
 */
function registerResourceHandlers(server: Server, registry: UIResourceRegistry): void {
  // List all resources
  server.setRequestHandler(ListResourcesRequestSchema, async () => ({
    resources: registry.resources,
  }));

  // List resource templates
  server.setRequestHandler(ListResourceTemplatesRequestSchema, async () => ({
    resourceTemplates: registry.resourceTemplates,
  }));

  // Read a specific resource
  server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
    const uri = request.params.uri;
    const resource = getResourceContent(registry, uri);

    if (!resource) {
      throw new Error(`Resource not found: ${uri}`);
    }

    return {
      contents: [
        {
          uri,
          mimeType: "text/html+skybridge",
          text: resource.html,
          _meta: resource.meta,
        },
      ],
    };
  });
}

/**
 * Register tool-related request handlers
 */
function registerToolHandlers(server: Server, registry: ToolRegistry): void {
  // List all tools
  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: registry.tools,
  }));

  // Handle tool calls
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const toolName = request.params.name;
    const args = (request.params.arguments as Record<string, unknown>) ?? {};

    console.log(`Tool call: ${toolName}`, args);

    try {
      const result = await registry.execute(toolName, args);
      console.log(`Tool result: ${toolName}`, { success: true });
      return result;
    } catch (error) {
      console.error(`Tool error: ${toolName}`, error);
      throw error;
    }
  });
}
