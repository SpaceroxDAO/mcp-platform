import { NextRequest, NextResponse } from "next/server";
import { getServer, getToolsForServer, getUIComponentsForServer } from "@/lib/api";

/**
 * Deploy server configuration to the MCP server
 *
 * This endpoint:
 * 1. Gathers all tools and UI components for the server
 * 2. Sends the configuration to the MCP server's /admin/config endpoint
 * 3. Triggers a reload on the MCP server
 */
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: serverId } = await context.params;

    // Get server configuration
    const server = await getServer(serverId);
    if (!server) {
      return NextResponse.json(
        { error: "Server not found" },
        { status: 404 }
      );
    }

    // Get tools and UI components for this server
    const tools = await getToolsForServer(serverId);
    const uiComponents = await getUIComponentsForServer(serverId);

    // Prepare the configuration payload
    const config = {
      serverConfig: {
        id: server.id,
        name: server.name,
        branding: {
          displayName: server.name,
          description: "",
        },
        // Include other server config as needed
      },
      tools: tools.filter(t => t.enabled !== false),
      uiComponents: uiComponents.filter(c => c.enabled !== false),
    };

    // Get the MCP server URL from environment or default
    const mcpServerUrl = process.env.MCP_SERVER_URL || "http://localhost:8787";

    // Send configuration to MCP server
    const updateResponse = await fetch(`${mcpServerUrl}/admin/config`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(config),
    });

    if (!updateResponse.ok) {
      const error = await updateResponse.json();
      return NextResponse.json(
        {
          error: "Failed to update MCP server configuration",
          details: error,
        },
        { status: 500 }
      );
    }

    const updateResult = await updateResponse.json();

    // Trigger a reload on the MCP server
    const reloadResponse = await fetch(`${mcpServerUrl}/admin/reload`, {
      method: "POST",
    });

    if (!reloadResponse.ok) {
      console.warn("Failed to reload MCP server, but configuration was updated");
    }

    return NextResponse.json({
      success: true,
      message: "Configuration deployed successfully",
      serverId,
      deployedAt: new Date().toISOString(),
      toolCount: config.tools.length,
      uiComponentCount: config.uiComponents.length,
      mcpServerResponse: updateResult,
    });
  } catch (error) {
    console.error("Deploy error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to deploy configuration",
      },
      { status: 500 }
    );
  }
}

/**
 * Get deployment status
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: serverId } = await context.params;

    // Get the MCP server URL from environment or default
    const mcpServerUrl = process.env.MCP_SERVER_URL || "http://localhost:8787";

    // Get health status from MCP server
    const healthResponse = await fetch(`${mcpServerUrl}/health`);

    if (!healthResponse.ok) {
      return NextResponse.json({
        status: "offline",
        serverId,
        mcpServerUrl,
        error: "MCP server is not responding",
      });
    }

    const health = await healthResponse.json();

    // Get current configuration
    const configResponse = await fetch(`${mcpServerUrl}/admin/config`);
    let currentConfig = null;

    if (configResponse.ok) {
      currentConfig = await configResponse.json();
    }

    return NextResponse.json({
      status: "online",
      serverId,
      mcpServerUrl,
      health,
      currentConfig: currentConfig ? {
        toolCount: currentConfig.tools?.length || 0,
        uiComponentCount: currentConfig.uiComponents?.length || 0,
        lastLoaded: currentConfig.lastLoaded,
      } : null,
    });
  } catch (error) {
    console.error("Status check error:", error);
    return NextResponse.json({
      status: "error",
      error: error instanceof Error ? error.message : "Failed to check status",
    });
  }
}
