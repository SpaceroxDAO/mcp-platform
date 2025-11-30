"use client";

import { useState } from "react";
import { X, Play, Loader2, CheckCircle, XCircle, Code, Eye } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

import { type Tool, type UIComponent } from "@mcp-platform/shared";

interface ToolTestPanelProps {
  tool: Tool | null;
  onClose: () => void;
  uiComponents: UIComponent[];
}

interface TestResult {
  success: boolean;
  duration: number;
  response: unknown;
  error?: string;
}

export function ToolTestPanel({ tool, onClose, uiComponents }: ToolTestPanelProps) {
  const [inputValues, setInputValues] = useState<Record<string, string>>({});
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);

  if (!tool) return null;

  const inputSchema = tool.inputSchema;
  const properties = inputSchema?.properties || {};
  const required = inputSchema?.required || [];

  const handleInputChange = (key: string, value: string) => {
    setInputValues((prev) => ({ ...prev, [key]: value }));
  };

  const runTest = async () => {
    setTesting(true);
    setResult(null);

    const startTime = Date.now();

    try {
      // Parse input values according to their types
      const parsedInputs: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(inputValues)) {
        if (value === "") continue;
        const prop = properties[key];
        if (prop?.type === "number") {
          parsedInputs[key] = Number(value);
        } else if (prop?.type === "boolean") {
          parsedInputs[key] = value === "true";
        } else if (prop?.type === "array" || prop?.type === "object") {
          try {
            parsedInputs[key] = JSON.parse(value);
          } catch {
            parsedInputs[key] = value;
          }
        } else {
          parsedInputs[key] = value;
        }
      }

      // Call the test API endpoint
      const response = await fetch("/api/tools/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toolId: tool.id,
          inputs: parsedInputs,
        }),
      });

      const data = await response.json();
      const duration = Date.now() - startTime;

      if (response.ok) {
        setResult({
          success: true,
          duration,
          response: data,
        });
      } else {
        setResult({
          success: false,
          duration,
          response: data,
          error: data.error || "Test failed",
        });
      }
    } catch (error) {
      const duration = Date.now() - startTime;
      setResult({
        success: false,
        duration,
        response: null,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setTesting(false);
    }
  };

  const uiComponent = uiComponents.find((c) => c.id === tool.uiComponentId);

  return (
    <Sheet open={!!tool} onOpenChange={() => onClose()}>
      <SheetContent className="w-full sm:max-w-xl">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Play className="h-5 w-5" />
            Test Tool
          </SheetTitle>
          <SheetDescription>
            Test <code className="bg-muted px-1 rounded">{tool.id}</code> with sample inputs
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Tool Info */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge>{tool.category}</Badge>
              {tool.enabled ? (
                <Badge className="bg-green-500">Enabled</Badge>
              ) : (
                <Badge variant="secondary">Disabled</Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{tool.description}</p>
          </div>

          <Separator />

          {/* Input Form */}
          <div className="space-y-4">
            <div>
              <h3 className="font-medium mb-1">Input Parameters</h3>
              <p className="text-xs text-muted-foreground">
                Fill in the parameters to test this tool
              </p>
            </div>

            {Object.keys(properties).length === 0 ? (
              <div className="text-sm text-muted-foreground bg-muted rounded-lg p-4">
                This tool has no input parameters
              </div>
            ) : (
              <div className="space-y-4">
                {Object.entries(properties).map(([key, prop]) => {
                  const isRequired = required.includes(key);
                  const propDef = prop as {
                    type?: string;
                    description?: string;
                    enum?: string[];
                    default?: unknown;
                  };

                  return (
                    <div key={key} className="space-y-2">
                      <Label htmlFor={key} className="flex items-center gap-2">
                        <code className="text-sm">{key}</code>
                        {isRequired && (
                          <span className="text-xs text-destructive">*required</span>
                        )}
                        <Badge variant="outline" className="text-xs">
                          {propDef.type || "string"}
                        </Badge>
                      </Label>

                      {propDef.description && (
                        <p className="text-xs text-muted-foreground">
                          {propDef.description}
                        </p>
                      )}

                      {propDef.enum ? (
                        <select
                          id={key}
                          className="w-full h-10 px-3 rounded-md border bg-background text-sm"
                          value={inputValues[key] || ""}
                          onChange={(e) => handleInputChange(key, e.target.value)}
                        >
                          <option value="">Select...</option>
                          {propDef.enum.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : propDef.type === "boolean" ? (
                        <select
                          id={key}
                          className="w-full h-10 px-3 rounded-md border bg-background text-sm"
                          value={inputValues[key] || ""}
                          onChange={(e) => handleInputChange(key, e.target.value)}
                        >
                          <option value="">Select...</option>
                          <option value="true">true</option>
                          <option value="false">false</option>
                        </select>
                      ) : propDef.type === "object" || propDef.type === "array" ? (
                        <Textarea
                          id={key}
                          placeholder={`Enter ${propDef.type} as JSON...`}
                          value={inputValues[key] || ""}
                          onChange={(e) => handleInputChange(key, e.target.value)}
                          className="font-mono text-sm"
                          rows={3}
                        />
                      ) : (
                        <Input
                          id={key}
                          type={propDef.type === "number" ? "number" : "text"}
                          placeholder={
                            propDef.default !== undefined
                              ? `Default: ${propDef.default}`
                              : `Enter ${key}...`
                          }
                          value={inputValues[key] || ""}
                          onChange={(e) => handleInputChange(key, e.target.value)}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <Button onClick={runTest} disabled={testing} className="w-full">
              {testing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Running...
                </>
              ) : (
                <>
                  <Play className="mr-2 h-4 w-4" />
                  Run Test
                </>
              )}
            </Button>
          </div>

          {/* Results */}
          {result && (
            <>
              <Separator />
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">Result</h3>
                  <div className="flex items-center gap-2">
                    {result.success ? (
                      <Badge className="bg-green-500">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        Success
                      </Badge>
                    ) : (
                      <Badge variant="destructive">
                        <XCircle className="mr-1 h-3 w-3" />
                        Failed
                      </Badge>
                    )}
                    <Badge variant="outline">{result.duration}ms</Badge>
                  </div>
                </div>

                {result.error && (
                  <div className="bg-destructive/10 text-destructive rounded-lg p-3 text-sm">
                    {result.error}
                  </div>
                )}

                {result.response != null && (
                  <Tabs defaultValue="json">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="json">
                        <Code className="mr-2 h-4 w-4" />
                        JSON
                      </TabsTrigger>
                      <TabsTrigger value="preview" disabled={!uiComponent}>
                        <Eye className="mr-2 h-4 w-4" />
                        Preview
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="json">
                      <ScrollArea className="h-[300px] rounded-lg border bg-muted">
                        <pre className="p-4 text-xs font-mono">
                          {JSON.stringify(result.response, null, 2)}
                        </pre>
                      </ScrollArea>
                    </TabsContent>

                    <TabsContent value="preview">
                      {uiComponent ? (
                        <div className="rounded-lg border overflow-hidden">
                          <div className="bg-muted px-3 py-2 text-xs text-muted-foreground border-b">
                            Rendered with: {uiComponent.name}
                          </div>
                          <div className="p-4 bg-white min-h-[200px] flex flex-col items-center justify-center">
                            <p className="text-sm text-muted-foreground text-center">
                              Component: <code className="px-1.5 py-0.5 bg-muted rounded text-xs">{uiComponent.id}</code>
                            </p>
                            <p className="text-xs text-muted-foreground mt-2 text-center">
                              Use the Chat Test Harness for full UI rendering
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-lg border p-8 text-center text-muted-foreground">
                          No UI component assigned to this tool
                        </div>
                      )}
                    </TabsContent>
                  </Tabs>
                )}
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
