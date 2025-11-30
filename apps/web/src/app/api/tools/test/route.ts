import { NextRequest, NextResponse } from "next/server";
import {
  // Legal Ops
  demoContracts,
  getContractById,
  getPendingContracts,
  getContractsByStatus,
  updateContractStatus,
  // IT Helpdesk
  itTickets,
  getTicketById,
  getOpenTickets,
  getTicketsByStatus,
  getTicketsByAssignee,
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
    const { toolId, inputs = {} } = body;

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

        // Actually update the contract status in memory
        updateContractStatus(inputs.contractId, "approved");

        return NextResponse.json({
          success: true,
          message: `Contract "${contract.title}" approved successfully`,
          contractId: contract.id,
          contractTitle: contract.title,
          approval: {
            approvedBy: "Demo User",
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

      // =========================================
      // IT Helpdesk Tools
      // =========================================

      case "get_open_tickets": {
        let tickets = getOpenTickets();

        // Apply filters
        if (inputs.status) {
          tickets = tickets.filter((t) => t.status === inputs.status);
        }
        if (inputs.priority) {
          tickets = tickets.filter((t) => t.priority === inputs.priority);
        }
        if (inputs.category) {
          tickets = tickets.filter((t) => t.category === inputs.category);
        }
        if (inputs.assignee) {
          tickets = tickets.filter((t) => t.assignee?.email === inputs.assignee);
        }
        if (inputs.limit) {
          tickets = tickets.slice(0, inputs.limit);
        }

        return NextResponse.json({
          success: true,
          count: tickets.length,
          tickets: tickets.map((t) => ({
            id: t.id,
            title: t.title,
            category: t.category,
            status: t.status,
            priority: t.priority,
            requester: t.requester,
            assignee: t.assignee || null,
            createdAt: t.createdAt,
            slaDeadline: t.slaDeadline || null,
          })),
        });
      }

      case "get_ticket_details": {
        if (!inputs.ticketId) {
          return NextResponse.json(
            { success: false, error: "ticketId is required" },
            { status: 400 }
          );
        }

        const ticket = getTicketById(inputs.ticketId);
        if (!ticket) {
          return NextResponse.json({
            found: false,
            message: `Ticket ${inputs.ticketId} not found`,
          });
        }

        return NextResponse.json({
          found: true,
          ticket,
        });
      }

      case "update_ticket_status": {
        if (!inputs.ticketId) {
          return NextResponse.json(
            { success: false, error: "ticketId is required" },
            { status: 400 }
          );
        }
        if (!inputs.newStatus) {
          return NextResponse.json(
            { success: false, error: "newStatus is required" },
            { status: 400 }
          );
        }

        const ticket = getTicketById(inputs.ticketId);
        if (!ticket) {
          return NextResponse.json({
            success: false,
            error: `Ticket ${inputs.ticketId} not found`,
          });
        }

        // Validate status transition
        const validStatuses = ["in_progress", "waiting_on_user", "escalated", "resolved"];
        if (!validStatuses.includes(inputs.newStatus)) {
          return NextResponse.json({
            success: false,
            error: `Invalid status. Must be one of: ${validStatuses.join(", ")}`,
          });
        }

        // Require resolution for resolved status
        if (inputs.newStatus === "resolved" && !inputs.resolution) {
          return NextResponse.json({
            success: false,
            error: "Resolution is required when resolving a ticket",
          });
        }

        // Simulate status update
        return NextResponse.json({
          success: true,
          message: `Ticket "${ticket.title}" status updated to ${inputs.newStatus}`,
          ticketId: ticket.id,
          ticketTitle: ticket.title,
          update: {
            previousStatus: ticket.status,
            newStatus: inputs.newStatus,
            updatedBy: "Demo User",
            updatedAt: new Date().toISOString(),
            notes: inputs.notes || null,
            resolution: inputs.resolution || null,
            notificationsSent: inputs.notifyRequester !== false,
          },
        });
      }

      case "assign_ticket": {
        if (!inputs.ticketId) {
          return NextResponse.json(
            { success: false, error: "ticketId is required" },
            { status: 400 }
          );
        }
        if (inputs.assigneeEmail === undefined) {
          return NextResponse.json(
            { success: false, error: "assigneeEmail is required" },
            { status: 400 }
          );
        }

        const ticket = getTicketById(inputs.ticketId);
        if (!ticket) {
          return NextResponse.json({
            success: false,
            error: `Ticket ${inputs.ticketId} not found`,
          });
        }

        const previousAssignee = ticket.assignee;
        const isUnassigning = inputs.assigneeEmail === null || inputs.assigneeEmail === "";

        // Simulate assignment
        return NextResponse.json({
          success: true,
          message: isUnassigning
            ? `Ticket "${ticket.title}" has been unassigned`
            : `Ticket "${ticket.title}" assigned to ${inputs.assigneeEmail}`,
          ticketId: ticket.id,
          ticketTitle: ticket.title,
          assignment: {
            previousAssignee: previousAssignee || null,
            newAssignee: isUnassigning ? null : {
              email: inputs.assigneeEmail,
              // In a real system, we'd look up the user details
              name: inputs.assigneeEmail.split("@")[0].replace(".", " ").replace(/\b\w/g, (c: string) => c.toUpperCase()),
              team: "IT Support",
            },
            assignedBy: "Demo User",
            assignedAt: new Date().toISOString(),
            notes: inputs.notes || null,
            notificationsSent: inputs.notifyAssignee !== false,
          },
        });
      }

      default:
        return NextResponse.json(
          {
            success: false,
            error: `Unknown tool: ${toolId}`,
            availableTools: [
              // Legal Ops
              "get_pending_contracts",
              "get_contract_details",
              "approve_contract",
              "search_contracts",
              // IT Helpdesk
              "get_open_tickets",
              "get_ticket_details",
              "update_ticket_status",
              "assign_ticket",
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
