"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  Smartphone,
  Monitor,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group";

import {
  type UIComponent,
  type FieldMapping,
  type ActionButton,
  type StylingOverrides,
  type Tool,
} from "@mcp-platform/shared";
import { toast } from "sonner";
import { ComponentPreviewSimple } from "./component-preview-simple";
import { FieldMappingEditor } from "./field-mapping-editor";
import { ActionsEditor } from "./actions-editor";
import { useDemoDataStore } from "@/lib/demo-data-store";

interface UIComponentEditorContentProps {
  serverId: string;
  componentId: string;
}

type PreviewMode = "sample" | "empty" | "error";
type DeviceSize = "mobile" | "desktop";

export function UIComponentEditorContent({
  serverId,
  componentId,
}: UIComponentEditorContentProps) {
  const {
    getUIComponent,
    getToolsForServer,
    updateUIComponent,
    isLoaded,
  } = useDemoDataStore();

  const [component, setComponent] = useState<UIComponent | null>(null);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [templateType, setTemplateType] = useState<UIComponent["templateType"]>("list-view");
  const [fieldMappings, setFieldMappings] = useState<FieldMapping[]>([]);
  const [actionButtons, setActionButtons] = useState<ActionButton[]>([]);
  const [styling, setStyling] = useState<StylingOverrides>({});

  // Preview state
  const [previewMode, setPreviewMode] = useState<PreviewMode>("sample");
  const [deviceSize, setDeviceSize] = useState<DeviceSize>("desktop");
  const [previewKey, setPreviewKey] = useState(0);

  const tools = getToolsForServer(serverId);

  // Find tool(s) that use this component to get mock data
  const linkedTool = tools.find((t) => t.uiComponentId === componentId);
  const mockData = linkedTool?.mockResponse ? (() => {
    try {
      return typeof linkedTool.mockResponse === "string"
        ? JSON.parse(linkedTool.mockResponse)
        : linkedTool.mockResponse;
    } catch {
      return null;
    }
  })() : null;

  useEffect(() => {
    if (isLoaded) {
      const componentData = getUIComponent(componentId);

      if (componentData) {
        setComponent(componentData);
        setName(componentData.name);
        setDescription(componentData.description || "");
        setTemplateType(componentData.templateType);
        setFieldMappings(componentData.fieldMappings || []);
        setActionButtons(componentData.actionButtons || []);
        setStyling(componentData.styling || {});
      }
    }
  }, [componentId, isLoaded, getUIComponent]);

  const handleSave = async () => {
    setSaving(true);
    try {
      // Update the component in the store
      updateUIComponent(componentId, {
        name,
        description,
        templateType,
        fieldMappings,
        actionButtons,
        styling,
      });

      toast.success("Component saved!");
      setHasChanges(false);
    } catch {
      toast.error("Failed to save component");
    } finally {
      setSaving(false);
    }
  };

  const refreshPreview = () => {
    setPreviewKey((k) => k + 1);
  };

  const markChanged = useCallback(() => {
    setHasChanges(true);
  }, []);

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!component) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <AlertCircle className="h-12 w-12 text-muted-foreground" />
        <h2 className="text-lg font-medium">Component Not Found</h2>
        <Button asChild variant="outline">
          <Link href={`/servers/${serverId}/ui-components`}>Back to Components</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-6 py-3 border-b bg-background">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/servers/${serverId}/ui-components`}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="font-semibold">{name}</h1>
            <p className="text-xs text-muted-foreground">{templateType}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {hasChanges && (
            <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded">
              Unsaved changes
            </span>
          )}
          <Button onClick={handleSave} disabled={saving || !hasChanges}>
            <Save className="mr-2 h-4 w-4" />
            {saving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      {/* Main Content - Split View */}
      <ResizablePanelGroup direction="horizontal" className="flex-1">
        {/* Left Panel - Configuration */}
        <ResizablePanel defaultSize={45} minSize={30}>
          <div className="h-full overflow-y-auto">
            <Tabs defaultValue="general" className="h-full">
              <div className="px-4 pt-4 border-b">
                <TabsList className="w-full justify-start">
                  <TabsTrigger value="general">General</TabsTrigger>
                  <TabsTrigger value="fields">Fields ({fieldMappings.length})</TabsTrigger>
                  <TabsTrigger value="actions">Actions ({actionButtons.length})</TabsTrigger>
                  <TabsTrigger value="styles">Styles</TabsTrigger>
                </TabsList>
              </div>

              <div className="p-4">
                {/* General Tab */}
                <TabsContent value="general" className="mt-0 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Component Name</Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        markChanged();
                      }}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={description}
                      onChange={(e) => {
                        setDescription(e.target.value);
                        markChanged();
                      }}
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="templateType">Template Type</Label>
                    <Select
                      value={templateType}
                      onValueChange={(v) => {
                        setTemplateType(v as UIComponent["templateType"]);
                        markChanged();
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="approval-card">Approval Card</SelectItem>
                        <SelectItem value="list-view">List View</SelectItem>
                        <SelectItem value="detail-view">Detail View</SelectItem>
                        <SelectItem value="form">Form</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      The base template determines the layout structure
                    </p>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <Label className="text-muted-foreground">Component ID</Label>
                    <p className="text-sm font-mono bg-muted px-2 py-1 rounded">
                      {component.id}
                    </p>
                  </div>
                </TabsContent>

                {/* Fields Tab */}
                <TabsContent value="fields" className="mt-0">
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      Configure field mappings to display data from tool responses.
                    </p>
                    {linkedTool ? (
                      <div className="text-xs bg-muted/50 px-3 py-2 rounded-md">
                        Linked to tool: <span className="font-medium">{linkedTool.name}</span>
                        {mockData && (
                          <span className="text-green-600 ml-2">
                            (schema available)
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="text-xs bg-amber-50 text-amber-700 px-3 py-2 rounded-md">
                        No tool is using this component. Link a tool to enable schema-aware field mapping.
                      </div>
                    )}
                    <FieldMappingEditor
                      fieldMappings={fieldMappings}
                      onChange={(newMappings) => {
                        setFieldMappings(newMappings);
                        markChanged();
                      }}
                      mockData={mockData}
                      toolName={linkedTool?.name}
                    />
                  </div>
                </TabsContent>

                {/* Actions Tab */}
                <TabsContent value="actions" className="mt-0">
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      Configure action buttons that trigger tools.
                    </p>
                    <ActionsEditor
                      actionButtons={actionButtons}
                      tools={tools}
                      onChange={(newActions) => {
                        setActionButtons(newActions);
                        markChanged();
                      }}
                    />
                  </div>
                </TabsContent>

                {/* Styles Tab */}
                <TabsContent value="styles" className="mt-0">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Primary Color</Label>
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-lg border shadow-sm"
                          style={{ backgroundColor: styling.primaryColor || "#3b82f6" }}
                        />
                        <Input
                          value={styling.primaryColor || "#3b82f6"}
                          onChange={(e) => {
                            setStyling({ ...styling, primaryColor: e.target.value });
                            markChanged();
                          }}
                          className="w-32 font-mono"
                        />
                        <input
                          type="color"
                          value={styling.primaryColor || "#3b82f6"}
                          onChange={(e) => {
                            setStyling({ ...styling, primaryColor: e.target.value });
                            markChanged();
                          }}
                          className="w-10 h-10 rounded cursor-pointer border-0"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Custom CSS Classes</Label>
                      <Input
                        value={styling.customClasses || ""}
                        onChange={(e) => {
                          setStyling({ ...styling, customClasses: e.target.value });
                          markChanged();
                        }}
                        placeholder="e.g., rounded-xl shadow-lg"
                      />
                    </div>
                  </div>
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </ResizablePanel>

        <ResizableHandle withHandle />

        {/* Right Panel - Preview */}
        <ResizablePanel defaultSize={55} minSize={35}>
          <div className="h-full flex flex-col bg-muted/30">
            {/* Preview Controls */}
            <div className="flex items-center justify-between px-4 py-2 border-b bg-background">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Preview</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={refreshPreview}
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex items-center gap-4">
                {/* Preview Mode */}
                <Select
                  value={previewMode}
                  onValueChange={(v) => setPreviewMode(v as PreviewMode)}
                >
                  <SelectTrigger className="w-32 h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sample">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        Sample Data
                      </div>
                    </SelectItem>
                    <SelectItem value="empty">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="h-3 w-3 text-amber-500" />
                        Empty State
                      </div>
                    </SelectItem>
                    <SelectItem value="error">
                      <div className="flex items-center gap-2">
                        <XCircle className="h-3 w-3 text-red-500" />
                        Error State
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>

                {/* Device Size Toggle */}
                <ToggleGroup
                  type="single"
                  value={deviceSize}
                  onValueChange={(v) => v && setDeviceSize(v as DeviceSize)}
                >
                  <ToggleGroupItem value="mobile" aria-label="Mobile view" className="h-8 w-8">
                    <Smartphone className="h-4 w-4" />
                  </ToggleGroupItem>
                  <ToggleGroupItem value="desktop" aria-label="Desktop view" className="h-8 w-8">
                    <Monitor className="h-4 w-4" />
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>
            </div>

            {/* Preview Content */}
            <div className="flex-1 p-4 overflow-auto">
              <ComponentPreviewSimple
                key={previewKey}
                templateType={templateType}
                fieldMappings={fieldMappings}
                actionButtons={actionButtons}
                styling={styling}
                previewMode={previewMode}
                deviceSize={deviceSize}
              />
            </div>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
