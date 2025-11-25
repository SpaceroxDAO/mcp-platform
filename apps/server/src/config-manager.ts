/**
 * Configuration Manager
 *
 * Handles dynamic loading and reloading of server configuration.
 * The configuration can be updated at runtime via the admin dashboard.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  type Tool,
  type UIComponent,
  type ServerConfig,
  demoServerConfig,
  demoTools,
  demoUIComponents,
} from "@mcp-platform/shared";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONFIG_DIR = path.resolve(__dirname, "..", "config");
const CONFIG_FILE = path.join(CONFIG_DIR, "server-config.json");

export interface RuntimeConfig {
  serverConfig: ServerConfig;
  tools: Tool[];
  uiComponents: UIComponent[];
  lastLoaded: Date;
}

// Global configuration state
let currentConfig: RuntimeConfig | null = null;
let configChangeCallbacks: Array<(config: RuntimeConfig) => void> = [];

/**
 * Ensure config directory exists
 */
function ensureConfigDir(): void {
  if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
  }
}

/**
 * Load configuration from file or use defaults
 */
export function loadConfig(): RuntimeConfig {
  ensureConfigDir();

  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const fileContent = fs.readFileSync(CONFIG_FILE, "utf-8");
      const parsed = JSON.parse(fileContent);

      currentConfig = {
        serverConfig: parsed.serverConfig || demoServerConfig,
        tools: parsed.tools || demoTools,
        uiComponents: parsed.uiComponents || demoUIComponents,
        lastLoaded: new Date(),
      };

      console.log(`Loaded configuration from ${CONFIG_FILE}`);
    } else {
      // Use demo configuration as default
      currentConfig = {
        serverConfig: demoServerConfig,
        tools: demoTools,
        uiComponents: demoUIComponents,
        lastLoaded: new Date(),
      };

      // Write default config to file
      saveConfig(currentConfig);
      console.log("Using default demo configuration");
    }
  } catch (error) {
    console.error("Error loading configuration:", error);
    // Fallback to demo configuration
    currentConfig = {
      serverConfig: demoServerConfig,
      tools: demoTools,
      uiComponents: demoUIComponents,
      lastLoaded: new Date(),
    };
  }

  return currentConfig;
}

/**
 * Save configuration to file
 */
export function saveConfig(config: RuntimeConfig): void {
  ensureConfigDir();

  const toSave = {
    serverConfig: config.serverConfig,
    tools: config.tools,
    uiComponents: config.uiComponents,
    savedAt: new Date().toISOString(),
  };

  fs.writeFileSync(CONFIG_FILE, JSON.stringify(toSave, null, 2));
  console.log(`Configuration saved to ${CONFIG_FILE}`);
}

/**
 * Get current configuration
 */
export function getConfig(): RuntimeConfig {
  if (!currentConfig) {
    return loadConfig();
  }
  return currentConfig;
}

/**
 * Update configuration and notify listeners
 */
export function updateConfig(updates: Partial<Omit<RuntimeConfig, "lastLoaded">>): RuntimeConfig {
  const current = getConfig();

  currentConfig = {
    serverConfig: updates.serverConfig || current.serverConfig,
    tools: updates.tools || current.tools,
    uiComponents: updates.uiComponents || current.uiComponents,
    lastLoaded: new Date(),
  };

  saveConfig(currentConfig);

  // Notify all listeners
  configChangeCallbacks.forEach(callback => {
    try {
      callback(currentConfig!);
    } catch (error) {
      console.error("Error in config change callback:", error);
    }
  });

  return currentConfig;
}

/**
 * Register a callback for configuration changes
 */
export function onConfigChange(callback: (config: RuntimeConfig) => void): () => void {
  configChangeCallbacks.push(callback);

  // Return unsubscribe function
  return () => {
    configChangeCallbacks = configChangeCallbacks.filter(cb => cb !== callback);
  };
}

/**
 * Reload configuration from file
 */
export function reloadConfig(): RuntimeConfig {
  const newConfig = loadConfig();

  // Notify all listeners
  configChangeCallbacks.forEach(callback => {
    try {
      callback(newConfig);
    } catch (error) {
      console.error("Error in config change callback:", error);
    }
  });

  return newConfig;
}

/**
 * Get config file path (for external use)
 */
export function getConfigPath(): string {
  return CONFIG_FILE;
}

/**
 * Get config directory path (for external use)
 */
export function getConfigDir(): string {
  return CONFIG_DIR;
}
