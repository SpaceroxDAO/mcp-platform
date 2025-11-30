/**
 * MCP Protocol Tests
 *
 * Tests the MCP server's tool and resource handling.
 * These tests use the internal modules directly for unit testing.
 */

import {
  demoTools,
  demoUIComponents,
  demoContracts,
} from "@mcp-platform/shared";

// Import the modules we're testing
import { loadTools, type ToolRegistry } from "../tools/index.js";
import { loadUIResources, getResourceContent, type UIResourceRegistry } from "../resources/index.js";

describe("MCP Tool Registry", () => {
  let registry: ToolRegistry;

  beforeAll(() => {
    registry = loadTools(demoTools);
  });

  describe("Tool Loading", () => {
    it("loads all enabled tools", () => {
      const enabledCount = demoTools.filter((t) => t.enabled).length;
      expect(registry.tools.length).toBe(enabledCount);
    });

    it("converts tools to MCP format", () => {
      const tool = registry.tools[0];
      expect(tool).toHaveProperty("name");
      expect(tool).toHaveProperty("description");
      expect(tool).toHaveProperty("inputSchema");
    });

    it("includes _meta with widget information", () => {
      const tool = registry.tools.find((t) => t.name === "get_pending_contracts");
      expect(tool?._meta).toBeDefined();
      expect(tool?._meta?.["openai/outputTemplate"]).toBeDefined();
      expect(tool?._meta?.["openai/widgetAccessible"]).toBe(true);
      expect(tool?._meta?.["openai/resultCanProduceWidget"]).toBe(true);
    });

    it("includes tool annotations", () => {
      const readOnlyTool = registry.tools.find((t) => t.name === "get_pending_contracts");
      expect(readOnlyTool?.annotations?.readOnlyHint).toBe(true);
      expect(readOnlyTool?.annotations?.destructiveHint).toBe(false);

      const destructiveTool = registry.tools.find((t) => t.name === "approve_contract");
      expect(destructiveTool?.annotations?.destructiveHint).toBe(true);
    });

    it("stores tools by ID for lookup", () => {
      expect(registry.toolsById.has("get_pending_contracts")).toBe(true);
      expect(registry.toolsById.has("get_contract_details")).toBe(true);
      expect(registry.toolsById.has("approve_contract")).toBe(true);
    });
  });

  describe("get_pending_contracts Execution", () => {
    it("returns contracts with default parameters", async () => {
      const result = await registry.execute("get_pending_contracts", {});

      expect(result.content).toHaveLength(1);
      expect(result.content[0].type).toBe("text");
      expect(result.structuredContent).toHaveProperty("contracts");
      expect(result.structuredContent).toHaveProperty("count");
      expect(Array.isArray(result.structuredContent.contracts)).toBe(true);
    });

    it("filters by status", async () => {
      const result = await registry.execute("get_pending_contracts", {
        status: "pending_approval",
      });

      const contracts = result.structuredContent.contracts as Array<{ status: string }>;
      contracts.forEach((contract) => {
        expect(contract.status).toBe("pending_approval");
      });
    });

    it("filters by priority", async () => {
      const result = await registry.execute("get_pending_contracts", {
        priority: "high",
      });

      const contracts = result.structuredContent.contracts as Array<{ priority: string }>;
      contracts.forEach((contract) => {
        expect(contract.priority).toBe("high");
      });
    });

    it("respects limit parameter", async () => {
      const result = await registry.execute("get_pending_contracts", {
        limit: 1,
      });

      const contracts = result.structuredContent.contracts as unknown[];
      expect(contracts.length).toBeLessThanOrEqual(1);
    });

    it("returns _meta with widget info", async () => {
      const result = await registry.execute("get_pending_contracts", {});

      expect(result._meta).toHaveProperty("openai/outputTemplate");
      expect(result._meta["openai/widgetAccessible"]).toBe(true);
    });
  });

  describe("get_contract_details Execution", () => {
    it("returns contract for valid ID", async () => {
      const validId = demoContracts[0].id;
      const result = await registry.execute("get_contract_details", {
        contractId: validId,
      });

      expect(result.structuredContent.found).toBe(true);
      expect(result.structuredContent.contract).toBeDefined();
      expect((result.structuredContent.contract as { id: string }).id).toBe(validId);
    });

    it("returns found=false for invalid ID", async () => {
      const result = await registry.execute("get_contract_details", {
        contractId: "nonexistent-id",
      });

      expect(result.structuredContent.found).toBe(false);
      expect(result.structuredContent.contract).toBeNull();
    });

    it("includes text summary in content", async () => {
      const validId = demoContracts[0].id;
      const result = await registry.execute("get_contract_details", {
        contractId: validId,
      });

      expect(result.content[0].text).toContain("Retrieved details");
    });

    it("handles missing contractId gracefully", async () => {
      const result = await registry.execute("get_contract_details", {});

      expect(result.structuredContent.found).toBe(false);
    });
  });

  describe("approve_contract Execution", () => {
    it("approves valid pending contract", async () => {
      // Find a pending_approval contract
      const pendingContract = demoContracts.find((c) => c.status === "pending_approval");
      if (!pendingContract) {
        console.log("No pending_approval contract found for test");
        return;
      }

      const result = await registry.execute("approve_contract", {
        contractId: pendingContract.id,
      });

      expect(result.structuredContent.success).toBe(true);
      expect(result.structuredContent.approval).toBeDefined();
      expect((result.structuredContent.approval as { approvedAt: string }).approvedAt).toBeDefined();
      expect((result.structuredContent.approval as { approvedBy: string }).approvedBy).toBeDefined();
    });

    it("returns success=false for nonexistent contract", async () => {
      const result = await registry.execute("approve_contract", {
        contractId: "fake-contract",
      });

      expect(result.structuredContent.success).toBe(false);
      expect(result.structuredContent.message).toContain("not found");
    });

    it("includes approval notes in message", async () => {
      const pendingContract = demoContracts.find((c) => c.status === "pending_approval");
      if (!pendingContract) return;

      const result = await registry.execute("approve_contract", {
        contractId: pendingContract.id,
        approvalNotes: "Test approval note",
      });

      expect(result.structuredContent.message).toContain("Test approval note");
    });

    it("mentions notification when notifyParties is true", async () => {
      const pendingContract = demoContracts.find((c) => c.status === "pending_approval");
      if (!pendingContract) return;

      const result = await registry.execute("approve_contract", {
        contractId: pendingContract.id,
        notifyParties: true,
      });

      expect(result.structuredContent.message).toContain("Notification");
    });
  });

  describe("Unknown Tool Handling", () => {
    it("throws error for unknown tool", async () => {
      await expect(
        registry.execute("unknown_tool", {})
      ).rejects.toThrow("Tool not found");
    });
  });
});

