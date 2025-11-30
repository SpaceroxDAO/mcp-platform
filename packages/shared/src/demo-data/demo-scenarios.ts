/**
 * Demo Scenario Configurations
 *
 * Provides different data configurations for various demo purposes:
 * - "busy-day" (default): Lots of pending items requiring action
 * - "under-control": Everything is mostly resolved, low workload
 * - "fire-drill": Critical issues requiring immediate attention
 */

import type { DemoContract } from "./data-sources.js";
import type { ITTicket } from "./it-helpdesk/data-sources.js";
import {
  today,
  yesterday,
  daysAgo,
  daysFromNow,
  hoursAgo,
  hoursFromNow,
  monthsFromNow,
  yearsFromNow,
} from "./date-utils.js";

export type DemoScenarioType = "busy-day" | "under-control" | "fire-drill";

export interface ScenarioConfig {
  name: string;
  description: string;
  contracts: DemoContract[];
  tickets: ITTicket[];
}

/**
 * Busy Day Scenario (Default)
 * - Multiple pending contracts needing review/approval
 * - Mix of ticket priorities and statuses
 * - Realistic workload for a busy day
 */
export function generateBusyDayScenario(): ScenarioConfig {
  return {
    name: "Busy Day",
    description: "A typical busy workday with multiple items requiring attention",
    contracts: [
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
    ],
    tickets: generateBusyDayTickets(),
  };
}

function generateBusyDayTickets(): ITTicket[] {
  return [
    {
      id: "ticket-001",
      title: "VPN not connecting - Unable to access internal resources",
      description: "I've been trying to connect to the company VPN since this morning, but I keep getting a 'Connection timed out' error.",
      category: "network",
      status: "in_progress",
      priority: "high",
      createdAt: today(8, 30),
      updatedAt: hoursAgo(2),
      requester: { name: "Jennifer Martinez", email: "jennifer.martinez@company.com", department: "Sales" },
      assignee: { name: "Alex Kumar", email: "alex.kumar@company.com", team: "Network Operations" },
      tags: ["vpn", "remote-work", "urgent"],
      conversationHistory: [
        { id: "msg-001", author: "Jennifer Martinez", authorRole: "requester", message: "I've been trying to connect to the company VPN since this morning.", timestamp: today(8, 30), isInternal: false },
      ],
      attachments: [{ name: "vpn_error_screenshot.png", url: "#", type: "image/png" }],
      slaDeadline: hoursFromNow(6),
    },
    {
      id: "ticket-002",
      title: "Request new software installation - Adobe Creative Cloud",
      description: "I need Adobe Creative Cloud installed on my workstation for the new marketing campaign.",
      category: "software",
      status: "new",
      priority: "medium",
      createdAt: today(9, 45),
      updatedAt: today(9, 45),
      requester: { name: "Emily Chen", email: "emily.chen@company.com", department: "Marketing" },
      tags: ["software-request", "adobe", "approved"],
      conversationHistory: [
        { id: "msg-001", author: "Emily Chen", authorRole: "requester", message: "I need Adobe Creative Cloud installed.", timestamp: today(9, 45), isInternal: false },
      ],
      attachments: [{ name: "manager_approval_email.pdf", url: "#", type: "application/pdf" }],
      slaDeadline: daysFromNow(2, 9, 45),
    },
    {
      id: "ticket-003",
      title: "Laptop keyboard not working - Multiple keys unresponsive",
      description: "Several keys on my laptop keyboard have stopped working.",
      category: "hardware",
      status: "waiting_on_user",
      priority: "high",
      createdAt: yesterday(14, 20),
      updatedAt: hoursAgo(1),
      requester: { name: "Robert Williams", email: "robert.williams@company.com", department: "Finance" },
      assignee: { name: "Sarah Johnson", email: "sarah.johnson@company.com", team: "Desktop Support" },
      tags: ["hardware", "laptop", "keyboard"],
      conversationHistory: [
        { id: "msg-001", author: "Robert Williams", authorRole: "requester", message: "Several keys have stopped working.", timestamp: yesterday(14, 20), isInternal: false },
      ],
      attachments: [],
      slaDeadline: daysFromNow(1, 14, 20),
    },
  ];
}

/**
 * Under Control Scenario
 * - Few pending items, most resolved
 * - Low priority items only
 * - Clean inbox feeling
 */
