"use client";

import { useState } from "react";
import {
  Database,
  Wrench,
  Settings,
  Palette,
  CheckCircle,
  ChevronRight,
  ChevronLeft,
  Info,
  Plus,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

import { type Tool, type DataSource, type UIComponent } from "@mcp-platform/shared";
import { toast } from "sonner";

interface AddToolWizardProps {
  open: boolean;
  onClose: () => void;
  serverId: string;
  dataSources: DataSource[];
  uiComponents: UIComponent[];
  onToolCreated: (tool: Tool) => void;
}

type WizardStep = "source" | "function" | "config" | "ui" | "review";

interface DemoParam {
  name: string;
  type: string;
  description: string;
  required?: boolean;
  enum?: string[];
}

interface DemoFunction {
  id: string;
  name: string;
  description: string;
  category: string;
  suggestedParams: DemoParam[];
}

// Special ID for creating a custom tool from scratch
const CUSTOM_TOOL_ID = "__custom__";

// Demo functions available from the demo data source
const demoFunctions: DemoFunction[] = [
  // Legal Ops functions
  {
    id: "get_pending_contracts",
    name: "Get Pending Contracts",
    description: "Retrieves contracts that are pending review or approval",
    category: "query",
    suggestedParams: [
      { name: "status", type: "string", description: "Filter by status", enum: ["pending_review", "pending_approval"] },
      { name: "priority", type: "string", description: "Filter by priority", enum: ["low", "medium", "high", "urgent"] },
      { name: "limit", type: "number", description: "Maximum results to return" },
    ],
  },
  {
    id: "get_contract_details",
    name: "Get Contract Details",
    description: "Gets detailed information about a specific contract",
    category: "query",
    suggestedParams: [
      { name: "contractId", type: "string", description: "The contract ID to retrieve", required: true },
    ],
  },
  {
    id: "approve_contract",
    name: "Approve Contract",
    description: "Approves a contract that is pending approval",
    category: "action",
    suggestedParams: [
      { name: "contractId", type: "string", description: "The contract ID to approve", required: true },
      { name: "approvalNotes", type: "string", description: "Optional notes for the approval" },
      { name: "notifyParties", type: "boolean", description: "Whether to notify parties" },
    ],
  },
  {
    id: "search_contracts",
    name: "Search Contracts",
    description: "Search contracts by keyword or filter criteria",
    category: "query",
    suggestedParams: [
      { name: "query", type: "string", description: "Search query" },
      { name: "type", type: "string", description: "Contract type", enum: ["nda", "msa", "sow", "amendment", "renewal"] },
      { name: "department", type: "string", description: "Department name" },
    ],
  },
  // HR Ops functions
  {
    id: "get_pto_requests",
    name: "Get PTO Requests",
    description: "Retrieves pending time-off requests that need approval",
    category: "query",
    suggestedParams: [
      { name: "status", type: "string", description: "Filter by status", enum: ["pending", "approved", "denied"] },
      { name: "department", type: "string", description: "Filter by department" },
      { name: "limit", type: "number", description: "Maximum results to return" },
    ],
  },
  {
    id: "get_employee_profile",
    name: "Get Employee Profile",
    description: "Gets detailed information about an employee",
    category: "query",
    suggestedParams: [
      { name: "employeeId", type: "string", description: "The employee ID to retrieve", required: true },
    ],
  },
  {
    id: "approve_pto_request",
    name: "Approve PTO Request",
    description: "Approves a pending time-off request",
    category: "action",
    suggestedParams: [
      { name: "requestId", type: "string", description: "The PTO request ID to approve", required: true },
      { name: "approvalNotes", type: "string", description: "Optional notes for the approval" },
      { name: "notifyEmployee", type: "boolean", description: "Whether to notify the employee" },
    ],
  },
  {
    id: "search_employees",
    name: "Search Employees",
    description: "Search employees by name, department, or role",
    category: "query",
    suggestedParams: [
      { name: "query", type: "string", description: "Search query (name, email)" },
      { name: "department", type: "string", description: "Filter by department", enum: ["Engineering", "Sales", "Marketing", "HR", "Finance"] },
      { name: "status", type: "string", description: "Employment status", enum: ["active", "on_leave", "terminated"] },
    ],
  },
];

const steps: { id: WizardStep; title: string; icon: React.ElementType }[] = [
  { id: "source", title: "Data Source", icon: Database },
  { id: "function", title: "Function", icon: Wrench },
  { id: "config", title: "Parameters", icon: Settings },
  { id: "ui", title: "UI Component", icon: Palette },
  { id: "review", title: "Review", icon: CheckCircle },
];

export function AddToolWizard({
  open,
  onClose,
  serverId,
  dataSources,
  uiComponents,
  onToolCreated,
}: AddToolWizardProps) {
  const [currentStep, setCurrentStep] = useState<WizardStep>("source");
  const [selectedSource, setSelectedSource] = useState<string>("");
  const [selectedFunction, setSelectedFunction] = useState<string>("");
  const [toolConfig, setToolConfig] = useState({
    id: "",
    name: "",
    description: "",
    category: "query" as "query" | "action" | "mutation",
  });
  const [parameters, setParameters] = useState<
    Array<{
      name: string;
      type: string;
      description: string;
      required: boolean;
      enum?: string[];
    }>
  >([]);
  const [selectedUIComponent, setSelectedUIComponent] = useState<string>("");
  const [mockResponseJson, setMockResponseJson] = useState<string>("");
  const [mockResponseError, setMockResponseError] = useState<string>("");
  const [saving, setSaving] = useState(false);

  const currentStepIndex = steps.findIndex((s) => s.id === currentStep);
  const selectedFunctionData = demoFunctions.find((f) => f.id === selectedFunction);

  const handleSourceSelect = (sourceId: string) => {
    setSelectedSource(sourceId);
    // Auto-advance to next step
    if (sourceId) {
      setCurrentStep("function");
    }
  };

  const handleFunctionSelect = (functionId: string) => {
    // Handle custom tool creation
    if (functionId === CUSTOM_TOOL_ID) {
      setSelectedFunction(CUSTOM_TOOL_ID);
      setToolConfig({
        id: "",
        name: "",
        description: "",
        category: "query",
      });
      setParameters([]);
      setCurrentStep("config");
      return;
    }

    const func = demoFunctions.find((f) => f.id === functionId);
    if (func) {
      setSelectedFunction(functionId);
      setToolConfig({
        id: func.id,
        name: func.name,
        description: func.description,
        category: func.category as "query" | "action" | "mutation",
      });
      setParameters(
        func.suggestedParams.map((p) => ({
          name: p.name,
          type: p.type,
          description: p.description,
          required: p.required || false,
          enum: p.enum,
        }))
      );
      setCurrentStep("config");
    }
  };

  const handleNext = () => {
    const stepOrder: WizardStep[] = ["source", "function", "config", "ui", "review"];
    const currentIndex = stepOrder.indexOf(currentStep);
    if (currentIndex < stepOrder.length - 1) {
      setCurrentStep(stepOrder[currentIndex + 1]);
    }
  };

  const handleBack = () => {
    const stepOrder: WizardStep[] = ["source", "function", "config", "ui", "review"];
    const currentIndex = stepOrder.indexOf(currentStep);
    if (currentIndex > 0) {
      setCurrentStep(stepOrder[currentIndex - 1]);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Build the input schema
      const inputSchema: Tool["inputSchema"] = {
        type: "object",
        properties: {},
        required: [],
      };

      parameters.forEach((param) => {
        inputSchema.properties[param.name] = {
          type: param.type as "string" | "number" | "boolean",
          description: param.description,
        };
        if (param.enum) {
          (inputSchema.properties[param.name] as { enum?: string[] }).enum = param.enum;
        }
        if (param.required) {
          inputSchema.required?.push(param.name);
        }
      });

      // Parse mock response if provided
      let mockResponse: unknown = undefined;
      if (mockResponseJson.trim()) {
        try {
          mockResponse = JSON.parse(mockResponseJson);
        } catch {
          toast.error("Invalid JSON in mock response");
          setSaving(false);
          return;
        }
      }

      const newTool: Tool = {
        id: toolConfig.id,
        name: toolConfig.name,
        description: toolConfig.description,
        category: toolConfig.category,
        inputSchema,
        dataSourceId: selectedSource,
        uiComponentId: selectedUIComponent || undefined,
        annotations: {
          destructiveHint: toolConfig.category === "action" || toolConfig.category === "mutation",
          openWorldHint: true,
          readOnlyHint: toolConfig.category === "query",
        },
        tags: [],
        enabled: true,
        mockResponse, // Include mock response for no-code testing
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // In production, this would call an API
      // await fetch('/api/tools', { method: 'POST', body: JSON.stringify(newTool) });

      toast.success("Tool created successfully!");
      onToolCreated(newTool);
      resetWizard();
    } catch (error) {
      toast.error("Failed to create tool");
    } finally {
      setSaving(false);
    }
  };

  const resetWizard = () => {
    setCurrentStep("source");
    setSelectedSource("");
    setSelectedFunction("");
    setToolConfig({ id: "", name: "", description: "", category: "query" });
    setParameters([]);
    setSelectedUIComponent("");
    setMockResponseJson("");
    setMockResponseError("");
  };

  const handleClose = () => {
    resetWizard();
    onClose();
  };

  const addParameter = () => {
    setParameters((prev) => [
      ...prev,
      { name: "", type: "string", description: "", required: false },
    ]);
  };

  const removeParameter = (index: number) => {
    setParameters((prev) => prev.filter((_, i) => i !== index));
  };

  const updateParameter = (
    index: number,
    field: string,
    value: string | boolean
  ) => {
    setParameters((prev) =>
      prev.map((p, i) => (i === index ? { ...p, [field]: value } : p))
    );
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Add New Tool</DialogTitle>
          <DialogDescription>
            Create a new tool that ChatGPT can use to interact with your systems
          </DialogDescription>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="flex items-center justify-between px-2 py-4">
          {steps.map((step, index) => {
            const isActive = step.id === currentStep;
            const isCompleted = index < currentStepIndex;
            const Icon = step.icon;

            return (
              <div key={step.id} className="flex items-center">
                <div
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : isCompleted
                      ? "bg-green-100 text-green-700"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="text-sm font-medium hidden sm:inline">
                    {step.title}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <ChevronRight className="h-4 w-4 text-muted-foreground mx-2" />
                )}
              </div>
            );
          })}
        </div>

        <Separator />

        {/* Step Content */}
        <div className="flex-1 overflow-y-auto py-4 px-1">
          {/* Step 1: Data Source */}
          {currentStep === "source" && (
            <div className="space-y-4">
              <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg text-sm text-blue-800">
                <Info className="h-4 w-4 mt-0.5 text-blue-600" />
                <p>
                  Select the data source that this tool will use to fetch or modify data.
                  This determines which backend system the tool connects to.
                </p>
              </div>

              <div className="grid gap-3">
                {/* Option to skip data source selection */}
                <Card
                  className={`cursor-pointer transition-colors hover:border-primary ${
                    selectedSource === "demo" ? "border-primary bg-primary/5" : ""
                  }`}
                  onClick={() => handleSourceSelect("demo")}
                >
                  <CardHeader className="py-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Database className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <CardTitle className="text-base">Demo Data Source</CardTitle>
                          <CardDescription className="text-xs">
                            Use built-in demo data for testing and development
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">demo</Badge>
                        <Badge className="bg-green-500">connected</Badge>
                      </div>
                    </div>
                  </CardHeader>
                </Card>

                {dataSources.map((source) => (
                  <Card
                    key={source.id}
                    className={`cursor-pointer transition-colors hover:border-primary ${
                      selectedSource === source.id ? "border-primary bg-primary/5" : ""
                    }`}
                    onClick={() => handleSourceSelect(source.id)}
                  >
                    <CardHeader className="py-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Database className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <CardTitle className="text-base">{source.name}</CardTitle>
                            <CardDescription className="text-xs">
                              {source.description}
                            </CardDescription>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{source.type}</Badge>
                          <Badge
                            className={
                              source.status === "connected" ? "bg-green-500" : "bg-gray-500"
                            }
                          >
                            {source.status}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Function */}
          {currentStep === "function" && (
            <div className="space-y-4">
              <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg text-sm text-blue-800">
                <Info className="h-4 w-4 mt-0.5 text-blue-600" />
                <p>
                  Choose what this tool does. Create a custom tool from scratch, or select
                  from available demo functions.
                </p>
              </div>

              <div className="grid gap-3">
                {/* Custom Tool Creation Option */}
                <Card
                  className={`cursor-pointer transition-colors hover:border-primary border-2 border-dashed ${
                    selectedFunction === CUSTOM_TOOL_ID ? "border-primary bg-primary/5" : "border-muted"
                  }`}
                  onClick={() => handleFunctionSelect(CUSTOM_TOOL_ID)}
                >
                  <CardHeader className="py-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                          <Sparkles className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-base">Create Custom Tool</CardTitle>
                          <CardDescription className="text-xs">
                            Define your own tool from scratch with custom parameters and mock data
                          </CardDescription>
                        </div>
                      </div>
                      <Badge className="bg-purple-500">new</Badge>
                    </div>
                  </CardHeader>
                </Card>

                <Separator className="my-2" />

                {demoFunctions.map((func) => (
                  <Card
                    key={func.id}
                    className={`cursor-pointer transition-colors hover:border-primary ${
                      selectedFunction === func.id ? "border-primary bg-primary/5" : ""
                    }`}
                    onClick={() => handleFunctionSelect(func.id)}
                  >
                    <CardHeader className="py-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Wrench className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <CardTitle className="text-base">{func.name}</CardTitle>
                            <CardDescription className="text-xs">
                              {func.description}
                            </CardDescription>
                          </div>
                        </div>
                        <Badge variant={func.category === "action" ? "destructive" : "secondary"}>
                          {func.category}
                        </Badge>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Parameters */}
          {currentStep === "config" && (
            <div className="space-y-6">
              <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg text-sm text-blue-800">
                <Info className="h-4 w-4 mt-0.5 text-blue-600" />
                <p>
                  Configure the tool&apos;s identity and input parameters. The description
                  is important - it helps the AI understand when to use this tool.
                </p>
              </div>

              {/* Basic Info */}
              <div className="space-y-4">
                <h3 className="font-medium">Tool Identity</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="toolId">Tool ID</Label>
                    <Input
                      id="toolId"
                      value={toolConfig.id}
                      onChange={(e) =>
                        setToolConfig((prev) => ({ ...prev, id: e.target.value }))
                      }
                      placeholder="get_pending_contracts"
                    />
                    <p className="text-xs text-muted-foreground">
                      Unique identifier (snake_case)
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="toolName">Display Name</Label>
                    <Input
                      id="toolName"
                      value={toolConfig.name}
                      onChange={(e) =>
                        setToolConfig((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="Get Pending Contracts"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={toolConfig.description}
                    onChange={(e) =>
                      setToolConfig((prev) => ({ ...prev, description: e.target.value }))
                    }
                    placeholder="Describe what this tool does and when the AI should use it..."
                    rows={3}
                  />
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Sparkles className="h-3 w-3" />
                    The AI reads this to decide when to use the tool
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={toolConfig.category}
                    onValueChange={(v) =>
                      setToolConfig((prev) => ({
                        ...prev,
                        category: v as "query" | "action" | "mutation",
                      }))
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
              </div>

              <Separator />

              {/* Parameters */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">Input Parameters</h3>
                  <Button variant="outline" size="sm" onClick={addParameter}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Parameter
                  </Button>
                </div>

                {parameters.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No parameters defined</p>
                    <p className="text-xs">Add parameters that the tool accepts</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {parameters.map((param, index) => (
                      <Card key={index}>
                        <CardContent className="pt-4">
                          <div className="grid gap-3 sm:grid-cols-4">
                            <div className="space-y-1">
                              <Label className="text-xs">Name</Label>
                              <Input
                                value={param.name}
                                onChange={(e) =>
                                  updateParameter(index, "name", e.target.value)
                                }
                                placeholder="paramName"
                                className="h-9"
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">Type</Label>
                              <Select
                                value={param.type}
                                onValueChange={(v) => updateParameter(index, "type", v)}
                              >
                                <SelectTrigger className="h-9">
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
                            <div className="space-y-1 sm:col-span-2">
                              <Label className="text-xs">Description</Label>
                              <div className="flex gap-2">
                                <Input
                                  value={param.description}
                                  onChange={(e) =>
                                    updateParameter(index, "description", e.target.value)
                                  }
                                  placeholder="Parameter description..."
                                  className="h-9"
                                />
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-9 px-2"
                                  onClick={() => removeParameter(index)}
                                >
                                  ×
                                </Button>
                              </div>
                            </div>
                          </div>
                          <div className="mt-2 flex items-center gap-4">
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
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>

              <Separator />

              {/* Mock Response Data */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">Mock Response Data</h3>
                    <p className="text-xs text-muted-foreground">
                      Define sample data for testing without a real backend
                    </p>
                  </div>
                  <Badge variant="secondary">Optional</Badge>
                </div>

                <div className="flex items-start gap-2 p-3 bg-amber-50 rounded-lg text-sm text-amber-800">
                  <Sparkles className="h-4 w-4 mt-0.5 text-amber-600" />
                  <p>
                    <strong>No-code testing:</strong> Define mock data here to test your tool
                    in the chat harness without connecting to a real backend. Perfect for demos
                    and prototyping.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mockResponse">Mock Response (JSON)</Label>
                  <Textarea
                    id="mockResponse"
                    value={mockResponseJson}
                    onChange={(e) => {
                      setMockResponseJson(e.target.value);
                      // Validate JSON on change
                      if (e.target.value.trim()) {
                        try {
                          JSON.parse(e.target.value);
                          setMockResponseError("");
                        } catch {
                          setMockResponseError("Invalid JSON format");
                        }
                      } else {
                        setMockResponseError("");
                      }
                    }}
                    placeholder={`{
  "count": 3,
  "items": [
    { "id": "item-001", "name": "Sample Item 1", "status": "active" },
    { "id": "item-002", "name": "Sample Item 2", "status": "pending" }
  ]
}`}
                    rows={8}
                    className="font-mono text-sm"
                  />
                  {mockResponseError && (
                    <p className="text-xs text-red-500">{mockResponseError}</p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    This data will be returned when the tool is called in the test harness.
                    Leave empty to use built-in demo data handlers (if available).
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: UI Component */}
          {currentStep === "ui" && (
            <div className="space-y-4">
              <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg text-sm text-blue-800">
                <Info className="h-4 w-4 mt-0.5 text-blue-600" />
                <p>
                  Choose how the tool&apos;s results should be displayed in ChatGPT.
                  If you skip this, a default text response will be shown.
                </p>
              </div>

              <div className="grid gap-3">
                <Card
                  className={`cursor-pointer transition-colors hover:border-primary ${
                    selectedUIComponent === "" ? "border-primary bg-primary/5" : ""
                  }`}
                  onClick={() => setSelectedUIComponent("")}
                >
                  <CardHeader className="py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                        <Wrench className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <CardTitle className="text-base">Default (Text)</CardTitle>
                        <CardDescription className="text-xs">
                          Show results as formatted text
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                </Card>

                {uiComponents.map((component) => (
                  <Card
                    key={component.id}
                    className={`cursor-pointer transition-colors hover:border-primary ${
                      selectedUIComponent === component.id
                        ? "border-primary bg-primary/5"
                        : ""
                    }`}
                    onClick={() => setSelectedUIComponent(component.id)}
                  >
                    <CardHeader className="py-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                            <Palette className="h-5 w-5 text-muted-foreground" />
                          </div>
                          <div>
                            <CardTitle className="text-base">{component.name}</CardTitle>
                            <CardDescription className="text-xs">
                              {component.description}
                            </CardDescription>
                          </div>
                        </div>
                        <Badge variant="outline">{component.templateType}</Badge>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Step 5: Review */}
          {currentStep === "review" && (
            <div className="space-y-6">
              <div className="flex items-start gap-2 p-3 bg-green-50 rounded-lg text-sm text-green-800">
                <CheckCircle className="h-4 w-4 mt-0.5 text-green-600" />
                <p>
                  Review your tool configuration before saving. You can go back to
                  make changes if needed.
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Tool ID</Label>
                    <p className="font-mono text-sm">{toolConfig.id}</p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Display Name</Label>
                    <p className="text-sm">{toolConfig.name}</p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Category</Label>
                    <Badge>{toolConfig.category}</Badge>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Data Source</Label>
                    <p className="text-sm">
                      {selectedSource === "demo"
                        ? "Demo Data Source"
                        : dataSources.find((s) => s.id === selectedSource)?.name || "-"}
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Description</Label>
                  <p className="text-sm">{toolConfig.description}</p>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">
                    Parameters ({parameters.length})
                  </Label>
                  {parameters.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No parameters</p>
                  ) : (
                    <div className="space-y-2">
                      {parameters.map((param, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-2 text-sm bg-muted px-3 py-2 rounded"
                        >
                          <code>{param.name}</code>
                          <Badge variant="outline" className="text-xs">
                            {param.type}
                          </Badge>
                          {param.required && (
                            <Badge variant="destructive" className="text-xs">
                              required
                            </Badge>
                          )}
                          <span className="text-muted-foreground">
                            {param.description}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">UI Component</Label>
                  <p className="text-sm">
                    {selectedUIComponent
                      ? uiComponents.find((c) => c.id === selectedUIComponent)?.name
                      : "Default (Text)"}
                  </p>
                </div>

                {mockResponseJson.trim() && (
                  <>
                    <Separator />
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground flex items-center gap-2">
                        Mock Response Data
                        <Badge variant="secondary" className="text-[10px]">
                          Configured
                        </Badge>
                      </Label>
                      <pre className="text-xs bg-muted p-3 rounded overflow-auto max-h-32 font-mono">
                        {mockResponseJson}
                      </pre>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        <Separator />

        <DialogFooter className="flex-row justify-between sm:justify-between">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === "source"}
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back
          </Button>

          <div className="flex gap-2">
            <Button variant="ghost" onClick={handleClose}>
              Cancel
            </Button>
            {currentStep === "review" ? (
              <Button onClick={handleSave} disabled={saving}>
                {saving ? "Creating..." : "Create Tool"}
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                disabled={
                  (currentStep === "source" && !selectedSource) ||
                  (currentStep === "function" && !selectedFunction) ||
                  (currentStep === "config" && !toolConfig.id)
                }
              >
                Next
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
