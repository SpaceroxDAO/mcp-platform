# UI Component Testing Guide

This document provides comprehensive testing instructions for UI widgets that render in ChatGPT.

## Quick Start

1. Start the development servers:
   ```bash
   npm run dev
   ```

2. Navigate to the UI Component Tester:
   ```
   http://localhost:3000/test/ui-components
   ```

3. Select a widget and scenario to test

---

## UI Component Test Page

The test page at `/test/ui-components` provides:

- **Widget Selector**: Choose which widget to test
- **Scenario Selector**: Choose test data scenario (happy path, empty, error, loading)
- **Viewport Selector**: Test at different screen sizes (Desktop, Tablet, Mobile)
- **Data Preview**: View the exact JSON being passed to the widget
- **Test Results Tracker**: Mark tests as pass/fail and track overall progress

---

## Widgets and Test Scenarios

### 1. contract-list-card.html

**Purpose**: Display a list of contracts with filtering and action buttons

**Expected Data Structure**:
```typescript
{
  contracts: Array<{
    id: string;
    title: string;
    counterparty: string;
    type: "nda" | "msa" | "sow" | "amendment" | "renewal";
    status: "pending_review" | "pending_approval" | "approved" | "rejected" | "expired";
    value: number;
    currency: string;
    createdAt: string;  // ISO date
    expiresAt: string;  // ISO date
    requestedBy: string;
    department: string;
    priority: "low" | "medium" | "high" | "urgent";
    summary: string;
  }>;
  count: number;
}
```

**Test Scenarios**:

| Scenario | Description | Expected Behavior |
|----------|-------------|-------------------|
| Happy Path (3 contracts) | Normal data with 3 contracts | Shows list with all contracts, stats bar visible |
| Empty State | `contracts: []` | Shows "No pending contracts" message |
| Error State | `{ error: "..." }` | Shows error message with retry button |
| Loading State | `null` data | Shows spinner animation |
| Single Contract | One contract | Shows single card, stats hidden or minimal |
| Many Contracts (10) | 10 contracts | Scrollable list, performance OK |
| High Priority Only | Urgent/high priority | Red/orange borders, proper sorting |

**Accessibility Checklist**:
- [ ] "View Details" button keyboard accessible
- [ ] "Approve" button keyboard accessible
- [ ] Priority badges have sufficient contrast
- [ ] Screen reader announces contract count

---

### 2. contract-detail-view.html

**Purpose**: Display detailed information about a single contract

**Expected Data Structure**:
```typescript
{
  found: boolean;
  contract: {
    id: string;
    title: string;
    counterparty: string;
    type: string;
    status: string;
    value: number;
    currency: string;
    createdAt: string;
    expiresAt: string;
    requestedBy: string;
    department: string;
    priority: string;
    riskLevel: "low" | "medium" | "high";
    summary: string;
    keyTerms: string[];
    attachments: Array<{ name: string; url: string; type: string }>;
  } | null;
}
```

**Test Scenarios**:

| Scenario | Description | Expected Behavior |
|----------|-------------|-------------------|
| Happy Path | Full contract details | All sections populated |
| Not Found | `found: false` | "Contract not found" message |
| Minimal Data | Empty arrays, no summary | Graceful handling of missing optional data |
| High Risk | `riskLevel: "high"` | Risk indicator prominent, warning styling |

**Accessibility Checklist**:
- [ ] Key terms list properly structured
- [ ] Attachments links accessible
- [ ] Risk level visually and programmatically indicated
- [ ] Back/action buttons keyboard accessible

---

### 3. approval-confirmation.html

**Purpose**: Show confirmation after contract approval action

**Expected Data Structure**:
```typescript
{
  success: boolean;
  message: string;
  contract: {
    id: string;
    title: string;
    counterparty: string;
    value: number;
  } | null;
  approval: {
    approvedAt: string;  // ISO date
    approvedBy: string;
  } | null;
}
```

**Test Scenarios**:

| Scenario | Description | Expected Behavior |
|----------|-------------|-------------------|
| Success | `success: true` | Animated checkmark, success message |
| Error | `success: false` | Error message with retry option |
| With Notes | Long message with notes | Message wraps properly |

**Accessibility Checklist**:
- [ ] Success/error announced to screen readers
- [ ] "View All Contracts" button accessible
- [ ] Animation doesn't interfere with focus

---

### 4. generic-error.html

**Purpose**: Display generic error messages

**Expected Data Structure**:
```typescript
{
  error: string;
  message: string;
}
```

**Test Scenarios**:

| Scenario | Description | Expected Behavior |
|----------|-------------|-------------------|
| Default Error | Generic error | Error icon, message, retry button |
| Network Error | Connection issue | Helpful message about connectivity |
| Permission Error | Access denied | Clear explanation of the issue |

---

## Cross-Browser Testing

Test each widget in these browsers:

### Chrome (Latest)
- [ ] contract-list-card.html - All scenarios
- [ ] contract-detail-view.html - All scenarios
- [ ] approval-confirmation.html - All scenarios
- [ ] generic-error.html - All scenarios

