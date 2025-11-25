/**
 * Demo Tools for Legal Ops use case
 */
import type { Tool } from "../schemas/index.js";

export const demoTools: Tool[] = [
  {
    id: "get_pending_contracts",
    name: "Get Pending Contracts",
    description:
      "Retrieves a list of contracts awaiting review or approval. Returns contracts with status 'pending_review' or 'pending_approval', sorted by priority and creation date.",
    inputSchema: {
      type: "object",
      properties: {
        status: {
          type: "string",
          description:
            "Filter by specific status. Options: 'pending_review', 'pending_approval', or omit for all pending.",
          enum: ["pending_review", "pending_approval"],
        },
        priority: {
          type: "string",
          description: "Filter by priority level",
          enum: ["low", "medium", "high", "urgent"],
        },
        department: {
          type: "string",
          description: "Filter by department name",
        },
        limit: {
          type: "number",
          description: "Maximum number of contracts to return (default: 10)",
        },
      },
      required: [],
      additionalProperties: false,
    },
    dataSourceId: "legal-ops-demo",
    uiComponentId: "contract-list-card",
    widgetMeta: {
      outputTemplateUri: "ui://widget/contract-list.html",
      invokingMessage: "Fetching pending contracts...",
      invokedMessage: "Found pending contracts",
      widgetAccessible: true,
      resultCanProduceWidget: true,
    },
    annotations: {
      destructiveHint: false,
      openWorldHint: false,
      readOnlyHint: true,
    },
    enabled: true,
    category: "Contract Management",
    tags: ["contracts", "pending", "list", "legal"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "get_contract_details",
    name: "Get Contract Details",
    description:
      "Retrieves detailed information about a specific contract including key terms, risk assessment, attachments, and approval history.",
    inputSchema: {
      type: "object",
      properties: {
        contractId: {
          type: "string",
          description: "The unique identifier of the contract to retrieve",
        },
      },
      required: ["contractId"],
      additionalProperties: false,
    },
    dataSourceId: "legal-ops-demo",
    uiComponentId: "contract-detail-view",
    widgetMeta: {
      outputTemplateUri: "ui://widget/contract-detail.html",
      invokingMessage: "Loading contract details...",
      invokedMessage: "Contract details loaded",
      widgetAccessible: true,
      resultCanProduceWidget: true,
    },
    annotations: {
      destructiveHint: false,
      openWorldHint: false,
      readOnlyHint: true,
    },
    enabled: true,
    category: "Contract Management",
    tags: ["contracts", "details", "legal"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "approve_contract",
    name: "Approve Contract",
    description:
      "Approves a contract that is pending approval. Requires the contract ID and optional approval notes. This action is irreversible and will notify relevant stakeholders.",
    inputSchema: {
      type: "object",
      properties: {
        contractId: {
          type: "string",
          description: "The unique identifier of the contract to approve",
        },
        approvalNotes: {
          type: "string",
          description: "Optional notes to include with the approval",
        },
        notifyParties: {
          type: "boolean",
          description:
            "Whether to send notification emails to all parties (default: true)",
        },
      },
      required: ["contractId"],
      additionalProperties: false,
    },
    dataSourceId: "legal-ops-demo",
    uiComponentId: "contract-detail-view",
    widgetMeta: {
      outputTemplateUri: "ui://widget/contract-detail.html",
      invokingMessage: "Processing approval...",
      invokedMessage: "Contract approved successfully",
      widgetAccessible: true,
      resultCanProduceWidget: true,
    },
    annotations: {
      destructiveHint: true, // This modifies data
      openWorldHint: true, // Sends notifications
      readOnlyHint: false,
    },
    enabled: true,
    category: "Contract Management",
    tags: ["contracts", "approval", "action", "legal"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];
