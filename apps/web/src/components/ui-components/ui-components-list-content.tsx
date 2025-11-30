"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Palette,
  List,
  FileText,
  CheckSquare,
  FormInput,
  MoreVertical,
  Eye,
  Copy,
  Trash2,
  Wrench,
  ArrowLeft,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { getUIComponents, getTools } from "@/lib/api";
import { type UIComponent, type Tool } from "@mcp-platform/shared";
import { toast } from "sonner";
import { CreateComponentDialog } from "./create-component-dialog";

interface UIComponentsListContentProps {
  serverId: string;
}

const templateIcons: Record<string, React.ElementType> = {
  "approval-card": CheckSquare,
  "list-view": List,
  "detail-view": FileText,
  form: FormInput,
};

const templateColors: Record<string, string> = {
  "approval-card": "bg-green-100 text-green-700",
  "list-view": "bg-blue-100 text-blue-700",
  "detail-view": "bg-purple-100 text-purple-700",
  form: "bg-orange-100 text-orange-700",
};

export function UIComponentsListContent({ serverId }: UIComponentsListContentProps) {
  const [components, setComponents] = useState<UIComponent[]>([]);
  const [tools, setTools] = useState<Tool[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<UIComponent | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [componentsData, toolsData] = await Promise.all([
          getUIComponents(),
          getTools(),
        ]);
        setComponents(componentsData);
        setTools(toolsData);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const getToolsUsingComponent = (componentId: string) => {
    return tools.filter((t) => t.uiComponentId === componentId);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    const usedBy = getToolsUsingComponent(deleteTarget.id);
    if (usedBy.length > 0) {
      toast.error(`Cannot delete: Component is used by ${usedBy.length} tool(s)`);
      setDeleteTarget(null);
      return;
    }

    // In production, this would call an API
    setComponents((prev) => prev.filter((c) => c.id !== deleteTarget.id));
    toast.success("Component deleted");
    setDeleteTarget(null);
  };

  const handleDuplicate = (component: UIComponent) => {
    const newComponent: UIComponent = {
      ...component,
      id: `${component.id}_copy`,
      name: `${component.name} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setComponents((prev) => [...prev, newComponent]);
    toast.success("Component duplicated");
  };

  const handleComponentCreated = (component: UIComponent) => {
    setComponents((prev) => [...prev, component]);
    setCreateOpen(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/servers/${serverId}`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">UI Components</h1>
          <p className="text-muted-foreground">
            Design how tool results appear in ChatGPT
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Component
        </Button>
      </div>

      {/* Components Grid */}
      {components.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Palette className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No UI Components</h3>
            <p className="text-muted-foreground text-center mb-4">
              Create your first UI component to customize how tool results appear
            </p>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Component
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {components.map((component) => {
            const Icon = templateIcons[component.templateType] || Palette;
            const colorClass = templateColors[component.templateType] || "bg-gray-100 text-gray-700";
            const usedByTools = getToolsUsingComponent(component.id);

            return (
              <Card key={component.id} className="group relative">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${colorClass}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <CardTitle className="text-base">
                          <Link
                            href={`/servers/${serverId}/ui-components/${component.id}`}
                            className="hover:underline"
                          >
                            {component.name}
                          </Link>
                        </CardTitle>
                        <CardDescription className="text-xs">
                          {component.templateType}
                        </CardDescription>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 opacity-0 group-hover:opacity-100"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/servers/${serverId}/ui-components/${component.id}`}>
                            <Eye className="mr-2 h-4 w-4" />
                            Edit
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDuplicate(component)}>
                          <Copy className="mr-2 h-4 w-4" />
                          Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => setDeleteTarget(component)}
                          className="text-destructive"
                          disabled={usedByTools.length > 0}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {component.description}
                  </p>

                  {/* Preview Thumbnail */}
                  <div className="bg-muted rounded-lg p-3 mb-3 h-24 flex items-center justify-center">
                    <div className="text-xs text-muted-foreground">
                      Preview thumbnail
                    </div>
                  </div>

                  {/* Used by tools */}
                  {usedByTools.length > 0 ? (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Wrench className="h-3 w-3" />
                      <span>Used by {usedByTools.length} tool(s):</span>
                      <div className="flex gap-1">
                        {usedByTools.slice(0, 2).map((tool) => (
                          <Badge key={tool.id} variant="secondary" className="text-xs">
                            {tool.name}
                          </Badge>
                        ))}
                        {usedByTools.length > 2 && (
                          <Badge variant="secondary" className="text-xs">
                            +{usedByTools.length - 2}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-muted-foreground">
                      Not assigned to any tools
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Dialog */}
      <CreateComponentDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        serverId={serverId}
        onComponentCreated={handleComponentCreated}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Component</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{deleteTarget?.name}&quot;? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
