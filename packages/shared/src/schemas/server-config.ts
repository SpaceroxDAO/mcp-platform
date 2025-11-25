/**
 * Server Configuration Schema
 *
 * Ties together tools, UI components, and data sources for a customer's
 * MCP server instance.
 */
import { z } from "zod";

/**
 * Customer/Organization information
 */
export const customerInfoSchema = z.object({
  /** Customer ID */
  id: z.string().min(1),

  /** Organization name */
  organizationName: z.string().min(1).max(200),

  /** Contact email */
  contactEmail: z.string().email(),

  /** Subscription tier */
  tier: z.enum(["free", "starter", "professional", "enterprise"]).default("free"),

  /** Whether the customer account is active */
  active: z.boolean().default(true),
});

/**
 * MCP Server endpoint configuration
 */
export const endpointConfigSchema = z.object({
  /** Base URL for the MCP server */
  baseUrl: z.string().url(),

  /** SSE endpoint path */
  ssePath: z.string().default("/mcp"),

  /** Message post endpoint path */
  messagePath: z.string().default("/mcp/messages"),

  /** Health check endpoint path */
  healthPath: z.string().default("/health"),

  /** Whether CORS is enabled */
  corsEnabled: z.boolean().default(true),

  /** Allowed CORS origins (empty = all) */
  corsOrigins: z.array(z.string()).default([]),
});

/**
 * Server branding/customization
 */
export const serverBrandingSchema = z.object({
  /** Server display name (shown in ChatGPT) */
  displayName: z.string().min(1).max(100),

  /** Server description */
  description: z.string().max(500).optional(),

  /** Logo URL */
  logoUrl: z.string().url().optional(),

  /** Primary brand color (hex) */
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),

  /** Icon URL for ChatGPT connector */
  iconUrl: z.string().url().optional(),
});

/**
 * Rate limiting configuration
 */
export const rateLimitConfigSchema = z.object({
  /** Whether rate limiting is enabled */
  enabled: z.boolean().default(true),

  /** Maximum requests per minute per session */
  requestsPerMinute: z.number().int().positive().default(60),

  /** Maximum concurrent sessions */
  maxConcurrentSessions: z.number().int().positive().default(100),

  /** Session timeout in minutes */
  sessionTimeoutMinutes: z.number().int().positive().default(30),
});

/**
 * Logging configuration
 */
export const loggingConfigSchema = z.object({
  /** Logging level */
  level: z.enum(["debug", "info", "warn", "error"]).default("info"),

  /** Whether to log tool invocations */
  logToolInvocations: z.boolean().default(true),

  /** Whether to log tool results (may contain sensitive data) */
  logToolResults: z.boolean().default(false),

  /** Whether to log session events */
  logSessionEvents: z.boolean().default(true),

  /** Log retention days */
  retentionDays: z.number().int().positive().default(30),
});

/**
 * Tool reference within server config
 */
export const toolReferenceSchema = z.object({
  /** Tool ID */
  toolId: z.string().min(1),

  /** Override enabled status (null = use tool's setting) */
  enabled: z.boolean().optional(),

  /** Custom name override */
  nameOverride: z.string().optional(),

  /** Custom description override */
  descriptionOverride: z.string().optional(),
});

/**
 * UI Component reference within server config
 */
export const uiComponentReferenceSchema = z.object({
  /** UI Component ID */
  componentId: z.string().min(1),

  /** Override enabled status */
  enabled: z.boolean().optional(),
});

/**
 * Data source reference within server config
 */
export const dataSourceReferenceSchema = z.object({
  /** Data Source ID */
  dataSourceId: z.string().min(1),

  /** Override enabled status */
  enabled: z.boolean().optional(),

  /** Alias for this data source in this config */
  alias: z.string().optional(),
});

/**
 * Main Server Configuration schema
 */
export const serverConfigSchema = z.object({
  /** Unique identifier for this server configuration */
  id: z.string().min(1).regex(/^[a-z][a-z0-9-]*$/, {
    message: "Server config ID must start with lowercase letter and contain only lowercase letters, numbers, and hyphens",
  }),

  /** Configuration name */
  name: z.string().min(1).max(100),

  /** Configuration description */
  description: z.string().max(500).optional(),

  /** Customer information */
  customer: customerInfoSchema,

  /** Server branding */
  branding: serverBrandingSchema,

  /** Endpoint configuration */
  endpoint: endpointConfigSchema,

  /** Rate limiting configuration */
  rateLimit: rateLimitConfigSchema.optional(),

  /** Logging configuration */
  logging: loggingConfigSchema.optional(),

  /** Tools enabled for this server */
  tools: z.array(toolReferenceSchema).default([]),

  /** UI components available for this server */
  uiComponents: z.array(uiComponentReferenceSchema).default([]),

  /** Data sources connected to this server */
  dataSources: z.array(dataSourceReferenceSchema).default([]),

  /** MCP protocol version */
  mcpVersion: z.string().default("1.0"),

  /** Server version */
  version: z.string().default("0.1.0"),

  /** Whether the server is enabled */
  enabled: z.boolean().default(true),

  /** Environment (development, staging, production) */
  environment: z.enum(["development", "staging", "production"]).default("development"),

  /** Creation timestamp */
  createdAt: z.string().datetime().optional(),

  /** Last update timestamp */
  updatedAt: z.string().datetime().optional(),

  /** Last deployment timestamp */
  lastDeployedAt: z.string().datetime().optional(),
});

/**
 * Schema for creating a new server config
 */
export const createServerConfigSchema = serverConfigSchema.omit({
  createdAt: true,
  updatedAt: true,
  lastDeployedAt: true,
});

/**
 * Schema for updating a server config
 */
export const updateServerConfigSchema = serverConfigSchema.partial().required({ id: true });

/**
 * Complete server configuration with resolved references
 * This is what the MCP server actually uses at runtime
 */
export const resolvedServerConfigSchema = serverConfigSchema.extend({
  /** Resolved tool definitions */
  resolvedTools: z.array(z.unknown()).optional(),

  /** Resolved UI component definitions */
  resolvedUIComponents: z.array(z.unknown()).optional(),

  /** Resolved data source definitions */
  resolvedDataSources: z.array(z.unknown()).optional(),
});

// Type exports
export type CustomerInfo = z.infer<typeof customerInfoSchema>;
export type EndpointConfig = z.infer<typeof endpointConfigSchema>;
export type ServerBranding = z.infer<typeof serverBrandingSchema>;
export type RateLimitConfig = z.infer<typeof rateLimitConfigSchema>;
export type LoggingConfig = z.infer<typeof loggingConfigSchema>;
export type ToolReference = z.infer<typeof toolReferenceSchema>;
export type UIComponentReference = z.infer<typeof uiComponentReferenceSchema>;
export type DataSourceReference = z.infer<typeof dataSourceReferenceSchema>;
export type ServerConfig = z.infer<typeof serverConfigSchema>;
export type CreateServerConfigInput = z.infer<typeof createServerConfigSchema>;
export type UpdateServerConfigInput = z.infer<typeof updateServerConfigSchema>;
export type ResolvedServerConfig = z.infer<typeof resolvedServerConfigSchema>;
