/**
 * UI Resource Registry
 *
 * Manages UI component resources that are served to ChatGPT.
 * Resources are HTML templates with the "text/html+skybridge" MIME type.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Resource, ResourceTemplate } from "@modelcontextprotocol/sdk/types.js";
import { demoUIComponents, type UIComponent } from "@mcp-platform/shared";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, "..", "..", "public");
const WIDGETS_DIR = path.resolve(PUBLIC_DIR, "widgets");

/**
 * Widget metadata for OpenAI integration
 */
function createWidgetMeta(component: UIComponent) {
  return {
    "openai/outputTemplate": `ui://widget/${component.id}.html`,
    "openai/widgetAccessible": true,
    "openai/resultCanProduceWidget": true,
  } as const;
}

/**
 * Registry of UI resources
 */
export interface UIResourceRegistry {
  resources: Resource[];
  resourceTemplates: ResourceTemplate[];
  resourcesByUri: Map<string, { component: UIComponent; html: string }>;
}

/**
 * Read widget HTML from the public folder
 */
function readWidgetHtml(componentId: string): string {
  const htmlPath = path.join(WIDGETS_DIR, `${componentId}.html`);

  if (fs.existsSync(htmlPath)) {
    return fs.readFileSync(htmlPath, "utf8");
  }

  // Return a placeholder if file doesn't exist
  console.warn(`Widget HTML not found: ${htmlPath}. Using placeholder.`);
  return createPlaceholderWidget(componentId);
}

/**
 * Create a placeholder widget for missing templates
 */
function createPlaceholderWidget(componentId: string): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${componentId}</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-white p-4">
  <div class="max-w-2xl mx-auto">
    <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
      <h2 class="text-lg font-semibold text-yellow-800">Widget: ${componentId}</h2>
      <p class="text-yellow-700 mt-2">This is a placeholder widget. The actual template has not been created yet.</p>
      <pre class="mt-4 bg-yellow-100 p-2 rounded text-xs overflow-auto" id="data"></pre>
    </div>
  </div>
  <script>
    // Display the tool output data
    if (window.openai) {
      const data = window.openai.toolOutput || window.openai.toolInput || {};
      document.getElementById('data').textContent = JSON.stringify(data, null, 2);
    }
  </script>
</body>
</html>`;
}

/**
 * Load UI resources from configuration
 */
export function loadUIResources(components: UIComponent[] = demoUIComponents): UIResourceRegistry {
  const resources: Resource[] = [];
  const resourceTemplates: ResourceTemplate[] = [];
  const resourcesByUri = new Map<string, { component: UIComponent; html: string }>();

  for (const component of components) {
    if (!component.enabled) continue;

    const uri = `ui://widget/${component.id}.html`;
    const html = readWidgetHtml(component.id);
    const meta = createWidgetMeta(component);

    // Create resource
    const resource: Resource = {
      uri,
      name: component.name,
      description: component.description || `${component.name} widget`,
      mimeType: "text/html+skybridge",
      _meta: meta,
    };
    resources.push(resource);

    // Create resource template
    const template: ResourceTemplate = {
      uriTemplate: uri,
      name: component.name,
      description: component.description || `${component.name} widget`,
      mimeType: "text/html+skybridge",
      _meta: meta,
    };
    resourceTemplates.push(template);

    // Store for lookup
    resourcesByUri.set(uri, { component, html });
  }

  console.log(`Loaded ${resources.length} UI resources`);

  return {
    resources,
    resourceTemplates,
    resourcesByUri,
  };
}

/**
 * Get HTML content for a resource URI
 */
export function getResourceContent(
  registry: UIResourceRegistry,
  uri: string
): { html: string; component: UIComponent; meta: Record<string, unknown> } | null {
  const resource = registry.resourcesByUri.get(uri);
  if (!resource) return null;

  return {
    html: resource.html,
    component: resource.component,
    meta: createWidgetMeta(resource.component),
  };
}
