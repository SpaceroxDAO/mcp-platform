"use client";

import { useState } from "react";
import { Plus, Trash2, GripVertical, ChevronDown, ChevronUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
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

import { type ActionButton, type Tool } from "@mcp-platform/shared";

interface ActionsEditorProps {
  actionButtons: ActionButton[];
  tools: Tool[];
  onChange: (actionButtons: ActionButton[]) => void;
}

const buttonVariants = [
  { value: "primary", label: "Primary", color: "bg-blue-500" },
  { value: "secondary", label: "Secondary", color: "bg-gray-200" },
  { value: "danger", label: "Danger", color: "bg-red-500" },
  { value: "ghost", label: "Ghost", color: "bg-transparent" },
  { value: "link", label: "Link", color: "bg-transparent" },
];

const actionTypes = [
  { value: "call_tool", label: "Call Tool" },
  { value: "send_message", label: "Send Message" },
  { value: "open_url", label: "Open URL" },
  { value: "copy_to_clipboard", label: "Copy to Clipboard" },
  { value: "request_display_mode", label: "Request Display Mode" },
];

export function ActionsEditor({ actionButtons, tools, onChange }: ActionsEditorProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const addAction = () => {
    const newAction: ActionButton = {
      id: `action_${Date.now()}`,
      label: "New Action",
      variant: "primary",
      action: { type: "call_tool", toolId: "" },
      order: actionButtons.length,
      requiresConfirmation: false,
    };
    onChange([...actionButtons, newAction]);
    setExpandedId(newAction.id);
  };

  const updateAction = (id: string, updates: Partial<ActionButton>) => {
    onChange(
      actionButtons.map((a) => (a.id === id ? { ...a, ...updates } : a))
    );
  };

  const removeAction = (id: string) => {
    onChange(actionButtons.filter((a) => a.id !== id));
  };

  const moveAction = (index: number, direction: "up" | "down") => {
    const newActions = [...actionButtons];
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= newActions.length) return;

    [newActions[index], newActions[newIndex]] = [newActions[newIndex], newActions[index]];
    newActions.forEach((a, i) => (a.order = i));
    onChange(newActions);
  };

  const sortedActions = [...actionButtons].sort((a, b) => (a.order || 0) - (b.order || 0));

  return (
    <div className="space-y-3">
      {sortedActions.length === 0 ? (
        <div className="text-center py-8 border-2 border-dashed rounded-lg">
          <p className="text-muted-foreground mb-3">No action buttons configured</p>
          <Button variant="outline" size="sm" onClick={addAction}>
            <Plus className="mr-2 h-4 w-4" />
            Add First Action
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {sortedActions.map((action, index) => (
            <Collapsible
              key={action.id}
              open={expandedId === action.id}
              onOpenChange={(open) => setExpandedId(open ? action.id : null)}
            >
              <div className="border rounded-lg overflow-hidden">
                <CollapsibleTrigger asChild>
                  <div className="flex items-center gap-2 p-3 bg-muted/50 cursor-pointer hover:bg-muted transition-colors">
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                    <div className="flex-1 flex items-center gap-3">
                      <span className="font-medium text-sm">{action.label}</span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded ${
                          action.variant === "primary"
                            ? "bg-blue-100 text-blue-700"
                            : action.variant === "danger"
                            ? "bg-red-100 text-red-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {action.variant}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {action.action.type === "call_tool" && `→ ${action.action.toolId || "(no tool)"}`}
                        {action.action.type === "send_message" && "→ sends message"}
                        {action.action.type === "open_url" && "→ opens URL"}
                        {action.action.type === "copy_to_clipboard" && "→ copies to clipboard"}
                        {action.action.type === "request_display_mode" && `→ ${action.action.mode} mode`}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={(e) => {
                          e.stopPropagation();
                          moveAction(index, "up");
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
                          moveAction(index, "down");
                        }}
                        disabled={index === sortedActions.length - 1}
                      >
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeAction(action.id);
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
                        <Label htmlFor={`label-${action.id}`}>Button Label</Label>
                        <Input
                          id={`label-${action.id}`}
                          value={action.label}
                          onChange={(e) => updateAction(action.id, { label: e.target.value })}
                          placeholder="Button text"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Button Style</Label>
                        <Select
                          value={action.variant}
                          onValueChange={(v) => updateAction(action.id, { variant: v as ActionButton["variant"] })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {buttonVariants.map((variant) => (
                              <SelectItem key={variant.value} value={variant.value}>
                                <div className="flex items-center gap-2">
                                  <div className={`w-3 h-3 rounded ${variant.color} border`} />
                                  {variant.label}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Action Type</Label>
                      <Select
                        value={action.action.type}
                        onValueChange={(v) => {
                          const type = v as ActionButton["action"]["type"];
                          let newAction: ActionButton["action"];
                          switch (type) {
                            case "call_tool":
                              newAction = { type: "call_tool", toolId: "" };
                              break;
                            case "send_message":
                              newAction = { type: "send_message", messageTemplate: "" };
                              break;
                            case "open_url":
                              newAction = { type: "open_url", urlTemplate: "" };
                              break;
                            case "copy_to_clipboard":
                              newAction = { type: "copy_to_clipboard", valueTemplate: "" };
                              break;
                            case "request_display_mode":
                              newAction = { type: "request_display_mode", mode: "inline" };
                              break;
                            default:
                              return;
                          }
                          updateAction(action.id, { action: newAction });
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {actionTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {action.action.type === "call_tool" && (
                      <div className="space-y-2">
                        <Label>Tool to Call</Label>
                        <Select
                          value={action.action.toolId || ""}
                          onValueChange={(v) =>
                            updateAction(action.id, {
                              action: { ...action.action, toolId: v } as ActionButton["action"],
                            })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select a tool..." />
                          </SelectTrigger>
                          <SelectContent>
                            {tools.length === 0 ? (
                              <SelectItem value="" disabled>
                                No tools available
                              </SelectItem>
                            ) : (
                              tools.map((tool) => (
                                <SelectItem key={tool.id} value={tool.id}>
                                  {tool.name}
                                </SelectItem>
                              ))
                            )}
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    {action.action.type === "send_message" && (
                      <div className="space-y-2">
                        <Label htmlFor={`message-${action.id}`}>Message Template</Label>
                        <Textarea
                          id={`message-${action.id}`}
                          value={action.action.messageTemplate || ""}
                          onChange={(e) =>
                            updateAction(action.id, {
                              action: { ...action.action, messageTemplate: e.target.value } as ActionButton["action"],
                            })
                          }
                          placeholder="Enter the message to send..."
                          rows={3}
                        />
                        <p className="text-xs text-muted-foreground">
                          Use {"{{field_name}}"} to include field values
                        </p>
                      </div>
                    )}

                    {action.action.type === "open_url" && (
                      <div className="space-y-2">
                        <Label htmlFor={`url-${action.id}`}>URL Template</Label>
                        <Input
                          id={`url-${action.id}`}
                          value={action.action.urlTemplate || ""}
                          onChange={(e) =>
                            updateAction(action.id, {
                              action: { ...action.action, urlTemplate: e.target.value } as ActionButton["action"],
                            })
                          }
                          placeholder="https://example.com/{{id}}"
                        />
                        <p className="text-xs text-muted-foreground">
                          Use {"{{field_name}}"} to include field values
                        </p>
                      </div>
                    )}

                    {action.action.type === "copy_to_clipboard" && (
                      <div className="space-y-2">
                        <Label htmlFor={`value-${action.id}`}>Value Template</Label>
                        <Input
                          id={`value-${action.id}`}
                          value={action.action.valueTemplate || ""}
                          onChange={(e) =>
                            updateAction(action.id, {
                              action: { ...action.action, valueTemplate: e.target.value } as ActionButton["action"],
                            })
                          }
                          placeholder="{{id}} or static value"
                        />
                        <p className="text-xs text-muted-foreground">
                          Use {"{{field_name}}"} to include field values
                        </p>
                      </div>
                    )}

                    {action.action.type === "request_display_mode" && (
                      <div className="space-y-2">
                        <Label>Display Mode</Label>
                        <Select
                          value={action.action.mode || "inline"}
                          onValueChange={(v) =>
                            updateAction(action.id, {
                              action: { ...action.action, mode: v } as ActionButton["action"],
                            })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pip">Picture-in-Picture</SelectItem>
                            <SelectItem value="inline">Inline</SelectItem>
                            <SelectItem value="fullscreen">Fullscreen</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-2">
                      <Switch
                        id={`confirm-${action.id}`}
                        checked={action.requiresConfirmation === true}
                        onCheckedChange={(checked) =>
                          updateAction(action.id, { requiresConfirmation: checked })
                        }
                      />
                      <Label htmlFor={`confirm-${action.id}`} className="font-normal">
                        Require confirmation before executing
                      </Label>
                    </div>

                    {action.requiresConfirmation && (
                      <div className="space-y-2">
                        <Label htmlFor={`confirmMsg-${action.id}`}>Confirmation Message</Label>
                        <Input
                          id={`confirmMsg-${action.id}`}
                          value={action.confirmationMessage || ""}
                          onChange={(e) =>
                            updateAction(action.id, { confirmationMessage: e.target.value })
                          }
                          placeholder="Are you sure you want to..."
                        />
                      </div>
                    )}
                  </div>
                </CollapsibleContent>
              </div>
            </Collapsible>
          ))}
        </div>
      )}

      {sortedActions.length > 0 && (
        <Button variant="outline" size="sm" onClick={addAction} className="w-full">
          <Plus className="mr-2 h-4 w-4" />
          Add Action
        </Button>
      )}
    </div>
  );
}
