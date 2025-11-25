"use client";

import { Play, RefreshCw, HelpCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { useDemoMode } from "@/lib/demo-mode-context";

export function DemoModeToggle() {
  const { isDemoMode, setIsDemoMode, showTooltips, setShowTooltips, resetDemoData } =
    useDemoMode();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Play className="h-4 w-4" />
          Demo Mode
          {isDemoMode && (
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
              ON
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72">
        <div className="space-y-4">
          <div>
            <h4 className="font-medium text-sm">Demo Mode Settings</h4>
            <p className="text-xs text-muted-foreground mt-1">
              Configure demo mode for sales presentations and testing.
            </p>
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="demo-mode" className="text-sm font-normal">
                  Demo Mode
                </Label>
                <p className="text-xs text-muted-foreground">
                  Use sample data only
                </p>
              </div>
              <Switch
                id="demo-mode"
                checked={isDemoMode}
                onCheckedChange={setIsDemoMode}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="show-tooltips" className="text-sm font-normal">
                  Show Tooltips
                </Label>
                <p className="text-xs text-muted-foreground">
                  Helpful hints for viewers
                </p>
              </div>
              <Switch
                id="show-tooltips"
                checked={showTooltips}
                onCheckedChange={setShowTooltips}
              />
            </div>
          </div>

          <Separator />

          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={resetDemoData}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Reset Demo Data
          </Button>

          <div className="flex items-start gap-2 p-2 rounded bg-muted text-xs">
            <HelpCircle className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
            <p className="text-muted-foreground">
              Demo mode uses sample data and resets between sessions. Perfect
              for demos without real connections.
            </p>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
