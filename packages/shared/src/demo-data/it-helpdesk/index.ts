/**
 * IT Helpdesk Demo Data exports
 */

// Data sources and tickets
export {
  itHelpdeskDataSources,
  itTickets,
  generateITTickets,
  refreshTicketDates,
  getTicketsByStatus,
  getTicketById,
  getOpenTickets,
  getTicketsByAssignee,
  type ITTicket,
} from "./data-sources.js";

// Tools
export { itHelpdeskTools } from "./tools.js";

// UI Components
export { itHelpdeskUIComponents } from "./ui-components.js";

// Server Config
export { itHelpdeskServerConfig } from "./server-config.js";
