"use client";

import { useState } from "react";
import { Plus, Trash2, GripVertical, ChevronDown, ChevronUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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

import { type FieldMapping } from "@mcp-platform/shared";

interface FieldMappingEditorProps {
  fieldMappings: FieldMapping[];
  onChange: (fieldMappings: FieldMapping[]) => void;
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

export function FieldMappingEditor({ fieldMappings, onChange }: FieldMappingEditorProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const addField = () => {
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
  };

  const updateField = (fieldKey: string, updates: Partial<FieldMapping>) => {
    onChange(
      fieldMappings.map((f) =>
        f.fieldKey === fieldKey ? { ...f, ...updates } : f
      )
    );
  };

  const removeField = (fieldKey: string) => {
    onChange(fieldMappings.filter((f) => f.fieldKey !== fieldKey));
  };

  const moveField = (index: number, direction: "up" | "down") => {
    const newMappings = [...fieldMappings];
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= newMappings.length) return;

    [newMappings[index], newMappings[newIndex]] = [newMappings[newIndex], newMappings[index]];
    // Update order values
    newMappings.forEach((f, i) => (f.order = i));
    onChange(newMappings);
  };

  const sortedFields = [...fieldMappings].sort((a, b) => (a.order || 0) - (b.order || 0));

  return (
    <div className="space-y-3">
      {sortedFields.length === 0 ? (
        <div className="text-center py-8 border-2 border-dashed rounded-lg">
          <p className="text-muted-foreground mb-3">No field mappings configured</p>
          <Button variant="outline" size="sm" onClick={addField}>
            <Plus className="mr-2 h-4 w-4" />
            Add First Field
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {sortedFields.map((field, index) => (
            <Collapsible
              key={field.fieldKey}
              open={expandedId === field.fieldKey}
              onOpenChange={(open) => setExpandedId(open ? field.fieldKey : null)}
            >
              <div className="border rounded-lg overflow-hidden">
                <CollapsibleTrigger asChild>
                  <div className="flex items-center gap-2 p-3 bg-muted/50 cursor-pointer hover:bg-muted transition-colors">
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                    <div className="flex-1 flex items-center gap-3">
                      <span className="font-medium text-sm">{field.label}</span>
                      <span className="text-xs text-muted-foreground font-mono bg-background px-2 py-0.5 rounded">
                        {field.sourcePath || "(no path)"}
                      </span>
                      <span className="text-xs bg-muted px-2 py-0.5 rounded">
                        {field.displayType}
                      </span>
                      {!field.visible && (
                        <span className="text-xs text-muted-foreground">(hidden)</span>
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
                        <Label htmlFor={`label-${field.fieldKey}`}>Label</Label>
                        <Input
                          id={`label-${field.fieldKey}`}
                          value={field.label}
                          onChange={(e) => updateField(field.fieldKey, { label: e.target.value })}
                          placeholder="Field label"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`key-${field.fieldKey}`}>Field Key</Label>
                        <Input
                          id={`key-${field.fieldKey}`}
                          value={field.fieldKey}
                          onChange={(e) => {
                            const newKey = e.target.value.replace(/[^a-zA-Z0-9_]/g, "");
                            updateField(field.fieldKey, { fieldKey: newKey });
                          }}
                          placeholder="field_key"
                          className="font-mono"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor={`path-${field.fieldKey}`}>Source Path</Label>
                      <Input
                        id={`path-${field.fieldKey}`}
                        value={field.sourcePath}
                        onChange={(e) => updateField(field.fieldKey, { sourcePath: e.target.value })}
                        placeholder="e.g., data.title or response.items[0].name"
                        className="font-mono"
                      />
                      <p className="text-xs text-muted-foreground">
                        Path to the value in the tool response (dot notation)
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Display Type</Label>
                        <Select
                          value={field.displayType}
                          onValueChange={(v) => updateField(field.fieldKey, { displayType: v as DisplayType })}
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
                            onValueChange={(v) => updateField(field.fieldKey, { format: v })}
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
                          onCheckedChange={(checked) => updateField(field.fieldKey, { visible: checked })}
                        />
                        <Label htmlFor={`visible-${field.fieldKey}`} className="font-normal">
                          Visible
                        </Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          id={`required-${field.fieldKey}`}
                          checked={field.required === true}
                          onCheckedChange={(checked) => updateField(field.fieldKey, { required: checked })}
                        />
                        <Label htmlFor={`required-${field.fieldKey}`} className="font-normal">
                          Required
                        </Label>
                      </div>
                    </div>
                  </div>
                </CollapsibleContent>
              </div>
            </Collapsible>
          ))}
        </div>
      )}

      {sortedFields.length > 0 && (
        <Button variant="outline" size="sm" onClick={addField} className="w-full">
          <Plus className="mr-2 h-4 w-4" />
          Add Field
        </Button>
      )}
    </div>
  );
}
