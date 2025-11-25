"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckSquare,
  List,
  FileText,
  FormInput,
  Palette,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import { type UIComponent, type FieldMapping, type ActionButton } from "@mcp-platform/shared";
import { toast } from "sonner";

interface CreateComponentDialogProps {
  open: boolean;
  onClose: () => void;
  serverId: string;
  onComponentCreated: (component: UIComponent) => void;
}

type TemplateType = "approval-card" | "list-view" | "detail-view" | "form";

interface TemplateOption {
  id: TemplateType;
  name: string;
  description: string;
  icon: React.ElementType;
  color: string;
}

const templateOptions: TemplateOption[] = [
  {
    id: "approval-card",
    name: "Approval Card",
    description: "A card with approve/reject actions, ideal for approval workflows",
    icon: CheckSquare,
    color: "bg-green-100 text-green-700",
  },
  {
    id: "list-view",
    name: "List View",
    description: "Display multiple items in a scrollable list format",
    icon: List,
    color: "bg-blue-100 text-blue-700",
  },
  {
    id: "detail-view",
    name: "Detail View",
    description: "Show detailed information about a single item",
    icon: FileText,
    color: "bg-purple-100 text-purple-700",
  },
  {
    id: "form",
    name: "Form",
    description: "Collect user input with various form fields",
    icon: FormInput,
    color: "bg-orange-100 text-orange-700",
  },
];

