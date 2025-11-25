import { NextRequest, NextResponse } from "next/server";
import {
  demoContracts,
  getContractById,
  getPendingContracts,
  getContractsByStatus,
} from "@mcp-platform/shared";

/**
 * API route for testing tools
 *
 * This simulates calling tools against the demo data source.
 * In production, this would forward requests to the actual MCP server.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { toolId, inputs } = body;

    // Simulate some latency
    await new Promise((resolve) => setTimeout(resolve, 200 + Math.random() * 300));

    // Execute based on tool ID
    switch (toolId) {
      case "get_pending_contracts": {
        let contracts = getPendingContracts();

        // Apply filters
        if (inputs.status) {
          contracts = contracts.filter((c) => c.status === inputs.status);
        }
        if (inputs.priority) {
          contracts = contracts.filter((c) => c.priority === inputs.priority);
        }
        if (inputs.department) {
          contracts = contracts.filter((c) =>
            c.department.toLowerCase().includes(inputs.department.toLowerCase())
          );
        }
        if (inputs.limit) {
          contracts = contracts.slice(0, inputs.limit);
        }

        return NextResponse.json({
          success: true,
          count: contracts.length,
          contracts: contracts.map((c) => ({
            id: c.id,
            title: c.title,
            counterparty: c.counterparty,
            status: c.status,
            priority: c.priority,
            value: c.value,
            department: c.department,
            createdAt: c.createdAt,
            expiresAt: c.expiresAt,
          })),
        });
      }

      case "get_contract_details": {
        if (!inputs.contractId) {
          return NextResponse.json(
            { success: false, error: "contractId is required" },
            { status: 400 }
          );
        }

        const contract = getContractById(inputs.contractId);
        if (!contract) {
          return NextResponse.json({
            found: false,
            message: `Contract ${inputs.contractId} not found`,
          });
        }

        return NextResponse.json({
          found: true,
          contract,
        });
      }

      case "approve_contract": {
        if (!inputs.contractId) {
          return NextResponse.json(
            { success: false, error: "contractId is required" },
            { status: 400 }
          );
        }

        const contract = getContractById(inputs.contractId);
        if (!contract) {
          return NextResponse.json({
            success: false,
            error: `Contract ${inputs.contractId} not found`,
          });
        }

        if (contract.status !== "pending_approval") {
          return NextResponse.json({
            success: false,
            error: `Contract is not pending approval (current status: ${contract.status})`,
          });
        }

        // Simulate approval
        return NextResponse.json({
          success: true,
          message: `Contract "${contract.title}" approved successfully`,
          contractId: contract.id,
          contractTitle: contract.title,
          approval: {
            approvedBy: "John Doe",
            approvedAt: new Date().toISOString(),
            notes: inputs.approvalNotes || null,
            notificationsSent: inputs.notifyParties !== false,
          },
        });
      }

      case "search_contracts": {
        let contracts = [...demoContracts];

        if (inputs.query) {
          const q = inputs.query.toLowerCase();
          contracts = contracts.filter(
            (c) =>
              c.title.toLowerCase().includes(q) ||
              c.counterparty.toLowerCase().includes(q) ||
              c.summary.toLowerCase().includes(q)
          );
        }

        if (inputs.type) {
          contracts = contracts.filter((c) => c.type === inputs.type);
        }

        if (inputs.department) {
          contracts = contracts.filter((c) =>
            c.department.toLowerCase().includes(inputs.department.toLowerCase())
          );
        }

        return NextResponse.json({
          success: true,
          query: inputs.query || null,
          filters: {
            type: inputs.type || null,
            department: inputs.department || null,
          },
          count: contracts.length,
          contracts: contracts.map((c) => ({
            id: c.id,
            title: c.title,
            counterparty: c.counterparty,
            type: c.type,
            status: c.status,
            value: c.value,
          })),
        });
      }

      default:
        return NextResponse.json(
          {
            success: false,
            error: `Unknown tool: ${toolId}`,
            availableTools: [
              "get_pending_contracts",
              "get_contract_details",
              "approve_contract",
              "search_contracts",
            ],
          },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error("Tool test error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
