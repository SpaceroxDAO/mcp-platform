# UI Component Creation System - Improvement Roadmap

> A comprehensive plan to create a robust, schema-aware, visual UI component creation system for the MCP Platform.

## Executive Summary

The current UI component creation process requires users to manually configure field mappings without visibility into the actual data structure. This roadmap outlines improvements across **3 phases** to create an intelligent, visual builder that dramatically improves the user experience.

**Key Goals:**
- Schema-aware field mapping with auto-completion
- Visual drag-and-drop builder
- Live preview with actual tool data
- Intelligent auto-generation of field mappings
- Comprehensive validation with helpful feedback

---

## Table of Contents

1. [Current State Analysis](#current-state-analysis)
2. [Phase 1: Foundation Improvements](#phase-1-foundation-improvements)
3. [Phase 2: Visual Builder](#phase-2-visual-builder)
4. [Phase 3: Advanced Features](#phase-3-advanced-features)
5. [Implementation Timeline](#implementation-timeline)
6. [Technical Architecture](#technical-architecture)

---

## Current State Analysis

### Existing Workflow

```
User clicks "Create Component"
       ↓
Select template (4 types)
       ↓
Enter name/description
       ↓
System generates default fields (template-based, not data-aware)
       ↓
Navigate to editor
       ↓
Manually configure fields (no schema guidance)
       ↓
Preview with hard-coded sample data
       ↓
Save
```

### Current Limitations

| Area | Limitation | Impact |
|------|------------|--------|
| Field Mapping | Manual path entry without schema visibility | High error rate, poor UX |
| Preview | Hard-coded sample data | Can't verify real data rendering |
| Validation | No path validation | Runtime errors |
| Templates | Only 4 of 10 types implemented | Limited flexibility |
| Actions | No argument mapping UI | Complex configuration |
| Versioning | No undo/history | Risk of losing work |

### Current File Structure

```
apps/web/src/components/ui-components/
├── create-component-dialog.tsx      # 2-step creation wizard
├── ui-component-editor-content.tsx  # Main editor (4 tabs)
├── field-mapping-editor.tsx         # Field configuration
├── actions-editor.tsx               # Action button configuration
├── component-preview-simple.tsx     # HTML-string preview
└── ui-components-list-content.tsx   # Component grid view

packages/shared/src/
├── schemas/
│   └── ui-component.ts              # Zod schemas
└── demo-data/
    ├── ui-components.ts             # Legal ops components
    └── it-helpdesk/ui-components.ts # IT helpdesk components
```

---

## Phase 1: Foundation Improvements

> **Goal:** Make field mapping intelligent and data-aware

### 1.1 Schema Inference Utilities

**Location:** `packages/shared/src/utils/schema-inference.ts`

**Purpose:** Extract and analyze data structures from tool responses

```typescript
// Core types
interface SchemaNode {
  path: string;           // e.g., "data.contract.title"
  type: 'string' | 'number' | 'boolean' | 'date' | 'array' | 'object';
  sampleValue?: any;
  children?: SchemaNode[];
  suggestedDisplayType?: DisplayType;
  suggestedLabel?: string;
}

interface SchemaInferenceResult {
  rootNode: SchemaNode;
  flatPaths: string[];
  suggestions: FieldSuggestion[];
}

// Core functions
function inferSchemaFromData(data: unknown): SchemaNode;
function suggestDisplayType(path: string, value: unknown): DisplayType;
function suggestLabel(path: string): string;
function validatePath(path: string, schema: SchemaNode): boolean;
function getValueAtPath(data: unknown, path: string): unknown;
```

**Intelligence Rules:**

| Pattern | Suggested Display Type |
|---------|----------------------|
| `*_at`, `*At`, `*Date`, `*Time` | `datetime` |
| `status`, `state` | `status` |
| `email`, `*Email` | `email` |
| `phone`, `*Phone` | `phone` |
| `url`, `*Url`, `*URL`, `link` | `link` |
| `price`, `value`, `amount`, `cost`, `total` | `currency` |
| `id`, `*Id`, `*_id` | `text` (hidden by default) |
| `description`, `summary`, `notes` | `text` (multiline) |
| `image`, `*Image`, `avatar`, `thumbnail` | `image` |
| `progress`, `percent`, `*Percent` | `progress` |

---

### 1.2 Schema Tree Browser Component

**Location:** `apps/web/src/components/ui-components/schema-tree-browser.tsx`

**Purpose:** Visual tree view of data structure with click-to-select

```
┌─────────────────────────────────────┐
│ 📂 Tool Output Schema               │
├─────────────────────────────────────┤
│ ▼ data                              │
│   ▼ contract                        │
│     • id (string)          [Select] │
│     • title (string)       [Select] │
│     • value (number)       [Select] │
│     ▼ parties                       │
│       • buyer (string)     [Select] │
│       • seller (string)    [Select] │
│   • status (string)        [Select] │
│   • createdAt (date)       [Select] │
└─────────────────────────────────────┘
```

**Features:**
- Collapsible tree navigation
- Type indicators with icons
- Sample value preview on hover
- Click to select path
- Search/filter paths
- Keyboard navigation

**Props:**
```typescript
interface SchemaTreeBrowserProps {
  schema: SchemaNode;
  onSelectPath: (path: string, node: SchemaNode) => void;
  selectedPath?: string;
  searchQuery?: string;
}
```

---

### 1.3 Enhanced Field Mapping Editor

**Location:** Update `apps/web/src/components/ui-components/field-mapping-editor.tsx`

**New Features:**

1. **Integrated Schema Browser**
   - Side panel showing tool output structure
   - Click path → auto-populate sourcePath

2. **Path Validation**
   - Real-time validation against schema
   - Red border + error message for invalid paths
   - Suggestions for similar valid paths

3. **Auto-Suggest Display Type**
   - When path selected, auto-suggest appropriate display type
   - User can override suggestion

4. **Smart Label Generation**
   - Generate human-readable label from path
   - `data.contract.buyerName` → "Buyer Name"

**Updated UI:**
```
┌─────────────────────────────────────────────────────────────────┐
│ Field Mapping Editor                                            │
├─────────────────────────┬───────────────────────────────────────┤
│ Schema Browser          │ Field Configuration                   │
│                         │                                       │
│ ▼ data                  │ Label: [Contract Title            ]  │
│   ▼ contract            │                                       │
│     • title ←SELECTED   │ Source Path:                          │
│     • value             │ [data.contract.title             ] ✓  │
│     • status            │                                       │
│                         │ Display Type: [text ▼] (suggested)    │
│                         │                                       │
│                         │ ☑ Visible  ☐ Required                │
└─────────────────────────┴───────────────────────────────────────┘
```

---

### 1.4 Live Data Preview

**Location:** Update `apps/web/src/components/ui-components/component-preview-simple.tsx`

**New Features:**

1. **Data Source Selection**
   - Mock Response (from linked tool)
   - Custom JSON (editable)
   - Empty state
   - Error state

2. **Array Navigation**
   - For list data, navigate through items
   - "Item 1 of 5" selector

3. **Field Highlighting**
   - Hover over preview element → highlight source path
   - Hover over field config → highlight in preview

4. **Responsive Preview**
   - Mobile (375px)
   - Tablet (768px)
   - Desktop (full width)

**Updated UI:**
```
┌─────────────────────────────────────────────────────────────────┐
│ Preview                                                         │
├─────────────────────────────────────────────────────────────────┤
│ Data: [● Mock Response ▼]  Item: [◀ 1 of 5 ▶]  Size: [📱💻]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │                                                         │   │
│   │   Acme Corp Services Agreement                          │   │
│   │   ─────────────────────────────────────────────────     │   │
│   │   Status: Pending Approval    Value: $125,000           │   │
│   │   Created: Jan 15, 2024                                 │   │
│   │                                                         │   │
│   │   [Approve]  [Reject]                                   │   │
│   │                                                         │   │
│   └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 1.5 Auto-Map Fields Feature

**Location:** New component `apps/web/src/components/ui-components/auto-map-dialog.tsx`

**Purpose:** Automatically generate field mappings from tool output

**Workflow:**
1. User clicks "Auto-Map Fields" button
2. System analyzes linked tool's mockResponse
3. Presents suggested field mappings
4. User selects which to include
5. Fields generated with smart defaults

**UI:**
```
┌─────────────────────────────────────────────────────────────────┐
│ Auto-Map Fields                                          [×]    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Analyzing tool: get_pending_contracts                           │
│                                                                 │
│ Detected fields:                                                │
│                                                                 │
│ ☑ id          → "ID"           (text, hidden)                  │
│ ☑ title       → "Title"        (text)                          │
│ ☑ value       → "Value"        (currency: USD)                 │
│ ☑ status      → "Status"       (status badge)                  │
│ ☑ createdAt   → "Created"      (date)                          │
│ ☐ internalRef → "Internal Ref" (text)                          │
│ ☐ metadata    → "Metadata"     (json)                          │
│                                                                 │
│ Selected: 5 fields                                              │
│                                                                 │
│                              [Cancel]  [Generate Fields]        │
└─────────────────────────────────────────────────────────────────┘
```

---

## Phase 2: Visual Builder

> **Goal:** Drag-and-drop visual editing experience

### 2.1 Drag-and-Drop Field Builder

**Dependencies:** `@dnd-kit/core`, `@dnd-kit/sortable`

**Features:**
- Drag fields to reorder
- Drag from schema browser to add
- Visual drop zones
- Smooth animations

### 2.2 Field Groups & Sections

**New Schema Addition:**
```typescript
interface FieldGroup {
  id: string;
  label: string;
  collapsible: boolean;
  defaultCollapsed: boolean;
  fields: string[]; // fieldKey references
  order: number;
  styling?: {
    backgroundColor?: string;
    borderStyle?: 'none' | 'solid' | 'dashed';
  };
}

// Update UIComponent
interface UIComponent {
  // ... existing fields
  fieldGroups?: FieldGroup[];
}
```

### 2.3 Conditional Visibility Rules

**New Schema Addition:**
```typescript
interface VisibilityRule {
  field: string;
  operator: 'equals' | 'notEquals' | 'contains' | 'greaterThan' | 'lessThan' | 'isEmpty' | 'isNotEmpty';
  value?: any;
}

interface ConditionalVisibility {
  rules: VisibilityRule[];
  logic: 'and' | 'or';
}

// Update FieldMapping
interface FieldMapping {
  // ... existing fields
  conditionalVisibility?: ConditionalVisibility;
}
```

### 2.4 Computed Fields

**New Schema Addition:**
```typescript
interface ComputedField extends Omit<FieldMapping, 'sourcePath'> {
  expression: string;  // e.g., "{{value}} * 1.1"
  isComputed: true;
}

// Expression syntax:
// - {{fieldKey}} - reference other fields
// - Basic math: +, -, *, /
// - Functions: now(), daysDiff(), uppercase(), lowercase(), currency()
```

### 2.5 Visual Action Flow Builder

**Features:**
- Flowchart-style action visualization
- Drag to connect action steps
- Conditional branches
- Input collection nodes
- Success/failure handlers

---

## Phase 3: Advanced Features

> **Goal:** Professional-grade tooling

### 3.1 Remaining Template Types

| Template | Priority | Description |
|----------|----------|-------------|
| `table-view` | High | Sortable data tables |
| `status-card` | Medium | Simple status indicators |
| `confirmation` | Medium | Success messages |
| `error` | Medium | Error displays |
| `chart` | Low | Data visualizations |
| `custom` | Low | Raw HTML templates |

### 3.2 Component Library

Pre-built component templates for common use cases:
- Approval workflows
- Data entry forms
- Master-detail views
- KPI dashboards
- Ticket management

### 3.3 Version History

```typescript
interface ComponentVersion {
  id: string;
  componentId: string;
  version: number;
  snapshot: UIComponent;
  message?: string;
  createdAt: string;
  createdBy?: string;
}
```

Features:
- Auto-save with versioning
- Undo/Redo stack (Ctrl+Z)
- Version comparison (diff view)
- Restore previous versions

### 3.4 Embedded Test Mode

Test components directly in the editor:
- Mini chat interface
- Tool execution
- Interactive preview
- Debug panel

### 3.5 Import/Export & Code Mode

- JSON export/import
- Monaco editor integration
- Schema validation
- Copy between servers

### 3.6 Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+S` | Save |
| `Ctrl+Z` | Undo |
| `Ctrl+Shift+Z` | Redo |
| `Ctrl+D` | Duplicate |
| `Delete` | Delete selected |
| `Ctrl+P` | Toggle preview |
| `Ctrl+E` | Code mode |

---

## Implementation Timeline

### Sprint 1: Foundation (Week 1-2)

| Task | Estimate | Files |
|------|----------|-------|
| Schema inference utilities | 4h | `packages/shared/src/utils/schema-inference.ts` |
| Schema tree browser | 6h | `apps/web/src/components/ui-components/schema-tree-browser.tsx` |
| Field path validation | 3h | Update `field-mapping-editor.tsx` |
| Schema browser integration | 4h | Update `field-mapping-editor.tsx` |
| Live data preview binding | 4h | Update `component-preview-simple.tsx` |
| Auto-map fields dialog | 4h | New `auto-map-dialog.tsx` |

**Total: ~25 hours**

### Sprint 2: Visual Builder (Week 3-4)

| Task | Estimate | Files |
|------|----------|-------|
| Install @dnd-kit | 1h | `package.json` |
| Drag-and-drop fields | 6h | Update `field-mapping-editor.tsx` |
| Field groups | 6h | New component, schema update |
| Conditional visibility | 4h | New component, schema update |
| UI polish | 4h | Various |

**Total: ~21 hours**

### Sprint 3: Advanced (Week 5-6)

| Task | Estimate | Files |
|------|----------|-------|
| Computed fields | 6h | Expression parser, UI |
| Version history | 6h | New system |
| Additional templates | 8h | `table-view`, `status-card` |
| Import/Export | 4h | JSON handling |
| Keyboard shortcuts | 2h | Event handlers |

**Total: ~26 hours**

---

## Technical Architecture

### New File Structure (After Implementation)

```
packages/shared/src/
├── utils/
│   ├── schema-inference.ts      # NEW: Schema analysis
│   ├── path-validation.ts       # NEW: Path utilities
│   └── expression-parser.ts     # NEW: Computed field expressions
└── schemas/
    └── ui-component.ts          # UPDATED: New schema additions

apps/web/src/components/ui-components/
├── create-component-dialog.tsx
├── ui-component-editor-content.tsx
├── field-mapping-editor.tsx     # UPDATED: Schema integration
├── actions-editor.tsx
├── component-preview-simple.tsx # UPDATED: Live data binding
├── schema-tree-browser.tsx      # NEW: Tree view component
├── auto-map-dialog.tsx          # NEW: Auto-generation
├── field-group-editor.tsx       # NEW: Group management
├── visibility-rules-editor.tsx  # NEW: Conditional logic
├── computed-field-editor.tsx    # NEW: Expression builder
└── version-history-panel.tsx    # NEW: Version management
```

### State Management Considerations

The current `useDemoDataStore` context will need extensions:
- Component edit history (for undo/redo)
- Version snapshots
- Linked tool data caching

### Performance Considerations

- Debounce preview updates (300ms)
- Memoize schema inference results
- Virtualize long field lists
- Lazy load schema tree nodes

---

## Success Metrics

| Metric | Current | Target |
|--------|---------|--------|
| Time to create component | ~5 min | ~1 min |
| Field mapping errors | High | Near zero |
| Preview accuracy | 60% | 95% |
| User satisfaction | - | High |

---

## Next Steps

1. ✅ Document this roadmap
2. 🔄 Begin Sprint 1 implementation
3. Create schema inference utilities
4. Build schema tree browser
5. Integrate with field mapping editor
6. Implement live preview binding
7. Test with existing demo data

---

*Last Updated: November 30, 2024*
*Author: Claude Code*
