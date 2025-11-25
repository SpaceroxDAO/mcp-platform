/**
 * IT Helpdesk Demo Tools
 */
import type { Tool } from "../../schemas/index.js";

export const itHelpdeskTools: Tool[] = [
  {
    id: "get_open_tickets",
    name: "Get Open Tickets",
    description:
      "Retrieves a list of open IT support tickets. Returns tickets with status 'new', 'in_progress', 'waiting_on_user', or 'escalated', sorted by priority and creation date.",
    inputSchema: {
      type: "object",
      properties: {
        status: {
          type: "string",
          description:
            "Filter by specific status. Options: 'new', 'in_progress', 'waiting_on_user', 'escalated', or omit for all open tickets.",
          enum: ["new", "in_progress", "waiting_on_user", "escalated"],
        },
        priority: {
          type: "string",
          description: "Filter by priority level",
          enum: ["critical", "high", "medium", "low"],
        },
        category: {
          type: "string",
          description: "Filter by ticket category",
          enum: ["hardware", "software", "network", "access", "other"],
        },
        assignee: {
          type: "string",
          description: "Filter by assignee email address",
        },
        limit: {
          type: "number",
          description: "Maximum number of tickets to return (default: 10)",
        },
      },
      required: [],
      additionalProperties: false,
    },
    dataSourceId: "it-helpdesk-demo",
    uiComponentId: "ticket-list-card",
    widgetMeta: {
      outputTemplateUri: "ui://widget/ticket-list.html",
      invokingMessage: "Fetching open tickets...",
      invokedMessage: "Found open tickets",
      widgetAccessible: true,
      resultCanProduceWidget: true,
    },
    annotations: {
      destructiveHint: false,
      openWorldHint: false,
      readOnlyHint: true,
    },
    enabled: true,
    category: "Ticket Management",
    tags: ["tickets", "support", "helpdesk", "list"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "get_ticket_details",
    name: "Get Ticket Details",
    description:
      "Retrieves detailed information about a specific IT support ticket including full description, conversation history, attachments, and available actions.",
    inputSchema: {
      type: "object",
      properties: {
        ticketId: {
          type: "string",
          description: "The unique identifier of the ticket to retrieve",
        },
      },
      required: ["ticketId"],
      additionalProperties: false,
    },
    dataSourceId: "it-helpdesk-demo",
    uiComponentId: "ticket-detail-view",
    widgetMeta: {
      outputTemplateUri: "ui://widget/ticket-detail.html",
      invokingMessage: "Loading ticket details...",
      invokedMessage: "Ticket details loaded",
      widgetAccessible: true,
      resultCanProduceWidget: true,
    },
    annotations: {
      destructiveHint: false,
      openWorldHint: false,
      readOnlyHint: true,
    },
    enabled: true,
    category: "Ticket Management",
    tags: ["tickets", "details", "support"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "update_ticket_status",
    name: "Update Ticket Status",
    description:
      "Changes the status of an IT support ticket. Can move ticket to 'in_progress', 'waiting_on_user', 'escalated', or 'resolved'. Optionally add notes explaining the status change.",
    inputSchema: {
      type: "object",
      properties: {
        ticketId: {
          type: "string",
          description: "The unique identifier of the ticket to update",
        },
        newStatus: {
          type: "string",
          description: "The new status for the ticket",
          enum: ["in_progress", "waiting_on_user", "escalated", "resolved"],
        },
        notes: {
          type: "string",
          description: "Optional notes to add explaining the status change",
        },
        resolution: {
          type: "string",
          description: "Required when resolving - description of how the issue was resolved",
        },
        notifyRequester: {
          type: "boolean",
          description: "Whether to send notification email to the requester (default: true)",
        },
      },
      required: ["ticketId", "newStatus"],
      additionalProperties: false,
    },
    dataSourceId: "it-helpdesk-demo",
    uiComponentId: "ticket-detail-view",
    widgetMeta: {
      outputTemplateUri: "ui://widget/ticket-detail.html",
      invokingMessage: "Updating ticket status...",
      invokedMessage: "Ticket status updated",
      widgetAccessible: true,
      resultCanProduceWidget: true,
    },
    annotations: {
      destructiveHint: false,
      openWorldHint: true, // May send notifications
      readOnlyHint: false,
    },
    enabled: true,
    category: "Ticket Management",
    tags: ["tickets", "status", "update", "action"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "assign_ticket",
    name: "Assign Ticket",
    description:
      "Assigns or reassigns an IT support ticket to a team member. Can also be used to unassign a ticket by setting assignee to null.",
    inputSchema: {
      type: "object",
      properties: {
        ticketId: {
          type: "string",
          description: "The unique identifier of the ticket to assign",
        },
        assigneeEmail: {
          type: "string",
          description: "Email address of the agent to assign the ticket to. Set to null to unassign.",
        },
        notes: {
          type: "string",
          description: "Optional notes about why the ticket is being assigned/reassigned",
        },
        notifyAssignee: {
          type: "boolean",
          description: "Whether to send notification to the new assignee (default: true)",
        },
      },
      required: ["ticketId", "assigneeEmail"],
      additionalProperties: false,
    },
    dataSourceId: "it-helpdesk-demo",
    uiComponentId: "ticket-detail-view",
    widgetMeta: {
      outputTemplateUri: "ui://widget/ticket-detail.html",
      invokingMessage: "Assigning ticket...",
      invokedMessage: "Ticket assigned",
      widgetAccessible: true,
      resultCanProduceWidget: true,
    },
    annotations: {
      destructiveHint: false,
      openWorldHint: true, // Sends notifications
      readOnlyHint: false,
    },
    enabled: true,
    category: "Ticket Management",
    tags: ["tickets", "assign", "team", "action"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];
