/**
 * Demo Data Sources for Legal Ops use case
 */
import type { DataSource } from "../schemas/index.js";
import {
  daysAgo,
  yearsFromNow,
  monthsFromNow,
  now,
} from "./date-utils.js";

export const demoDataSources: DataSource[] = [
  {
    id: "legal-ops-demo",
    name: "Legal Ops Demo Data",
    description: "Demo data source with sample contract data for testing",
    type: "demo",
    connectionConfig: {
      type: "demo",
      seed: "legal-ops-2024",
    },
    status: "connected",
    lastConnectedAt: new Date().toISOString(),
    healthCheck: {
      enabled: false,
      intervalSeconds: 60,
      timeoutMs: 5000,
    },
    enabled: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

/**
 * Sample contract data that the demo data source returns
 */
export interface DemoContract {
  id: string;
  title: string;
  counterparty: string;
  type: "nda" | "msa" | "sow" | "amendment" | "renewal";
  status: "pending_review" | "pending_approval" | "approved" | "rejected" | "expired";
  value: number;
  currency: string;
  createdAt: string;
  expiresAt: string;
  requestedBy: string;
  department: string;
  priority: "low" | "medium" | "high" | "urgent";
  summary: string;
  keyTerms: string[];
  riskLevel: "low" | "medium" | "high";
  attachments: Array<{
    name: string;
    url: string;
    type: string;
  }>;
}

/**
 * Generate fresh demo contracts with dates relative to today
 */
export function generateDemoContracts(): DemoContract[] {
  return [
    {
      id: "contract-001",
      title: "Master Services Agreement - Acme Corp",
      counterparty: "Acme Corporation",
      type: "msa",
      status: "pending_approval",
      value: 250000,
      currency: "USD",
      createdAt: daysAgo(5, 10, 30),
      expiresAt: yearsFromNow(1, 10, 30),
      requestedBy: "Sarah Johnson",
      department: "Engineering",
      priority: "high",
      summary: "3-year master services agreement for cloud infrastructure consulting services. Includes SLA commitments and data processing terms.",
      keyTerms: [
        "36-month term with auto-renewal",
        "99.9% uptime SLA",
        "Data processing addendum included",
        "30-day termination notice",
        "Liability cap at 2x annual fees",
      ],
      riskLevel: "medium",
      attachments: [
        { name: "MSA_AcmeCorp_v2.pdf", url: "#", type: "application/pdf" },
        { name: "DPA_Addendum.pdf", url: "#", type: "application/pdf" },
      ],
    },
    {
      id: "contract-002",
      title: "Non-Disclosure Agreement - TechStart Inc",
      counterparty: "TechStart Inc",
      type: "nda",
      status: "pending_review",
      value: 0,
      currency: "USD",
      createdAt: daysAgo(3, 14, 15),
      expiresAt: yearsFromNow(2, 14, 15),
      requestedBy: "Michael Chen",
      department: "Business Development",
      priority: "medium",
      summary: "Mutual NDA for potential partnership discussions. Standard terms with 2-year confidentiality period.",
      keyTerms: [
        "Mutual confidentiality obligations",
        "2-year confidentiality period",
        "Standard carve-outs for public information",
        "Return of materials upon termination",
      ],
      riskLevel: "low",
      attachments: [
        { name: "NDA_TechStart_Draft.pdf", url: "#", type: "application/pdf" },
      ],
    },
    {
      id: "contract-003",
      title: "Statement of Work - DataFlow Analytics",
      counterparty: "DataFlow Analytics Ltd",
      type: "sow",
      status: "pending_approval",
      value: 85000,
      currency: "USD",
      createdAt: daysAgo(4, 9, 0),
      expiresAt: monthsFromNow(4, 9, 0),
      requestedBy: "Emily Rodriguez",
      department: "Marketing",
      priority: "urgent",
      summary: "Analytics implementation project. Fixed-price engagement for customer analytics platform setup.",
      keyTerms: [
        "Fixed price: $85,000",
        "4-month delivery timeline",
        "3 milestone payments",
        "Acceptance testing period: 14 days",
        "Source code escrow required",
      ],
      riskLevel: "medium",
      attachments: [
        { name: "SOW_DataFlow_Q1.pdf", url: "#", type: "application/pdf" },
        { name: "Technical_Requirements.xlsx", url: "#", type: "application/vnd.ms-excel" },
      ],
    },
    {
      id: "contract-004",
      title: "Software License Renewal - Enterprise Suite",
      counterparty: "GlobalSoft Technologies",
      type: "renewal",
      status: "pending_approval",
      value: 120000,
      currency: "USD",
      createdAt: daysAgo(6, 16, 45),
      expiresAt: yearsFromNow(1, 0, 0),
      requestedBy: "David Park",
      department: "IT",
      priority: "high",
      summary: "Annual renewal for enterprise software suite. Includes 15% volume discount and extended support.",
      keyTerms: [
        "1-year renewal term",
        "15% volume discount applied",
        "24/7 premium support included",
        "500 user licenses",
        "Price lock for 2 additional years",
      ],
      riskLevel: "low",
      attachments: [
        { name: "License_Renewal_2025.pdf", url: "#", type: "application/pdf" },
      ],
    },
    {
      id: "contract-005",
      title: "Amendment #2 - CloudHost Services",
      counterparty: "CloudHost International",
      type: "amendment",
      status: "pending_review",
      value: 45000,
      currency: "USD",
      createdAt: daysAgo(2, 11, 20),
      expiresAt: monthsFromNow(7, 0, 0),
      requestedBy: "Lisa Thompson",
      department: "Operations",
      priority: "medium",
      summary: "Amendment to add additional cloud regions and increase storage capacity. Modifies existing MSA terms.",
      keyTerms: [
        "Add 3 new cloud regions",
        "Increase storage to 50TB",
        "Additional $45,000 annual cost",
        "Same SLA terms as original MSA",
      ],
      riskLevel: "low",
      attachments: [
        { name: "Amendment_2_CloudHost.pdf", url: "#", type: "application/pdf" },
        { name: "Original_MSA_Reference.pdf", url: "#", type: "application/pdf" },
      ],
    },
  ];
}

// Initialize contracts with fresh dates
export let demoContracts: DemoContract[] = generateDemoContracts();

/**
 * Refresh all contract dates to be relative to current time
 * Call this before demos to ensure dates are fresh
 */
export function refreshContractDates(): void {
  demoContracts = generateDemoContracts();
}

/**
 * Get contracts filtered by status
 */
export function getContractsByStatus(status?: DemoContract["status"]): DemoContract[] {
  if (!status) return demoContracts;
  return demoContracts.filter((c) => c.status === status);
}

/**
 * Get a single contract by ID
 */
export function getContractById(id: string): DemoContract | undefined {
  return demoContracts.find((c) => c.id === id);
}

/**
 * Get pending contracts (review + approval)
 */
export function getPendingContracts(): DemoContract[] {
  return demoContracts.filter(
    (c) => c.status === "pending_review" || c.status === "pending_approval"
  );
}

/**
 * Update a contract's status (mutates in-memory data)
 */
export function updateContractStatus(
  id: string,
  status: DemoContract["status"]
): DemoContract | undefined {
  const contract = demoContracts.find((c) => c.id === id);
  if (contract) {
    contract.status = status;
  }
  return contract;
}
