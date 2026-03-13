"use client";

/**
 * Schema Tree Browser
 *
 * A visual tree view component that displays the structure of tool output data.
 * Users can click on paths to auto-populate field mappings.
 */

import { useState, useMemo, useCallback } from "react";
import {
  ChevronRight,
  ChevronDown,
  Braces,
  Hash,
  Type,
  ToggleLeft,
  Calendar,
  List,
  CircleDot,
  Search,
  MousePointerClick,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  type SchemaNode,
  formatSampleValue,
  type DisplayType,
} from "@mcp-platform/shared";

interface SchemaTreeBrowserProps {
  /** The root schema node from inferSchemaFromData() */
  schema: SchemaNode | null;
  /** Callback when a path is selected */
  onSelectPath: (path: string, node: SchemaNode) => void;
  /** Currently selected path (for highlighting) */
  selectedPath?: string;
  /** Optional className for the container */
  className?: string;
  /** Maximum height before scrolling */
  maxHeight?: string;
  /** Whether the component is loading */
  isLoading?: boolean;
  /** Message when no schema available */
  emptyMessage?: string;
}

// Icons for different data types
const typeIcons: Record<string, React.ElementType> = {
  string: Type,
  number: Hash,
  boolean: ToggleLeft,
  date: Calendar,
  array: List,
  object: Braces,
  null: CircleDot,
  unknown: CircleDot,
};

// Colors for different data types
const typeColors: Record<string, string> = {
  string: "text-green-600 dark:text-green-400",
  number: "text-blue-600 dark:text-blue-400",
  boolean: "text-purple-600 dark:text-purple-400",
  date: "text-orange-600 dark:text-orange-400",
  array: "text-cyan-600 dark:text-cyan-400",
  object: "text-gray-600 dark:text-gray-400",
  null: "text-gray-400 dark:text-gray-500",
  unknown: "text-gray-400 dark:text-gray-500",
};

// Badge colors for display type suggestions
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

interface TreeNodeProps {
  node: SchemaNode;
  onSelect: (path: string, node: SchemaNode) => void;
  selectedPath?: string;
  searchQuery: string;
  defaultExpanded?: boolean;
}

