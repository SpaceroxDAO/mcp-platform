"use client";

import { useState, useEffect, useRef } from "react";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  Copy,
  RefreshCw,
  ExternalLink,
  Monitor,
  Tablet,
  Smartphone,
} from "lucide-react";

// Widget definitions with their test scenarios
const widgets = [
  {
    id: "contract-list-card",
    name: "Contract List Card",
    file: "contract-list-card.html",
    description: "Displays a list of contracts with filtering and actions",
    scenarios: {
      "happy-path": {
        name: "Happy Path (3 contracts)",
        data: {
          contracts: [
            {
              id: "contract-001",
              title: "Master Services Agreement - Acme Corp",
              counterparty: "Acme Corporation",
              type: "msa",
              status: "pending_approval",
              value: 250000,
              currency: "USD",
              createdAt: "2024-11-20T10:30:00Z",
              expiresAt: "2025-11-20T10:30:00Z",
              requestedBy: "Sarah Johnson",
              department: "Engineering",
              priority: "high",
              summary: "3-year master services agreement for cloud infrastructure consulting services.",
            },
            {
              id: "contract-002",
              title: "Non-Disclosure Agreement - TechStart Inc",
              counterparty: "TechStart Inc",
              type: "nda",
              status: "pending_review",
              value: 0,
              currency: "USD",
              createdAt: "2024-11-22T14:15:00Z",
              expiresAt: "2026-11-22T14:15:00Z",
              requestedBy: "Michael Chen",
              department: "Business Development",
              priority: "medium",
              summary: "Mutual NDA for potential partnership discussions.",
            },
            {
              id: "contract-003",
              title: "Statement of Work - DataFlow Analytics",
              counterparty: "DataFlow Analytics Ltd",
              type: "sow",
              status: "pending_approval",
              value: 85000,
              currency: "USD",
              createdAt: "2024-11-21T09:00:00Z",
              expiresAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days from now (expiring soon)
              requestedBy: "Emily Rodriguez",
              department: "Marketing",
              priority: "urgent",
              summary: "Q1 2025 analytics implementation project.",
            },
          ],
          count: 3,
        },
      },
      "empty": {
        name: "Empty State",
        data: {
          contracts: [],
          count: 0,
        },
      },
      "error": {
        name: "Error State",
        data: {
          error: "Failed to load contracts. Please try again.",
        },
      },
      "loading": {
        name: "Loading State",
        data: null, // No data triggers loading state
      },
      "single": {
        name: "Single Contract",
        data: {
          contracts: [
            {
              id: "contract-001",
              title: "Master Services Agreement - Acme Corp",
              counterparty: "Acme Corporation",
              type: "msa",
              status: "pending_approval",
              value: 250000,
              currency: "USD",
              createdAt: "2024-11-20T10:30:00Z",
              expiresAt: "2025-11-20T10:30:00Z",
              requestedBy: "Sarah Johnson",
              department: "Engineering",
              priority: "high",
              summary: "3-year master services agreement.",
            },
          ],
          count: 1,
        },
      },
      "many": {
        name: "Many Contracts (10)",
        data: {
          contracts: Array.from({ length: 10 }, (_, i) => ({
            id: `contract-${i + 1}`,
            title: `Contract #${i + 1} - Company ${String.fromCharCode(65 + i)}`,
            counterparty: `Company ${String.fromCharCode(65 + i)}`,
            type: ["msa", "nda", "sow", "amendment", "renewal"][i % 5],
            status: ["pending_approval", "pending_review"][i % 2],
            value: Math.floor(Math.random() * 500000),
            currency: "USD",
            createdAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
            expiresAt: new Date(Date.now() + (365 - i * 30) * 24 * 60 * 60 * 1000).toISOString(),
            requestedBy: `User ${i + 1}`,
            department: ["Engineering", "Sales", "Marketing", "IT", "Operations"][i % 5],
            priority: ["low", "medium", "high", "urgent"][i % 4],
            summary: `Summary for contract ${i + 1}.`,
          })),
          count: 10,
        },
      },
      "high-priority-only": {
        name: "High Priority Only",
        data: {
          contracts: [
            {
              id: "contract-001",
              title: "URGENT: Data Center Migration Contract",
              counterparty: "CloudMigrate Services",
              type: "sow",
              status: "pending_approval",
              value: 500000,
              currency: "USD",
              createdAt: new Date().toISOString(),
              expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
              requestedBy: "CTO Office",
              department: "IT",
              priority: "urgent",
              summary: "Urgent migration project - deadline approaching!",
            },
            {
              id: "contract-002",
              title: "Security Audit Agreement",
              counterparty: "SecureAudit Inc",
              type: "msa",
              status: "pending_approval",
              value: 75000,
              currency: "USD",
              createdAt: new Date().toISOString(),
              expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
              requestedBy: "Security Team",
              department: "IT",
              priority: "high",
              summary: "Annual security audit - compliance requirement.",
            },
          ],
          count: 2,
        },
      },
    },
  },
  {
    id: "contract-detail-view",
    name: "Contract Detail View",
    file: "contract-detail-view.html",
    description: "Displays detailed information about a single contract",
    scenarios: {
      "happy-path": {
        name: "Happy Path (Full Details)",
        data: {
          found: true,
          contract: {
            id: "contract-001",
            title: "Master Services Agreement - Acme Corp",
            counterparty: "Acme Corporation",
            type: "msa",
            status: "pending_approval",
            value: 250000,
            currency: "USD",
            createdAt: "2024-11-20T10:30:00Z",
            expiresAt: "2025-11-20T10:30:00Z",
            requestedBy: "Sarah Johnson",
            department: "Engineering",
            priority: "high",
            riskLevel: "medium",
            summary: "3-year master services agreement for cloud infrastructure consulting services. Includes SLA commitments and data processing terms.",
            keyTerms: [
              "36-month term with auto-renewal",
              "99.9% uptime SLA",
              "Data processing addendum included",
              "30-day termination notice",
              "Liability cap at 2x annual fees",
            ],
            attachments: [
              { name: "MSA_AcmeCorp_v2.pdf", url: "#", type: "application/pdf" },
              { name: "DPA_Addendum.pdf", url: "#", type: "application/pdf" },
            ],
          },
        },
      },
      "not-found": {
        name: "Not Found",
        data: {
          found: false,
          contract: null,
        },
      },
      "minimal": {
        name: "Minimal Data",
        data: {
          found: true,
          contract: {
            id: "contract-min",
            title: "Simple Contract",
            counterparty: "Company X",
            type: "nda",
            status: "pending_review",
            value: 0,
            currency: "USD",
            createdAt: "2024-11-20T10:30:00Z",
            expiresAt: "2025-11-20T10:30:00Z",
            requestedBy: "User",
            department: "Legal",
            priority: "low",
            riskLevel: "low",
            summary: "",
            keyTerms: [],
            attachments: [],
          },
        },
      },
      "high-risk": {
        name: "High Risk Contract",
        data: {
          found: true,
          contract: {
            id: "contract-risk",
            title: "Exclusive Partnership Agreement - MegaCorp",
            counterparty: "MegaCorp International",
            type: "msa",
            status: "pending_approval",
            value: 2500000,
            currency: "USD",
            createdAt: "2024-11-20T10:30:00Z",
            expiresAt: "2025-01-15T10:30:00Z",
            requestedBy: "CEO Office",
            department: "Executive",
            priority: "urgent",
            riskLevel: "high",
            summary: "Exclusive 5-year partnership with significant financial commitments and exclusivity clauses.",
            keyTerms: [
              "5-year exclusive agreement",
              "Annual minimum commitment: $500,000",
              "Exclusivity in North American market",
              "Penalty clause for early termination: $1M",
              "Non-compete for 3 years after termination",
            ],
            attachments: [
              { name: "Partnership_Agreement.pdf", url: "#", type: "application/pdf" },
              { name: "Financial_Analysis.xlsx", url: "#", type: "application/vnd.ms-excel" },
              { name: "Legal_Review_Notes.pdf", url: "#", type: "application/pdf" },
            ],
          },
        },
      },
    },
  },
  {
    id: "approval-confirmation",
    name: "Approval Confirmation",
    file: "approval-confirmation.html",
    description: "Shows confirmation after contract approval",
    scenarios: {
      "happy-path": {
        name: "Success",
        data: {
          success: true,
          message: "Contract 'Master Services Agreement - Acme Corp' has been approved successfully. Notes: Reviewed all terms. Notification sent to relevant parties.",
          contract: {
            id: "contract-001",
            title: "Master Services Agreement - Acme Corp",
            counterparty: "Acme Corporation",
            value: 250000,
          },
          approval: {
            approvedAt: new Date().toISOString(),
            approvedBy: "John Smith",
          },
        },
      },
      "error": {
        name: "Error",
        data: {
          success: false,
          message: "Contract not found or cannot be approved at this time.",
          contract: null,
          approval: null,
        },
      },
      "with-notes": {
        name: "With Approval Notes",
        data: {
          success: true,
          message: "Contract approved with conditions. Notes: Approved pending legal review of liability clause. Finance team notified for budget allocation.",
          contract: {
            id: "contract-003",
            title: "Statement of Work - DataFlow Analytics",
            counterparty: "DataFlow Analytics Ltd",
            value: 85000,
          },
          approval: {
            approvedAt: new Date().toISOString(),
            approvedBy: "Finance Director",
          },
        },
      },
    },
  },
  {
    id: "generic-error",
    name: "Generic Error",
    file: "generic-error.html",
    description: "Generic error display widget",
    scenarios: {
      "default": {
        name: "Default Error",
        data: {
          error: "An unexpected error occurred",
          message: "Please try again or contact support if the problem persists.",
        },
      },
      "network": {
        name: "Network Error",
        data: {
          error: "Network Error",
          message: "Unable to connect to the server. Please check your internet connection.",
        },
      },
      "permission": {
        name: "Permission Error",
        data: {
          error: "Access Denied",
          message: "You do not have permission to perform this action.",
        },
      },
    },
  },
];

