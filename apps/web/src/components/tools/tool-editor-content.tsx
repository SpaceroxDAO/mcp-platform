"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Save,
  Play,
  Trash2,
  AlertCircle,
  Code,
  Info,
  Sparkles,
  Plus,
  Database,
  Palette,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import { getTool, getDataSources, getUIComponents } from "@/lib/api";
import { type Tool, type DataSource, type UIComponent } from "@mcp-platform/shared";
import { toast } from "sonner";
import { ToolTestPanel } from "./tool-test-panel";

interface ToolEditorContentProps {
  serverId: string;
  toolId: string;
}

interface Parameter {
  name: string;
  type: string;
  description: string;
  required: boolean;
  enum?: string[];
  default?: unknown;
}

export function ToolEditorContent({ serverId, toolId }: ToolEditorContentProps) {
  const router = useRouter();
  const [tool, setTool] = useState<Tool | null>(null);
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [uiComponents, setUIComponents] = useState<UIComponent[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [testPanelOpen, setTestPanelOpen] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    description: "",
    category: "query" as "query" | "action" | "mutation",
    enabled: true,
    dataSourceId: "",
    uiComponentId: "",
  });
  const [parameters, setParameters] = useState<Parameter[]>([]);
  const [schemaJson, setSchemaJson] = useState("");
  const [schemaError, setSchemaError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [toolData, sourcesData, componentsData] = await Promise.all([
          getTool(toolId),
          getDataSources(),
          getUIComponents(),
        ]);

        if (toolData) {
          setTool(toolData);
          setFormData({
            id: toolData.id,
            name: toolData.name || "",
            description: toolData.description,
            category: (toolData.category as "query" | "action" | "mutation") || "query",
            enabled: toolData.enabled,
            dataSourceId: toolData.dataSourceId || "",
            uiComponentId: toolData.uiComponentId || "",
          });

          // Parse input schema to parameters
          const props = toolData.inputSchema?.properties || {};
          const required = toolData.inputSchema?.required || [];
          const params: Parameter[] = Object.entries(props).map(([name, prop]) => {
            const p = prop as {
              type?: string;
              description?: string;
              enum?: string[];
              default?: unknown;
            };
            return {
              name,
              type: p.type || "string",
              description: p.description || "",
              required: required.includes(name),
              enum: p.enum,
              default: p.default,
            };
          });
          setParameters(params);
          setSchemaJson(JSON.stringify(toolData.inputSchema, null, 2));
        }

        setDataSources(sourcesData);
        setUIComponents(componentsData);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [toolId]);

  const updateFormData = (field: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const updateParameter = (index: number, field: string, value: unknown) => {
    setParameters((prev) =>
      prev.map((p, i) => (i === index ? { ...p, [field]: value } : p))
    );
    setHasChanges(true);
  };

  const addParameter = () => {
    setParameters((prev) => [
      ...prev,
      { name: "", type: "string", description: "", required: false },
    ]);
    setHasChanges(true);
  };

  const removeParameter = (index: number) => {
    setParameters((prev) => prev.filter((_, i) => i !== index));
    setHasChanges(true);
  };

  const handleSchemaChange = (json: string) => {
    setSchemaJson(json);
    setHasChanges(true);
    try {
      JSON.parse(json);
      setSchemaError(null);
    } catch (e) {
      setSchemaError("Invalid JSON");
    }
  };

  const buildInputSchema = () => {
    const schema: Tool["inputSchema"] = {
      type: "object",
      properties: {},
      required: [],
    };

    parameters.forEach((param) => {
      if (!param.name) return;
      schema.properties[param.name] = {
        type: param.type as "string" | "number" | "boolean",
        description: param.description,
      };
      if (param.enum) {
        (schema.properties[param.name] as { enum?: string[] }).enum = param.enum;
      }
      if (param.default !== undefined) {
        (schema.properties[param.name] as { default?: unknown }).default = param.default;
      }
      if (param.required) {
        schema.required?.push(param.name);
      }
    });

    return schema;
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updatedTool: Tool = {
        ...tool!,
        ...formData,
        inputSchema: buildInputSchema(),
        updatedAt: new Date().toISOString(),
      };

      // In production, this would call an API
      // await fetch(`/api/tools/${toolId}`, { method: 'PUT', body: JSON.stringify(updatedTool) });

      setTool(updatedTool);
      setHasChanges(false);
      toast.success("Tool saved successfully!");
    } catch (error) {
      toast.error("Failed to save tool");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      // In production, this would call an API
      // await fetch(`/api/tools/${toolId}`, { method: 'DELETE' });

      toast.success("Tool deleted");
      router.push(`/servers/${serverId}/tools`);
    } catch (error) {
      toast.error("Failed to delete tool");
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted rounded w-48 animate-pulse" />
        <Card className="animate-pulse">
          <CardContent className="py-8">
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-10 bg-muted rounded" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!tool) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-semibold mb-2">Tool Not Found</h2>
        <p className="text-muted-foreground mb-4">
          The tool &quot;{toolId}&quot; could not be found.
        </p>
        <Button asChild>
          <Link href={`/servers/${serverId}/tools`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Tools
          </Link>
        </Button>
      </div>
    );
  }

  // Build current tool state for testing
  const currentTool: Tool = {
    ...tool,
    ...formData,
    inputSchema: buildInputSchema(),
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/servers/${serverId}/tools`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">
              <code>{formData.id}</code>
            </h1>
            {hasChanges && (
              <Badge variant="outline" className="text-yellow-600 border-yellow-600">
                Unsaved changes
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground">{formData.name || "Untitled tool"}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setTestPanelOpen(true)}>
            <Play className="mr-2 h-4 w-4" />
            Test
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Tool</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete this tool? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button onClick={handleSave} disabled={saving || !hasChanges}>
            <Save className="mr-2 h-4 w-4" />
            {saving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      {/* Editor Tabs */}
      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="parameters">Parameters</TabsTrigger>
          <TabsTrigger value="schema">JSON Schema</TabsTrigger>
          <TabsTrigger value="connections">Connections</TabsTrigger>
        </TabsList>

        {/* General Tab */}
        <TabsContent value="general" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Tool Identity</CardTitle>
              <CardDescription>
                Basic information about the tool that the AI uses to understand its purpose
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="id">Tool ID</Label>
                  <Input
                    id="id"
                    value={formData.id}
                    onChange={(e) => updateFormData("id", e.target.value)}
                    placeholder="get_pending_contracts"
                  />
                  <p className="text-xs text-muted-foreground">
                    Unique identifier used in code (snake_case)
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">Display Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => updateFormData("name", e.target.value)}
                    placeholder="Get Pending Contracts"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">
                  Description
                  <Badge variant="outline" className="ml-2 text-xs">
                    <Sparkles className="mr-1 h-3 w-3" />
                    AI reads this
                  </Badge>
                </Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => updateFormData("description", e.target.value)}
                  placeholder="Describe what this tool does and when the AI should use it..."
                  rows={3}
                />
                <div className="flex items-start gap-2 text-xs text-muted-foreground bg-blue-50 p-2 rounded">
                  <Info className="h-3 w-3 mt-0.5 text-blue-600" />
                  <span>
                    Be specific about what the tool does and what parameters it accepts.
                    The AI uses this description to decide when to call this tool.
                  </span>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(v) =>
                      updateFormData("category", v as "query" | "action" | "mutation")
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="query">Query (read data)</SelectItem>
                      <SelectItem value="action">Action (perform task)</SelectItem>
                      <SelectItem value="mutation">Mutation (modify data)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <div className="flex items-center gap-3 h-10">
                    <Switch
                      checked={formData.enabled}
                      onCheckedChange={(checked) => updateFormData("enabled", checked)}
                    />
                    <span className="text-sm">
                      {formData.enabled ? "Enabled" : "Disabled"}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Parameters Tab */}
        <TabsContent value="parameters" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Input Parameters</CardTitle>
                  <CardDescription>
                    Define what inputs this tool accepts from the AI
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={addParameter}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Parameter
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {parameters.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed rounded-lg">
                  <p className="text-muted-foreground mb-2">No parameters defined</p>
                  <Button variant="outline" size="sm" onClick={addParameter}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add First Parameter
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {parameters.map((param, index) => (
                    <Card key={index}>
                      <CardContent className="pt-4">
                        <div className="grid gap-4 sm:grid-cols-4">
                          <div className="space-y-2">
                            <Label className="text-xs">Parameter Name</Label>
                            <Input
                              value={param.name}
                              onChange={(e) =>
                                updateParameter(index, "name", e.target.value)
                              }
                              placeholder="paramName"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs">Type</Label>
                            <Select
                              value={param.type}
                              onValueChange={(v) => updateParameter(index, "type", v)}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="string">string</SelectItem>
                                <SelectItem value="number">number</SelectItem>
                                <SelectItem value="boolean">boolean</SelectItem>
                                <SelectItem value="array">array</SelectItem>
                                <SelectItem value="object">object</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2 sm:col-span-2">
                            <Label className="text-xs">Description</Label>
                            <div className="flex gap-2">
                              <Input
                                value={param.description}
                                onChange={(e) =>
                                  updateParameter(index, "description", e.target.value)
                                }
                                placeholder="What does this parameter do?"
                              />
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => removeParameter(index)}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </div>
                        </div>
                        <div className="mt-3 flex items-center gap-4">
                          <label className="flex items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={param.required}
                              onChange={(e) =>
                                updateParameter(index, "required", e.target.checked)
                              }
                              className="rounded"
                            />
                            Required
                          </label>
                          {param.enum && (
                            <Badge variant="outline" className="text-xs">
                              Enum: {param.enum.join(", ")}
                            </Badge>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Schema Tab */}
        <TabsContent value="schema" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code className="h-5 w-5" />
                JSON Schema
              </CardTitle>
              <CardDescription>
                Advanced: Edit the raw JSON Schema for input validation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-2 text-sm text-yellow-800 bg-yellow-50 p-3 rounded-lg">
                <AlertCircle className="h-4 w-4 mt-0.5 text-yellow-600" />
                <p>
                  Changes here will override parameters defined in the Parameters tab.
                  Only edit this if you need advanced schema features.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Input Schema (JSON)</Label>
                  {schemaError && (
                    <Badge variant="destructive" className="text-xs">
                      {schemaError}
                    </Badge>
                  )}
                </div>
                <Textarea
                  value={schemaJson}
                  onChange={(e) => handleSchemaChange(e.target.value)}
                  className="font-mono text-sm h-64"
                  placeholder='{"type": "object", "properties": {...}}'
                />
              </div>

              <Button
                variant="outline"
                onClick={() => {
                  const schema = buildInputSchema();
                  setSchemaJson(JSON.stringify(schema, null, 2));
                  setSchemaError(null);
                }}
              >
                Reset to Parameters
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Connections Tab */}
        <TabsContent value="connections" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Data Source
                </CardTitle>
                <CardDescription>
                  Which backend system provides data for this tool
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Select
                  value={formData.dataSourceId}
                  onValueChange={(v) => updateFormData("dataSourceId", v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select data source..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {dataSources.map((source) => (
                      <SelectItem key={source.id} value={source.id}>
                        {source.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {formData.dataSourceId && (
                  <div className="text-sm text-muted-foreground">
                    <p>
                      Connected to:{" "}
                      <strong>
                        {dataSources.find((s) => s.id === formData.dataSourceId)?.name}
                      </strong>
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  UI Component
                </CardTitle>
                <CardDescription>
                  How results are displayed in ChatGPT
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Select
                  value={formData.uiComponentId}
                  onValueChange={(v) => updateFormData("uiComponentId", v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Default (text)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Default (text)</SelectItem>
                    {uiComponents.map((component) => (
                      <SelectItem key={component.id} value={component.id}>
                        {component.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {formData.uiComponentId && (
                  <div className="text-sm text-muted-foreground">
                    <p>
                      Using:{" "}
                      <strong>
                        {uiComponents.find((c) => c.id === formData.uiComponentId)?.name}
                      </strong>
                    </p>
                    <Button variant="link" size="sm" className="px-0" asChild>
                      <Link href={`/servers/${serverId}/ui-components/${formData.uiComponentId}`}>
                        Edit component →
                      </Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Test Panel */}
      {testPanelOpen && (
        <ToolTestPanel
          tool={currentTool}
          onClose={() => setTestPanelOpen(false)}
          uiComponents={uiComponents}
        />
      )}
    </div>
  );
}