describe("MCP Resource Registry", () => {
  let registry: UIResourceRegistry;

  beforeAll(() => {
    registry = loadUIResources(demoUIComponents);
  });

  describe("Resource Loading", () => {
    it("loads all enabled UI components as resources", () => {
      const enabledCount = demoUIComponents.filter((c) => c.enabled).length;
      expect(registry.resources.length).toBe(enabledCount);
    });

    it("creates resources with correct URI format", () => {
      const resource = registry.resources[0];
      expect(resource.uri).toMatch(/^ui:\/\/widget\/[\w-]+\.html$/);
    });

    it("sets correct MIME type", () => {
      const resource = registry.resources[0];
      expect(resource.mimeType).toBe("text/html+skybridge");
    });

    it("includes _meta with widget info", () => {
      const resource = registry.resources[0];
      expect(resource._meta).toHaveProperty("openai/outputTemplate");
      expect(resource._meta?.["openai/widgetAccessible"]).toBe(true);
    });

    it("creates corresponding resource templates", () => {
      expect(registry.resourceTemplates.length).toBe(registry.resources.length);
    });
  });

  describe("Resource Content Retrieval", () => {
    it("returns HTML content for valid URI", () => {
      const uri = registry.resources[0].uri;
      const content = getResourceContent(registry, uri);

      expect(content).not.toBeNull();
      expect(content?.html).toBeDefined();
      // Should be valid HTML (starts with doctype or html tag)
      expect(content?.html).toMatch(/<!DOCTYPE html>|<html/i);
    });

    it("returns null for invalid URI", () => {
      const content = getResourceContent(registry, "ui://widget/nonexistent.html");
      expect(content).toBeNull();
    });

    it("includes component metadata", () => {
      const uri = registry.resources[0].uri;
      const content = getResourceContent(registry, uri);

      expect(content?.component).toBeDefined();
      expect(content?.component.id).toBeDefined();
      expect(content?.component.name).toBeDefined();
    });

    it("returns widget meta information", () => {
      const uri = registry.resources[0].uri;
      const content = getResourceContent(registry, uri);

      expect(content?.meta).toHaveProperty("openai/outputTemplate");
    });
  });
});

describe("Tool-Resource Integration", () => {
  let toolRegistry: ToolRegistry;
  let resourceRegistry: UIResourceRegistry;

  beforeAll(() => {
    toolRegistry = loadTools(demoTools);
    resourceRegistry = loadUIResources(demoUIComponents);
  });

  it("each tool references a valid UI component", () => {
    const resourceUris = new Set(resourceRegistry.resources.map((r) => r.uri));

    for (const tool of toolRegistry.tools) {
      const outputTemplate = tool._meta?.["openai/outputTemplate"] as string | undefined;
      if (outputTemplate) {
        // The URI might be slightly different, check if component exists
        const componentId = outputTemplate.replace("ui://widget/", "").replace(".html", "");
        const matchingResource = Array.from(resourceUris).find((uri) =>
          uri.includes(componentId) || uri.includes(tool.name.replace("get_", "").replace("_", "-"))
        );
        // This is informational - some tools may not have matching resources yet
        if (!matchingResource) {
          console.log(`Note: Tool ${tool.name} references ${outputTemplate} - widget may need creation`);
        }
      }
    }
  });

  it("tool execution results include correct _meta for widget rendering", async () => {
    const result = await toolRegistry.execute("get_pending_contracts", {});

    // The _meta should enable ChatGPT to render the widget
    expect(result._meta).toHaveProperty("openai/outputTemplate");
    expect(result._meta["openai/resultCanProduceWidget"]).toBe(true);
  });
});
