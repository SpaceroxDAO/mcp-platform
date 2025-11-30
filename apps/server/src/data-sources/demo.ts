/**
 * Demo Data Source
 *
 * Provides hardcoded sample data for the Legal Ops demo.
 * In production, this would connect to a real database or API.
 */
import {
  demoContracts,
  getContractById,
  getContractsByStatus,
  getPendingContracts,
  updateContractStatus,
  type DemoContract,
} from "@mcp-platform/shared";

// Re-export the demo data types and functions
export type { DemoContract };
export { demoContracts, getContractById, getContractsByStatus, getPendingContracts, updateContractStatus };

/**
 * Contract filtering options
 */
export interface ContractFilter {
  status?: "pending_review" | "pending_approval";
  priority?: "low" | "medium" | "high" | "urgent";
  department?: string;
  limit?: number;
}

/**
 * Get contracts with filtering
 */
export function getContracts(filter?: ContractFilter): DemoContract[] {
  let contracts = [...demoContracts];

  if (filter?.status) {
    contracts = contracts.filter((c) => c.status === filter.status);
  } else {
    // By default, get pending contracts
    contracts = contracts.filter(
      (c) => c.status === "pending_review" || c.status === "pending_approval"
    );
  }

  if (filter?.priority) {
    contracts = contracts.filter((c) => c.priority === filter.priority);
  }

  if (filter?.department) {
    contracts = contracts.filter(
      (c) => c.department.toLowerCase() === filter.department?.toLowerCase()
    );
  }

  // Sort by priority (urgent > high > medium > low) then by date
  const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
  contracts.sort((a, b) => {
    const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
    if (priorityDiff !== 0) return priorityDiff;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  if (filter?.limit) {
    contracts = contracts.slice(0, filter.limit);
  }

  return contracts;
}

/**
 * Approval result
 */
export interface ApprovalResult {
  success: boolean;
  contractId: string;
  newStatus: string;
  message: string;
  approvedAt: string;
  approvedBy: string;
}

/**
 * Simulate approving a contract
 * In production, this would update the database
 */
export function approveContract(
  contractId: string,
  options?: {
    approvalNotes?: string;
    notifyParties?: boolean;
  }
): ApprovalResult {
  const contract = getContractById(contractId);

  if (!contract) {
    return {
      success: false,
      contractId,
      newStatus: "unknown",
      message: `Contract with ID "${contractId}" not found.`,
      approvedAt: "",
      approvedBy: "",
    };
  }

  if (contract.status !== "pending_approval") {
    return {
      success: false,
      contractId,
      newStatus: contract.status,
      message: `Contract "${contract.title}" cannot be approved. Current status: ${contract.status}. Only contracts with status "pending_approval" can be approved.`,
      approvedAt: "",
      approvedBy: "",
    };
  }

  // Simulate successful approval
  const approvedAt = new Date().toISOString();
  const approvedBy = "Demo User";

  // Actually update the contract status in memory
  updateContractStatus(contractId, "approved");

  const notificationMsg = options?.notifyParties !== false
    ? " Notification emails have been sent to all parties."
    : "";

  const notesMsg = options?.approvalNotes
    ? ` Approval notes: "${options.approvalNotes}"`
    : "";

  return {
    success: true,
    contractId,
    newStatus: "approved",
    message: `Contract "${contract.title}" has been approved successfully.${notificationMsg}${notesMsg}`,
    approvedAt,
    approvedBy,
  };
}

/**
 * Get contract statistics
 */
export function getContractStats(): {
  total: number;
  pendingReview: number;
  pendingApproval: number;
  approved: number;
  totalValue: number;
} {
  const contracts = demoContracts;

  return {
    total: contracts.length,
    pendingReview: contracts.filter((c) => c.status === "pending_review").length,
    pendingApproval: contracts.filter((c) => c.status === "pending_approval").length,
    approved: contracts.filter((c) => c.status === "approved").length,
    totalValue: contracts.reduce((sum, c) => sum + c.value, 0),
  };
}
