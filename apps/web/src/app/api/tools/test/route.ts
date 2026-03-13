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

// Demo PTO requests data for HR Ops scenario
const demoPTORequests = [
  {
    id: "pto-001",
    employeeId: "emp-001",
    employeeName: "Alice Johnson",
    employeeEmail: "alice@company.com",
    department: "Engineering",
    type: "vacation",
    startDate: "2025-01-15",
    endDate: "2025-01-22",
    days: 6,
    status: "pending",
    reason: "Family vacation",
    submittedAt: "2025-01-02T10:30:00Z",
  },
  {
    id: "pto-002",
    employeeId: "emp-002",
    employeeName: "Bob Smith",
    employeeEmail: "bob@company.com",
    department: "Sales",
    type: "sick",
    startDate: "2025-01-10",
    endDate: "2025-01-10",
    days: 1,
    status: "pending",
    reason: "Medical appointment",
    submittedAt: "2025-01-08T08:00:00Z",
  },
  {
    id: "pto-003",
    employeeId: "emp-003",
    employeeName: "Carol Davis",
    employeeEmail: "carol@company.com",
    department: "Marketing",
    type: "personal",
    startDate: "2025-01-20",
    endDate: "2025-01-21",
    days: 2,
    status: "pending",
    reason: "Personal matters",
    submittedAt: "2025-01-05T14:15:00Z",
  },
];

/**
 * API route for testing tools
 *
 * This simulates calling tools against the demo data source.
 * In production, this would forward requests to the actual MCP server.
 *
 * For dynamically created tools (via the UI), the client passes a mockResponse
 * which gets returned directly. This enables no-code onboarding of new MCP servers.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { toolId, inputs = {}, mockResponse } = body;

    // Simulate some latency
    await new Promise((resolve) => setTimeout(resolve, 200 + Math.random() * 300));

    // If a mockResponse is provided (from a dynamically created tool), return it directly
    // This enables no-code onboarding - tools defined via UI can include mock data
    if (mockResponse !== undefined) {
      return NextResponse.json({
        success: true,
        ...mockResponse,
        _meta: {
          source: "mockResponse",
          toolId,
          inputs,
          timestamp: new Date().toISOString(),
        },
      });
    }

    // Execute based on tool ID (legacy hardcoded handlers)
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

      // =========================================
      // HR Ops Tools
      // =========================================

      case "get_pto_requests": {
        let requests = [...demoPTORequests];

        // Apply filters
        if (inputs.status) {
          requests = requests.filter((r) => r.status === inputs.status);
        }
        if (inputs.department) {
          requests = requests.filter((r) =>
            r.department.toLowerCase().includes(inputs.department.toLowerCase())
          );
        }
        if (inputs.type) {
          requests = requests.filter((r) => r.type === inputs.type);
        }
        if (inputs.limit) {
          requests = requests.slice(0, inputs.limit);
        }

        return NextResponse.json({
          success: true,
          count: requests.length,
          requests: requests.map((r) => ({
            id: r.id,
            employeeName: r.employeeName,
            employeeEmail: r.employeeEmail,
            department: r.department,
            type: r.type,
            startDate: r.startDate,
            endDate: r.endDate,
            days: r.days,
            status: r.status,
            reason: r.reason,
            submittedAt: r.submittedAt,
          })),
        });
      }

      case "approve_pto_request": {
        if (!inputs.requestId) {
          return NextResponse.json(
            { success: false, error: "requestId is required" },
            { status: 400 }
          );
        }

        const request = demoPTORequests.find((r) => r.id === inputs.requestId);
        if (!request) {
          return NextResponse.json({
            success: false,
            error: `PTO request ${inputs.requestId} not found`,
          });
        }

        if (request.status !== "pending") {
          return NextResponse.json({
            success: false,
            error: `PTO request is not pending (current status: ${request.status})`,
          });
        }

        // Simulate approval
        return NextResponse.json({
          success: true,
          message: `PTO request for ${request.employeeName} approved successfully`,
          requestId: request.id,
          employee: {
            name: request.employeeName,
            email: request.employeeEmail,
            department: request.department,
          },
          timeOff: {
            type: request.type,
            startDate: request.startDate,
            endDate: request.endDate,
            days: request.days,
          },
          approval: {
            approvedBy: "Demo Manager",
            approvedAt: new Date().toISOString(),
            notes: inputs.approvalNotes || null,
            notificationSent: inputs.notifyEmployee !== false,
          },
        });
      }

      case "get_employee_profile": {
        if (!inputs.employeeId && !inputs.email) {
          return NextResponse.json(
            { success: false, error: "employeeId or email is required" },
            { status: 400 }
          );
        }

        // Find employee from PTO requests data
        const employeeRequest = demoPTORequests.find(
          (r) => r.employeeId === inputs.employeeId || r.employeeEmail === inputs.email
        );

        if (!employeeRequest) {
          return NextResponse.json({
            found: false,
            message: `Employee not found`,
          });
        }

        // Return mock employee profile based on PTO data
        return NextResponse.json({
          found: true,
          employee: {
            id: employeeRequest.employeeId,
            name: employeeRequest.employeeName,
            email: employeeRequest.employeeEmail,
            department: employeeRequest.department,
            title: "Team Member",
            startDate: "2023-01-15",
            manager: "Demo Manager",
            ptoBalance: {
              vacation: 15,
              sick: 10,
              personal: 3,
            },
          },
        });
      }

      case "search_employees": {
        let employees = demoPTORequests.map((r) => ({
          id: r.employeeId,
          name: r.employeeName,
          email: r.employeeEmail,
          department: r.department,
        }));

        // Remove duplicates
        employees = employees.filter(
          (emp, index, self) => self.findIndex((e) => e.id === emp.id) === index
        );

        if (inputs.query) {
          const q = inputs.query.toLowerCase();
          employees = employees.filter(
            (e) =>
              e.name.toLowerCase().includes(q) ||
              e.email.toLowerCase().includes(q) ||
              e.department.toLowerCase().includes(q)
          );
        }

        if (inputs.department) {
          employees = employees.filter((e) =>
            e.department.toLowerCase().includes(inputs.department.toLowerCase())
          );
        }

        return NextResponse.json({
          success: true,
          count: employees.length,
          employees,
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
              // HR Ops
              "get_pto_requests",
              "approve_pto_request",
              "get_employee_profile",
              "search_employees",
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
