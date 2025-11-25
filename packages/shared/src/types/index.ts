/**
 * Type exports for MCP Platform
 *
 * Re-exports all inferred types from schemas plus additional utility types.
 */

// Re-export all types from schemas
export type {
  // Tool types
  JsonSchemaProperty,
  JsonSchema,
  ToolAnnotations,
  ToolWidgetMeta,
  Tool,
  CreateToolInput,
  UpdateToolInput,

  // UI Component types
  TemplateType,
  FieldMapping,
  ActionButton,
  StylingOverrides,
  ListViewConfig,
  UIComponent,
  CreateUIComponentInput,
  UpdateUIComponentInput,

  // Data Source types
  DataSourceType,
  ConnectionStatus,
  AuthType,
  AuthConfig,
  ConnectionConfig,
  HealthCheckConfig,
  DataSource,
  CreateDataSourceInput,
  UpdateDataSourceInput,

  // Server Config types
  CustomerInfo,
  EndpointConfig,
  ServerBranding,
  RateLimitConfig,
  LoggingConfig,
  ToolReference,
  UIComponentReference,
  DataSourceReference,
  ServerConfig,
  CreateServerConfigInput,
  UpdateServerConfigInput,
  ResolvedServerConfig,
} from "../schemas/index.js";

/**
 * OpenAI Widget global types
 * These match the window.openai interface in ChatGPT
 */

/** Display modes for widgets */
export type DisplayMode = "pip" | "inline" | "fullscreen";

/** Theme types */
export type Theme = "light" | "dark";

/** Device types */
export type DeviceType = "mobile" | "tablet" | "desktop" | "unknown";

/** Safe area insets */
export interface SafeAreaInsets {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

/** User agent info */
export interface UserAgent {
  device: { type: DeviceType };
  capabilities: {
    hover: boolean;
    touch: boolean;
  };
}

/** OpenAI global window object globals */
export interface OpenAiGlobals<
  ToolInput = Record<string, unknown>,
  ToolOutput = Record<string, unknown>,
  WidgetState = Record<string, unknown>
> {
  theme: Theme;
  userAgent: UserAgent;
  locale: string;
  maxHeight: number;
  displayMode: DisplayMode;
  safeArea: { insets: SafeAreaInsets };
  toolInput: ToolInput;
  toolOutput: ToolOutput | null;
  widgetState: WidgetState | null;
  setWidgetState: (state: WidgetState) => Promise<void>;
}

/** OpenAI API methods available to widgets */
export interface OpenAiAPI {
  callTool: (name: string, args: Record<string, unknown>) => Promise<{ result: string }>;
  sendFollowUpMessage: (args: { prompt: string }) => Promise<void>;
  openExternal: (payload: { href: string }) => void;
  requestDisplayMode: (args: { mode: DisplayMode }) => Promise<{ mode: DisplayMode }>;
  requestModal?: (args: {
    title: string;
    params: Record<string, unknown>;
    anchor?: { top: number; left: number; width: number; height: number };
  }) => Promise<void>;
}

/** Complete window.openai type */
export type OpenAiWindow = OpenAiGlobals & OpenAiAPI;

/**
 * MCP Protocol types
 */

/** MCP Tool definition as sent to ChatGPT */
export interface MCPTool {
  name: string;
  description: string;
  inputSchema: JsonSchema;
  title?: string;
  annotations?: {
    destructiveHint?: boolean;
    openWorldHint?: boolean;
    readOnlyHint?: boolean;
  };
  _meta?: {
    "openai/outputTemplate"?: string;
    "openai/toolInvocation/invoking"?: string;
    "openai/toolInvocation/invoked"?: string;
    "openai/widgetAccessible"?: boolean;
    "openai/resultCanProduceWidget"?: boolean;
  };
}

/** MCP Resource definition */
export interface MCPResource {
  uri: string;
  name: string;
  description?: string;
  mimeType?: string;
  _meta?: Record<string, unknown>;
}

/** MCP Resource Template */
export interface MCPResourceTemplate {
  uriTemplate: string;
  name: string;
  description?: string;
  mimeType?: string;
  _meta?: Record<string, unknown>;
}

/** MCP Tool call result */
export interface MCPToolResult {
  content: Array<{
    type: "text" | "image" | "resource";
    text?: string;
    data?: string;
    mimeType?: string;
  }>;
  structuredContent?: Record<string, unknown>;
  _meta?: Record<string, unknown>;
}

/**
 * Utility types
 */

/** Make specific keys required */
export type RequireKeys<T, K extends keyof T> = T & Required<Pick<T, K>>;

/** Make specific keys optional */
export type OptionalKeys<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

/** Deep partial type */
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

/** Extract array element type */
export type ArrayElement<T> = T extends (infer U)[] ? U : never;

// Import JsonSchema for MCPTool type
import type { JsonSchema } from "../schemas/index.js";
