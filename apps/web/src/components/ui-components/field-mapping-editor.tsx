"use client";

import { useState, useMemo, useCallback } from "react";
import {
  Plus,
  Trash2,
  GripVertical,
  ChevronDown,
  ChevronUp,
  Wand2,
  AlertCircle,
  CheckCircle2,
  Braces,
  PanelLeftClose,
  PanelLeft,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import {
  type FieldMapping,
  inferSchemaFromData,
  validatePath,
  pathToLabel,
  type SchemaNode,
  type SchemaInferenceResult,
} from "@mcp-platform/shared";
import { SchemaTreeBrowser } from "./schema-tree-browser";
import { AutoMapDialog } from "./auto-map-dialog";
import { cn } from "@/lib/utils";

interface FieldMappingEditorProps {
  fieldMappings: FieldMapping[];
  onChange: (fieldMappings: FieldMapping[]) => void;
  /** Mock data from the linked tool for schema analysis */
  mockData?: unknown;
  /** Tool name for display in auto-map dialog */
  toolName?: string;
}

const displayTypes = [
  { value: "text", label: "Text" },
  { value: "number", label: "Number" },
  { value: "currency", label: "Currency" },
  { value: "date", label: "Date" },
  { value: "datetime", label: "Date & Time" },
  { value: "status", label: "Status Badge" },
  { value: "badge", label: "Badge" },
  { value: "link", label: "Link" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "image", label: "Image" },
  { value: "progress", label: "Progress Bar" },
  { value: "markdown", label: "Markdown" },
  { value: "json", label: "JSON" },
] as const;

type DisplayType = FieldMapping["displayType"];

const currencyFormats = ["USD", "EUR", "GBP", "JPY", "CNY"];

export function FieldMappingEditor({
  fieldMappings,
  onChange,
  mockData,
  toolName = "tool",
}: FieldMappingEditorProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showSchemaBrowser, setShowSchemaBrowser] = useState(true);
  const [selectedPath, setSelectedPath] = useState<string | undefined>();
  const [autoMapOpen, setAutoMapOpen] = useState(false);

  // Infer schema from mock data
  const schemaResult = useMemo<SchemaInferenceResult | null>(() => {
    if (!mockData) return null;
    try {
      return inferSchemaFromData(mockData);
    } catch (error) {
      console.error("Failed to infer schema:", error);
      return null;
    }
  }, [mockData]);

  // Validate all field paths
  const pathValidations = useMemo(() => {
    if (!mockData || !schemaResult) return new Map<string, { isValid: boolean; message?: string }>();

    const validations = new Map<string, { isValid: boolean; message?: string }>();

    for (const field of fieldMappings) {
      if (!field.sourcePath) {
        validations.set(field.fieldKey, { isValid: false, message: "Path is empty" });
        continue;
      }

      const result = validatePath(mockData, field.sourcePath, schemaResult.flatPaths);
      validations.set(field.fieldKey, {
        isValid: result.isValid,
        message: result.isValid ? undefined : result.errorMessage,
      });
    }

    return validations;
  }, [fieldMappings, mockData, schemaResult]);

  const addField = useCallback(() => {
    const newField: FieldMapping = {
      fieldKey: `field_${Date.now()}`,
      label: "New Field",
      sourcePath: "",
      displayType: "text",
      order: fieldMappings.length,
      required: false,
      visible: true,
    };
    onChange([...fieldMappings, newField]);
    setExpandedId(newField.fieldKey);
  }, [fieldMappings, onChange]);

  const updateField = useCallback(
    (fieldKey: string, updates: Partial<FieldMapping>) => {
      onChange(
        fieldMappings.map((f) =>
          f.fieldKey === fieldKey ? { ...f, ...updates } : f
        )
      );
    },
    [fieldMappings, onChange]
  );

  const removeField = useCallback(
    (fieldKey: string) => {
      onChange(fieldMappings.filter((f) => f.fieldKey !== fieldKey));
    },
    [fieldMappings, onChange]
  );

  const moveField = useCallback(
    (index: number, direction: "up" | "down") => {
      const newMappings = [...fieldMappings];
      const newIndex = direction === "up" ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= newMappings.length) return;

      [newMappings[index], newMappings[newIndex]] = [
        newMappings[newIndex],
        newMappings[index],
      ];
      // Update order values
      newMappings.forEach((f, i) => (f.order = i));
      onChange(newMappings);
    },
    [fieldMappings, onChange]
  );

  // Handle path selection from schema browser
  const handlePathSelect = useCallback(
    (path: string, node: SchemaNode) => {
      setSelectedPath(path);

      // If a field is expanded, update its source path
      if (expandedId) {
        updateField(expandedId, {
          sourcePath: path,
          displayType: node.suggestedDisplayType,
          label: node.suggestedLabel,
        });
      }
    },
    [expandedId, updateField]
  );

  // Handle auto-map field generation
  const handleAutoMapGenerate = useCallback(
    (newFields: FieldMapping[]) => {
      // Append new fields with updated order values
      const startOrder = fieldMappings.length;
      const fieldsWithOrder = newFields.map((f, i) => ({
        ...f,
        order: startOrder + i,
      }));
      onChange([...fieldMappings, ...fieldsWithOrder]);
    },
    [fieldMappings, onChange]
  );

  const sortedFields = [...fieldMappings].sort(
    (a, b) => (a.order || 0) - (b.order || 0)
  );
  const existingFieldKeys = fieldMappings.map((f) => f.fieldKey);
  const hasSchema = !!schemaResult;

  return (
    <div className="space-y-4">
      {/* Header with actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {hasSchema && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowSchemaBrowser(!showSchemaBrowser)}
                  >
                    {showSchemaBrowser ? (
                      <PanelLeftClose className="h-4 w-4" />
                    ) : (
                      <PanelLeft className="h-4 w-4" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {showSchemaBrowser ? "Hide schema browser" : "Show schema browser"}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>

        <div className="flex items-center gap-2">
          {hasSchema && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAutoMapOpen(true)}
            >
              <Wand2 className="mr-2 h-4 w-4" />
              Auto-Map Fields
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={addField}>
            <Plus className="mr-2 h-4 w-4" />
            Add Field
          </Button>
        </div>
      </div>

      {/* Main content - split view when schema available */}
      <div className={cn("flex gap-4", hasSchema && showSchemaBrowser && "flex-row")}>
        {/* Schema Browser (left panel) */}
        {hasSchema && showSchemaBrowser && (
          <div className="w-[280px] flex-shrink-0">
            <div className="sticky top-0">
              <div className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-2">
                <Braces className="h-3 w-3" />
                Tool Output Schema
              </div>
              <SchemaTreeBrowser
                schema={schemaResult?.rootNode || null}
                onSelectPath={handlePathSelect}
                selectedPath={selectedPath}
                maxHeight="400px"
                emptyMessage="No mock data available"
              />
              <p className="text-xs text-muted-foreground mt-2">
                Click a field to use its path. Expand a field below to auto-fill.
              </p>
            </div>
          </div>
        )}

        {/* Field list (right panel) */}
        <div className="flex-1 min-w-0">
          {sortedFields.length === 0 ? (
            <div className="text-center py-8 border-2 border-dashed rounded-lg">
              <p className="text-muted-foreground mb-3">
                No field mappings configured
              </p>
              <div className="flex items-center justify-center gap-2">
                {hasSchema && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setAutoMapOpen(true)}
                  >
                    <Wand2 className="mr-2 h-4 w-4" />
                    Auto-Map Fields
                  </Button>
                )}
                <Button variant="outline" size="sm" onClick={addField}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Field Manually
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {sortedFields.map((field, index) => {
                const validation = pathValidations.get(field.fieldKey);
                const isExpanded = expandedId === field.fieldKey;

                return (
                  <Collapsible
                    key={field.fieldKey}
                    open={isExpanded}
                    onOpenChange={(open) =>
                      setExpandedId(open ? field.fieldKey : null)
                    }
                  >
                    <div className="border rounded-lg overflow-hidden">
                      <CollapsibleTrigger asChild>
                        <div
                          className={cn(
                            "flex items-center gap-2 p-3 bg-muted/50 cursor-pointer hover:bg-muted transition-colors",
                            isExpanded && "bg-muted"
                          )}
                        >
                          <GripVertical className="h-4 w-4 text-muted-foreground" />

                          {/* Validation indicator */}
                          {!!mockData && (
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger>
                                  {validation?.isValid ? (
                                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                                  ) : (
                                    <AlertCircle className="h-4 w-4 text-amber-500" />
                                  )}
                                </TooltipTrigger>
                                <TooltipContent>
                                  {validation?.isValid
                                    ? "Path is valid"
                                    : validation?.message || "Invalid path"}
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          )}

                          <div className="flex-1 flex items-center gap-3 min-w-0">
                            <span className="font-medium text-sm truncate">
                              {field.label}
                            </span>
                            <span className="text-xs text-muted-foreground font-mono bg-background px-2 py-0.5 rounded truncate max-w-[200px]">
                              {field.sourcePath || "(no path)"}
                            </span>
                            <Badge variant="secondary" className="text-xs">
                              {field.displayType}
                            </Badge>
                            {!field.visible && (
                              <span className="text-xs text-muted-foreground">
                                (hidden)
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={(e) => {
                                e.stopPropagation();
                                moveField(index, "up");
                              }}
                              disabled={index === 0}
                            >
                              <ChevronUp className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={(e) => {
                                e.stopPropagation();
                                moveField(index, "down");
                              }}
                              disabled={index === sortedFields.length - 1}
                            >
                              <ChevronDown className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-destructive hover:text-destructive"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeField(field.fieldKey);
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CollapsibleTrigger>

                      <CollapsibleContent>
                        <div className="p-4 space-y-4 border-t bg-background">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor={`label-${field.fieldKey}`}>
                                Label
                              </Label>
                              <Input
                                id={`label-${field.fieldKey}`}
                                value={field.label}
                                onChange={(e) =>
                                  updateField(field.fieldKey, {
                                    label: e.target.value,
                                  })
                                }
                                placeholder="Field label"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor={`key-${field.fieldKey}`}>
                                Field Key
                              </Label>
                              <Input
                                id={`key-${field.fieldKey}`}
                                value={field.fieldKey}
                                onChange={(e) => {
                                  const newKey = e.target.value.replace(
                                    /[^a-zA-Z0-9_]/g,
                                    ""
                                  );
                                  updateField(field.fieldKey, {
                                    fieldKey: newKey,
                                  });
                                }}
                                placeholder="field_key"
                                className="font-mono"
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor={`path-${field.fieldKey}`}>
                              Source Path
                            </Label>
                            <div className="relative">
                              <Input
                                id={`path-${field.fieldKey}`}
                                value={field.sourcePath}
                                onChange={(e) =>
                                  updateField(field.fieldKey, {
                                    sourcePath: e.target.value,
                                  })
                                }
                                placeholder="e.g., data.title or response.items[0].name"
                                className={cn(
                                  "font-mono pr-8",
                                  !!mockData &&
                                    !validation?.isValid &&
                                    field.sourcePath &&
                                    "border-amber-500 focus-visible:ring-amber-500"
                                )}
                              />
                              {!!mockData && field.sourcePath && (
                                <div className="absolute right-2 top-1/2 -translate-y-1/2">
                                  {validation?.isValid ? (
                                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                                  ) : (
                                    <AlertCircle className="h-4 w-4 text-amber-500" />
                                  )}
                                </div>
                              )}
                            </div>
                            {!!mockData && !validation?.isValid && field.sourcePath && (
                              <p className="text-xs text-amber-600">
                                {validation?.message}
                              </p>
                            )}
                            <p className="text-xs text-muted-foreground">
                              Path to the value in the tool response (dot notation).
                              {hasSchema &&
                                " Click a field in the schema browser to auto-fill."}
                            </p>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label>Display Type</Label>
                              <Select
                                value={field.displayType}
                                onValueChange={(v) =>
                                  updateField(field.fieldKey, {
                                    displayType: v as DisplayType,
                                  })
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {displayTypes.map((type) => (
                                    <SelectItem key={type.value} value={type.value}>
                                      {type.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>

                            {field.displayType === "currency" && (
                              <div className="space-y-2">
                                <Label>Currency</Label>
                                <Select
                                  value={field.format || "USD"}
                                  onValueChange={(v) =>
                                    updateField(field.fieldKey, { format: v })
                                  }
                                >
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {currencyFormats.map((currency) => (
                                      <SelectItem key={currency} value={currency}>
                                        {currency}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-6 pt-2">
                            <div className="flex items-center gap-2">
                              <Switch
                                id={`visible-${field.fieldKey}`}
                                checked={field.visible !== false}
                                onCheckedChange={(checked) =>
                                  updateField(field.fieldKey, { visible: checked })
                                }
                              />
                              <Label
                                htmlFor={`visible-${field.fieldKey}`}
                                className="font-normal"
                              >
                                Visible
                              </Label>
                            </div>
                            <div className="flex items-center gap-2">
                              <Switch
                                id={`required-${field.fieldKey}`}
                                checked={field.required === true}
                                onCheckedChange={(checked) =>
                                  updateField(field.fieldKey, {
                                    required: checked,
                                  })
                                }
                              />
                              <Label
                                htmlFor={`required-${field.fieldKey}`}
                                className="font-normal"
                              >
                                Required
                              </Label>
                            </div>
                          </div>
                        </div>
                      </CollapsibleContent>
                    </div>
                  </Collapsible>
                );
              })}
            </div>
          )}

          {sortedFields.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={addField}
              className="w-full mt-3"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Field
            </Button>
          )}
        </div>
      </div>

      {/* Auto-Map Dialog */}
      <AutoMapDialog
        open={autoMapOpen}
        onClose={() => setAutoMapOpen(false)}
        mockData={mockData}
        toolName={toolName}
        onGenerateFields={handleAutoMapGenerate}
        existingFieldKeys={existingFieldKeys}
      />
    </div>
  );
}
