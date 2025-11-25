/**
 * Data Source Schema
 *
 * A data source represents a connected backend system that tools can
 * query or modify. Supports various integrations like Salesforce,
 * NetSuite, databases, and REST APIs.
 */
import { z } from "zod";

/**
 * Supported data source types
 */
export const dataSourceTypeSchema = z.enum([
  "salesforce",       // Salesforce CRM
  "netsuite",         // NetSuite ERP
  "hubspot",          // HubSpot CRM
  "postgres",         // PostgreSQL database
  "mysql",            // MySQL database
  "mongodb",          // MongoDB database
  "rest-api",         // Generic REST API
  "graphql",          // GraphQL API
  "webhook",          // Webhook endpoint
  "demo",             // Demo/mock data (for testing)
]);

/**
 * Connection status
 */
export const connectionStatusSchema = z.enum([
  "connected",        // Successfully connected
  "disconnected",     // Not connected
  "error",            // Connection error
  "pending",          // Connection in progress
  "expired",          // Credentials expired
]);

/**
 * Authentication type
 */
export const authTypeSchema = z.enum([
  "none",             // No authentication
  "api_key",          // API key in header
  "bearer_token",     // Bearer token
  "basic_auth",       // Basic authentication
  "oauth2",           // OAuth 2.0
  "oauth2_jwt",       // OAuth 2.0 with JWT
  "custom_header",    // Custom header authentication
]);

/**
 * Base connection config (common fields)
 */
const baseConnectionConfigSchema = z.object({
  /** Authentication type */
  authType: authTypeSchema,
});

/**
 * API Key authentication config
 */
export const apiKeyConfigSchema = baseConnectionConfigSchema.extend({
  authType: z.literal("api_key"),
  /** API key value (will be encrypted at rest) */
  apiKey: z.string().min(1),
  /** Header name for the API key */
  headerName: z.string().default("X-API-Key"),
});

/**
 * Bearer token authentication config
 */
export const bearerTokenConfigSchema = baseConnectionConfigSchema.extend({
  authType: z.literal("bearer_token"),
  /** Bearer token (will be encrypted at rest) */
  token: z.string().min(1),
});

/**
 * Basic authentication config
 */
export const basicAuthConfigSchema = baseConnectionConfigSchema.extend({
  authType: z.literal("basic_auth"),
  /** Username */
  username: z.string().min(1),
  /** Password (will be encrypted at rest) */
  password: z.string().min(1),
});

/**
 * OAuth 2.0 authentication config
 */
export const oauth2ConfigSchema = baseConnectionConfigSchema.extend({
  authType: z.literal("oauth2"),
  /** OAuth client ID */
  clientId: z.string().min(1),
  /** OAuth client secret (will be encrypted at rest) */
  clientSecret: z.string().min(1),
  /** Token endpoint URL */
  tokenUrl: z.string().url(),
  /** Authorization endpoint URL (for authorization code flow) */
  authorizationUrl: z.string().url().optional(),
  /** OAuth scopes */
  scopes: z.array(z.string()).default([]),
  /** Current access token (encrypted) */
  accessToken: z.string().optional(),
  /** Refresh token (encrypted) */
  refreshToken: z.string().optional(),
  /** Token expiration timestamp */
  tokenExpiresAt: z.string().datetime().optional(),
});

/**
 * No authentication config
 */
export const noAuthConfigSchema = baseConnectionConfigSchema.extend({
  authType: z.literal("none"),
});

/**
 * Custom header authentication config
 */
export const customHeaderConfigSchema = baseConnectionConfigSchema.extend({
  authType: z.literal("custom_header"),
  /** Custom headers to include */
  headers: z.record(z.string()),
});

/**
 * Union of all authentication configs
 */
export const authConfigSchema = z.discriminatedUnion("authType", [
  noAuthConfigSchema,
  apiKeyConfigSchema,
  bearerTokenConfigSchema,
  basicAuthConfigSchema,
  oauth2ConfigSchema,
  customHeaderConfigSchema,
]);

/**
 * Salesforce-specific connection config
 */
export const salesforceConnectionSchema = z.object({
  type: z.literal("salesforce"),
  /** Salesforce instance URL */
  instanceUrl: z.string().url(),
  /** API version */
  apiVersion: z.string().default("v59.0"),
  /** Authentication config */
  auth: oauth2ConfigSchema,
});

/**
 * NetSuite-specific connection config
 */
export const netsuiteConnectionSchema = z.object({
  type: z.literal("netsuite"),
  /** NetSuite account ID */
  accountId: z.string().min(1),
  /** Consumer key */
  consumerKey: z.string().min(1),
  /** Consumer secret (encrypted) */
  consumerSecret: z.string().min(1),
  /** Token ID */
  tokenId: z.string().min(1),
  /** Token secret (encrypted) */
  tokenSecret: z.string().min(1),
});

