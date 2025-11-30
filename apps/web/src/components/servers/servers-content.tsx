"use client";

import { useEffect, useState, useCallback } from "react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ErrorDisplay } from "@/components/error-boundary";

import { getServers, type ServerStatus } from "@/lib/api";
import { toast } from "sonner";

function getStatusBadge(status: ServerStatus["status"]) {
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
  const [servers, setServers] = useState<ServerStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const serversData = await getServers();
      setServers(serversData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load servers");
      console.error("Error loading servers:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const copyEndpoint = (endpoint: string) => {
    navigator.clipboard.writeText(endpoint);
    toast.success("Endpoint copied to clipboard");
  };

  if (loading) {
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

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">MCP Servers</h2>
            <p className="text-muted-foreground">
              Manage your MCP server configurations for ChatGPT
            </p>
          </div>
        </div>
        <ErrorDisplay
          title="Couldn't load servers"
          message={error}
          onRetry={loadData}
        />
      </div>
    );
  }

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
                <Input id="name" placeholder="My MCP Server" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input id="description" placeholder="Brief description of the server" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                disabled
                title="Server creation will be available in a future release"
              >
                Create Server
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Servers Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {servers.map((server) => (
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
                      className="text-muted-foreground cursor-not-allowed opacity-50"
                      disabled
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
    </div>
  );
}
