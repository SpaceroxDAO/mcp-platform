"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  MoreVertical,
  Pencil,
  Trash2,
  Play,
  Copy,
  Database,
  Palette,
  Info,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { getTools, getDataSources, getUIComponents } from "@/lib/api";
import { type Tool, type DataSource, type UIComponent } from "@mcp-platform/shared";
import { toast } from "sonner";
import { ToolTestPanel } from "./tool-test-panel";
import { AddToolWizard } from "./add-tool-wizard";

interface ToolsListContentProps {
  serverId: string;
}

export function ToolsListContent({ serverId }: ToolsListContentProps) {
  const [tools, setTools] = useState<Tool[]>([]);
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [uiComponents, setUIComponents] = useState<UIComponent[]>([]);
  const [loading, setLoading] = useState(true);
  const [testingTool, setTestingTool] = useState<Tool | null>(null);
  const [showAddWizard, setShowAddWizard] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [toolsData, sourcesData, componentsData] = await Promise.all([
          getTools(),
          getDataSources(),
          getUIComponents(),
        ]);
        setTools(toolsData);
        setDataSources(sourcesData);
        setUIComponents(componentsData);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const toggleToolEnabled = async (toolId: string, enabled: boolean) => {
    setTools((prev) =>
      prev.map((t) => (t.id === toolId ? { ...t, enabled } : t))
    );
    toast.success(`Tool ${enabled ? "enabled" : "disabled"}`);
  };

  const deleteTool = async (toolId: string) => {
    setTools((prev) => prev.filter((t) => t.id !== toolId));
    toast.success("Tool deleted");
  };

  const copyToolId = (toolId: string) => {
    navigator.clipboard.writeText(toolId);
    toast.success("Tool ID copied to clipboard");
  };

  const getDataSourceName = (sourceId?: string) => {
    if (!sourceId) return "None";
    const source = dataSources.find((s) => s.id === sourceId);
    return source?.name || sourceId;
  };

  const getUIComponentName = (componentId?: string) => {
    if (!componentId) return "Default";
    const component = uiComponents.find((c) => c.id === componentId);
    return component?.name || componentId;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted rounded w-48 animate-pulse" />
        <Card className="animate-pulse">
          <CardContent className="py-8">
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-muted rounded" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/servers/${serverId}`}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">Tools</h1>
            <p className="text-muted-foreground">
              Manage tools that ChatGPT can use to interact with your systems
            </p>
          </div>
          <Button onClick={() => setShowAddWizard(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Tool
          </Button>
        </div>

        {/* Info Card */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-blue-600 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">What are tools?</p>
                <p className="text-blue-700">
                  Tools are functions that ChatGPT can call to fetch data or perform actions.
                  Each tool has a name and description that helps the AI understand when and how to use it.
                  The input schema defines what parameters the tool accepts.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tools Table */}
        <Card>
          <CardHeader>
            <CardTitle>Registered Tools ({tools.length})</CardTitle>
            <CardDescription>
              Tools available to ChatGPT for this server
            </CardDescription>
          </CardHeader>
          <CardContent>
            {tools.length === 0 ? (
              <div className="text-center py-12">
                <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
                  <Plus className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="font-semibold mb-2">No tools yet</h3>
                <p className="text-muted-foreground mb-4">
                  Add your first tool to get started
                </p>
                <Button onClick={() => setShowAddWizard(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Tool
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">Status</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead className="hidden md:table-cell">Description</TableHead>
                    <TableHead className="hidden lg:table-cell">
                      <div className="flex items-center gap-1">
                        <Database className="h-3.5 w-3.5" />
                        Data Source
                      </div>
                    </TableHead>
                    <TableHead className="hidden lg:table-cell">
                      <div className="flex items-center gap-1">
                        <Palette className="h-3.5 w-3.5" />
                        UI Component
                      </div>
                    </TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tools.map((tool) => (
                    <TableRow key={tool.id}>
                      <TableCell>
                        <Switch
                          checked={tool.enabled}
                          onCheckedChange={(checked) =>
                            toggleToolEnabled(tool.id, checked)
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <div>
                          <code className="text-sm font-medium">{tool.id}</code>
                          {tool.name && tool.name !== tool.id && (
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {tool.name}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell max-w-[300px]">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <p className="text-sm text-muted-foreground truncate cursor-help">
                              {tool.description}
                            </p>
                          </TooltipTrigger>
                          <TooltipContent side="bottom" className="max-w-sm">
                            <p className="text-sm">{tool.description}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <Badge variant="outline" className="text-xs">
                          {getDataSourceName(tool.dataSourceId)}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <Badge variant="outline" className="text-xs">
                          {getUIComponentName(tool.uiComponentId)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{tool.category}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setTestingTool(tool)}
                              >
                                <Play className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Test tool</TooltipContent>
                          </Tooltip>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link href={`/servers/${serverId}/tools/${tool.id}`}>
                                  <Pencil className="mr-2 h-4 w-4" />
                                  Edit
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => setTestingTool(tool)}>
                                <Play className="mr-2 h-4 w-4" />
                                Test
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => copyToolId(tool.id)}>
                                <Copy className="mr-2 h-4 w-4" />
                                Copy ID
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => deleteTool(tool.id)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Test Panel */}
        <ToolTestPanel
          tool={testingTool}
          onClose={() => setTestingTool(null)}
          uiComponents={uiComponents}
        />

        {/* Add Tool Wizard */}
        <AddToolWizard
          open={showAddWizard}
          onClose={() => setShowAddWizard(false)}
          serverId={serverId}
          dataSources={dataSources}
          uiComponents={uiComponents}
          onToolCreated={(newTool) => {
            setTools((prev) => [...prev, newTool]);
            setShowAddWizard(false);
          }}
        />
      </div>
    </TooltipProvider>
  );
}
