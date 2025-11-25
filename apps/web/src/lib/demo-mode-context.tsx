"use client";

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

interface DemoModeContextValue {
  isDemoMode: boolean;
  setIsDemoMode: (value: boolean) => void;
  showTooltips: boolean;
  setShowTooltips: (value: boolean) => void;
  activeScenario: string;
  setActiveScenario: (value: string) => void;
  resetDemoData: () => void;
}

const DemoModeContext = createContext<DemoModeContextValue | null>(null);

const DEMO_MODE_KEY = "mcp-platform-demo-mode";
const SHOW_TOOLTIPS_KEY = "mcp-platform-show-tooltips";
const ACTIVE_SCENARIO_KEY = "mcp-platform-active-scenario";

export function DemoModeProvider({ children }: { children: ReactNode }) {
  const [isDemoMode, setIsDemoModeState] = useState(true);
  const [showTooltips, setShowTooltipsState] = useState(true);
  const [activeScenario, setActiveScenarioState] = useState("legal-ops");

  // Load from localStorage on mount
  useEffect(() => {
    const savedDemoMode = localStorage.getItem(DEMO_MODE_KEY);
    const savedTooltips = localStorage.getItem(SHOW_TOOLTIPS_KEY);
    const savedScenario = localStorage.getItem(ACTIVE_SCENARIO_KEY);

    if (savedDemoMode !== null) {
      setIsDemoModeState(savedDemoMode === "true");
    }
    if (savedTooltips !== null) {
      setShowTooltipsState(savedTooltips === "true");
    }
    if (savedScenario !== null) {
      setActiveScenarioState(savedScenario);
    }
  }, []);

  const setIsDemoMode = (value: boolean) => {
    setIsDemoModeState(value);
    localStorage.setItem(DEMO_MODE_KEY, String(value));
  };

  const setShowTooltips = (value: boolean) => {
    setShowTooltipsState(value);
    localStorage.setItem(SHOW_TOOLTIPS_KEY, String(value));
  };

  const setActiveScenario = (value: string) => {
    setActiveScenarioState(value);
    localStorage.setItem(ACTIVE_SCENARIO_KEY, value);
  };

  const resetDemoData = () => {
    // Clear any cached demo data
    sessionStorage.clear();
    // Reload the page to reset all state
    window.location.reload();
  };

  return (
    <DemoModeContext.Provider
      value={{
        isDemoMode,
        setIsDemoMode,
        showTooltips,
        setShowTooltips,
        activeScenario,
        setActiveScenario,
        resetDemoData,
      }}
    >
      {children}
    </DemoModeContext.Provider>
  );
}

export function useDemoMode() {
  const context = useContext(DemoModeContext);
  if (!context) {
    throw new Error("useDemoMode must be used within a DemoModeProvider");
  }
  return context;
}
