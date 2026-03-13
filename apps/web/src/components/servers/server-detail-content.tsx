"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Server,
  ArrowLeft,
  ExternalLink,
  Copy,
  CheckCircle,
  XCircle,
  RefreshCw,
  Wrench,
  Palette,
  Database,
  Settings,
  FileText,
  Play,
  Upload,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";

import { useDemoDataStore } from "@/lib/demo-data-store";
import { AddToolWizard } from "@/components/tools/add-tool-wizard";
import { CreateComponentDialog } from "@/components/ui-components/create-component-dialog";
import { ChatGPTExportDialog } from "@/components/servers/chatgpt-export-dialog";
import { type Tool, type UIComponent } from "@mcp-platform/shared";
import { toast } from "sonner";

interface ServerDetailContentProps {
  serverId: string;
}

export function ServerDetailContent({ serverId }: ServerDetailContentProps) {
  const {
    getServer,
    getToolsForServer,
    getUIComponentsForServer,
    getDataSourcesForServer,
    addTool,
    addUIComponent,
    isLoaded,
  } = useDemoDataStore();

  const [testing, setTesting] = useState(false);
  const [showAddToolWizard, setShowAddToolWizard] = useState(false);
  const [showAddComponentDialog, setShowAddComponentDialog] = useState(false);
  const [showChatGPTExport, setShowChatGPTExport] = useState(false);

  const handleToolCreated = (tool: Tool) => {
    addTool(tool, serverId);
    setShowAddToolWizard(false);
  };

  const handleUIComponentCreated = (component: UIComponent) => {
    addUIComponent(component, serverId);
    setShowAddComponentDialog(false);
  };

  const server = getServer(serverId);
  const tools = getToolsForServer(serverId);
  const uiComponents = getUIComponentsForServer(serverId);
  const dataSources = getDataSourcesForServer(serverId);

  const copyEndpoint = () => {
    if (server) {
      navigator.clipboard.writeText(server.endpoint);
      toast.success("Endpoint copied to clipboard");
    }
  };

  const testConnection = async () => {
    setTesting(true);
    try {
      // Simulate connection test
      await new Promise((resolve) => setTimeout(resolve, 1500));
      toast.success("Connection test successful!");
    } catch {
      toast.error("Connection test failed");
    } finally {
      setTesting(false);
    }
  };

  if (!isLoaded) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted rounded w-48 animate-pulse" />
        <Card className="animate-pulse">
          <CardHeader>
            <div className="h-6 bg-muted rounded w-32" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="h-4 bg-muted rounded w-full" />
              <div className="h-4 bg-muted rounded w-24" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!server) {
    return (
      <div className="text-center py-12">
        <XCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-semibold mb-2">Server Not Found</h2>
        <p className="text-muted-foreground mb-4">
          The server with ID &quot;{serverId}&quot; could not be found.
        </p>
        <Button asChild>
          <Link href="/servers">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Servers
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/servers">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Server className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">{server.name}</h1>
              <p className="text-sm text-muted-foreground">{server.id}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setShowChatGPTExport(true)}>
            <Upload className="mr-2 h-4 w-4" />
            Export to ChatGPT
          </Button>
          <Badge className={server.status === "online" ? "bg-green-500" : "bg-red-500"}>
            {server.status === "online" ? (
              <CheckCircle className="mr-1 h-3 w-3" />
            ) : (
              <XCircle className="mr-1 h-3 w-3" />
            )}
            {server.status}
          </Badge>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="tools">Tools ({tools.length})</TabsTrigger>
          <TabsTrigger value="ui-components">UI Components ({uiComponents.length})</TabsTrigger>
          <TabsTrigger value="data-sources">Data Sources ({dataSources.length})</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="logs">Logs</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Server Status Card */}
            <Card>
              <CardHeader>
                <CardTitle>Server Status</CardTitle>
                <CardDescription>Current server health and connectivity</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <Badge className="bg-green-500">{server.status}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Uptime</span>
                  <span className="font-medium">{server.uptime}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Last Ping</span>
                  <span className="font-medium">
                    {new Date(server.lastPing).toLocaleTimeString()}
                  </span>
                </div>
                <Separator />
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={testConnection}
                  disabled={testing}
                >
                  {testing ? (
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Play className="mr-2 h-4 w-4" />
                  )}
                  Test Connection
                </Button>
              </CardContent>
            </Card>

            {/* Endpoint Card */}
            <Card>
              <CardHeader>
                <CardTitle>Endpoint Configuration</CardTitle>
                <CardDescription>MCP server endpoint for ChatGPT</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground">SSE Endpoint</label>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="flex-1 text-sm bg-muted px-3 py-2 rounded-md truncate">
                      {server.endpoint}
                    </code>
                    <Button variant="outline" size="icon" onClick={copyEndpoint}>
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <Separator />
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" asChild>
                    <a href={server.endpoint} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Open
                    </a>
                  </Button>
                  <Button variant="outline" className="flex-1" asChild>
                    <a
                      href="https://chat.openai.com"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Test in ChatGPT
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Stats */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tools</CardTitle>
                <Wrench className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{tools.length}</div>
                <p className="text-xs text-muted-foreground">
                  {tools.filter((t) => t.enabled).length} enabled
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">UI Components</CardTitle>
                <Palette className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{uiComponents.length}</div>
                <p className="text-xs text-muted-foreground">
                  {uiComponents.filter((c) => c.enabled).length} enabled
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Data Sources</CardTitle>
                <Database className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dataSources.length}</div>
                <p className="text-xs text-muted-foreground">
                  {dataSources.filter((d) => d.status === "connected").length} connected
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tools Tab */}
        <TabsContent value="tools" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Registered Tools</CardTitle>
                  <CardDescription>Tools available to ChatGPT</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => setShowAddToolWizard(true)}>
                  Add Tool
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tools.map((tool) => (
                    <TableRow key={tool.id}>
                      <TableCell className="font-medium">{tool.id}</TableCell>
                      <TableCell className="max-w-[300px] truncate">
                        {tool.description}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{tool.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={tool.enabled ? "default" : "secondary"}
                          className={tool.enabled ? "bg-green-500" : ""}
                        >
                          {tool.enabled ? "Enabled" : "Disabled"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/servers/${serverId}/tools/${tool.id}`}>Edit</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* UI Components Tab */}
        <TabsContent value="ui-components" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>UI Components</CardTitle>
                  <CardDescription>Custom widgets for ChatGPT display</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => setShowAddComponentDialog(true)}>
                  Add Component
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Template Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {uiComponents.map((component) => (
                    <TableRow key={component.id}>
                      <TableCell className="font-medium">{component.name}</TableCell>
                      <TableCell className="max-w-[300px] truncate">
                        {component.description}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{component.templateType}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={component.enabled ? "default" : "secondary"}
                          className={component.enabled ? "bg-green-500" : ""}
                        >
                          {component.enabled ? "Enabled" : "Disabled"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/servers/${serverId}/ui-components/${component.id}`}>Edit</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Data Sources Tab */}
        <TabsContent value="data-sources" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Connected Data Sources</CardTitle>
                  <CardDescription>Backend systems providing data to tools</CardDescription>
                </div>
                <Button variant="outline" size="sm">
                  Add Data Source
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>ID</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dataSources.map((source) => (
                    <TableRow key={source.id}>
                      <TableCell className="font-medium">{source.name}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{source.type}</Badge>
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        <code className="text-xs">{source.id}</code>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            source.status === "connected"
                              ? "bg-green-500"
                              : source.status === "error"
                              ? "bg-red-500"
                              : "bg-yellow-500"
                          }
                        >
                          {source.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" disabled className="opacity-50">
                          Configure
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Server Settings</CardTitle>
              <CardDescription>Configure server behavior and branding</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <Settings className="h-8 w-8 mb-3" />
                <p className="font-medium">Server settings are managed via configuration</p>
                <p className="text-sm mt-1">Edit the server config in the shared package to modify settings</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Logs Tab */}
        <TabsContent value="logs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Server Logs</CardTitle>
              <CardDescription>Real-time server activity and errors</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <FileText className="h-8 w-8 mb-3" />
                <p className="font-medium">Server logs are available in the terminal</p>
                <p className="text-sm mt-1">Run the server with npm run dev to view real-time logs</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Tool Wizard */}
      <AddToolWizard
        open={showAddToolWizard}
        onClose={() => setShowAddToolWizard(false)}
        serverId={serverId}
        dataSources={dataSources}
        uiComponents={uiComponents}
        onToolCreated={handleToolCreated}
      />

      {/* Create UI Component Dialog */}
      <CreateComponentDialog
        open={showAddComponentDialog}
        onClose={() => setShowAddComponentDialog(false)}
        serverId={serverId}
        onComponentCreated={handleUIComponentCreated}
      />

      {/* ChatGPT Export Dialog */}
      <ChatGPTExportDialog
        open={showChatGPTExport}
        onOpenChange={setShowChatGPTExport}
        server={server}
        tools={tools}
        uiComponents={uiComponents}
      />
    </div>
  );
}
