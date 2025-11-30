/**
 * IT Helpdesk Demo Data Sources
 */
import type { DataSource } from "../../schemas/index.js";
import {
  today,
  yesterday,
  daysAgo,
  daysFromNow,
  hoursAgo,
  hoursFromNow,
} from "../date-utils.js";

export const itHelpdeskDataSources: DataSource[] = [
  {
    id: "it-helpdesk-demo",
    name: "IT Helpdesk Demo Data",
    description: "Demo data source with sample IT support tickets for testing",
    type: "demo",
    connectionConfig: {
      type: "demo",
      seed: "it-helpdesk-2024",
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
 * IT Support Ticket interface
 */
export interface ITTicket {
  id: string;
  title: string;
  description: string;
  category: "hardware" | "software" | "network" | "access" | "other";
  status: "new" | "in_progress" | "waiting_on_user" | "escalated" | "resolved" | "closed";
  priority: "critical" | "high" | "medium" | "low";
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  requester: {
    name: string;
    email: string;
    department: string;
  };
  assignee?: {
    name: string;
    email: string;
    team: string;
  };
  tags: string[];
  conversationHistory: Array<{
    id: string;
    author: string;
    authorRole: "requester" | "agent" | "system";
    message: string;
    timestamp: string;
    isInternal: boolean;
  }>;
  attachments: Array<{
    name: string;
    url: string;
    type: string;
  }>;
  relatedTickets?: string[];
  slaDeadline?: string;
  resolution?: string;
}

/**
 * Generate fresh IT tickets with dates relative to today
 */
export function generateITTickets(): ITTicket[] {
  return [
    {
      id: "ticket-001",
      title: "VPN not connecting - Unable to access internal resources",
      description: "I've been trying to connect to the company VPN since this morning, but I keep getting a 'Connection timed out' error. I've tried restarting my laptop and reinstalling the VPN client, but nothing works. I need access to the internal file server for a client presentation tomorrow.",
      category: "network",
      status: "in_progress",
      priority: "high",
      createdAt: today(8, 30),
      updatedAt: hoursAgo(2),
      requester: {
        name: "Jennifer Martinez",
        email: "jennifer.martinez@company.com",
        department: "Sales",
      },
      assignee: {
        name: "Alex Kumar",
        email: "alex.kumar@company.com",
        team: "Network Operations",
      },
      tags: ["vpn", "remote-work", "urgent"],
      conversationHistory: [
        {
          id: "msg-001",
          author: "Jennifer Martinez",
          authorRole: "requester",
          message: "I've been trying to connect to the company VPN since this morning, but I keep getting a 'Connection timed out' error. I've tried restarting my laptop and reinstalling the VPN client, but nothing works.",
          timestamp: today(8, 30),
          isInternal: false,
        },
        {
          id: "msg-002",
          author: "System",
          authorRole: "system",
          message: "Ticket assigned to Alex Kumar (Network Operations)",
          timestamp: today(8, 35),
          isInternal: true,
        },
        {
          id: "msg-003",
          author: "Alex Kumar",
          authorRole: "agent",
          message: "Hi Jennifer, I'm looking into this now. Can you confirm which VPN client version you're using? Also, are you able to access any external websites?",
          timestamp: today(9, 0),
          isInternal: false,
        },
        {
          id: "msg-004",
          author: "Jennifer Martinez",
          authorRole: "requester",
          message: "I'm using GlobalProtect version 5.3.1. Yes, I can access external websites without any issues.",
          timestamp: today(9, 15),
          isInternal: false,
        },
      ],
      attachments: [
        { name: "vpn_error_screenshot.png", url: "#", type: "image/png" },
      ],
      slaDeadline: hoursFromNow(6),
    },
    {
      id: "ticket-002",
      title: "Request new software installation - Adobe Creative Cloud",
      description: "I need Adobe Creative Cloud installed on my workstation for the new marketing campaign materials. My manager (David Park) has approved this request. I specifically need Photoshop, Illustrator, and InDesign.",
      category: "software",
      status: "new",
      priority: "medium",
      createdAt: today(9, 45),
      updatedAt: today(9, 45),
      requester: {
        name: "Emily Chen",
        email: "emily.chen@company.com",
        department: "Marketing",
      },
      tags: ["software-request", "adobe", "approved"],
      conversationHistory: [
        {
          id: "msg-001",
          author: "Emily Chen",
          authorRole: "requester",
          message: "I need Adobe Creative Cloud installed on my workstation for the new marketing campaign materials. My manager (David Park) has approved this request. I specifically need Photoshop, Illustrator, and InDesign.",
          timestamp: today(9, 45),
          isInternal: false,
        },
      ],
      attachments: [
        { name: "manager_approval_email.pdf", url: "#", type: "application/pdf" },
      ],
      slaDeadline: daysFromNow(2, 9, 45),
    },
    {
      id: "ticket-003",
      title: "Laptop keyboard not working - Multiple keys unresponsive",
      description: "Several keys on my laptop keyboard have stopped working, including the 'E', 'T', and spacebar. I've tried cleaning the keyboard but it didn't help. This is seriously affecting my productivity.",
      category: "hardware",
      status: "waiting_on_user",
      priority: "high",
      createdAt: yesterday(14, 20),
      updatedAt: hoursAgo(1),
      requester: {
        name: "Robert Williams",
        email: "robert.williams@company.com",
        department: "Finance",
      },
      assignee: {
        name: "Sarah Johnson",
        email: "sarah.johnson@company.com",
        team: "Desktop Support",
      },
      tags: ["hardware", "laptop", "keyboard"],
      conversationHistory: [
        {
          id: "msg-001",
          author: "Robert Williams",
          authorRole: "requester",
          message: "Several keys on my laptop keyboard have stopped working, including the 'E', 'T', and spacebar. I've tried cleaning the keyboard but it didn't help.",
          timestamp: yesterday(14, 20),
          isInternal: false,
        },
        {
          id: "msg-002",
          author: "Sarah Johnson",
          authorRole: "agent",
          message: "Hi Robert, I can schedule a keyboard replacement for you. We have a Dell E5540 keyboard in stock. Are you available to bring your laptop to IT tomorrow between 10am-12pm?",
          timestamp: yesterday(15, 30),
          isInternal: false,
        },
        {
          id: "msg-003",
          author: "Sarah Johnson",
          authorRole: "agent",
          message: "Internal note: Checked inventory - we have 3 keyboards for this model in stock.",
          timestamp: yesterday(15, 32),
          isInternal: true,
        },
      ],
      attachments: [],
      slaDeadline: daysFromNow(1, 14, 20),
    },
    {
      id: "ticket-004",
      title: "Need access to Salesforce CRM - New hire",
      description: "I'm a new hire in the Sales team and need access to Salesforce CRM to start working on my accounts. My manager is Lisa Thompson and she said IT would set this up for me.",
      category: "access",
      status: "in_progress",
      priority: "medium",
      createdAt: today(7, 0),
      updatedAt: hoursAgo(3),
      requester: {
        name: "Michael Brooks",
        email: "michael.brooks@company.com",
        department: "Sales",
      },
      assignee: {
        name: "Priya Patel",
        email: "priya.patel@company.com",
        team: "Identity & Access",
      },
      tags: ["new-hire", "access-request", "salesforce"],
      conversationHistory: [
        {
          id: "msg-001",
          author: "Michael Brooks",
          authorRole: "requester",
          message: "I'm a new hire in the Sales team and need access to Salesforce CRM to start working on my accounts.",
          timestamp: today(7, 0),
          isInternal: false,
        },
        {
          id: "msg-002",
          author: "Priya Patel",
          authorRole: "agent",
          message: "Hi Michael, welcome to the team! I'm processing your Salesforce access request now. You should receive login credentials via email within the next hour.",
          timestamp: hoursAgo(3),
          isInternal: false,
        },
      ],
      attachments: [],
      slaDeadline: hoursFromNow(5),
    },
    {
      id: "ticket-005",
      title: "Email sync issues with Outlook mobile app",
      description: "My Outlook mobile app on iPhone stopped syncing emails 3 days ago. I can see new emails on my laptop but they don't appear on my phone. I've tried signing out and back in, but it still doesn't work.",
      category: "software",
      status: "escalated",
      priority: "medium",
      createdAt: daysAgo(3, 16, 0),
      updatedAt: hoursAgo(4),
      requester: {
        name: "Amanda Foster",
        email: "amanda.foster@company.com",
        department: "HR",
      },
      assignee: {
        name: "James Wilson",
        email: "james.wilson@company.com",
        team: "Enterprise Applications",
      },
      tags: ["email", "mobile", "outlook", "sync"],
      conversationHistory: [
        {
          id: "msg-001",
          author: "Amanda Foster",
          authorRole: "requester",
          message: "My Outlook mobile app on iPhone stopped syncing emails 3 days ago. I've tried signing out and back in, but it still doesn't work.",
          timestamp: daysAgo(3, 16, 0),
          isInternal: false,
        },
        {
          id: "msg-002",
          author: "James Wilson",
          authorRole: "agent",
          message: "Hi Amanda, I've checked your account and everything looks normal on the server side. Can you try removing your email account from the app completely and adding it again?",
          timestamp: daysAgo(2, 9, 0),
          isInternal: false,
        },
        {
          id: "msg-003",
          author: "Amanda Foster",
          authorRole: "requester",
          message: "I tried that but still no luck. Same problem persists.",
          timestamp: daysAgo(2, 11, 30),
          isInternal: false,
        },
        {
          id: "msg-004",
          author: "James Wilson",
          authorRole: "agent",
          message: "Escalating to Microsoft support - this appears to be a known issue affecting some Exchange Online accounts.",
          timestamp: hoursAgo(4),
          isInternal: true,
        },
      ],
      attachments: [],
      relatedTickets: ["ticket-008"],
      slaDeadline: hoursFromNow(4),
    },
    {
      id: "ticket-006",
      title: "Critical - Production server showing high CPU usage",
      description: "PROD-WEB-01 is showing 95%+ CPU usage for the past 30 minutes. Response times are degraded and we're starting to see timeout errors from users. Need immediate investigation.",
      category: "network",
      status: "in_progress",
      priority: "critical",
      createdAt: hoursAgo(2),
      updatedAt: hoursAgo(1),
      requester: {
        name: "System Monitoring",
        email: "alerts@company.com",
        department: "Automated Alert",
      },
      assignee: {
        name: "Daniel Lee",
        email: "daniel.lee@company.com",
        team: "Infrastructure",
      },
      tags: ["critical", "server", "performance", "production"],
      conversationHistory: [
        {
          id: "msg-001",
          author: "System Monitoring",
          authorRole: "system",
          message: "Automated alert: PROD-WEB-01 CPU usage exceeded 90% threshold. Current: 95.2%",
          timestamp: hoursAgo(2),
          isInternal: false,
        },
        {
          id: "msg-002",
          author: "Daniel Lee",
          authorRole: "agent",
          message: "Investigating now. Initial analysis shows a runaway process. Identifying the root cause.",
          timestamp: hoursAgo(1, 45),
          isInternal: true,
        },
        {
          id: "msg-003",
          author: "Daniel Lee",
          authorRole: "agent",
          message: "Found the issue - scheduled backup job running during peak hours. Terminating process and rescheduling.",
          timestamp: hoursAgo(1),
          isInternal: true,
        },
      ],
      attachments: [
        { name: "cpu_monitoring_chart.png", url: "#", type: "image/png" },
      ],
      slaDeadline: hoursFromNow(1),
    },
    {
      id: "ticket-007",
      title: "Printer not working - HP LaserJet on 3rd floor",
      description: "The shared printer (HP LaserJet Pro) on the 3rd floor near the break room isn't printing. Jobs are stuck in the queue and the display shows 'Paper Jam' but there's no paper jammed inside.",
      category: "hardware",
      status: "new",
      priority: "low",
      createdAt: hoursAgo(1),
      updatedAt: hoursAgo(1),
      requester: {
        name: "Kevin O'Brien",
        email: "kevin.obrien@company.com",
        department: "Operations",
      },
      tags: ["printer", "hardware", "3rd-floor"],
      conversationHistory: [
        {
          id: "msg-001",
          author: "Kevin O'Brien",
          authorRole: "requester",
          message: "The shared printer (HP LaserJet Pro) on the 3rd floor near the break room isn't printing. Jobs are stuck in the queue and the display shows 'Paper Jam' but there's no paper jammed inside.",
          timestamp: hoursAgo(1),
          isInternal: false,
        },
      ],
      attachments: [],
      slaDeadline: daysFromNow(3, 11, 15),
    },
    {
      id: "ticket-008",
      title: "Password reset request - Locked out of account",
      description: "I'm locked out of my Windows account after entering wrong password too many times. I forgot my new password that I set last week. Please help me reset it.",
      category: "access",
      status: "resolved",
      priority: "high",
      createdAt: today(7, 30),
      updatedAt: today(8, 0),
      resolvedAt: today(8, 0),
      requester: {
        name: "Nancy Taylor",
        email: "nancy.taylor@company.com",
        department: "Legal",
      },
      assignee: {
        name: "Priya Patel",
        email: "priya.patel@company.com",
        team: "Identity & Access",
      },
      tags: ["password-reset", "account-lockout", "urgent"],
      conversationHistory: [
        {
          id: "msg-001",
          author: "Nancy Taylor",
          authorRole: "requester",
          message: "I'm locked out of my Windows account after entering wrong password too many times. Please help!",
          timestamp: today(7, 30),
          isInternal: false,
        },
        {
          id: "msg-002",
          author: "Priya Patel",
          authorRole: "agent",
          message: "Hi Nancy, I've unlocked your account and sent a password reset link to your personal email on file. Please set a new password and you should be good to go!",
          timestamp: today(8, 0),
          isInternal: false,
        },
      ],
      attachments: [],
      resolution: "Account unlocked and password reset link sent. User confirmed access restored.",
    },
    {
      id: "ticket-009",
      title: "Request for second monitor - Work from home setup",
      description: "I'd like to request a second monitor for my home office setup. I'm doing a lot of data analysis work and having dual monitors would significantly improve my productivity. My manager has approved this request.",
      category: "hardware",
      status: "new",
      priority: "low",
      createdAt: hoursAgo(2),
      updatedAt: hoursAgo(2),
      requester: {
        name: "Chris Anderson",
        email: "chris.anderson@company.com",
        department: "Analytics",
      },
      tags: ["equipment-request", "wfh", "monitor"],
      conversationHistory: [
        {
          id: "msg-001",
          author: "Chris Anderson",
          authorRole: "requester",
          message: "I'd like to request a second monitor for my home office setup. My manager has approved this request.",
          timestamp: hoursAgo(2),
          isInternal: false,
        },
      ],
      attachments: [
        { name: "manager_approval.pdf", url: "#", type: "application/pdf" },
      ],
      slaDeadline: daysFromNow(7, 10, 30),
    },
    {
      id: "ticket-010",
      title: "Slow internet connection in Building B conference rooms",
      description: "All three conference rooms in Building B are experiencing very slow internet speeds. Video calls keep freezing and presentations lag when loading. Multiple employees have complained about this issue.",
      category: "network",
      status: "in_progress",
      priority: "high",
      createdAt: yesterday(15, 0),
      updatedAt: hoursAgo(3),
      requester: {
        name: "Lisa Thompson",
        email: "lisa.thompson@company.com",
        department: "Operations",
      },
      assignee: {
        name: "Alex Kumar",
        email: "alex.kumar@company.com",
        team: "Network Operations",
      },
      tags: ["network", "building-b", "conference-room", "wifi"],
      conversationHistory: [
        {
          id: "msg-001",
          author: "Lisa Thompson",
          authorRole: "requester",
          message: "All three conference rooms in Building B are experiencing very slow internet speeds. Video calls keep freezing.",
          timestamp: yesterday(15, 0),
          isInternal: false,
        },
        {
          id: "msg-002",
          author: "Alex Kumar",
          authorRole: "agent",
          message: "Thanks for reporting this, Lisa. I ran diagnostics and found that the access point in that wing is overloaded. We're scheduling a replacement for tomorrow morning.",
          timestamp: hoursAgo(3),
          isInternal: false,
        },
      ],
      attachments: [
        { name: "speed_test_results.png", url: "#", type: "image/png" },
      ],
      slaDeadline: daysFromNow(1, 15, 0),
    },
  ];
}

// Initialize tickets with fresh dates
export let itTickets: ITTicket[] = generateITTickets();

/**
 * Refresh all ticket dates to be relative to current time
 * Call this before demos to ensure dates are fresh
 */
export function refreshTicketDates(): void {
  itTickets = generateITTickets();
}

/**
 * Get tickets filtered by status
 */
export function getTicketsByStatus(status?: ITTicket["status"]): ITTicket[] {
  if (!status) return itTickets;
  return itTickets.filter((t) => t.status === status);
}

/**
 * Get a single ticket by ID
 */
export function getTicketById(id: string): ITTicket | undefined {
  return itTickets.find((t) => t.id === id);
}

/**
 * Get open tickets (not resolved or closed)
 */
export function getOpenTickets(): ITTicket[] {
  return itTickets.filter(
    (t) => t.status !== "resolved" && t.status !== "closed"
  );
}

/**
 * Get tickets assigned to a specific agent
 */
export function getTicketsByAssignee(email: string): ITTicket[] {
  return itTickets.filter((t) => t.assignee?.email === email);
}
