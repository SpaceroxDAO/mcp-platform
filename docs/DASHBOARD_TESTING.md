# Admin Dashboard Testing Guide

This document provides a comprehensive testing checklist for the MCP Platform Admin Dashboard.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Page-by-Page Testing](#page-by-page-testing)
- [User Journey Tests](#user-journey-tests)
- [Component Tests](#component-tests)
- [Issue Tracking](#issue-tracking)
- [Test Results Template](#test-results-template)

---

## Prerequisites

### Start Development Servers

```bash
# From project root
npm run dev

# This starts:
# - Dashboard at http://localhost:3000
# - MCP Server at http://localhost:8787
```

### Verify Services

```bash
# Check dashboard
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000
# Expected: 200

# Check MCP server
curl http://localhost:8787/health
# Expected: {"status":"healthy",...}
```

---

## Page-by-Page Testing

### 1. Dashboard Home (`/`)

**URL:** http://localhost:3000

| Test | Steps | Expected | Status |
|------|-------|----------|--------|
| Page loads | Navigate to / | Dashboard content displays | [ ] |
| Stats cards display | View stats section | Shows server count, tool count, etc. | [ ] |
| Server status | Check status indicators | Shows online/offline status | [ ] |
| Quick actions | Click action buttons | Navigate to correct pages | [ ] |
| Demo mode toggle | Click toggle in header | Switches between demo modes | [ ] |
| Scenario selector | Change scenario | Data updates for selected scenario | [ ] |
| Sidebar navigation | Click sidebar items | Navigate to correct pages | [ ] |
| Sidebar collapse | Click collapse button | Sidebar collapses/expands | [ ] |

---

### 2. Servers List (`/servers`)

**URL:** http://localhost:3000/servers

| Test | Steps | Expected | Status |
|------|-------|----------|--------|
| Page loads | Navigate to /servers | Server list displays | [ ] |
| All servers display | Count servers | Shows all configured servers | [ ] |
| Server cards | View card content | Shows name, description, status | [ ] |
| Status indicators | Check badges | Green=online, Red=offline | [ ] |
| Click to detail | Click server card | Navigates to /servers/[id] | [ ] |
| Empty state | (If no servers) | Shows helpful message | [ ] |

**Servers to verify:**
- [ ] Legal Ops Server (`legal-ops-server`)
- [ ] IT Helpdesk Server (`it-helpdesk-server`)

---

### 3. Server Detail - Overview (`/servers/[id]`)

**URL:** http://localhost:3000/servers/legal-ops-server

| Test | Steps | Expected | Status |
|------|-------|----------|--------|
| Page loads | Navigate to server | Server info displays | [ ] |
| Server name | Check header | Shows correct server name | [ ] |
| Branding info | Check details | Shows description, colors | [ ] |
| Endpoint URL | Check endpoint section | Shows MCP endpoint URL | [ ] |
| Copy URL button | Click copy button | URL copied to clipboard | [ ] |
| Status badge | Check status | Shows current status | [ ] |
| Tool count | Check stats | Shows correct tool count | [ ] |
| UI Component count | Check stats | Shows correct component count | [ ] |
| Tab navigation | Click tabs | Switches between sections | [ ] |

---

### 4. Server Detail - Tools Tab (`/servers/[id]/tools`)

**URL:** http://localhost:3000/servers/legal-ops-server/tools

| Test | Steps | Expected | Status |
|------|-------|----------|--------|
| Tools list loads | Click Tools tab | All tools display | [ ] |
| Tool cards | View card content | Shows name, description | [ ] |
| Enabled indicator | Check toggle state | Shows enabled/disabled | [ ] |
| Toggle enable | Click toggle | Tool enables/disables | [ ] |
| Edit button | Click Edit | Opens tool editor | [ ] |
| Test button | Click Test | Opens test panel | [ ] |
| Add tool button | Click Add Tool | Opens add wizard | [ ] |
| Search/filter | Type in search | Filters tool list | [ ] |

**Tools to verify (Legal Ops):**
- [ ] get_pending_contracts
- [ ] get_contract_details
- [ ] approve_contract

---

### 5. Tool Editor (`/servers/[id]/tools/[toolId]`)

**URL:** http://localhost:3000/servers/legal-ops-server/tools/get_pending_contracts

| Test | Steps | Expected | Status |
|------|-------|----------|--------|
| Page loads | Navigate to tool | Editor loads with data | [ ] |
| Name field | View/edit name | Shows correct name | [ ] |
| Description field | View/edit description | Shows correct description | [ ] |
| Input schema | View schema editor | Shows JSON schema | [ ] |
| Schema validation | Enter invalid JSON | Shows error message | [ ] |
| Data source dropdown | Click dropdown | Shows available sources | [ ] |
| UI component dropdown | Click dropdown | Shows available components | [ ] |
| Test panel | Click Test | Shows test interface | [ ] |
| Test execution | Run test | Shows tool output | [ ] |
| Save button | Click Save | Shows success toast | [ ] |
| Cancel button | Click Cancel | Returns to list | [ ] |
| Breadcrumb navigation | Click breadcrumb | Returns to correct page | [ ] |

---

### 6. Server Detail - UI Components Tab (`/servers/[id]/ui-components`)

**URL:** http://localhost:3000/servers/legal-ops-server/ui-components

| Test | Steps | Expected | Status |
|------|-------|----------|--------|
| Components list loads | Click UI Components tab | All components display | [ ] |
| Component cards | View card content | Shows name, type | [ ] |
| Preview thumbnail | Check preview area | Shows component preview | [ ] |
| Edit button | Click Edit | Opens component editor | [ ] |
| Duplicate button | Click Duplicate | Creates copy | [ ] |
| Delete button | Click Delete | Shows confirmation | [ ] |
| Add component button | Click Add | Opens create dialog | [ ] |

**Components to verify (Legal Ops):**
- [ ] contract-list-card
- [ ] contract-detail-view
- [ ] approval-confirmation

---

### 7. UI Component Editor (`/servers/[id]/ui-components/[componentId]`)

**URL:** http://localhost:3000/servers/legal-ops-server/ui-components/contract-list-card

| Test | Steps | Expected | Status |
|------|-------|----------|--------|
| Page loads | Navigate to component | Editor loads with data | [ ] |
| Name field | View/edit name | Shows correct name | [ ] |
| Template type dropdown | Click dropdown | Shows template options | [ ] |
| Field mappings section | View mappings | Shows all mappings | [ ] |
| Add field mapping | Click Add | Opens mapping form | [ ] |
| Edit field mapping | Click edit on mapping | Opens editor | [ ] |
| Remove field mapping | Click remove | Removes mapping | [ ] |
| Drag reorder | Drag mapping | Reorders list | [ ] |
| Actions section | View actions | Shows action buttons | [ ] |
| Add action | Click Add Action | Opens action form | [ ] |
| Edit action | Click edit on action | Opens editor | [ ] |
| Remove action | Click remove | Removes action | [ ] |
| Live preview | Make changes | Preview updates | [ ] |
| Preview data selector | Change data set | Preview updates | [ ] |
| Save button | Click Save | Shows success toast | [ ] |
| Cancel button | Click Cancel | Returns to list | [ ] |

---

### 8. Connect Page (`/servers/[id]/connect`)

**URL:** http://localhost:3000/servers/legal-ops-server/connect

| Test | Steps | Expected | Status |
|------|-------|----------|--------|
| Page loads | Navigate to Connect | Instructions display | [ ] |
| MCP URL displayed | Check URL section | Shows correct URL | [ ] |
| Copy URL button | Click Copy | URL copied, toast shown | [ ] |
| ChatGPT instructions | Check section | Shows setup steps | [ ] |
| Custom GPT instructions | Check section | Shows GPT setup | [ ] |
| QR code (if any) | Check QR section | QR renders correctly | [ ] |
| Open MCP Inspector | Click button | Opens inspector URL | [ ] |

---

### 9. Test Harness (`/servers/[id]/test`)

**URL:** http://localhost:3000/servers/legal-ops-server/test

| Test | Steps | Expected | Status |
|------|-------|----------|--------|
| Page loads | Navigate to Test | Chat interface displays | [ ] |
| Chat input | Type message | Input accepts text | [ ] |
| Send message | Press Enter/Send | Message appears in chat | [ ] |
| AI response | Wait for response | AI responds with tool calls | [ ] |
| Tool execution | Observe tool call | Tool executes, shows result | [ ] |
| UI widget renders | Check response | Widget renders in chat | [ ] |
| Widget buttons | Click widget button | Action triggers | [ ] |
| Clear chat | Click Clear | Chat history cleared | [ ] |
| Debug panel | Toggle debug | Shows/hides debug info | [ ] |
| Tool list | Check sidebar | Shows available tools | [ ] |

**Test prompts:**
- [ ] "Show me pending contracts" → List renders
- [ ] "What's the status of contract-001?" → Detail view renders
- [ ] "Approve the Acme contract" → Confirmation renders

---

### 10. Demo Page (`/demo`)

**URL:** http://localhost:3000/demo

| Test | Steps | Expected | Status |
|------|-------|----------|--------|
| Page loads | Navigate to /demo | Demo guide displays | [ ] |
| Instructions clear | Read content | Steps are understandable | [ ] |
| Links work | Click internal links | Navigate correctly | [ ] |
| Demo scenarios | Check scenario list | Shows available demos | [ ] |

---

### 11. UI Component Tester (`/test/ui-components`)

**URL:** http://localhost:3000/test/ui-components

| Test | Steps | Expected | Status |
|------|-------|----------|--------|
| Page loads | Navigate to page | Tester interface displays | [ ] |
| Widget selector | Change widget | Dropdown shows all widgets | [ ] |
| Scenario selector | Change scenario | Shows available scenarios | [ ] |
| Viewport selector | Click size buttons | Changes preview width | [ ] |
| Widget preview | View iframe | Widget renders | [ ] |
| Data panel | View data tab | Shows JSON data | [ ] |
| Pass/Fail buttons | Click buttons | Updates test status | [ ] |
| Refresh button | Click Refresh | Reloads widget | [ ] |
| Copy data button | Click Copy | Data copied to clipboard | [ ] |

---

## User Journey Tests

### Journey 1: First-Time Setup

**Goal:** New user exploring the dashboard

| Step | Action | Expected Result | Status |
|------|--------|-----------------|--------|
| 1 | Open http://localhost:3000 | Dashboard loads | [ ] |
| 2 | Read dashboard stats | Understand system overview | [ ] |
| 3 | Click on a server card | Navigate to server detail | [ ] |
| 4 | Explore tabs | Understand server configuration | [ ] |
| 5 | Click Connect tab | See connection instructions | [ ] |
| 6 | Copy MCP URL | URL in clipboard | [ ] |

---

### Journey 2: Configure a Tool

**Goal:** Modify an existing tool's configuration

| Step | Action | Expected Result | Status |
|------|--------|-----------------|--------|
| 1 | Navigate to /servers/legal-ops-server | Server page loads | [ ] |
| 2 | Click Tools tab | Tools list displays | [ ] |
| 3 | Click Edit on get_pending_contracts | Editor opens | [ ] |
| 4 | Modify description | Text updates | [ ] |
| 5 | Click Test | Test panel opens | [ ] |
| 6 | Run test | Tool executes, shows output | [ ] |
| 7 | Click Save | Success toast appears | [ ] |
| 8 | Navigate back to list | Tool shows updated info | [ ] |

---

### Journey 3: Create New UI Component

**Goal:** Add a new UI component from scratch

| Step | Action | Expected Result | Status |
|------|--------|-----------------|--------|
| 1 | Navigate to UI Components tab | Components list displays | [ ] |
| 2 | Click Add Component | Create dialog opens | [ ] |
| 3 | Select template type | Type options shown | [ ] |
| 4 | Enter name and description | Fields accept input | [ ] |
| 5 | Click Create | Editor opens | [ ] |
| 6 | Add field mappings | Mapping added to list | [ ] |
| 7 | Add action button | Action added to list | [ ] |
| 8 | View live preview | Preview shows component | [ ] |
| 9 | Save component | Success toast, navigates back | [ ] |
| 10 | Verify in list | New component appears | [ ] |

---

### Journey 4: Test in Simulated ChatGPT

**Goal:** Verify tools work in the test harness

| Step | Action | Expected Result | Status |
|------|--------|-----------------|--------|
| 1 | Navigate to /servers/legal-ops-server/test | Chat interface loads | [ ] |
| 2 | Type "Show me contracts needing approval" | Message sent | [ ] |
| 3 | Wait for response | AI calls get_pending_contracts | [ ] |
| 4 | View rendered widget | Contract list card displays | [ ] |
| 5 | Click "View Details" on a contract | get_contract_details called | [ ] |
| 6 | View detail widget | Contract detail view displays | [ ] |
| 7 | Click "Approve" button | approve_contract called | [ ] |
| 8 | View confirmation | Approval confirmation displays | [ ] |

---

### Journey 5: Full Demo Flow

**Goal:** Complete end-to-end demonstration

| Step | Action | Expected Result | Status |
|------|--------|-----------------|--------|
| 1 | Start at dashboard (/) | Dashboard displays | [ ] |
| 2 | Verify Legal Ops server is online | Status is green | [ ] |
| 3 | Click Legal Ops server | Detail page loads | [ ] |
| 4 | Review tools (3 expected) | Tools display correctly | [ ] |
| 5 | Review UI components (3 expected) | Components display correctly | [ ] |
| 6 | Go to Connect page | Instructions display | [ ] |
| 7 | Copy MCP URL | URL copied | [ ] |
| 8 | Go to Test page | Chat interface loads | [ ] |
| 9 | Complete test conversation | All tools work | [ ] |
| 10 | Return to dashboard | Navigation works | [ ] |

---

## Component Tests

### Header Component

| Test | Expected | Status |
|------|----------|--------|
| Title displays | Shows page title | [ ] |
| Sidebar toggle works | Collapses/expands sidebar | [ ] |
| Search input (if present) | Accepts input | [ ] |
| Demo mode toggle | Switches modes | [ ] |
| Scenario selector | Changes scenario | [ ] |
| Notifications button | Shows dropdown | [ ] |

### Sidebar Component

| Test | Expected | Status |
|------|----------|--------|
| Logo displays | Shows logo/branding | [ ] |
| Nav items display | All items visible | [ ] |
| Active state | Current page highlighted | [ ] |
| Click navigation | Navigates correctly | [ ] |
| Collapse animation | Smooth transition | [ ] |
| Server list (if shown) | Servers display | [ ] |

### Card Components

| Test | Expected | Status |
|------|----------|--------|
| Card displays | Content visible | [ ] |
| Header/title | Correct styling | [ ] |
| Actions (buttons) | Clickable | [ ] |
| Hover state | Visual feedback | [ ] |

### Form Components

| Test | Expected | Status |
|------|----------|--------|
| Input fields | Accept text | [ ] |
| Select dropdowns | Show options | [ ] |
| Validation errors | Display correctly | [ ] |
| Submit button | Triggers action | [ ] |
| Cancel button | Cancels action | [ ] |

### Toast/Notifications

| Test | Expected | Status |
|------|----------|--------|
| Success toast | Green, auto-dismiss | [ ] |
| Error toast | Red, stays visible | [ ] |
| Position | Top-right corner | [ ] |
| Dismissible | Click to close | [ ] |

---

## Issue Tracking

### Severity Levels

| Level | Description | Action Required |
|-------|-------------|-----------------|
| **Critical** | Blocks demo, crashes | Fix before demo |
| **High** | Major feature broken | Fix ASAP |
| **Medium** | Feature partially works | Fix when possible |
| **Low** | Minor visual issue | Nice to fix |

### Issue Template

```markdown
### Issue: [Brief Title]

**Severity:** Critical / High / Medium / Low

**Page/Component:** [URL or component name]

**Steps to Reproduce:**
1. [Step 1]
2. [Step 2]
3. [Step 3]

**Expected Behavior:**
[What should happen]

**Actual Behavior:**
[What actually happens]

**Screenshot:**
[Attach if helpful]

**Browser/OS:**
[Chrome 120 / macOS 14.1]

**Notes:**
[Any additional context]
```

---

## Test Results Template

### Test Session: [DATE]

**Tester:** [Name]
**Browser:** [Chrome/Firefox/Safari]
**OS:** [macOS/Windows]
**Dashboard URL:** http://localhost:3000
**MCP Server URL:** http://localhost:8787

### Summary

| Category | Passed | Failed | Blocked |
|----------|--------|--------|---------|
| Dashboard Home | /X | /X | /X |
| Servers List | /X | /X | /X |
| Server Detail | /X | /X | /X |
| Tools | /X | /X | /X |
| UI Components | /X | /X | /X |
| Connect | /X | /X | /X |
| Test Harness | /X | /X | /X |
| User Journeys | /X | /X | /X |
| **Total** | **/X** | **/X** | **/X** |

### Issues Found

1. [Issue summary] - Severity: X
2. [Issue summary] - Severity: X

### Recommendations

- [Recommendation 1]
- [Recommendation 2]

### Sign-off

- [ ] All critical issues resolved
- [ ] Demo-ready
