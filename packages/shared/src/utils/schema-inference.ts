/**
 * Schema Inference Utilities
 *
 * Extracts and analyzes data structures from tool responses to enable
 * intelligent field mapping with auto-completion and validation.
 */

// Display types (must match the schema in ui-component.ts)
export type DisplayType =
  | "text"
  | "number"
  | "currency"
  | "date"
  | "datetime"
  | "status"
  | "badge"
  | "link"
  | "email"
  | "phone"
  | "image"
  | "progress"
  | "markdown"
  | "json";

/**
 * Represents a node in the inferred schema tree
 */
export interface SchemaNode {
  /** Full dot-notation path (e.g., "data.contract.title") */
  path: string;
  /** The key name at this level (e.g., "title") */
  key: string;
  /** Inferred JavaScript type */
  type: "string" | "number" | "boolean" | "date" | "array" | "object" | "null" | "unknown";
  /** Sample value from the data (for preview) */
  sampleValue?: unknown;
  /** Child nodes for objects/arrays */
  children?: SchemaNode[];
  /** Suggested display type based on naming patterns and value analysis */
  suggestedDisplayType: DisplayType;
  /** Suggested human-readable label */
  suggestedLabel: string;
  /** Whether this field is likely an ID (should be hidden by default) */
  isLikelyId: boolean;
  /** For arrays, the type of items */
  arrayItemType?: string;
  /** Depth in the tree (0 = root) */
  depth: number;
}

/**
 * Suggested field mapping based on schema analysis
 */
export interface FieldSuggestion {
  fieldKey: string;
  label: string;
  sourcePath: string;
  displayType: DisplayType;
  format?: string;
  visible: boolean;
  required: boolean;
  order: number;
  confidence: "high" | "medium" | "low";
  reason: string;
}

/**
 * Result of schema inference
 */
export interface SchemaInferenceResult {
  /** Root node of the schema tree */
  rootNode: SchemaNode;
  /** Flattened list of all paths */
  flatPaths: string[];
  /** Field mapping suggestions */
  suggestions: FieldSuggestion[];
  /** Whether the data is an array at root level */
  isRootArray: boolean;
  /** Sample count if array */
  sampleCount?: number;
}

/**
 * Path validation result
 */
export interface PathValidationResult {
  isValid: boolean;
  resolvedValue?: unknown;
  errorMessage?: string;
  suggestions?: string[];
}

// Pattern matching for display type inference
const DISPLAY_TYPE_PATTERNS: Array<{
  pattern: RegExp;
  displayType: DisplayType;
  format?: string;
  isId?: boolean;
}> = [
  // Date/time patterns (check first as they're most specific)
  { pattern: /(?:^|_)(created|updated|modified|deleted|expired|started|ended|completed)(?:_at|At|_date|Date|_time|Time)?$/i, displayType: "datetime" },
  { pattern: /(?:^|_)(date|time|timestamp|datetime)$/i, displayType: "datetime" },
  { pattern: /(?:^|_)(?:birth|dob|birthday)(?:_date|Date)?$/i, displayType: "date" },
  { pattern: /(?:At|_at)$/i, displayType: "datetime" },

  // Currency patterns
  { pattern: /(?:^|_)(price|cost|amount|value|total|subtotal|fee|salary|budget|revenue|profit|balance)$/i, displayType: "currency", format: "USD" },
  { pattern: /(?:^|_)(usd|eur|gbp|jpy|cny)(?:_amount|Amount)?$/i, displayType: "currency" },

  // Status patterns
  { pattern: /(?:^|_)(status|state|phase|stage)$/i, displayType: "status" },

  // Contact patterns
  { pattern: /(?:^|_)(email|e_mail|mail)(?:_address|Address)?$/i, displayType: "email" },
  { pattern: /(?:^|_)(phone|tel|telephone|mobile|cell|fax)(?:_number|Number)?$/i, displayType: "phone" },

  // URL/Link patterns
  { pattern: /(?:^|_)(url|uri|link|href|website|homepage)$/i, displayType: "link" },
  { pattern: /(?:^|_)(avatar|image|img|photo|picture|thumbnail|icon|logo)(?:_url|Url|_path|Path)?$/i, displayType: "image" },

  // Progress patterns
  { pattern: /(?:^|_)(progress|percent|percentage|completion|ratio)$/i, displayType: "progress" },

  // ID patterns (mark as hidden)
  { pattern: /(?:^|_)(id|uuid|guid)$/i, displayType: "text", isId: true },
  { pattern: /(?:_id|Id)$/i, displayType: "text", isId: true },

  // Badge patterns
  { pattern: /(?:^|_)(type|category|kind|level|priority|severity|tier|role|tag)$/i, displayType: "badge" },

  // Markdown patterns
  { pattern: /(?:^|_)(description|summary|content|body|notes|comment|bio|about|details|readme)$/i, displayType: "markdown" },

  // Number patterns
  { pattern: /(?:^|_)(count|quantity|qty|number|num|size|length|width|height|weight|age|rating|score|rank|order|position|index)$/i, displayType: "number" },
];