export function generateUnderControlScenario(): ScenarioConfig {
  return {
    name: "Under Control",
    description: "A well-managed queue with minimal pending items",
    contracts: [
      {
        id: "contract-001",
        title: "Non-Disclosure Agreement - StartupCo",
        counterparty: "StartupCo Inc",
        type: "nda",
        status: "pending_review",
        value: 0,
        currency: "USD",
        createdAt: daysAgo(1, 10, 0),
        expiresAt: yearsFromNow(2, 10, 0),
        requestedBy: "Michael Chen",
        department: "Business Development",
        priority: "low",
        summary: "Standard mutual NDA for initial partnership discussions.",
        keyTerms: ["Mutual confidentiality", "2-year term", "Standard terms"],
        riskLevel: "low",
        attachments: [{ name: "NDA_Draft.pdf", url: "#", type: "application/pdf" }],
      },
      {
        id: "contract-002",
        title: "Vendor Agreement - Office Supplies Inc",
        counterparty: "Office Supplies Inc",
        type: "msa",
        status: "approved",
        value: 5000,
        currency: "USD",
        createdAt: daysAgo(7, 14, 0),
        expiresAt: yearsFromNow(1, 14, 0),
        requestedBy: "Lisa Thompson",
        department: "Operations",
        priority: "low",
        summary: "Annual office supplies vendor agreement.",
        keyTerms: ["1-year term", "Net 30 payment", "Volume discounts"],
        riskLevel: "low",
        attachments: [{ name: "Vendor_Agreement.pdf", url: "#", type: "application/pdf" }],
      },
    ],
    tickets: [
      {
        id: "ticket-001",
        title: "Request for second monitor - Work from home",
        description: "Would like to request a second monitor for my home office.",
        category: "hardware",
        status: "new",
        priority: "low",
        createdAt: hoursAgo(3),
        updatedAt: hoursAgo(3),
        requester: { name: "Chris Anderson", email: "chris.anderson@company.com", department: "Analytics" },
        tags: ["equipment-request", "wfh"],
        conversationHistory: [
          { id: "msg-001", author: "Chris Anderson", authorRole: "requester", message: "Request for second monitor.", timestamp: hoursAgo(3), isInternal: false },
        ],
        attachments: [],
        slaDeadline: daysFromNow(7, 10, 0),
      },
    ],
  };
}

/**
 * Fire Drill Scenario
 * - Multiple critical/urgent items
 * - System outages and critical issues
 * - High-pressure environment
 */