### Firefox (Latest)
- [ ] contract-list-card.html - All scenarios
- [ ] contract-detail-view.html - All scenarios
- [ ] approval-confirmation.html - All scenarios
- [ ] generic-error.html - All scenarios

### Safari (Latest)
- [ ] contract-list-card.html - All scenarios
- [ ] contract-detail-view.html - All scenarios
- [ ] approval-confirmation.html - All scenarios
- [ ] generic-error.html - All scenarios

### Mobile (iOS Safari / Android Chrome)
- [ ] contract-list-card.html - Responsive layout
- [ ] contract-detail-view.html - Responsive layout
- [ ] approval-confirmation.html - Responsive layout
- [ ] generic-error.html - Responsive layout

---

## Accessibility Testing

### Keyboard Navigation
For each widget, verify:
- [ ] Can Tab to all interactive elements
- [ ] Tab order is logical
- [ ] Focus is visible on all elements
- [ ] Enter/Space activates buttons
- [ ] No keyboard traps

### Screen Reader Testing
Test with VoiceOver (Mac) or NVDA (Windows):
- [ ] Page title/heading announced
- [ ] Lists properly announced
- [ ] Button purposes clear
- [ ] Error messages announced
- [ ] Status changes announced

### Color Contrast
- [ ] All text meets WCAG AA (4.5:1 for normal, 3:1 for large)
- [ ] Priority badges readable
- [ ] Error states distinguishable
- [ ] Focus indicators visible

### Motion
- [ ] Animations respect `prefers-reduced-motion`
- [ ] Loading spinners don't cause issues
- [ ] Success animations non-essential

---

## Running Automated Tests

### Widget HTML Validation
```bash
# Check if widgets are accessible
curl -s http://localhost:8787/public/widgets/contract-list-card.html | head -1
# Should return: <!DOCTYPE html>
```

### Full Test Suite
```bash
# Run all tests including MCP tests
npm run test

# Run just the MCP integration tests
npm run test:mcp
```

---

## Test Results Template

Use this template to record test results:

```markdown
## Test Run: [DATE]

### Environment
- Browser: [Chrome/Firefox/Safari] [VERSION]
- OS: [macOS/Windows/Linux]
- Node: [VERSION]
- Tester: [NAME]

### contract-list-card.html
- [ ] PASS / FAIL - Happy Path (3 contracts)
- [ ] PASS / FAIL - Empty State
- [ ] PASS / FAIL - Error State
- [ ] PASS / FAIL - Loading State
- [ ] PASS / FAIL - Single Contract
- [ ] PASS / FAIL - Many Contracts (10)
- [ ] PASS / FAIL - High Priority Only

### contract-detail-view.html
- [ ] PASS / FAIL - Happy Path
- [ ] PASS / FAIL - Not Found
- [ ] PASS / FAIL - Minimal Data
- [ ] PASS / FAIL - High Risk

### approval-confirmation.html
- [ ] PASS / FAIL - Success
- [ ] PASS / FAIL - Error
- [ ] PASS / FAIL - With Notes

### generic-error.html
- [ ] PASS / FAIL - Default Error
- [ ] PASS / FAIL - Network Error
- [ ] PASS / FAIL - Permission Error

### Responsive (Mobile 375px)
- [ ] PASS / FAIL - All widgets render without horizontal scroll
- [ ] PASS / FAIL - Action buttons stack properly
- [ ] PASS / FAIL - Text is readable

### Accessibility
- [ ] PASS / FAIL - Keyboard navigation works
- [ ] PASS / FAIL - Focus states visible
- [ ] PASS / FAIL - Screen reader announces content

### Issues Found
[Document any issues here]
```

---

## Troubleshooting

### Widget Not Loading in Test Page

1. Check MCP server is running:
   ```bash
   curl http://localhost:8787/health
   ```

2. Check widget file exists:
   ```bash
   curl http://localhost:8787/public/widgets/contract-list-card.html | head -5
   ```

3. Check browser console for errors

### Data Not Injecting

The test page injects data via `window.openai.toolOutput`. If the widget doesn't update:

1. Check browser console for injection errors
2. Verify iframe has loaded (network tab)
3. Try the "Refresh" button on test page

### Cross-Origin Issues

If you see CORS errors:
1. Ensure both servers are running on expected ports
2. Check MCP server CORS configuration
3. Use the direct widget URL for debugging

---

## Widget Development Tips

### Expected `window.openai` API

Widgets can use these methods:

```javascript
// Get tool output data
const data = window.openai.toolOutput;

// Call another tool
await window.openai.callTool('tool_name', { arg: 'value' });

// Send a follow-up message
await window.openai.sendFollowUpMessage({ prompt: 'User message' });
```

### Event Listening

Widgets should listen for data availability:

```javascript
window.addEventListener('openai:set_globals', (event) => {
  const data = event.detail.globals.toolOutput;
  renderWidget(data);
});
```

### Debug Mode

Widgets include a debug panel (hidden by default):
```javascript
const DEBUG = true; // Enable in widget source
```

This shows the raw data received in the widget footer.
