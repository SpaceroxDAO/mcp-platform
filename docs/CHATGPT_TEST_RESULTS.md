# ChatGPT Integration Test Results

Use this template to record test results. Copy this file for each test session.

---

## Test Session Information

| Field | Value |
|-------|-------|
| **Date** | YYYY-MM-DD |
| **Tester** | [Name] |
| **ChatGPT Version** | GPT-4 / GPT-4o / etc. |
| **ChatGPT Account Type** | Plus / Pro / Team |
| **MCP Server Version** | [commit hash or version] |
| **ngrok URL** | https://xxx.ngrok-free.app |
| **Browser** | Chrome / Firefox / Safari |
| **OS** | macOS / Windows / Linux |

---

## Pre-Test Checklist

- [ ] MCP server running on localhost:8787
- [ ] ngrok tunnel active
- [ ] Verified tunnel with curl
- [ ] Connector added to ChatGPT
- [ ] Fresh chat started

---

## Test Results

### Test 1: Tool Discovery

| Aspect | Status | Notes |
|--------|--------|-------|
| ChatGPT acknowledges capabilities | PASS / FAIL | |
| No connection errors | PASS / FAIL | |

**Screenshot:**
[Attach screenshot]

**Notes:**
```
[Any observations]
```

---

### Test 2: List Pending Contracts

| Aspect | Status | Notes |
|--------|--------|-------|
| Tool invoked correctly | PASS / FAIL | |
| UI widget renders | PASS / FAIL | |
| Contract data accurate | PASS / FAIL | |
| Action buttons visible | PASS / FAIL | |

**Prompt Used:**
```
[Exact prompt]
```

**Screenshot:**
[Attach screenshot of widget]

**Tool Response Time:** [X seconds]

**Notes:**
```
[Any observations]
```

---

### Test 3: Filter by Priority

| Aspect | Status | Notes |
|--------|--------|-------|
| Filtering works | PASS / FAIL | |
| Only matching contracts shown | PASS / FAIL | |

**Prompt Used:**
```
[Exact prompt]
```

**Screenshot:**
[Attach screenshot]

**Notes:**
```
[Any observations]
```

---

### Test 4: View Contract Details

| Aspect | Status | Notes |
|--------|--------|-------|
| Detail view renders | PASS / FAIL | |
| All fields displayed | PASS / FAIL | |
| Key terms visible | PASS / FAIL | |
| Attachments visible | PASS / FAIL | |

**Triggered By:** Button click / Prompt

**Prompt Used (if applicable):**
```
[Exact prompt]
```

**Screenshot:**
[Attach screenshot of detail view]

**Notes:**
```
[Any observations]
```

---

### Test 5: Approve Contract

| Aspect | Status | Notes |
|--------|--------|-------|
| Approval tool invoked | PASS / FAIL | |
| Success confirmation shown | PASS / FAIL | |
| Animated checkmark | PASS / FAIL | |
| Approval details shown | PASS / FAIL | |

**Triggered By:** Button click / Prompt

**Screenshot:**
[Attach screenshot of confirmation]

**Notes:**
```
[Any observations]
```

---

### Test 6: Error Handling - Invalid Contract

| Aspect | Status | Notes |
|--------|--------|-------|
| No crash | PASS / FAIL | |
| Graceful error message | PASS / FAIL | |
| Can continue conversation | PASS / FAIL | |

**Prompt Used:**
```
[Exact prompt]
```

**Screenshot:**
[Attach screenshot]

**Notes:**
```
[Any observations]
```

---

### Test 7: Follow-up Conversation

| Aspect | Status | Notes |
|--------|--------|-------|
| Contextual understanding | PASS / FAIL | |
| Correct contract fetched | PASS / FAIL | |

**Prompt Used:**
```
[Exact prompt]
```

**Notes:**
```
[Any observations]
```

---

### Test 8: Request Changes Button

| Aspect | Status | Notes |
|--------|--------|-------|
| Message appears in input | PASS / FAIL | |
| User can edit and send | PASS / FAIL | |

**Notes:**
```
[Any observations]
```

---

### Test 9: Widget Responsiveness

| Aspect | Status | Notes |
|--------|--------|-------|
| Adapts to narrow width | PASS / FAIL | |
| Text readable | PASS / FAIL | |
| Buttons clickable | PASS / FAIL | |

**Tested Window Sizes:**
- [ ] Full width
- [ ] 800px
- [ ] 500px (narrow)

**Notes:**
```
[Any observations]
```

---

### Test 10: Multiple Tool Calls

| Aspect | Status | Notes |
|--------|--------|-------|
| Both tools handled | PASS / FAIL | |
| Results coherent | PASS / FAIL | |

**Prompt Used:**
```
[Exact prompt]
```

**Notes:**
```
[Any observations]
```

---

## Summary

| Category | Passed | Failed | Total |
|----------|--------|--------|-------|
| Core Functionality | X | X | 5 |
| UI Rendering | X | X | 4 |
| Error Handling | X | X | 1 |
| **Total** | **X** | **X** | **10** |

### Overall Status: PASS / FAIL / PARTIAL

---

## Issues Found

### Issue 1: [Title]

**Severity:** Critical / High / Medium / Low

**Description:**
```
[Detailed description of the issue]
```

**Steps to Reproduce:**
1. [Step 1]
2. [Step 2]
3. [Step 3]

**Expected Behavior:**
```
[What should happen]
```

**Actual Behavior:**
```
[What actually happened]
```

**Screenshot:**
[Attach screenshot if applicable]

**Suggested Fix:**
```
[If you have ideas for fixing]
```

---

### Issue 2: [Title]

[Repeat format above]

---

## Performance Notes

| Metric | Value | Acceptable? |
|--------|-------|-------------|
| Tool discovery time | Xs | Yes / No |
| List contracts response | Xs | Yes / No |
| Detail view response | Xs | Yes / No |
| Widget render time | Xs | Yes / No |

---

## UX Observations

### What Worked Well
- [Positive observation 1]
- [Positive observation 2]

### Areas for Improvement
- [Suggestion 1]
- [Suggestion 2]

### User Confusion Points
- [Any prompts that didn't work as expected]
- [Any UI elements that were unclear]

---

## Follow-up Actions

- [ ] [Action item 1]
- [ ] [Action item 2]
- [ ] [Action item 3]

---

## Attachments

List of attached screenshots/recordings:
1. [filename] - [description]
2. [filename] - [description]

---

## Sign-off

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Tester | | | |
| Reviewer | | | |
