/**
 * UI Component Schema
 *
 * A UI component defines how tool results are rendered in ChatGPT.
 * Components have templates, field mappings, and action buttons.
 */
import { z } from "zod";

/**
 * Supported template types
 */
export const templateTypeSchema = z.enum([
  "approval-card",    // Card with approve/reject buttons
  "list-view",        // List of items with summaries
  "detail-view",      // Full detail view of a single item
  "form",             // Input form for data entry
  "status-card",      // Status indicator card
  "table-view",       // Tabular data display
  "chart",            // Data visualization
  "confirmation",     // Success/confirmation message
  "error",            // Error display
  "custom",           // Custom HTML template
]);

/**
 * Field mapping - how tool output maps to UI fields
 */
export const fieldMappingSchema = z.object({
  /** Unique key for this field in the UI */
  fieldKey: z.string().min(1),

  /** Label displayed in the UI */
  label: z.string().min(1),

  /** JSON path to extract value from tool output (e.g., "data.contract.title") */
  sourcePath: z.string().min(1),

  /** How to display the value */
  displayType: z.enum([
    "text",           // Plain text
    "number",         // Formatted number
    "currency",       // Currency with symbol
    "date",           // Formatted date
    "datetime",       // Formatted date and time
    "status",         // Status badge
    "link",           // Clickable link
    "email",          // Email link
    "phone",          // Phone link
    "image",          // Image display
    "badge",          // Colored badge
    "progress",       // Progress bar
    "markdown",       // Markdown rendered
    "json",           // JSON viewer
  ]).default("text"),

  /** Format string (e.g., "USD" for currency, "MMM DD, YYYY" for date) */
  format: z.string().optional(),

  /** Default value if source path returns null/undefined */
  defaultValue: z.string().optional(),

  /** Whether this field is required */
  required: z.boolean().default(false),

  /** Display order (lower = first) */
  order: z.number().int().default(0),

  /** Whether to show this field */
  visible: z.boolean().default(true),
});

/**
 * Action button definition
 */
export const actionButtonSchema = z.object({
  /** Unique identifier for the action */
  id: z.string().min(1),

  /** Button label */
  label: z.string().min(1),

  /** Button style variant */
  variant: z.enum([
    "primary",        // Main action (e.g., Approve)
    "secondary",      // Secondary action
    "danger",         // Destructive action (e.g., Reject)
    "ghost",          // Subtle action
    "link",           // Link style
  ]).default("secondary"),

  /** Icon name (from lucide-react) */
  icon: z.string().optional(),

  /** What happens when clicked */
  action: z.discriminatedUnion("type", [
    z.object({
      type: z.literal("call_tool"),
      /** Tool ID to call */
      toolId: z.string().min(1),
      /** Static arguments to pass */
      args: z.record(z.unknown()).optional(),
      /** Dynamic argument mappings from current data */
      argMappings: z.record(z.string()).optional(),
    }),
    z.object({
      type: z.literal("send_message"),
      /** Message template (can include {{field}} placeholders) */
      messageTemplate: z.string().min(1),
    }),
    z.object({
      type: z.literal("open_url"),
      /** URL template (can include {{field}} placeholders) */
      urlTemplate: z.string().min(1),
    }),
    z.object({
      type: z.literal("copy_to_clipboard"),
      /** Value template to copy */
      valueTemplate: z.string().min(1),
    }),
    z.object({
      type: z.literal("request_display_mode"),
      /** Display mode to request */
      mode: z.enum(["pip", "inline", "fullscreen"]),
    }),
  ]),

  /** Whether to show confirmation dialog before action */
  requiresConfirmation: z.boolean().default(false),

  /** Confirmation dialog message */
  confirmationMessage: z.string().optional(),

  /** Display order (lower = first) */
  order: z.number().int().default(0),

  /** Condition for showing the button (JSON path that must be truthy) */
  showCondition: z.string().optional(),
});

/**
 * Styling overrides for the component
 */
export const stylingOverridesSchema = z.object({
  /** Primary color (hex or CSS color) */
  primaryColor: z.string().optional(),

  /** Background color */
  backgroundColor: z.string().optional(),

  /** Text color */
  textColor: z.string().optional(),

  /** Border radius */
  borderRadius: z.string().optional(),

  /** Custom CSS classes */
  customClasses: z.string().optional(),

  /** Custom inline styles */
  customStyles: z.record(z.string()).optional(),
});

/**
 * List view specific configuration
 */
export const listViewConfigSchema = z.object({
  /** Field to use as item title */
  titleField: z.string().min(1),

  /** Field to use as item subtitle */
  subtitleField: z.string().optional(),

  /** Field to use as item description */
  descriptionField: z.string().optional(),

  /** Field to use as status badge */
  statusField: z.string().optional(),

  /** Status value to color mapping */
  statusColors: z.record(z.string()).optional(),

  /** Field to use as thumbnail image */
  thumbnailField: z.string().optional(),

  /** Maximum items to show initially */
  maxItems: z.number().int().positive().default(5),

  /** Whether to show "load more" button */
  showLoadMore: z.boolean().default(true),
});

/**
 * Main UI Component schema
 */
export const uiComponentSchema = z.object({
  /** Unique identifier for the component */
  id: z.string().min(1).regex(/^[a-z][a-z0-9-]*$/, {
    message: "Component ID must start with lowercase letter and contain only lowercase letters, numbers, and hyphens",
  }),

  /** Display name */
  name: z.string().min(1).max(100),

  /** Description of the component */
  description: z.string().max(500).optional(),

  /** Template type */
  templateType: templateTypeSchema,

  /** Field mappings for the component */
  fieldMappings: z.array(fieldMappingSchema).default([]),

  /** Action buttons */
  actionButtons: z.array(actionButtonSchema).default([]),

  /** Styling overrides */
  styling: stylingOverridesSchema.optional(),

  /** List view specific config (only for list-view template) */
  listViewConfig: listViewConfigSchema.optional(),

  /** Custom HTML template (only for custom template type) */
  customTemplate: z.string().optional(),

  /** Whether the component is enabled */
  enabled: z.boolean().default(true),

  /** Creation timestamp */
  createdAt: z.string().datetime().optional(),

  /** Last update timestamp */
  updatedAt: z.string().datetime().optional(),
});

/**
 * Schema for creating a new component
 */
export const createUIComponentSchema = uiComponentSchema.omit({
  createdAt: true,
  updatedAt: true,
});

/**
 * Schema for updating a component
 */
export const updateUIComponentSchema = uiComponentSchema.partial().required({ id: true });

// Type exports
export type TemplateType = z.infer<typeof templateTypeSchema>;
export type FieldMapping = z.infer<typeof fieldMappingSchema>;
export type ActionButton = z.infer<typeof actionButtonSchema>;
export type StylingOverrides = z.infer<typeof stylingOverridesSchema>;
export type ListViewConfig = z.infer<typeof listViewConfigSchema>;
export type UIComponent = z.infer<typeof uiComponentSchema>;
export type CreateUIComponentInput = z.infer<typeof createUIComponentSchema>;
export type UpdateUIComponentInput = z.infer<typeof updateUIComponentSchema>;
