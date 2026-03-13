/**
 * Tool Schema
 *
 * A tool represents an action the AI can take. Tools connect to data sources
 * and can render results using UI components.
 */
import { z } from "zod";

/**
 * JSON Schema property type definition (for recursive schema)
 */
export interface JsonSchemaProperty {
  type: "string" | "number" | "boolean" | "array" | "object";
  description?: string;
  enum?: string[];
  default?: unknown;
  items?: JsonSchemaProperty;
}

/**
 * JSON Schema representation for tool input validation
 * This is stored as JSON and used by the MCP protocol
 */
export const jsonSchemaPropertySchema: z.ZodType<JsonSchemaProperty> = z.object({
  type: z.enum(["string", "number", "boolean", "array", "object"]),
  description: z.string().optional(),
  enum: z.array(z.string()).optional(),
  default: z.unknown().optional(),
  items: z.lazy(() => jsonSchemaPropertySchema).optional(),
});

export const jsonSchemaSchema = z.object({
  type: z.literal("object"),
  properties: z.record(jsonSchemaPropertySchema),
  required: z.array(z.string()).optional(),
  additionalProperties: z.boolean().optional(),
});

/**
 * Tool annotations control how ChatGPT handles the tool
 */
export const toolAnnotationsSchema = z.object({
  /** If true, tool may modify data - requires user confirmation */
  destructiveHint: z.boolean().default(false),
  /** If true, tool accesses external systems */
  openWorldHint: z.boolean().default(false),
  /** If true, tool only reads data - no confirmation needed */
  readOnlyHint: z.boolean().default(true),
});

/**
 * Widget metadata for OpenAI Apps SDK integration
 */
export const toolWidgetMetaSchema = z.object({
  /** URI of the UI component template to render results */
  outputTemplateUri: z.string().optional(),
  /** Message shown while tool is executing */
  invokingMessage: z.string().optional(),
  /** Message shown after tool completes */
  invokedMessage: z.string().optional(),
  /** Whether the widget is accessible */
  widgetAccessible: z.boolean().default(true),
  /** Whether the result can produce a widget */
  resultCanProduceWidget: z.boolean().default(true),
});

/**
 * Main Tool schema
 */
export const toolSchema = z.object({
  /** Unique identifier for the tool */
  id: z.string().min(1).regex(/^[a-z][a-z0-9_]*$/, {
    message: "Tool ID must start with lowercase letter and contain only lowercase letters, numbers, and underscores",
  }),

  /** Display name shown in UI */
  name: z.string().min(1).max(100),

  /** Description of what the tool does - shown to AI */
  description: z.string().min(1).max(1000),

  /** JSON Schema defining the tool's input parameters */
  inputSchema: jsonSchemaSchema,

  /** ID of the data source this tool connects to */
  dataSourceId: z.string().min(1),

  /** ID of the UI component used to render results (optional) */
  uiComponentId: z.string().optional(),

  /** Widget metadata for ChatGPT rendering */
  widgetMeta: toolWidgetMetaSchema.optional(),

  /** Tool behavior annotations */
  annotations: toolAnnotationsSchema.default({}),

  /** Whether the tool is enabled */
  enabled: z.boolean().default(true),

  /** Category for organizing tools in the dashboard */
  category: z.string().optional(),

  /** Tags for filtering/searching */
  tags: z.array(z.string()).default([]),

  /**
   * Mock response data for testing without a real backend.
   * When defined, the test harness will return this data instead of calling the actual tool.
   * This enables no-code onboarding of new MCP servers.
   */
  mockResponse: z.unknown().optional(),

  /** Creation timestamp */
  createdAt: z.string().datetime().optional(),

  /** Last update timestamp */
  updatedAt: z.string().datetime().optional(),
});

/**
 * Schema for creating a new tool (without auto-generated fields)
 */
export const createToolSchema = toolSchema.omit({
  createdAt: true,
  updatedAt: true,
});

/**
 * Schema for updating a tool (all fields optional except id)
 */
export const updateToolSchema = toolSchema.partial().required({ id: true });

// Type exports
// Note: JsonSchemaProperty is already exported as an interface above
export type JsonSchema = z.infer<typeof jsonSchemaSchema>;
export type ToolAnnotations = z.infer<typeof toolAnnotationsSchema>;
export type ToolWidgetMeta = z.infer<typeof toolWidgetMetaSchema>;
export type Tool = z.infer<typeof toolSchema>;
export type CreateToolInput = z.infer<typeof createToolSchema>;
export type UpdateToolInput = z.infer<typeof updateToolSchema>;
