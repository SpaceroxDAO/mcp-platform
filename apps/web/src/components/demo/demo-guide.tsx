"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Play,
  ChevronRight,
  ChevronLeft,
  Check,
  RotateCcw,
  ExternalLink,
  MousePointer,
  MessageSquare,
  Sparkles,
  ArrowRight,
  Scale,
  Headphones,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { useDemoMode } from "@/lib/demo-mode-context";

interface DemoStep {
  id: string;
  title: string;
  description: string;
  talkingPoints: string[];
  action?: {
    type: "navigate" | "click" | "say";
    target?: string;
    label: string;
  };
  highlight?: string;
  duration: string;
}

const demoSteps: DemoStep[] = [
  {
    id: "intro",
    title: "The Problem: Human-in-the-Loop is Broken",
    description: "Start by explaining the problem you're solving",
    talkingPoints: [
      "AI assistants like ChatGPT are powerful, but they can't take real actions in enterprise systems",
      "When an AI needs human approval, the UX breaks down - users get walls of text",
      "Decisions that need rich context (contracts, tickets, approvals) become confusing",
      "What if AI could show beautiful, actionable UI cards right in the chat?",
    ],
    duration: "45 sec",
  },
  {
    id: "dashboard-overview",
    title: "The Admin Dashboard",
    description: "Show the control center for MCP configuration",
    talkingPoints: [
      "This is where admins configure what the AI can do and show",
      "We support multiple use cases - Legal Ops for contracts, IT Helpdesk for tickets",
      "Each server has its own tools, UI components, and data sources",
      "Everything is configurable without writing code",
    ],
    action: {
      type: "navigate",
      target: "/",
      label: "Go to Dashboard",
    },
    duration: "30 sec",
  },
  {
    id: "legal-ops-server",
    title: "Legal Ops Server Configuration",
    description: "Dive into a specific server setup",
    talkingPoints: [
      "Click on the Legal Ops Assistant to see its configuration",
      "3 tools: get pending contracts, get contract details, approve contract",
      "4 UI components that render rich cards in ChatGPT",
      "All connected to the legal ops data source",
    ],
    action: {
      type: "navigate",
      target: "/servers/legal-ops-server",
      label: "View Legal Ops Server",
    },
    duration: "30 sec",
  },
  {
    id: "tools-config",
    title: "Tool Configuration",
    description: "Show how tools are configured",
    talkingPoints: [
      "Each tool has a name, description, and input schema",
      "Tools are linked to UI components - when the tool returns data, it renders beautifully",
      "Annotations help the AI understand when to use each tool",
      "Enable/disable tools without removing them",
    ],
    action: {
      type: "navigate",
      target: "/servers/legal-ops-server/tools",
      label: "View Tools",
    },
    duration: "45 sec",
  },
  {
    id: "ui-components",
    title: "UI Component Editor",
    description: "The visual builder for chat cards",
    talkingPoints: [
      "UI components define how data appears in ChatGPT",
      "Field mappings connect tool output to visual elements",
      "Action buttons let users take action right from the card",
      "Live preview shows exactly what users will see",
    ],
    action: {
      type: "navigate",
      target: "/servers/legal-ops-server/ui-components",
      label: "View UI Components",
    },
    duration: "45 sec",
  },
  {
    id: "test-harness",
    title: "Test the Integration",
    description: "Show the built-in testing interface",
    talkingPoints: [
      "The test harness simulates a ChatGPT conversation",
      "Try: 'Show me pending contracts' or 'What contracts need my approval?'",
      "Watch how the AI calls tools and renders UI cards",
      "Debug panel shows exactly what's happening under the hood",
    ],
    action: {
      type: "navigate",
      target: "/servers/legal-ops-server/test",
      label: "Open Test Harness",
    },
    duration: "60 sec",
  },
  {
    id: "it-helpdesk",
    title: "Second Use Case: IT Helpdesk",
    description: "Prove the platform works for any workflow",
    talkingPoints: [
      "Switch to IT Helpdesk to show platform flexibility",
      "Different domain, same architecture",
      "Tools: get open tickets, get ticket details, update status, assign ticket",
      "The pattern works for any human-in-the-loop workflow",
    ],
    action: {
      type: "navigate",
      target: "/servers/it-helpdesk-server",
      label: "View IT Helpdesk Server",
    },
    duration: "30 sec",
  },
  {
    id: "connect-chatgpt",
    title: "Connect to ChatGPT",
    description: "Show how to connect a real ChatGPT instance",
    talkingPoints: [
      "Connection instructions guide users through ngrok setup",
      "MCP Inspector for debugging the protocol",
      "OpenAI connector configuration",
      "Works with any MCP-compatible client",
    ],
    action: {
      type: "navigate",
      target: "/servers/legal-ops-server/connect",
      label: "View Connection Guide",
    },
    duration: "30 sec",
  },
  {
    id: "close",
    title: "Call to Action",
    description: "Close with next steps",
    talkingPoints: [
      "This platform turns any workflow into an AI-powered experience",
      "No more walls of text - rich, actionable UI in chat",
      "Works with your existing systems via API integration",
      "Let's talk about your human-in-the-loop workflows",
    ],
    duration: "30 sec",
  },
];

