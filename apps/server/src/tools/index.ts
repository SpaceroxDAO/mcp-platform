/**
 * Tool Registry
 *
 * Manages tool definitions and handles tool execution.
 * Tools are loaded from configuration and connected to data sources.
 */
import type { Tool as MCPToolType } from "@modelcontextprotocol/sdk/types.js";
import { demoTools, type Tool, type UIComponent } from "@mcp-platform/shared";
import {
  getContracts,
  getContractById,
  approveContract,
  type ContractFilter,
  type DemoContract,
} from "../data-sources/demo.js";

/**
 * Widget metadata for tool results
 */
function createToolMeta(tool: Tool) {
  const meta: Record<string, unknown> = {};

  if (tool.widgetMeta?.outputTemplateUri) {
    meta["openai/outputTemplate"] = tool.widgetMeta.outputTemplateUri;
  } else if (tool.uiComponentId) {
    meta["openai/outputTemplate"] = `ui://widget/${tool.uiComponentId}.html`;
  }

  if (tool.widgetMeta?.invokingMessage) {
    meta["openai/toolInvocation/invoking"] = tool.widgetMeta.invokingMessage;
  }

  if (tool.widgetMeta?.invokedMessage) {
    meta["openai/toolInvocation/invoked"] = tool.widgetMeta.invokedMessage;
  }

  meta["openai/widgetAccessible"] = tool.widgetMeta?.widgetAccessible ?? true;
  meta["openai/resultCanProduceWidget"] = tool.widgetMeta?.resultCanProduceWidget ?? true;

  return meta;
}

/**
 * Convert our Tool schema to MCP Tool format
 */
function toMCPTool(tool: Tool): MCPToolType {
  return {
    name: tool.id,
    description: tool.description,
    inputSchema: tool.inputSchema as MCPToolType["inputSchema"],
    _meta: createToolMeta(tool),
    annotations: {
      destructiveHint: tool.annotations.destructiveHint,
      openWorldHint: tool.annotations.openWorldHint,
      readOnlyHint: tool.annotations.readOnlyHint,
    },
  };
}

/**
 * Tool execution result
 */
export interface ToolResult {
  content: Array<{ type: "text"; text: string }>;
  structuredContent: Record<string, unknown>;
  _meta: Record<string, unknown>;
}

/**
 * Tool registry
 */
export interface ToolRegistry {
  tools: MCPToolType[];
  toolsById: Map<string, Tool>;
  execute: (toolId: string, args: Record<string, unknown>) => Promise<ToolResult>;
}

/**
 * Execute get_pending_contracts tool
 */
async function executeGetPendingContracts(
  args: Record<string, unknown>
): Promise<{ contracts: DemoContract[]; count: number }> {
  const filter: ContractFilter = {
    status: args.status as ContractFilter["status"],
    priority: args.priority as ContractFilter["priority"],
    department: args.department as string,
    limit: (args.limit as number) || 10,
  };

  const contracts = getContracts(filter);

  return {
    contracts,
    count: contracts.length,
  };
}

/**
 * Execute get_contract_details tool
 */
async function executeGetContractDetails(
  args: Record<string, unknown>
): Promise<{ contract: DemoContract | null; found: boolean }> {
  const contractId = args.contractId as string;
  const contract = getContractById(contractId);

  return {
    contract: contract || null,
    found: !!contract,
  };
}

/**
 * Execute approve_contract tool
 */
async function executeApproveContract(
  args: Record<string, unknown>
): Promise<{
  success: boolean;
  message: string;
  contract: DemoContract | null;
  approval: {
    approvedAt: string;
    approvedBy: string;
  } | null;
}> {
  const contractId = args.contractId as string;
  const result = approveContract(contractId, {
    approvalNotes: args.approvalNotes as string,
    notifyParties: args.notifyParties as boolean,
  });

  const contract = getContractById(contractId);

  return {
    success: result.success,
    message: result.message,
    contract: contract || null,
    approval: result.success
      ? {
          approvedAt: result.approvedAt,
          approvedBy: result.approvedBy,
        }
      : null,
  };
}

/**
 * Execute a tool by ID
 */
async function executeTool(
  tool: Tool,
  args: Record<string, unknown>
): Promise<ToolResult> {
  let structuredContent: Record<string, unknown> = {};
  let textContent = "";

  switch (tool.id) {
    case "get_pending_contracts": {
      const result = await executeGetPendingContracts(args);
      structuredContent = result;
      textContent = `Found ${result.count} pending contract(s).`;
      break;
    }

    case "get_contract_details": {
      const result = await executeGetContractDetails(args);
      structuredContent = result;
      textContent = result.found
        ? `Retrieved details for contract: ${result.contract?.title}`
        : `Contract not found with ID: ${args.contractId}`;
      break;
    }

    case "approve_contract": {
      const result = await executeApproveContract(args);
      structuredContent = result;
      textContent = result.message;
      break;
    }

    default:
      throw new Error(`Unknown tool: ${tool.id}`);
  }

  return {
    content: [{ type: "text", text: textContent }],
    structuredContent,
    _meta: createToolMeta(tool),
  };
}

/**
 * Load tools from configuration
 */
export function loadTools(tools: Tool[] = demoTools): ToolRegistry {
  const enabledTools = tools.filter((t) => t.enabled);
  const mcpTools = enabledTools.map(toMCPTool);
  const toolsById = new Map<string, Tool>();

  for (const tool of enabledTools) {
    toolsById.set(tool.id, tool);
  }

  console.log(`Loaded ${mcpTools.length} tools`);

  return {
    tools: mcpTools,
    toolsById,
    execute: async (toolId: string, args: Record<string, unknown>) => {
      const tool = toolsById.get(toolId);
      if (!tool) {
        throw new Error(`Tool not found: ${toolId}`);
      }
      return executeTool(tool, args);
    },
  };
}
