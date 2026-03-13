"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Server,
  Plus,
  MoreVertical,
  ExternalLink,
  Copy,
  Settings,
  Trash2,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { useDemoDataStore, type DemoServer } from "@/lib/demo-data-store";
import { toast } from "sonner";

function getStatusBadge(status: DemoServer["status"]) {
  switch (status) {
    case "online":
      return <Badge className="bg-green-500 hover:bg-green-600">Online</Badge>;
    case "degraded":
      return <Badge className="bg-yellow-500 hover:bg-yellow-600">Degraded</Badge>;
    case "offline":
      return <Badge variant="destructive">Offline</Badge>;
  }
}

export function ServersContent() {
  const {
    servers,
    addServer,
    deleteServer,
    getToolsForServer,
    getUIComponentsForServer,
    isLoaded,
  } = useDemoDataStore();

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DemoServer | null>(null);
  const [newServerName, setNewServerName] = useState("");
  const [newServerDescription, setNewServerDescription] = useState("");

  const copyEndpoint = (endpoint: string) => {
    navigator.clipboard.writeText(endpoint);
    toast.success("Endpoint copied to clipboard");
  };

  const handleCreateServer = () => {
    if (!newServerName.trim()) {
      toast.error("Server name is required");
      return;
    }

    const serverId = newServerName.toLowerCase().replace(/\s+/g, "-") + "-server";

    // Check if server already exists
    if (servers.some(s => s.id === serverId)) {
      toast.error("A server with this name already exists");
      return;
    }

    const newServer: DemoServer = {
      id: serverId,
      name: newServerName.trim(),
      description: newServerDescription.trim() || `${newServerName} server`,
      endpoint: `http://localhost:${8787 + servers.length}/mcp`,
      status: "online",
      toolCount: 0,
      uiComponentCount: 0,
      lastPing: new Date().toISOString(),
      uptime: "100%",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addServer(newServer);
    toast.success("Server created successfully!");
    setCreateDialogOpen(false);
    setNewServerName("");
    setNewServerDescription("");
  };

  const handleDeleteServer = () => {
    if (!deleteTarget) return;

    const toolCount = getToolsForServer(deleteTarget.id).length;
    const componentCount = getUIComponentsForServer(deleteTarget.id).length;

    if (toolCount > 0 || componentCount > 0) {
      toast.error(`Cannot delete: Server has ${toolCount} tool(s) and ${componentCount} component(s)`);
      setDeleteTarget(null);
      return;
    }

    deleteServer(deleteTarget.id);
    toast.success("Server deleted");
    setDeleteTarget(null);
  };

  if (!isLoaded) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="h-8 bg-muted rounded w-48 animate-pulse" />
          <div className="h-10 bg-muted rounded w-32 animate-pulse" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-muted rounded w-32" />
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded w-full" />
                  <div className="h-4 bg-muted rounded w-24" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Get actual counts for each server
  const serversWithCounts = servers.map(server => ({
    ...server,
    toolCount: getToolsForServer(server.id).length,
    uiComponentCount: getUIComponentsForServer(server.id).length,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">MCP Servers</h2>
          <p className="text-muted-foreground">
            Manage your MCP server configurations for ChatGPT
          </p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Server
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Server</DialogTitle>
              <DialogDescription>
                Configure a new MCP server for ChatGPT integration.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Server Name</Label>
                <Input
                  id="name"
                  placeholder="HR Ops Assistant"
                  value={newServerName}
                  onChange={(e) => setNewServerName(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  ID will be: {newServerName ? newServerName.toLowerCase().replace(/\s+/g, "-") + "-server" : "..."}
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Brief description of what this server does..."
                  value={newServerDescription}
                  onChange={(e) => setNewServerDescription(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateServer}>
                Create Server
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Servers Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {serversWithCounts.map((server) => (
          <Card key={server.id} className="relative group">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Server className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{server.name}</CardTitle>
                    <CardDescription className="text-xs">
                      {server.id}
                    </CardDescription>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link href={`/servers/${server.id}`}>
                        <Settings className="mr-2 h-4 w-4" />
                        Configure
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => copyEndpoint(server.endpoint)}>
                      <Copy className="mr-2 h-4 w-4" />
                      Copy Endpoint
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <a
                        href={server.endpoint}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Open Endpoint
                      </a>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={() => setDeleteTarget(server)}
                      disabled={server.id === "legal-ops-server" || server.id === "it-helpdesk-server"}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                {getStatusBadge(server.status)}
                <span className="text-sm text-muted-foreground">
                  {server.uptime} uptime
                </span>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Endpoint</span>
                  <code className="text-xs bg-muted px-2 py-1 rounded truncate max-w-[180px]">
                    {server.endpoint}
                  </code>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Tools</span>
                  <span className="font-medium">{server.toolCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">UI Components</span>
                  <span className="font-medium">{server.uiComponentCount}</span>
                </div>
              </div>

              <Button variant="outline" className="w-full" asChild>
                <Link href={`/servers/${server.id}`}>
                  View Details
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}

        {/* Empty State / Add New Card */}
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center h-full min-h-[280px] text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted mb-4">
              <Plus className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="font-semibold mb-1">Add New Server</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Create a new MCP server configuration
            </p>
            <Button variant="outline" onClick={() => setCreateDialogOpen(true)}>
              Create Server
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Server</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{deleteTarget?.name}&quot;? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteServer}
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