export function DemoGuide() {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set());
  const { resetDemoData, setActiveScenario } = useDemoMode();

  const step = demoSteps[currentStep];
  const progress = ((currentStep + 1) / demoSteps.length) * 100;

  const handleNext = () => {
    setCompletedSteps((prev) => new Set([...prev, step.id]));
    if (currentStep < demoSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleReset = () => {
    setCurrentStep(0);
    setCompletedSteps(new Set());
    setActiveScenario("legal-ops");
    resetDemoData();
  };

  const handleStepClick = (index: number) => {
    setCurrentStep(index);
  };

  return (
    <div className="container max-w-6xl py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Guided Demo Script</h1>
          <p className="text-muted-foreground">
            Follow this script to give a compelling 5-minute demo of the MCP Platform
          </p>
        </div>
        <Button variant="outline" onClick={handleReset}>
          <RotateCcw className="mr-2 h-4 w-4" />
          Reset Demo
        </Button>
      </div>

      {/* Progress */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">
              Step {currentStep + 1} of {demoSteps.length}
            </span>
            <span className="text-sm text-muted-foreground">
              ~{demoSteps.reduce((acc, s, i) => i <= currentStep ? acc : acc, 0)} remaining
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Step Navigation */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Demo Steps</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <nav className="space-y-1 px-4 pb-4">
              {demoSteps.map((s, index) => (
                <button
                  key={s.id}
                  onClick={() => handleStepClick(index)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                    index === currentStep
                      ? "bg-primary text-primary-foreground"
                      : completedSteps.has(s.id)
                      ? "bg-muted hover:bg-muted/80"
                      : "hover:bg-muted/50"
                  }`}
                >
                  <div
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${
                      index === currentStep
                        ? "bg-primary-foreground text-primary"
                        : completedSteps.has(s.id)
                        ? "bg-green-500 text-white"
                        : "bg-muted-foreground/20"
                    }`}
                  >
                    {completedSteps.has(s.id) ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      index + 1
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{s.title}</div>
                    <div className="text-xs opacity-70">{s.duration}</div>
                  </div>
                </button>
              ))}
            </nav>
          </CardContent>
        </Card>

        {/* Current Step Detail */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <Badge variant="outline" className="mb-2">
                  Step {currentStep + 1} - {step.duration}
                </Badge>
                <CardTitle className="text-xl">{step.title}</CardTitle>
                <CardDescription className="mt-1">{step.description}</CardDescription>
              </div>
              {step.action && (
                <Link href={step.action.target || "#"}>
                  <Button size="sm" className="gap-2">
                    <ExternalLink className="h-4 w-4" />
                    {step.action.label}
                  </Button>
                </Link>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Talking Points */}
            <div>
              <h4 className="flex items-center gap-2 font-semibold mb-3">
                <MessageSquare className="h-4 w-4 text-primary" />
                Talking Points
              </h4>
              <ul className="space-y-3">
                {step.talkingPoints.map((point, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                      {i + 1}
                    </div>
                    <span className="text-sm leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Separator />

            {/* Navigation */}
            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentStep === 0}
              >
                <ChevronLeft className="mr-2 h-4 w-4" />
                Previous
              </Button>

              <div className="flex items-center gap-2">
                {currentStep === demoSteps.length - 1 ? (
                  <Button onClick={handleReset} variant="outline">
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Start Over
                  </Button>
                ) : (
                  <Button onClick={handleNext}>
                    Next Step
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Actions</CardTitle>
          <CardDescription>
            Jump to key demo destinations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/servers/legal-ops-server/test">
              <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/20">
                      <Scale className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <div className="font-medium text-sm">Legal Ops Test</div>
                      <div className="text-xs text-muted-foreground">Try contract tools</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link href="/servers/it-helpdesk-server/test">
              <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100 dark:bg-violet-900/20">
                      <Headphones className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                    </div>
                    <div>
                      <div className="font-medium text-sm">IT Helpdesk Test</div>
                      <div className="text-xs text-muted-foreground">Try ticket tools</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link href="/servers/legal-ops-server/ui-components">
              <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/20">
                      <Sparkles className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div>
                      <div className="font-medium text-sm">UI Editor</div>
                      <div className="text-xs text-muted-foreground">Visual component builder</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link href="/servers/legal-ops-server/connect">
              <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/20">
                      <Play className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                      <div className="font-medium text-sm">Connect Guide</div>
                      <div className="text-xs text-muted-foreground">ChatGPT setup</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