export function generateFireDrillScenario(): ScenarioConfig {
  return {
    name: "Fire Drill",
    description: "Critical situation with multiple urgent items requiring immediate attention",
    contracts: [
      {
        id: "contract-001",
        title: "URGENT: Emergency Services Agreement - CrisisResponse Inc",
        counterparty: "CrisisResponse Inc",
        type: "msa",
        status: "pending_approval",
        value: 500000,
        currency: "USD",
        createdAt: hoursAgo(4),
        expiresAt: monthsFromNow(6, 0, 0),
        requestedBy: "CEO Office",
        department: "Executive",
        priority: "urgent",
        summary: "Emergency engagement for crisis management services. Executive approval required within 24 hours.",
        keyTerms: [
          "Immediate start required",
          "24/7 support commitment",
          "Expedited payment terms",
          "Board approval obtained",
        ],
        riskLevel: "high",
        attachments: [{ name: "Emergency_MSA.pdf", url: "#", type: "application/pdf" }],
      },
      {
        id: "contract-002",
        title: "CRITICAL: Data Center Lease Extension",
        counterparty: "DataCenter Holdings LLC",
        type: "amendment",
        status: "pending_approval",
        value: 2000000,
        currency: "USD",
        createdAt: hoursAgo(6),
        expiresAt: daysFromNow(3, 0, 0),
        requestedBy: "David Park",
        department: "IT",
        priority: "urgent",
        summary: "Data center lease expires in 3 days. Extension must be signed to avoid service interruption.",
        keyTerms: [
          "2-year extension",
          "10% rate increase",
          "Must sign by Friday",
          "Service continuity critical",
        ],
        riskLevel: "high",
        attachments: [{ name: "Lease_Extension.pdf", url: "#", type: "application/pdf" }],
      },
      {
        id: "contract-003",
        title: "Time-Sensitive: Partnership Agreement - MegaCorp",
        counterparty: "MegaCorp International",
        type: "msa",
        status: "pending_approval",
        value: 5000000,
        currency: "USD",
        createdAt: daysAgo(1, 16, 0),
        expiresAt: yearsFromNow(3, 0, 0),
        requestedBy: "Sarah Johnson",
        department: "Engineering",
        priority: "urgent",
        summary: "Strategic partnership worth $5M annually. Competitor making counter-offer, must respond today.",
        keyTerms: [
          "Exclusive partnership",
          "$5M annual commitment",
          "3-year term",
          "Competitor deadline today",
        ],
        riskLevel: "medium",
        attachments: [
          { name: "Partnership_Agreement.pdf", url: "#", type: "application/pdf" },
          { name: "Financial_Terms.xlsx", url: "#", type: "application/vnd.ms-excel" },
        ],
      },
    ],
    tickets: [
      {
        id: "ticket-001",
        title: "CRITICAL - Production database is down",
        description: "Production database cluster is unresponsive. All customer-facing services affected.",
        category: "network",
        status: "in_progress",
        priority: "critical",
        createdAt: hoursAgo(1),
        updatedAt: hoursAgo(0, 15),
        requester: { name: "System Monitoring", email: "alerts@company.com", department: "Automated Alert" },
        assignee: { name: "Daniel Lee", email: "daniel.lee@company.com", team: "Infrastructure" },
        tags: ["critical", "database", "outage", "production"],
        conversationHistory: [
          { id: "msg-001", author: "System Monitoring", authorRole: "system", message: "Database cluster primary node unresponsive. Failover initiated.", timestamp: hoursAgo(1), isInternal: false },
          { id: "msg-002", author: "Daniel Lee", authorRole: "agent", message: "On it. Investigating cluster health.", timestamp: hoursAgo(0, 45), isInternal: true },
        ],
        attachments: [{ name: "error_logs.txt", url: "#", type: "text/plain" }],
        slaDeadline: hoursFromNow(1),
      },
      {
        id: "ticket-002",
        title: "URGENT - CEO laptop compromised",
        description: "CEO's laptop showing signs of malware. Immediate investigation required.",
        category: "access",
        status: "in_progress",
        priority: "critical",
        createdAt: hoursAgo(2),
        updatedAt: hoursAgo(0, 30),
        requester: { name: "Executive Assistant", email: "ea@company.com", department: "Executive" },
        assignee: { name: "Priya Patel", email: "priya.patel@company.com", team: "Security" },
        tags: ["security", "executive", "malware", "critical"],
        conversationHistory: [
          { id: "msg-001", author: "Executive Assistant", authorRole: "requester", message: "CEO's laptop showing unusual behavior. Possible security incident.", timestamp: hoursAgo(2), isInternal: false },
        ],
        attachments: [],
        slaDeadline: hoursFromNow(2),
      },
      {
        id: "ticket-003",
        title: "Customer data export failing - SLA breach imminent",
        description: "Scheduled data export for major customer failing. SLA breach in 2 hours.",
        category: "software",
        status: "escalated",
        priority: "critical",
        createdAt: hoursAgo(3),
        updatedAt: hoursAgo(1),
        requester: { name: "Customer Success", email: "cs@company.com", department: "Customer Success" },
        assignee: { name: "James Wilson", email: "james.wilson@company.com", team: "Enterprise Applications" },
        tags: ["customer", "sla", "data-export", "critical"],
        conversationHistory: [
          { id: "msg-001", author: "Customer Success", authorRole: "requester", message: "Major customer data export failing. They need it in 2 hours per SLA.", timestamp: hoursAgo(3), isInternal: false },
        ],
        attachments: [],
        slaDeadline: hoursFromNow(2),
      },
    ],
  };
}

/**
 * Get scenario configuration by type
 */
export function getScenarioConfig(scenarioType: DemoScenarioType = "busy-day"): ScenarioConfig {
  switch (scenarioType) {
    case "under-control":
      return generateUnderControlScenario();
    case "fire-drill":
      return generateFireDrillScenario();
    case "busy-day":
    default:
      return generateBusyDayScenario();
  }
}

/**
 * Available scenario types with descriptions
 */
export const availableScenarios: Array<{ type: DemoScenarioType; name: string; description: string }> = [
  { type: "busy-day", name: "Busy Day", description: "Typical busy workday with multiple items requiring attention (default)" },
  { type: "under-control", name: "Under Control", description: "Well-managed queue with minimal pending items" },
  { type: "fire-drill", name: "Fire Drill", description: "Critical situation with multiple urgent items" },
];
