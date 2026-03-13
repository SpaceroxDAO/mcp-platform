"use client";

/**
 * Auto-Map Fields Dialog
 *
 * Analyzes tool mock data and suggests field mappings automatically.
 * Users can select which fields to include before generating.
 */

import { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Wand2, Eye, EyeOff, Info } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  inferSchemaFromData,
  type FieldSuggestion,
  formatSampleValue,
  type DisplayType,
} from "@mcp-platform/shared";
import { type FieldMapping } from "@mcp-platform/shared";

interface AutoMapDialogProps {
  open: boolean;
  onClose: () => void;
  /** Mock data from the linked tool */
  mockData: unknown;
  /** Tool name for display */
  toolName: string;
  /** Callback when fields are generated */
  onGenerateFields: (fields: FieldMapping[]) => void;
  /** Existing field keys to avoid duplicates */
  existingFieldKeys?: string[];
}

// Badge colors for display types
const displayTypeBadgeColors: Record<DisplayType, string> = {
  text: "bg-gray-100 text-gray-700",
  number: "bg-blue-100 text-blue-700",
  currency: "bg-green-100 text-green-700",
  date: "bg-orange-100 text-orange-700",
  datetime: "bg-amber-100 text-amber-700",
  status: "bg-purple-100 text-purple-700",
  badge: "bg-pink-100 text-pink-700",
  link: "bg-sky-100 text-sky-700",
  email: "bg-teal-100 text-teal-700",
  phone: "bg-indigo-100 text-indigo-700",
  image: "bg-rose-100 text-rose-700",
  progress: "bg-lime-100 text-lime-700",
  markdown: "bg-violet-100 text-violet-700",
  json: "bg-slate-100 text-slate-700",
};

// Confidence badge colors
const confidenceColors: Record<string, string> = {
  high: "bg-green-100 text-green-700",
  medium: "bg-yellow-100 text-yellow-700",
  low: "bg-gray-100 text-gray-500",
};

export function AutoMapDialog({
  open,
  onClose,
  mockData,
  toolName,
  onGenerateFields,
  existingFieldKeys = [],
}: AutoMapDialogProps) {
  // Analyze the mock data
  const schemaResult = useMemo(() => {
    if (!mockData) return null;
    try {
      return inferSchemaFromData(mockData);
    } catch (error) {
      console.error("Failed to infer schema:", error);
      return null;
    }
  }, [mockData]);

  // Track selected suggestions
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(() => {
    if (!schemaResult) return new Set();
    // Default: select visible fields that aren't already in the component
    return new Set(
      schemaResult.suggestions
        .filter((s) => s.visible && !existingFieldKeys.includes(s.fieldKey))
        .map((s) => s.fieldKey)
    );
  });

  // Toggle a field selection
  const toggleField = (fieldKey: string) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(fieldKey)) {
        next.delete(fieldKey);
      } else {
        next.add(fieldKey);
      }
      return next;
    });
  };

  // Select/deselect all
  const selectAll = () => {
    if (!schemaResult) return;
    setSelectedKeys(new Set(schemaResult.suggestions.map((s) => s.fieldKey)));
  };

  const deselectAll = () => {
    setSelectedKeys(new Set());
  };

  // Generate field mappings from selected suggestions
  const handleGenerate = () => {
    if (!schemaResult) return;

    const fields: FieldMapping[] = schemaResult.suggestions
      .filter((s) => selectedKeys.has(s.fieldKey))
      .map((s, index) => ({
        fieldKey: s.fieldKey,
        label: s.label,
        sourcePath: s.sourcePath,
        displayType: s.displayType,
        format: s.displayType === "currency" ? "USD" : undefined,
        required: s.required,
        order: index,
        visible: s.visible,
      }));

    onGenerateFields(fields);
    onClose();
  };

  if (!schemaResult) {
    return (
      <Dialog open={open} onOpenChange={() => onClose()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Auto-Map Fields</DialogTitle>
            <DialogDescription>
              Unable to analyze the tool&apos;s mock data. Make sure the tool has valid mock response data.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  const suggestions = schemaResult.suggestions;
  const selectedCount = selectedKeys.size;

  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wand2 className="h-5 w-5 text-primary" />
            Auto-Map Fields
          </DialogTitle>
          <DialogDescription>
            Detected {suggestions.length} fields in <strong>{toolName}</strong>.
            Select which fields to add to your component.
          </DialogDescription>
        </DialogHeader>

        {/* Selection controls */}
        <div className="flex items-center justify-between border-b pb-2">
          <div className="text-sm text-muted-foreground">
            {selectedCount} of {suggestions.length} selected
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={selectAll}>
              Select All
            </Button>
            <Button variant="ghost" size="sm" onClick={deselectAll}>
              Deselect All
            </Button>
          </div>
        </div>

        {/* Field list */}
        <ScrollArea className="max-h-[400px] pr-4">
          <div className="space-y-1">
            {suggestions.map((suggestion) => {
              const isSelected = selectedKeys.has(suggestion.fieldKey);
              const isExisting = existingFieldKeys.includes(suggestion.fieldKey);

              return (
                <div
                  key={suggestion.fieldKey}
                  className={`
                    flex items-center gap-3 p-3 rounded-lg border transition-colors
                    ${isSelected ? "bg-primary/5 border-primary/30" : "bg-muted/30 border-transparent"}
                    ${isExisting ? "opacity-50" : "cursor-pointer hover:bg-muted/50"}
                  `}
                  onClick={() => !isExisting && toggleField(suggestion.fieldKey)}
                >
                  {/* Checkbox */}
                  <Checkbox
                    checked={isSelected}
                    disabled={isExisting}
                    onCheckedChange={() => toggleField(suggestion.fieldKey)}
                    onClick={(e) => e.stopPropagation()}
                  />

                  {/* Visibility indicator */}
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        {suggestion.visible ? (
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        )}
                      </TooltipTrigger>
                      <TooltipContent>
                        {suggestion.visible
                          ? "Will be visible by default"
                          : "Will be hidden by default"}
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  {/* Field info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{suggestion.label}</span>
                      {isExisting && (
                        <Badge variant="outline" className="text-xs">
                          Already exists
                        </Badge>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground font-mono truncate">
                      {suggestion.sourcePath}
                    </div>
                  </div>

                  {/* Display type */}
                  <Badge
                    variant="secondary"
                    className={displayTypeBadgeColors[suggestion.displayType]}
                  >
                    {suggestion.displayType}
                  </Badge>

                  {/* Confidence */}
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <Badge
                          variant="outline"
                          className={confidenceColors[suggestion.confidence]}
                        >
                          {suggestion.confidence}
                        </Badge>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        <p className="text-sm">{suggestion.reason}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              );
            })}
          </div>
        </ScrollArea>

        {/* Info note */}
        <div className="flex items-start gap-2 p-3 bg-muted/50 rounded-lg text-sm">
          <Info className="h-4 w-4 text-muted-foreground mt-0.5" />
          <div className="text-muted-foreground">
            <p>
              Display types and visibility are suggestions based on field names and values.
              You can change them after generation in the field editor.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleGenerate} disabled={selectedCount === 0}>
            <Wand2 className="mr-2 h-4 w-4" />
            Generate {selectedCount} Field{selectedCount !== 1 ? "s" : ""}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default AutoMapDialog;
