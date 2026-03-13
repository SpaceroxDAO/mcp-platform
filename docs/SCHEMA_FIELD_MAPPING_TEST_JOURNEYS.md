# Schema-Aware Field Mapping - User Journey Tests

## Overview
These test journeys validate the Sprint 1 features for improved UI component creation:
1. Schema Tree Browser
2. Auto-Map Fields Dialog
3. Path Validation
4. Tool-Component Linking with Mock Data

---

## Test Journeys

### Journey 1: Fresh Start - Create Tool with Mock Data and Auto-Map Fields
**Scenario**: A user creates a new tool with comprehensive mock data, creates a UI component, links them, and uses Auto-Map to generate all field mappings.

**Steps**:
1. Navigate to Tools page for a server
2. Create a new tool with rich mock JSON data (various field types)
3. Navigate to UI Components page
4. Create a new List View component
5. Link the component to the new tool
6. Open Fields tab - verify "schema available" indicator
7. Click "Auto-Map Fields" button
8. Verify all fields are detected with correct display types
9. Select fields and generate mappings
10. Save and verify field count increased

**Expected Results**:
- Schema browser shows tool output structure
- Display types are correctly inferred (datetime, currency, status, etc.)
- Auto-map detects all fields from mock data
- Generated fields have correct paths and display types

---

### Journey 2: Schema Browser Navigation and Click-to-Select
**Scenario**: User navigates the schema tree and clicks fields to auto-fill paths.

**Steps**:
1. Open existing component with linked tool (Project Tasks List)
2. Go to Fields tab
3. Click "Add Field" to create a new empty field
4. Expand the schema tree (tasks[] → assignee)
5. Click on a nested field (e.g., assignee.name)
6. Verify the source path is populated
7. Verify the display type suggestion is applied

**Expected Results**:
- Tree expands/collapses correctly
- Clicking a field populates the source path input
- Suggested display type is applied

---

### Journey 3: Schema Browser Search and Filter
**Scenario**: User searches for specific fields in a complex schema.

**Steps**:
1. Open component editor with linked tool
2. Go to Fields tab
3. Type "date" in the search box
4. Verify only date-related fields are shown (due_date, created_at)
5. Clear search
6. Type "assignee"
7. Verify assignee object and children are shown
8. Type non-existent term
9. Verify "no results" or empty state

**Expected Results**:
- Search filters tree to matching nodes
- Parent nodes are shown when children match
- Search is case-insensitive

---

### Journey 4: Auto-Map Conflict Detection
**Scenario**: User runs Auto-Map when some fields already exist.

**Steps**:
1. Open component with existing field mappings
2. Note which fields already exist (Name, Description, Status)
3. Click "Auto-Map Fields"
4. Verify existing fields show "Already exists" badge
5. Verify existing fields have disabled checkboxes
6. Verify count shows "X of Y selected" excluding existing
7. Try to generate - should only add non-existing fields

**Expected Results**:
- Existing fields are detected and disabled
- Cannot select already-mapped fields
- Only new fields are generated

---

### Journey 5: Display Type Intelligence
**Scenario**: Verify the schema inference correctly identifies field types.

**Steps**:
1. Create tool with mock data containing:
   - `created_at`, `updated_at` → should be datetime
   - `status` → should be status
   - `priority` → should be badge
   - `total_cost`, `budget` → should be currency
   - `email` → should be email
   - `website_url` → should be link
   - `description` → should be markdown/text
   - `is_active` → should detect boolean context
2. Create/link UI component
3. Open Auto-Map dialog
4. Verify each field has correct suggested display type

**Expected Results**:
- `*_at` fields → datetime
- `status` → status
- `priority` → badge
- `*cost`, `budget`, `price` → currency
- `email` → email
- `*url` → link

---

### Journey 6: Unlinked Component Warning State
**Scenario**: User opens a component that has no tool linked.

**Steps**:
1. Create a new UI component without linking to a tool
2. Open Fields tab
3. Verify warning message about no tool linked
4. Verify Auto-Map button is disabled or hidden
5. Verify schema browser shows empty state

**Expected Results**:
- Clear warning message displayed
- User guided to link a tool
- No schema browser when no data source