export function CreateComponentDialog({
  open,
  onClose,
  serverId,
  onComponentCreated,
}: CreateComponentDialogProps) {
  const router = useRouter();
  const [step, setStep] = useState<"template" | "details">("template");
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateType | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);

  const handleTemplateSelect = (template: TemplateType) => {
    setSelectedTemplate(template);
    // Auto-set name based on template
    const option = templateOptions.find((t) => t.id === template);
    if (option) {
      setName(`New ${option.name}`);
      setDescription(option.description);
    }
    setStep("details");
  };

  const handleCreate = async () => {
    if (!selectedTemplate || !name) return;

    setCreating(true);
    try {
      const componentId = name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

      // Default field mappings based on template type
      const defaultFieldMappings = getDefaultFieldMappings(selectedTemplate);
      const defaultActionButtons = getDefaultActionButtons(selectedTemplate);

      const newComponent: UIComponent = {
        id: componentId,
        name,
        description,
        templateType: selectedTemplate,
        fieldMappings: defaultFieldMappings,
        actionButtons: defaultActionButtons,
        styling: {
          primaryColor: "#3b82f6",
        },
        enabled: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // In production, this would call an API
      toast.success("Component created!");
      onComponentCreated(newComponent);

      // Navigate to editor
      router.push(`/servers/${serverId}/ui-components/${componentId}`);
    } catch {
      toast.error("Failed to create component");
    } finally {
      setCreating(false);
    }
  };

  const handleClose = () => {
    setStep("template");
    setSelectedTemplate(null);
    setName("");
    setDescription("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {step === "template" ? "Choose a Template" : "Component Details"}
          </DialogTitle>
          <DialogDescription>
            {step === "template"
              ? "Select a template type for your UI component"
              : "Give your component a name and description"}
          </DialogDescription>
        </DialogHeader>

        {step === "template" ? (
          <div className="grid gap-3 sm:grid-cols-2 py-4">
            {templateOptions.map((template) => {
              const Icon = template.icon;
              return (
                <Card
                  key={template.id}
                  className={`cursor-pointer transition-all hover:border-primary hover:shadow-md ${
                    selectedTemplate === template.id
                      ? "border-primary ring-2 ring-primary/20"
                      : ""
                  }`}
                  onClick={() => handleTemplateSelect(template.id)}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${template.color}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <CardTitle className="text-base">{template.name}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-xs">
                      {template.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              {selectedTemplate && (
                <>
                  {(() => {
                    const option = templateOptions.find((t) => t.id === selectedTemplate);
                    const Icon = option?.icon || Palette;
                    return (
                      <>
                        <div className={`p-2 rounded-lg ${option?.color}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium">{option?.name}</p>
                          <p className="text-xs text-muted-foreground">Selected template</p>
                        </div>
                      </>
                    );
                  })()}
                </>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Component Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Contract Approval Card"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what this component is used for..."
                rows={3}
              />
            </div>
          </div>
        )}

        <DialogFooter>
          {step === "details" && (
            <Button variant="outline" onClick={() => setStep("template")}>
              Back
            </Button>
          )}
          <Button variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
          {step === "details" && (
            <Button onClick={handleCreate} disabled={!name || creating}>
              {creating ? "Creating..." : "Create & Edit"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function getDefaultFieldMappings(template: TemplateType): FieldMapping[] {
  switch (template) {
    case "approval-card":
      return [
        { fieldKey: "title", label: "Title", sourcePath: "data.title", displayType: "text", order: 0, required: false, visible: true },
        { fieldKey: "description", label: "Description", sourcePath: "data.description", displayType: "text", order: 1, required: false, visible: true },
        { fieldKey: "status", label: "Status", sourcePath: "data.status", displayType: "status", order: 2, required: false, visible: true },
        { fieldKey: "value", label: "Value", sourcePath: "data.value", displayType: "currency", format: "USD", order: 3, required: false, visible: true },
        { fieldKey: "date", label: "Date", sourcePath: "data.createdAt", displayType: "date", order: 4, required: false, visible: true },
      ];
    case "list-view":
      return [
        { fieldKey: "name", label: "Name", sourcePath: "item.name", displayType: "text", order: 0, required: false, visible: true },
        { fieldKey: "description", label: "Description", sourcePath: "item.description", displayType: "text", order: 1, required: false, visible: true },
        { fieldKey: "status", label: "Status", sourcePath: "item.status", displayType: "badge", order: 2, required: false, visible: true },
      ];
    case "detail-view":
      return [
        { fieldKey: "title", label: "Title", sourcePath: "data.title", displayType: "text", order: 0, required: false, visible: true },
        { fieldKey: "summary", label: "Summary", sourcePath: "data.summary", displayType: "text", order: 1, required: false, visible: true },
        { fieldKey: "details", label: "Details", sourcePath: "data.details", displayType: "text", order: 2, required: false, visible: true },
        { fieldKey: "createdAt", label: "Created", sourcePath: "data.createdAt", displayType: "date", order: 3, required: false, visible: true },
        { fieldKey: "updatedAt", label: "Updated", sourcePath: "data.updatedAt", displayType: "date", order: 4, required: false, visible: true },
      ];
    case "form":
      return [
        { fieldKey: "field1", label: "Field 1", sourcePath: "input.field1", displayType: "text", order: 0, required: false, visible: true },
        { fieldKey: "field2", label: "Field 2", sourcePath: "input.field2", displayType: "text", order: 1, required: false, visible: true },
      ];
    default:
      return [];
  }
}

function getDefaultActionButtons(template: TemplateType): ActionButton[] {
  switch (template) {
    case "approval-card":
      return [
        {
          id: "approve",
          label: "Approve",
          variant: "primary",
          action: { type: "call_tool", toolId: "" },
          order: 0,
          requiresConfirmation: true,
          confirmationMessage: "Are you sure you want to approve this item?",
        },
        {
          id: "reject",
          label: "Reject",
          variant: "danger",
          action: { type: "call_tool", toolId: "" },
          order: 1,
          requiresConfirmation: true,
          confirmationMessage: "Are you sure you want to reject this item?",
        },
      ];
    case "list-view":
      return [
        {
          id: "view",
          label: "View Details",
          variant: "primary",
          action: { type: "call_tool", toolId: "" },
          order: 0,
          requiresConfirmation: false,
        },
      ];
    case "detail-view":
      return [
        {
          id: "edit",
          label: "Edit",
          variant: "primary",
          action: { type: "call_tool", toolId: "" },
          order: 0,
          requiresConfirmation: false,
        },
        {
          id: "back",
          label: "Back",
          variant: "secondary",
          action: { type: "send_message", messageTemplate: "Go back" },
          order: 1,
          requiresConfirmation: false,
        },
      ];
    case "form":
      return [
        {
          id: "submit",
          label: "Submit",
          variant: "primary",
          action: { type: "call_tool", toolId: "" },
          order: 0,
          requiresConfirmation: false,
        },
        {
          id: "cancel",
          label: "Cancel",
          variant: "secondary",
          action: { type: "send_message", messageTemplate: "Cancel form" },
          order: 1,
          requiresConfirmation: false,
        },
      ];
    default:
      return [];
  }
}
