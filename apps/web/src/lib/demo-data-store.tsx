"use client";

/**
 * Demo Data Store
 *
 * Provides a global state management for demo data, allowing CRUD operations
 * that persist within the session. This enables creating, updating, and deleting
 * UI components, tools, servers, and other demo entities.
 */

import { createContext, useContext, useState, useEffect, type ReactNode, useCallback } from "react";
import {
  demoUIComponents,
  itHelpdeskUIComponents,
  demoTools,
  itHelpdeskTools,
  demoDataSources,
  itHelpdeskDataSources,
  type UIComponent,
  type Tool,
  type DataSource,
} from "@mcp-platform/shared";

// Session storage keys
const UI_COMPONENTS_KEY = "mcp-demo-ui-components";
const TOOLS_KEY = "mcp-demo-tools";
const DATA_SOURCES_KEY = "mcp-demo-data-sources";
const SERVERS_KEY = "mcp-demo-servers";

// Server type for the demo
export interface DemoServer {
  id: string;
  name: string;
  description: string;
  endpoint: string;
  status: "online" | "offline" | "degraded";
  toolCount: number;
  uiComponentCount: number;
  lastPing: string;
  uptime: string;
  createdAt: string;
  updatedAt: string;
}

// Default servers
const defaultServers: DemoServer[] = [
  {
    id: "legal-ops-server",
    name: "Legal Ops Assistant",
    description: "Contract review and approval workflows",
    endpoint: "http://localhost:8787/mcp",
    status: "online",
    toolCount: 3,
    uiComponentCount: 3,
    lastPing: new Date().toISOString(),
    uptime: "99.9%",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "it-helpdesk-server",
    name: "IT Support Assistant",
    description: "IT support ticket management",
    endpoint: "http://localhost:8788/mcp",
    status: "online",
    toolCount: 4,
    uiComponentCount: 3,
    lastPing: new Date().toISOString(),
    uptime: "99.7%",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

interface DemoDataStoreContextValue {
  // Servers
  servers: DemoServer[];
  getServer: (id: string) => DemoServer | undefined;
  addServer: (server: DemoServer) => void;
  updateServer: (id: string, updates: Partial<DemoServer>) => void;
  deleteServer: (id: string) => void;

  // UI Components
  uiComponents: UIComponent[];
  getUIComponent: (id: string) => UIComponent | undefined;
  getUIComponentsForServer: (serverId: string) => UIComponent[];
  addUIComponent: (component: UIComponent, serverId: string) => void;
  updateUIComponent: (id: string, updates: Partial<UIComponent>) => void;
  deleteUIComponent: (id: string) => void;

  // Tools
  tools: Tool[];
  getTool: (id: string) => Tool | undefined;
  getToolsForServer: (serverId: string) => Tool[];
  addTool: (tool: Tool, serverId: string) => void;
  updateTool: (id: string, updates: Partial<Tool>) => void;
  deleteTool: (id: string) => void;

  // Data Sources
  dataSources: DataSource[];
  getDataSource: (id: string) => DataSource | undefined;
  getDataSourcesForServer: (serverId: string) => DataSource[];
  addDataSource: (dataSource: DataSource, serverId: string) => void;
  updateDataSource: (id: string, updates: Partial<DataSource>) => void;
  deleteDataSource: (id: string) => void;

  // Utility
  resetToDefaults: () => void;
  isLoaded: boolean;
}

const DemoDataStoreContext = createContext<DemoDataStoreContextValue | null>(null);

// Map component IDs to their server IDs
const componentServerMap: Record<string, string> = {};
const toolServerMap: Record<string, string> = {};
const dataSourceServerMap: Record<string, string> = {};

// Initialize maps with default components
demoUIComponents.forEach(c => componentServerMap[c.id] = "legal-ops-server");
itHelpdeskUIComponents.forEach(c => componentServerMap[c.id] = "it-helpdesk-server");
demoTools.forEach(t => toolServerMap[t.id] = "legal-ops-server");
itHelpdeskTools.forEach(t => toolServerMap[t.id] = "it-helpdesk-server");
demoDataSources.forEach(d => dataSourceServerMap[d.id] = "legal-ops-server");
itHelpdeskDataSources.forEach(d => dataSourceServerMap[d.id] = "it-helpdesk-server");

export function DemoDataStoreProvider({ children }: { children: ReactNode }) {
  const [servers, setServers] = useState<DemoServer[]>([]);
  const [uiComponents, setUIComponents] = useState<UIComponent[]>([]);
  const [tools, setTools] = useState<Tool[]>([]);
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Initialize with default data or from session storage
  useEffect(() => {
    // Try to load from session storage
    const savedServers = sessionStorage.getItem(SERVERS_KEY);
    const savedComponents = sessionStorage.getItem(UI_COMPONENTS_KEY);
    const savedTools = sessionStorage.getItem(TOOLS_KEY);
    const savedDataSources = sessionStorage.getItem(DATA_SOURCES_KEY);

    if (savedServers) {
      try {
        const parsed = JSON.parse(savedServers);
        setServers(parsed);
      } catch {
        setServers([...defaultServers]);
      }
    } else {
      setServers([...defaultServers]);
    }

    if (savedComponents) {
      try {
        const parsed = JSON.parse(savedComponents);
        setUIComponents(parsed.components);
        // Restore the server map
        Object.assign(componentServerMap, parsed.serverMap);
      } catch {
        // Fall back to defaults
        setUIComponents([...demoUIComponents, ...itHelpdeskUIComponents]);
      }
    } else {
      setUIComponents([...demoUIComponents, ...itHelpdeskUIComponents]);
    }

    if (savedTools) {
      try {
        const parsed = JSON.parse(savedTools);
        setTools(parsed.tools);
        Object.assign(toolServerMap, parsed.serverMap);
      } catch {
        setTools([...demoTools, ...itHelpdeskTools]);
      }
    } else {
      setTools([...demoTools, ...itHelpdeskTools]);
    }

    if (savedDataSources) {
      try {
        const parsed = JSON.parse(savedDataSources);
        setDataSources(parsed.dataSources);
        Object.assign(dataSourceServerMap, parsed.serverMap);
      } catch {
        setDataSources([...demoDataSources, ...itHelpdeskDataSources]);
      }
    } else {
      setDataSources([...demoDataSources, ...itHelpdeskDataSources]);
    }

    setIsLoaded(true);
  }, []);

  // Persist to session storage when data changes
  useEffect(() => {
    if (isLoaded) {
      sessionStorage.setItem(SERVERS_KEY, JSON.stringify(servers));
    }
  }, [servers, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      sessionStorage.setItem(UI_COMPONENTS_KEY, JSON.stringify({
        components: uiComponents,
        serverMap: componentServerMap,
      }));
    }
  }, [uiComponents, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      sessionStorage.setItem(TOOLS_KEY, JSON.stringify({
        tools,
        serverMap: toolServerMap,
      }));
    }
  }, [tools, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      sessionStorage.setItem(DATA_SOURCES_KEY, JSON.stringify({
        dataSources,
        serverMap: dataSourceServerMap,
      }));
    }
  }, [dataSources, isLoaded]);

  // Server operations
  const getServer = useCallback((id: string) => {
    return servers.find(s => s.id === id);
  }, [servers]);

  const addServer = useCallback((server: DemoServer) => {
    setServers(prev => [...prev, server]);
  }, []);

  const updateServer = useCallback((id: string, updates: Partial<DemoServer>) => {
    setServers(prev => prev.map(s =>
      s.id === id ? { ...s, ...updates, updatedAt: new Date().toISOString() } : s
    ));
  }, []);

  const deleteServer = useCallback((id: string) => {
    // Also clean up associated tools, components, and data sources
    setServers(prev => prev.filter(s => s.id !== id));
    // Note: We keep tools/components/dataSources but their server association is lost
  }, []);

  // UI Component operations
  const getUIComponent = useCallback((id: string) => {
    return uiComponents.find(c => c.id === id);
  }, [uiComponents]);

  const getUIComponentsForServer = useCallback((serverId: string) => {
    return uiComponents.filter(c => componentServerMap[c.id] === serverId);
  }, [uiComponents]);

  const addUIComponent = useCallback((component: UIComponent, serverId: string) => {
    componentServerMap[component.id] = serverId;
    setUIComponents(prev => [...prev, component]);
  }, []);

  const updateUIComponent = useCallback((id: string, updates: Partial<UIComponent>) => {
    setUIComponents(prev => prev.map(c =>
      c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c
    ));
  }, []);

  const deleteUIComponent = useCallback((id: string) => {
    delete componentServerMap[id];
    setUIComponents(prev => prev.filter(c => c.id !== id));
  }, []);

  // Tool operations
  const getTool = useCallback((id: string) => {
    return tools.find(t => t.id === id);
  }, [tools]);

  const getToolsForServer = useCallback((serverId: string) => {
    return tools.filter(t => toolServerMap[t.id] === serverId);
  }, [tools]);

  const addTool = useCallback((tool: Tool, serverId: string) => {
    toolServerMap[tool.id] = serverId;
    setTools(prev => [...prev, tool]);
  }, []);

  const updateTool = useCallback((id: string, updates: Partial<Tool>) => {
    setTools(prev => prev.map(t =>
      t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
    ));
  }, []);

  const deleteTool = useCallback((id: string) => {
    delete toolServerMap[id];
    setTools(prev => prev.filter(t => t.id !== id));
  }, []);

  // Data Source operations
  const getDataSource = useCallback((id: string) => {
    return dataSources.find(d => d.id === id);
  }, [dataSources]);

  const getDataSourcesForServer = useCallback((serverId: string) => {
    return dataSources.filter(d => dataSourceServerMap[d.id] === serverId);
  }, [dataSources]);

  const addDataSource = useCallback((dataSource: DataSource, serverId: string) => {
    dataSourceServerMap[dataSource.id] = serverId;
    setDataSources(prev => [...prev, dataSource]);
  }, []);

  const updateDataSource = useCallback((id: string, updates: Partial<DataSource>) => {
    setDataSources(prev => prev.map(d =>
      d.id === id ? { ...d, ...updates, updatedAt: new Date().toISOString() } : d
    ));
  }, []);

  const deleteDataSource = useCallback((id: string) => {
    delete dataSourceServerMap[id];
    setDataSources(prev => prev.filter(d => d.id !== id));
  }, []);

  // Reset to defaults
  const resetToDefaults = useCallback(() => {
    // Clear session storage
    sessionStorage.removeItem(SERVERS_KEY);
    sessionStorage.removeItem(UI_COMPONENTS_KEY);
    sessionStorage.removeItem(TOOLS_KEY);
    sessionStorage.removeItem(DATA_SOURCES_KEY);

    // Reset maps
    Object.keys(componentServerMap).forEach(key => delete componentServerMap[key]);
    Object.keys(toolServerMap).forEach(key => delete toolServerMap[key]);
    Object.keys(dataSourceServerMap).forEach(key => delete dataSourceServerMap[key]);

    // Re-initialize maps
    demoUIComponents.forEach(c => componentServerMap[c.id] = "legal-ops-server");
    itHelpdeskUIComponents.forEach(c => componentServerMap[c.id] = "it-helpdesk-server");
    demoTools.forEach(t => toolServerMap[t.id] = "legal-ops-server");
    itHelpdeskTools.forEach(t => toolServerMap[t.id] = "it-helpdesk-server");
    demoDataSources.forEach(d => dataSourceServerMap[d.id] = "legal-ops-server");
    itHelpdeskDataSources.forEach(d => dataSourceServerMap[d.id] = "it-helpdesk-server");

    // Reset state
    setServers([...defaultServers]);
    setUIComponents([...demoUIComponents, ...itHelpdeskUIComponents]);
    setTools([...demoTools, ...itHelpdeskTools]);
    setDataSources([...demoDataSources, ...itHelpdeskDataSources]);
  }, []);

  return (
    <DemoDataStoreContext.Provider
      value={{
        servers,
        getServer,
        addServer,
        updateServer,
        deleteServer,
        uiComponents,
        getUIComponent,
        getUIComponentsForServer,
        addUIComponent,
        updateUIComponent,
        deleteUIComponent,
        tools,
        getTool,
        getToolsForServer,
        addTool,
        updateTool,
        deleteTool,
        dataSources,
        getDataSource,
        getDataSourcesForServer,
        addDataSource,
        updateDataSource,
        deleteDataSource,
        resetToDefaults,
        isLoaded,
      }}
    >
      {children}
    </DemoDataStoreContext.Provider>
  );
}

export function useDemoDataStore() {
  const context = useContext(DemoDataStoreContext);
  if (!context) {
    throw new Error("useDemoDataStore must be used within a DemoDataStoreProvider");
  }
  return context;
}