function TreeNode({
  node,
  onSelect,
  selectedPath,
  searchQuery,
  defaultExpanded = false,
}: TreeNodeProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded || node.depth < 2);

  const hasChildren = node.children && node.children.length > 0;
  const isSelected = selectedPath === node.path;
  const isSelectable = !hasChildren || node.type === "array";

  // Check if this node or any children match the search
  const matchesSearch = useMemo(() => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    const matchesSelf =
      node.key.toLowerCase().includes(query) ||
      node.path.toLowerCase().includes(query) ||
      node.suggestedLabel.toLowerCase().includes(query);

    if (matchesSelf) return true;

    // Check children recursively
    const checkChildren = (n: SchemaNode): boolean => {
      if (
        n.key.toLowerCase().includes(query) ||
        n.path.toLowerCase().includes(query)
      ) {
        return true;
      }
      return n.children?.some(checkChildren) ?? false;
    };

    return node.children?.some(checkChildren) ?? false;
  }, [node, searchQuery]);

  // Auto-expand when searching
  const shouldShow = matchesSearch;
  const shouldExpand =
    isExpanded || (searchQuery && matchesSearch && hasChildren);

  if (!shouldShow) return null;

  const Icon = typeIcons[node.type] || CircleDot;

  const handleClick = () => {
    if (hasChildren) {
      setIsExpanded(!isExpanded);
    }
    if (isSelectable) {
      onSelect(node.path, node);
    }
  };

  const handleSelectClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(node.path, node);
  };

  return (
    <div className="select-none">
      <div
        className={cn(
          "flex items-center gap-1 py-1 px-2 rounded-md cursor-pointer transition-colors group",
          "hover:bg-muted/50",
          isSelected && "bg-primary/10 hover:bg-primary/15"
        )}
        style={{ paddingLeft: `${node.depth * 16 + 8}px` }}
        onClick={handleClick}
      >
        {/* Expand/Collapse indicator */}
        <div className="w-4 h-4 flex items-center justify-center">
          {hasChildren ? (
            shouldExpand ? (
              <ChevronDown className="h-3 w-3 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-3 w-3 text-muted-foreground" />
            )
          ) : null}
        </div>

        {/* Type icon */}
        <Icon className={cn("h-4 w-4", typeColors[node.type])} />

        {/* Key name */}
        <span
          className={cn(
            "font-mono text-sm flex-1 truncate",
            node.isLikelyId && "text-muted-foreground"
          )}
        >
          {node.key}
          {node.type === "array" && (
            <span className="text-muted-foreground">[]</span>
          )}
        </span>

        {/* Type badge */}
        <span className="text-xs text-muted-foreground hidden group-hover:inline">
          {node.type}
        </span>

        {/* Display type suggestion (for leaf nodes) */}
        {isSelectable && !hasChildren && (
          <Badge
            variant="secondary"
            className={cn(
              "text-[10px] px-1.5 py-0 h-4",
              displayTypeBadgeColors[node.suggestedDisplayType]
            )}
          >
            {node.suggestedDisplayType}
          </Badge>
        )}

        {/* Select button (appears on hover for selectable items) */}
        {isSelectable && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(
                    "h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity",
                    isSelected && "opacity-100"
                  )}
                  onClick={handleSelectClick}
                >
                  <MousePointerClick className="h-3 w-3" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <div className="space-y-1">
                  <p className="font-medium">Click to select</p>
                  <p className="text-xs text-muted-foreground font-mono">
                    {node.path}
                  </p>
                  {node.sampleValue !== undefined && (
                    <p className="text-xs">
                      Sample:{" "}
                      <span className="font-mono">
                        {formatSampleValue(
                          node.sampleValue,
                          node.suggestedDisplayType
                        )}
                      </span>
                    </p>
                  )}
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>

      {/* Children */}
      {hasChildren && shouldExpand && (
        <div>
          {node.children!.map((child) => (
            <TreeNode
              key={child.path}
              node={child}
              onSelect={onSelect}
              selectedPath={selectedPath}
              searchQuery={searchQuery}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function SchemaTreeBrowser({
  schema,
  onSelectPath,
  selectedPath,
  className,
  maxHeight = "300px",
  isLoading = false,
  emptyMessage = "No schema available. Link a tool with mock data to see its structure.",
}: SchemaTreeBrowserProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const handleSelect = useCallback(
    (path: string, node: SchemaNode) => {
      onSelectPath(path, node);
    },
    [onSelectPath]
  );

  if (isLoading) {
    return (
      <div
        className={cn(
          "border rounded-lg p-4 bg-muted/30",
          className
        )}
      >
        <div className="flex items-center justify-center h-32">
          <div className="animate-pulse text-muted-foreground">
            Analyzing schema...
          </div>
        </div>
      </div>
    );
  }

  if (!schema) {
    return (
      <div
        className={cn(
          "border rounded-lg p-4 bg-muted/30",
          className
        )}
      >
        <div className="flex flex-col items-center justify-center h-32 text-center">
          <Braces className="h-8 w-8 text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">{emptyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("border rounded-lg overflow-hidden", className)}>
      {/* Search header */}
      <div className="p-2 border-b bg-muted/30">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search fields..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-8 pl-7 text-sm"
          />
        </div>
      </div>

      {/* Tree content */}
      <ScrollArea style={{ maxHeight }}>
        <div className="p-1">
          {schema.children && schema.children.length > 0 ? (
            schema.children.map((child) => (
              <TreeNode
                key={child.path}
                node={child}
                onSelect={handleSelect}
                selectedPath={selectedPath}
                searchQuery={searchQuery}
                defaultExpanded={schema.children!.length <= 3}
              />
            ))
          ) : (
            <TreeNode
              node={schema}
              onSelect={handleSelect}
              selectedPath={selectedPath}
              searchQuery={searchQuery}
              defaultExpanded
            />
          )}
        </div>
      </ScrollArea>

      {/* Footer with selected path */}
      {selectedPath && (
        <div className="p-2 border-t bg-muted/30">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-muted-foreground">Selected:</span>
            <code className="bg-muted px-1.5 py-0.5 rounded font-mono text-primary">
              {selectedPath}
            </code>
          </div>
        </div>
      )}
    </div>
  );
}

export default SchemaTreeBrowser;
