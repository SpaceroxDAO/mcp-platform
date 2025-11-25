"use client";

import { Scale, Headphones, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDemoMode } from "@/lib/demo-mode-context";

const scenarios = [
  {
    id: "legal-ops",
    name: "Legal Ops",
    description: "Contract management and approval workflows",
    icon: Scale,
    color: "#2563eb",
  },
  {
    id: "it-helpdesk",
    name: "IT Helpdesk",
    description: "Support ticket management and resolution",
    icon: Headphones,
    color: "#7c3aed",
  },
];

export function DemoScenarioSelector() {
  const { activeScenario, setActiveScenario, isDemoMode } = useDemoMode();

  if (!isDemoMode) {
    return null;
  }

  const currentScenario = scenarios.find((s) => s.id === activeScenario) || scenarios[0];
  const Icon = currentScenario.icon;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Icon className="h-4 w-4" style={{ color: currentScenario.color }} />
          <span className="hidden sm:inline">{currentScenario.name}</span>
          <ChevronDown className="h-3 w-3 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
          Demo Scenarios
        </div>
        {scenarios.map((scenario) => {
          const ScenarioIcon = scenario.icon;
          return (
            <DropdownMenuItem
              key={scenario.id}
              onClick={() => setActiveScenario(scenario.id)}
              className="flex items-start gap-3 p-3 cursor-pointer"
            >
              <div
                className="flex h-8 w-8 items-center justify-center rounded-lg"
                style={{ backgroundColor: `${scenario.color}15` }}
              >
                <ScenarioIcon
                  className="h-4 w-4"
                  style={{ color: scenario.color }}
                />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{scenario.name}</span>
                  {scenario.id === activeScenario && (
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {scenario.description}
                </p>
              </div>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