---

### Journey 7: Path Validation Feedback
**Scenario**: User manually enters paths and sees validation feedback.

**Steps**:
1. Open component with linked tool
2. Add a new field
3. Enter a valid path (e.g., `tasks[0].title`)
4. Verify green checkmark/valid indicator
5. Enter an invalid path (e.g., `tasks[0].nonexistent`)
6. Verify amber warning indicator
7. Enter malformed path (e.g., `tasks[`)
8. Verify error indicator

**Expected Results**:
- Valid paths show success indicator
- Invalid paths show warning with helpful message
- Malformed paths show error state

---

### Journey 8: Nested Object Expansion in Schema Browser
**Scenario**: User explores deeply nested data structures.

**Steps**:
1. Open component with mock data containing nested objects
2. Verify root-level fields are visible
3. Click expand icon on array field (tasks[])
4. Verify child fields appear
5. Click expand on nested object (assignee)
6. Verify grandchild fields appear (id, name, email)
7. Collapse parent - verify children hide
8. Click on nested field - verify full path is generated

**Expected Results**:
- Expand/collapse works correctly
- Nested paths are correctly formatted
- Visual hierarchy is clear

---

### Journey 9: End-to-End: New Server Scenario
**Scenario**: Complete flow for setting up a new business scenario.

**Steps**:
1. Navigate to IT Helpdesk server (different from Legal Ops)
2. Create new tool "get_system_alerts" with mock data:
   ```json
   {
     "alerts": [
       {
         "id": "alert-001",
         "severity": "critical",
         "title": "Database connection failure",
         "service": "payment-gateway",
         "triggered_at": "2024-01-15T10:30:00Z",
         "resolved": false,
         "assigned_to": {
           "name": "DevOps Team",
           "email": "devops@company.com"
         }
       }
     ]
   }
   ```
3. Create "System Alerts List" component
4. Link tool to component
5. Use Auto-Map to generate fields
6. Customize display types as needed
7. Save and verify in preview

**Expected Results**:
- Full workflow completes successfully
- Fields correctly mapped to alert data
- Component ready for use in test harness

---

## Test Execution Checklist

| Journey | Status | Notes |
|---------|--------|-------|
| 1. Fresh Start Auto-Map | ✅ | Auto-Map generated 8 fields with correct display types |
| 2. Click-to-Select | ✅ | Click on schema field auto-fills source path |
| 3. Search/Filter | ✅ | Search "date" filters to matching fields only |
| 4. Conflict Detection | ✅ | "Already exists" badge shown for existing fields |
| 5. Display Type Intelligence | ✅ | datetime, badge, number, email, text correctly inferred |
| 6. Unlinked Warning | ✅ | Warning displayed for components without linked tools |
| 7. Path Validation | ✅ | Valid paths show green checkmark |
| 8. Nested Expansion | ✅ | Nested objects expand to show child fields |
| 9. End-to-End New Scenario | ✅ | Created get_system_alerts tool and System Alerts List component in IT Helpdesk |

---

## Test Data Requirements

### Mock Data Set 1: Comprehensive Field Types
```json
{
  "total_count": 5,
  "items": [
    {
      "id": "item-001",
      "title": "Sample Item",
      "description": "A longer description with **markdown** support",
      "status": "active",
      "priority": "high",
      "total_cost": 1500.00,
      "budget": 2000.00,
      "created_at": "2024-01-10T09:00:00Z",
      "updated_at": "2024-01-12T14:30:00Z",
      "due_date": "2024-02-01",
      "owner": {
        "id": "user-1",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "website_url": "https://example.com",
      "is_active": true,
      "tags": ["important", "review"]
    }
  ]
}
```

### Mock Data Set 2: System Alerts
```json
{
  "alerts": [
    {
      "id": "alert-001",
      "severity": "critical",
      "title": "Database connection failure",
      "service": "payment-gateway",
      "triggered_at": "2024-01-15T10:30:00Z",
      "resolved": false,
      "resolution_time": null,
      "assigned_to": {
        "name": "DevOps Team",
        "email": "devops@company.com"
      },
      "impact_score": 95
    }
  ]
}
```