/**
 * Infer the JavaScript type of a value
 */
function inferValueType(value: unknown): SchemaNode["type"] {
  if (value === null) return "null";
  if (value === undefined) return "unknown";
  if (Array.isArray(value)) return "array";
  if (typeof value === "object") return "object";
  if (typeof value === "boolean") return "boolean";
  if (typeof value === "number") return "number";
  if (typeof value === "string") {
    // Check if it's a date string
    if (isDateString(value)) return "date";
    return "string";
  }
  return "unknown";
}

/**
 * Check if a string looks like a date
 */
function isDateString(value: string): boolean {
  // ISO date pattern
  if (/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2})?/.test(value)) {
    const parsed = Date.parse(value);
    return !isNaN(parsed);
  }
  return false;
}

/**
 * Check if a string looks like an email
 */
function isEmailString(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/**
 * Check if a string looks like a URL
 */
function isUrlString(value: string): boolean {
  return /^https?:\/\/[^\s]+$/.test(value);
}

/**
 * Check if a string looks like a phone number
 */
function isPhoneString(value: string): boolean {
  // Very basic phone pattern - starts with + or digits, contains mostly digits
  const digitsOnly = value.replace(/[\s\-().+]/g, "");
  return digitsOnly.length >= 7 && digitsOnly.length <= 15 && /^\d+$/.test(digitsOnly);
}

/**
 * Convert a path key to a human-readable label
 */
export function pathToLabel(key: string): string {
  // Handle common abbreviations
  const abbreviations: Record<string, string> = {
    id: "ID",
    url: "URL",
    uri: "URI",
    uuid: "UUID",
    api: "API",
    ui: "UI",
    ip: "IP",
    html: "HTML",
    css: "CSS",
    json: "JSON",
    xml: "XML",
    sql: "SQL",
    http: "HTTP",
    https: "HTTPS",
    ftp: "FTP",
    smtp: "SMTP",
    qty: "Quantity",
    num: "Number",
    desc: "Description",
    amt: "Amount",
    addr: "Address",
    tel: "Telephone",
    msg: "Message",
    img: "Image",
    src: "Source",
    dst: "Destination",
    ref: "Reference",
    info: "Information",
    config: "Configuration",
    auth: "Authentication",
    admin: "Administrator",
  };

  // Split on camelCase, underscores, and hyphens
  const words = key
    .replace(/([a-z])([A-Z])/g, "$1 $2") // camelCase
    .replace(/[_-]/g, " ") // underscores and hyphens
    .split(" ")
    .filter(Boolean);

  return words
    .map((word) => {
      const lower = word.toLowerCase();
      if (abbreviations[lower]) {
        return abbreviations[lower];
      }
      // Capitalize first letter
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
}

/**
 * Suggest a display type based on key name and value
 */
export function suggestDisplayType(
  key: string,
  value: unknown,
  path: string
): { displayType: DisplayType; format?: string; isId: boolean; confidence: "high" | "medium" | "low" } {
  // First, check patterns against the key name
  for (const { pattern, displayType, format, isId } of DISPLAY_TYPE_PATTERNS) {
    if (pattern.test(key)) {
      return { displayType, format, isId: isId ?? false, confidence: "high" };
    }
  }

  // If no pattern match, infer from value type and content
  if (typeof value === "string") {
    if (isDateString(value)) {
      return { displayType: "datetime", isId: false, confidence: "high" };
    }
    if (isEmailString(value)) {
      return { displayType: "email", isId: false, confidence: "high" };
    }
    if (isUrlString(value)) {
      return { displayType: "link", isId: false, confidence: "high" };
    }
    if (isPhoneString(value)) {
      return { displayType: "phone", isId: false, confidence: "medium" };
    }
    // Long text might be markdown
    if (value.length > 200) {
      return { displayType: "markdown", isId: false, confidence: "medium" };
    }
  }

  if (typeof value === "number") {
    // Check if it looks like a percentage (0-100 or 0-1)
    if ((value >= 0 && value <= 1) || (value >= 0 && value <= 100)) {
      // Only suggest progress if the key hints at it
      if (/progress|percent|completion|ratio/i.test(key)) {
        return { displayType: "progress", isId: false, confidence: "medium" };
      }
    }
    return { displayType: "number", isId: false, confidence: "low" };
  }

  if (typeof value === "boolean") {
    return { displayType: "badge", isId: false, confidence: "low" };
  }

  if (typeof value === "object" && value !== null) {
    return { displayType: "json", isId: false, confidence: "low" };
  }

  return { displayType: "text", isId: false, confidence: "low" };
}

/**
 * Recursively infer schema from data
 */
function inferSchemaRecursive(
  data: unknown,
  path: string,
  key: string,
  depth: number,
  maxDepth: number = 5
): SchemaNode {
  const valueType = inferValueType(data);
  const { displayType, format, isId, confidence } = suggestDisplayType(key, data, path);

  const node: SchemaNode = {
    path,
    key,
    type: valueType,
    sampleValue: valueType === "object" || valueType === "array" ? undefined : data,
    suggestedDisplayType: displayType,
    suggestedLabel: pathToLabel(key),
    isLikelyId: isId,
    depth,
  };

  // Don't recurse too deep
  if (depth >= maxDepth) {
    return node;
  }

  if (valueType === "array" && Array.isArray(data) && data.length > 0) {
    // Analyze the first item to get array item schema
    const firstItem = data[0];
    const itemType = inferValueType(firstItem);
    node.arrayItemType = itemType;

    if (itemType === "object" && typeof firstItem === "object" && firstItem !== null) {
      // For arrays of objects, show the object structure
      node.children = Object.entries(firstItem as Record<string, unknown>).map(
        ([childKey, childValue]) =>
          inferSchemaRecursive(
            childValue,
            path ? `${path}[0].${childKey}` : `[0].${childKey}`,
            childKey,
            depth + 1,
            maxDepth
          )
      );
    }
  } else if (valueType === "object" && typeof data === "object" && data !== null) {
    node.children = Object.entries(data as Record<string, unknown>).map(
      ([childKey, childValue]) =>
        inferSchemaRecursive(
          childValue,
          path ? `${path}.${childKey}` : childKey,
          childKey,
          depth + 1,
          maxDepth
        )
    );
  }

  return node;
}

/**
 * Flatten schema tree to list of paths
 */
function flattenSchema(node: SchemaNode, paths: string[] = []): string[] {
  // Only add leaf nodes (non-object, non-array) or arrays with primitive items
  if (
    node.type !== "object" &&
    (node.type !== "array" || node.arrayItemType !== "object")
  ) {
    paths.push(node.path);
  }

  if (node.children) {
    for (const child of node.children) {
      flattenSchema(child, paths);
    }
  }

  return paths;
}

/**
 * Generate field mapping suggestions from schema
 */
function generateSuggestions(
  node: SchemaNode,
  suggestions: FieldSuggestion[] = [],
  order: number = 0
): FieldSuggestion[] {
  // Only suggest leaf nodes
  if (node.type !== "object" && node.type !== "array") {
    const { displayType, isId, confidence } = suggestDisplayType(
      node.key,
      node.sampleValue,
      node.path
    );

    suggestions.push({
      fieldKey: node.key,
      label: node.suggestedLabel,
      sourcePath: node.path,
      displayType: node.suggestedDisplayType,
      visible: !node.isLikelyId,
      required: false,
      order: suggestions.length,
      confidence,
      reason: node.isLikelyId
        ? "Hidden by default (likely an ID field)"
        : `Detected as ${displayType} based on field name/value`,
    });
  }

  if (node.children) {
    for (const child of node.children) {
      generateSuggestions(child, suggestions, suggestions.length);
    }
  }

  return suggestions;
}

/**
 * Main function: Infer schema from any data structure
 */
export function inferSchemaFromData(data: unknown): SchemaInferenceResult {
  const isRootArray = Array.isArray(data);
  let sampleCount: number | undefined;

  // If root is array, analyze first item but note the count
  let dataToAnalyze = data;
  if (isRootArray && data.length > 0) {
    sampleCount = data.length;
    dataToAnalyze = data[0];
  }

  const rootNode = inferSchemaRecursive(dataToAnalyze, "", "root", 0);
  const flatPaths = flattenSchema(rootNode);
  const suggestions = generateSuggestions(rootNode);

  return {
    rootNode,
    flatPaths,
    suggestions,
    isRootArray,
    sampleCount,
  };
}

/**
 * Get a value from an object using dot notation path
 */
export function getValueAtPath(data: unknown, path: string): unknown {
  if (!path) return data;

  const parts = path.split(/\.|\[(\d+)\]/).filter(Boolean);
  let current: unknown = data;

  for (const part of parts) {
    if (current === null || current === undefined) {
      return undefined;
    }

    if (typeof current === "object") {
      // Handle array index
      if (/^\d+$/.test(part)) {
        current = (current as unknown[])[parseInt(part, 10)];
      } else {
        current = (current as Record<string, unknown>)[part];
      }
    } else {
      return undefined;
    }
  }

  return current;
}

/**
 * Validate a path against data and provide suggestions
 */
export function validatePath(
  data: unknown,
  path: string,
  allPaths: string[]
): PathValidationResult {
  if (!path) {
    return {
      isValid: false,
      errorMessage: "Path cannot be empty",
    };
  }

  const value = getValueAtPath(data, path);

  if (value !== undefined) {
    return {
      isValid: true,
      resolvedValue: value,
    };
  }

  // Path doesn't exist - find similar paths
  const suggestions = findSimilarPaths(path, allPaths);

  return {
    isValid: false,
    errorMessage: `Path "${path}" not found in data`,
    suggestions: suggestions.slice(0, 3),
  };
}

/**
 * Find similar paths using Levenshtein distance
 */
function findSimilarPaths(path: string, allPaths: string[]): string[] {
  const pathLower = path.toLowerCase();

  // Score each path by similarity
  const scored = allPaths.map((p) => {
    const pLower = p.toLowerCase();

    // Exact substring match gets highest score
    if (pLower.includes(pathLower) || pathLower.includes(pLower)) {
      return { path: p, score: 100 };
    }

    // Check if last segment matches
    const pathParts = pathLower.split(".");
    const pParts = pLower.split(".");
    const lastPath = pathParts[pathParts.length - 1];
    const lastP = pParts[pParts.length - 1];

    if (lastPath === lastP) {
      return { path: p, score: 80 };
    }

    if (lastP.includes(lastPath) || lastPath.includes(lastP)) {
      return { path: p, score: 60 };
    }

    // Calculate simple similarity
    const similarity = calculateSimilarity(pathLower, pLower);
    return { path: p, score: similarity };
  });

  // Sort by score and return top matches
  return scored
    .filter((s) => s.score > 30)
    .sort((a, b) => b.score - a.score)
    .map((s) => s.path);
}

/**
 * Simple string similarity (0-100)
 */
function calculateSimilarity(a: string, b: string): number {
  const longer = a.length > b.length ? a : b;
  const shorter = a.length > b.length ? b : a;

  if (longer.length === 0) return 100;

  const editDistance = levenshteinDistance(longer, shorter);
  return Math.round(((longer.length - editDistance) / longer.length) * 100);
}

/**
 * Levenshtein distance between two strings
 */
function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1, // insertion
          matrix[i - 1][j] + 1 // deletion
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

/**
 * Format a sample value for display
 */
export function formatSampleValue(value: unknown, displayType: DisplayType): string {
  if (value === null || value === undefined) {
    return "(empty)";
  }

  switch (displayType) {
    case "currency":
      if (typeof value === "number") {
        return new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(value);
      }
      break;
    case "number":
      if (typeof value === "number") {
        return new Intl.NumberFormat("en-US").format(value);
      }
      break;
    case "date":
      if (typeof value === "string" || value instanceof Date) {
        return new Date(value as string).toLocaleDateString();
      }
      break;
    case "datetime":
      if (typeof value === "string" || value instanceof Date) {
        return new Date(value as string).toLocaleString();
      }
      break;
    case "progress":
      if (typeof value === "number") {
        const percent = value > 1 ? value : value * 100;
        return `${Math.round(percent)}%`;
      }
      break;
    case "json":
      return JSON.stringify(value, null, 2).slice(0, 100) + "...";
  }

  // Default: convert to string
  const str = String(value);
  return str.length > 50 ? str.slice(0, 47) + "..." : str;
}