/**
 * Database connection config
 */
export const databaseConnectionSchema = z.object({
  type: z.enum(["postgres", "mysql", "mongodb"]),
  /** Database host */
  host: z.string().min(1),
  /** Database port */
  port: z.number().int().positive(),
  /** Database name */
  database: z.string().min(1),
  /** Database user */
  username: z.string().min(1),
  /** Database password (encrypted) */
  password: z.string().min(1),
  /** Use SSL */
  ssl: z.boolean().default(true),
  /** Connection pool size */
  poolSize: z.number().int().positive().default(10),
});

/**
 * REST API connection config
 */
export const restApiConnectionSchema = z.object({
  type: z.literal("rest-api"),
  /** Base URL for the API */
  baseUrl: z.string().url(),
  /** Authentication config */
  auth: authConfigSchema,
  /** Default headers to include */
  defaultHeaders: z.record(z.string()).optional(),
  /** Request timeout in milliseconds */
  timeout: z.number().int().positive().default(30000),
});

/**
 * GraphQL API connection config
 */
export const graphqlConnectionSchema = z.object({
  type: z.literal("graphql"),
  /** GraphQL endpoint URL */
  endpoint: z.string().url(),
  /** Authentication config */
  auth: authConfigSchema,
  /** Default headers */
  defaultHeaders: z.record(z.string()).optional(),
});

/**
 * Demo/mock data connection config
 */
export const demoConnectionSchema = z.object({
  type: z.literal("demo"),
  /** Optional seed for reproducible demo data */
  seed: z.string().optional(),
});

/**
 * Union of all connection configs
 */
export const connectionConfigSchema = z.discriminatedUnion("type", [
  salesforceConnectionSchema,
  netsuiteConnectionSchema,
  databaseConnectionSchema,
  restApiConnectionSchema,
  graphqlConnectionSchema,
  demoConnectionSchema,
]);

/**
 * Health check configuration
 */
export const healthCheckConfigSchema = z.object({
  /** Whether to enable health checks */
  enabled: z.boolean().default(true),
  /** Health check interval in seconds */
  intervalSeconds: z.number().int().positive().default(60),
  /** Health check endpoint (for REST APIs) */
  endpoint: z.string().optional(),
  /** Timeout for health check in milliseconds */
  timeoutMs: z.number().int().positive().default(5000),
});

/**
 * Main Data Source schema
 */
export const dataSourceSchema = z.object({
  /** Unique identifier */
  id: z.string().min(1).regex(/^[a-z][a-z0-9-]*$/, {
    message: "Data source ID must start with lowercase letter and contain only lowercase letters, numbers, and hyphens",
  }),

  /** Display name */
  name: z.string().min(1).max(100),

  /** Description */
  description: z.string().max(500).optional(),

  /** Data source type */
  type: dataSourceTypeSchema,

  /** Connection configuration */
  connectionConfig: connectionConfigSchema,

  /** Current connection status */
  status: connectionStatusSchema.default("disconnected"),

  /** Last error message (if status is error) */
  lastError: z.string().optional(),

  /** Last successful connection timestamp */
  lastConnectedAt: z.string().datetime().optional(),

  /** Health check configuration */
  healthCheck: healthCheckConfigSchema.optional(),

  /** Whether the data source is enabled */
  enabled: z.boolean().default(true),

  /** Creation timestamp */
  createdAt: z.string().datetime().optional(),

  /** Last update timestamp */
  updatedAt: z.string().datetime().optional(),
});

/**
 * Schema for creating a new data source
 */
export const createDataSourceSchema = dataSourceSchema.omit({
  status: true,
  lastError: true,
  lastConnectedAt: true,
  createdAt: true,
  updatedAt: true,
});

/**
 * Schema for updating a data source
 */
export const updateDataSourceSchema = dataSourceSchema.partial().required({ id: true });

// Type exports
export type DataSourceType = z.infer<typeof dataSourceTypeSchema>;
export type ConnectionStatus = z.infer<typeof connectionStatusSchema>;
export type AuthType = z.infer<typeof authTypeSchema>;
export type AuthConfig = z.infer<typeof authConfigSchema>;
export type ConnectionConfig = z.infer<typeof connectionConfigSchema>;
export type HealthCheckConfig = z.infer<typeof healthCheckConfigSchema>;
export type DataSource = z.infer<typeof dataSourceSchema>;
export type CreateDataSourceInput = z.infer<typeof createDataSourceSchema>;
export type UpdateDataSourceInput = z.infer<typeof updateDataSourceSchema>;