// Viewport sizes for testing
const viewports = [
  { id: "desktop", name: "Desktop", width: 800, icon: Monitor },
  { id: "tablet", name: "Tablet", width: 768, icon: Tablet },
  { id: "mobile", name: "Mobile", width: 375, icon: Smartphone },
];

export default function UIComponentTestPage() {
  const [selectedWidget, setSelectedWidget] = useState(widgets[0].id);
  const [selectedScenario, setSelectedScenario] = useState("happy-path");
  const [selectedViewport, setSelectedViewport] = useState("desktop");
  const [iframeKey, setIframeKey] = useState(0);
  const [testResults, setTestResults] = useState<Record<string, "pass" | "fail" | "pending">>({});
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const currentWidget = widgets.find((w) => w.id === selectedWidget);
  const currentScenario = currentWidget?.scenarios[selectedScenario as keyof typeof currentWidget.scenarios];
  const currentViewport = viewports.find((v) => v.id === selectedViewport);

  // MCP Server URL for widgets
  const mcpServerUrl = process.env.NEXT_PUBLIC_MCP_SERVER_URL || "http://localhost:8787";
  const widgetUrl = currentWidget ? `${mcpServerUrl}/public/widgets/${currentWidget.file}` : "";

  // Generate the script to inject into iframe
  const generateInjectionScript = (data: unknown) => {
    return `
      window.openai = {
        toolOutput: ${JSON.stringify(data)},
        structuredContent: ${JSON.stringify(data)},
        callTool: function(name, args) {
          console.log('[Widget Test] callTool:', name, args);
          window.parent.postMessage({ type: 'callTool', name, args }, '*');
          return Promise.resolve();
        },
        sendFollowUpMessage: function(opts) {
          console.log('[Widget Test] sendFollowUpMessage:', opts);
          window.parent.postMessage({ type: 'sendFollowUpMessage', opts }, '*');
          return Promise.resolve();
        },
        requestDisplayMode: function(opts) {
          console.log('[Widget Test] requestDisplayMode:', opts);
          window.parent.postMessage({ type: 'requestDisplayMode', opts }, '*');
          return Promise.resolve();
        }
      };

      // Dispatch events for widgets listening (both event names used by different widgets)
      window.dispatchEvent(new CustomEvent('openai:set_globals', {
        detail: { globals: window.openai }
      }));
      window.dispatchEvent(new CustomEvent('openai:ready'));
    `;
  };

  // Handle iframe load
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === "callTool") {
        console.log("[Test Page] Tool called:", event.data.name, event.data.args);
      } else if (event.data?.type === "sendFollowUpMessage") {
        console.log("[Test Page] Follow-up message:", event.data.opts);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  // Inject data into iframe after load
  const handleIframeLoad = () => {
    if (iframeRef.current && currentScenario?.data !== null) {
      try {
        const iframe = iframeRef.current;
        const script = iframe.contentDocument?.createElement("script");
        if (script && iframe.contentDocument) {
          script.textContent = generateInjectionScript(currentScenario?.data);
          iframe.contentDocument.head.appendChild(script);
        }
      } catch (error) {
        console.error("Failed to inject data into iframe:", error);
      }
    }
  };

  // Refresh widget
  const refreshWidget = () => {
    setIframeKey((prev) => prev + 1);
  };

  // Copy test data to clipboard
  const copyTestData = () => {
    if (currentScenario?.data) {
      navigator.clipboard.writeText(JSON.stringify(currentScenario.data, null, 2));
    }
  };

  // Mark test result
  const markTestResult = (status: "pass" | "fail") => {
    const key = `${selectedWidget}-${selectedScenario}`;
    setTestResults((prev) => ({ ...prev, [key]: status }));
  };

  return (
    <>
      <Header title="UI Component Tester" />
      <main className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Controls */}
          <Card>
            <CardHeader>
              <CardTitle>Test Configuration</CardTitle>
              <CardDescription>
                Select a widget and scenario to test how it renders with different data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                {/* Widget Selector */}
                <div className="flex-1 min-w-[200px]">
                  <label className="text-sm font-medium mb-2 block">Widget</label>
                  <Select value={selectedWidget} onValueChange={setSelectedWidget}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select widget" />
                    </SelectTrigger>
                    <SelectContent>
                      {widgets.map((widget) => (
                        <SelectItem key={widget.id} value={widget.id}>
                          {widget.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Scenario Selector */}
                <div className="flex-1 min-w-[200px]">
                  <label className="text-sm font-medium mb-2 block">Scenario</label>
                  <Select
                    value={selectedScenario}
                    onValueChange={setSelectedScenario}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select scenario" />
                    </SelectTrigger>
                    <SelectContent>
                      {currentWidget &&
                        Object.entries(currentWidget.scenarios).map(([key, scenario]) => (
                          <SelectItem key={key} value={key}>
                            {scenario.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Viewport Selector */}
                <div className="flex-1 min-w-[200px]">
                  <label className="text-sm font-medium mb-2 block">Viewport</label>
                  <div className="flex gap-2">
                    {viewports.map((vp) => (
                      <Button
                        key={vp.id}
                        variant={selectedViewport === vp.id ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedViewport(vp.id)}
                      >
                        <vp.icon className="h-4 w-4 mr-1" />
                        {vp.name}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 mt-4 pt-4 border-t">
                <Button variant="outline" size="sm" onClick={refreshWidget}>
                  <RefreshCw className="h-4 w-4 mr-1" />
                  Refresh
                </Button>
                <Button variant="outline" size="sm" onClick={copyTestData}>
                  <Copy className="h-4 w-4 mr-1" />
                  Copy Data
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(widgetUrl, "_blank")}
                >
                  <ExternalLink className="h-4 w-4 mr-1" />
                  Open Widget
                </Button>
                <div className="flex-1" />
                <Button
                  variant="outline"
                  size="sm"
                  className="text-green-600 border-green-600"
                  onClick={() => markTestResult("pass")}
                >
                  <CheckCircle2 className="h-4 w-4 mr-1" />
                  Pass
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-red-600 border-red-600"
                  onClick={() => markTestResult("fail")}
                >
                  <XCircle className="h-4 w-4 mr-1" />
                  Fail
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Widget Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Preview Pane */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Widget Preview</CardTitle>
                    <div className="flex items-center gap-2">
                      {testResults[`${selectedWidget}-${selectedScenario}`] === "pass" && (
                        <Badge className="bg-green-100 text-green-800">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Passed
                        </Badge>
                      )}
                      {testResults[`${selectedWidget}-${selectedScenario}`] === "fail" && (
                        <Badge className="bg-red-100 text-red-800">
                          <XCircle className="h-3 w-3 mr-1" />
                          Failed
                        </Badge>
                      )}
                      <Badge variant="outline">
                        {currentViewport?.width}px
                      </Badge>
                    </div>
                  </div>
                  <CardDescription>{currentWidget?.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div
                    className="border rounded-lg bg-white overflow-hidden mx-auto transition-all duration-300"
                    style={{ width: currentViewport?.width, maxWidth: "100%" }}
                  >
                    {currentScenario?.data === null ? (
                      <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                        <Loader2 className="h-8 w-8 animate-spin mb-2" />
                        <p>Loading state - No data injected</p>
                      </div>
                    ) : (
                      <iframe
                        key={iframeKey}
                        ref={iframeRef}
                        src={widgetUrl}
                        className="w-full border-0"
                        style={{ height: "500px" }}
                        onLoad={handleIframeLoad}
                        title={`${currentWidget?.name} Preview`}
                        sandbox="allow-scripts allow-same-origin"
                      />
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Data & Info Pane */}
            <div className="space-y-6">
              {/* Test Data */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Test Data</CardTitle>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="data">
                    <TabsList className="w-full">
                      <TabsTrigger value="data" className="flex-1">Data</TabsTrigger>
                      <TabsTrigger value="info" className="flex-1">Info</TabsTrigger>
                    </TabsList>
                    <TabsContent value="data">
                      <ScrollArea className="h-[300px] w-full rounded border bg-slate-50">
                        <pre className="p-4 text-xs font-mono">
                          {currentScenario?.data
                            ? JSON.stringify(currentScenario.data, null, 2)
                            : "null (loading state)"}
                        </pre>
                      </ScrollArea>
                    </TabsContent>
                    <TabsContent value="info">
                      <div className="space-y-3 text-sm">
                        <div>
                          <span className="font-medium">Widget File:</span>
                          <code className="ml-2 text-xs bg-slate-100 px-1 rounded">
                            {currentWidget?.file}
                          </code>
                        </div>
                        <div>
                          <span className="font-medium">URL:</span>
                          <code className="ml-2 text-xs bg-slate-100 px-1 rounded break-all">
                            {widgetUrl}
                          </code>
                        </div>
                        <div>
                          <span className="font-medium">Scenario:</span>
                          <span className="ml-2">{currentScenario?.name}</span>
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>

              {/* Test Results Summary */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Test Results</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[200px]">
                    <div className="space-y-2">
                      {widgets.map((widget) => (
                        <div key={widget.id} className="space-y-1">
                          <p className="font-medium text-sm">{widget.name}</p>
                          <div className="flex flex-wrap gap-1 ml-2">
                            {Object.entries(widget.scenarios).map(([key, scenario]) => {
                              const resultKey = `${widget.id}-${key}`;
                              const result = testResults[resultKey];
                              return (
                                <Badge
                                  key={key}
                                  variant="outline"
                                  className={`text-xs cursor-pointer ${
                                    result === "pass"
                                      ? "bg-green-50 text-green-700 border-green-200"
                                      : result === "fail"
                                      ? "bg-red-50 text-red-700 border-red-200"
                                      : "bg-gray-50"
                                  }`}
                                  onClick={() => {
                                    setSelectedWidget(widget.id);
                                    setSelectedScenario(key);
                                  }}
                                >
                                  {result === "pass" && <CheckCircle2 className="h-3 w-3 mr-1" />}
                                  {result === "fail" && <XCircle className="h-3 w-3 mr-1" />}
                                  {!result && <AlertCircle className="h-3 w-3 mr-1 opacity-30" />}
                                  {scenario.name}
                                </Badge>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Accessibility & Testing Checklist */}
          <Card>
            <CardHeader>
              <CardTitle>Testing Checklist</CardTitle>
              <CardDescription>
                Manual checks to perform for each widget
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Alert>
                  <Monitor className="h-4 w-4" />
                  <AlertTitle>Cross-Browser</AlertTitle>
                  <AlertDescription className="text-xs">
                    <ul className="mt-2 space-y-1">
                      <li>[ ] Chrome</li>
                      <li>[ ] Firefox</li>
                      <li>[ ] Safari</li>
                      <li>[ ] Edge</li>
                    </ul>
                  </AlertDescription>
                </Alert>

                <Alert>
                  <Smartphone className="h-4 w-4" />
                  <AlertTitle>Responsive</AlertTitle>
                  <AlertDescription className="text-xs">
                    <ul className="mt-2 space-y-1">
                      <li>[ ] Desktop (800px+)</li>
                      <li>[ ] Tablet (768px)</li>
                      <li>[ ] Mobile (375px)</li>
                      <li>[ ] No horizontal scroll</li>
                    </ul>
                  </AlertDescription>
                </Alert>

                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Accessibility</AlertTitle>
                  <AlertDescription className="text-xs">
                    <ul className="mt-2 space-y-1">
                      <li>[ ] Keyboard navigation</li>
                      <li>[ ] Focus states visible</li>
                      <li>[ ] Color contrast OK</li>
                      <li>[ ] Screen reader labels</li>
                    </ul>
                  </AlertDescription>
                </Alert>

                <Alert>
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertTitle>Functionality</AlertTitle>
                  <AlertDescription className="text-xs">
                    <ul className="mt-2 space-y-1">
                      <li>[ ] Buttons clickable</li>
                      <li>[ ] Actions trigger events</li>
                      <li>[ ] Loading state shown</li>
                      <li>[ ] Error state shown</li>
                    </ul>
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
