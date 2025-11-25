/**
 * Schema exports for MCP Platform
 *
 * All Zod schemas and their inferred types are exported from here.
 */

// Tool schemas and types
export {
  jsonSchemaPropertySchema,
  jsonSchemaSchema,
  toolAnnotationsSchema,
  toolWidgetMetaSchema,
  toolSchema,
  createToolSchema,
  updateToolSchema,
  type JsonSchemaProperty,
  type JsonSchema,
  type ToolAnnotations,
  type ToolWidgetMeta,
  type Tool,
  type CreateToolInput,
  type UpdateToolInput,
} from "./tool.js";

// UI Component schemas and types
export {
  templateTypeSchema,
  fieldMappingSchema,
  actionButtonSchema,
  stylingOverridesSchema,
  listViewConfigSchema,
  uiComponentSchema,
  createUIComponentSchema,
  updateUIComponentSchema,
  type TemplateType,
  type FieldMapping,
  type ActionButton,
  type StylingOverrides,
  type ListViewConfig,
  type UIComponent,
  type CreateUIComponentInput,
  type UpdateUIComponentInput,
} from "./ui-component.js";

// Data Source schemas and types
export {
  dataSourceTypeSchema,
  connectionStatusSchema,
  authTypeSchema,
  authConfigSchema,
  apiKeyConfigSchema,
  bearerTokenConfigSchema,
  basicAuthConfigSchema,
  oauth2ConfigSchema,
  noAuthConfigSchema,
  customHeaderConfigSchema,
  salesforceConnectionSchema,
  netsuiteConnectionSchema,
  databaseConnectionSchema,
  restApiConnectionSchema,
  graphqlConnectionSchema,
  demoConnectionSchema,
  connectionConfigSchema,
  healthCheckConfigSchema,
  dataSourceSchema,
  createDataSourceSchema,
  updateDataSourceSchema,
  type DataSourceType,
  type ConnectionStatus,
  type AuthType,
  type AuthConfig,
  type ConnectionConfig,
  type HealthCheckConfig,
  type DataSource,
  type CreateDataSourceInput,
  type UpdateDataSourceInput,
} from "./data-source.js";

// Server Config schemas and types
export {
  customerInfoSchema,
  endpointConfigSchema,
  serverBrandingSchema,
  rateLimitConfigSchema,
  loggingConfigSchema,
  toolReferenceSchema,
  uiComponentReferenceSchema,
  dataSourceReferenceSchema,
  serverConfigSchema,
  createServerConfigSchema,
  updateServerConfigSchema,
  resolvedServerConfigSchema,
  type CustomerInfo,
  type EndpointConfig,
  type ServerBranding,
  type RateLimitConfig,
  type LoggingConfig,
  type ToolReference,
  type UIComponentReference,
  type DataSourceReference,
  type ServerConfig,
  type CreateServerConfigInput,
  type UpdateServerConfigInput,
  type ResolvedServerConfig,
} from "./server-config.js";
