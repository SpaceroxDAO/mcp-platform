"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Server,
  Wrench,
  Palette,
  Activity,
  ExternalLink,
  FileText,
  CheckCircle,
  XCircle,
  AlertCircle,
  Clock,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

import {
  getDashboardStats,
  getServers,
  getActivityLog,
  type DashboardStats,
  type ServerStatus,
  type ActivityLogEntry,
} from "@/lib/api";

function formatTimeAgo(timestamp: string): string {
  const now = new Date();
  const time = new Date(timestamp);
  const diff = now.getTime() - time.getTime();

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

function getActivityIcon(type: ActivityLogEntry["type"]) {
  switch (type) {
    case "tool_call":
      return <Wrench className="h-4 w-4 text-blue-500" />;
    case "server_update":
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    case "config_change":
      return <AlertCircle className="h-4 w-4 text-yellow-500" />;
    case "error":
      return <XCircle className="h-4 w-4 text-red-500" />;
  }
}

export function DashboardContent() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [servers, setServers] = useState<ServerStatus[]>([]);
  const [activity, setActivity] = useState<ActivityLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [statsData, serversData, activityData] = await Promise.all([
          getDashboardStats(),
          getServers(),
          getActivityLog(),
        ]);
        setStats(statsData);
        setServers(serversData);
        setActivity(activityData);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-muted rounded w-24" />
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-muted rounded w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Servers</CardTitle>
            <Server className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.activeServers}</div>
            <p className="text-xs text-muted-foreground">All systems operational</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tools</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalTools}</div>
            <p className="text-xs text-muted-foreground">Available for ChatGPT</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">UI Components</CardTitle>
            <Palette className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalUIComponents}</div>
            <p className="text-xs text-muted-foreground">Custom widgets</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">API Calls Today</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.apiCallsToday.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">+12% from yesterday</p>
          </CardContent>
        </Card>
      </div>

      {/* Server Status & Quick Actions */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Active Servers */}
        <Card>
          <CardHeader>
            <CardTitle>Active Servers</CardTitle>
            <CardDescription>Your MCP server configurations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {servers.map((server) => (
              <div
                key={server.id}
                className="flex items-center justify-between p-4 rounded-lg border bg-card"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`h-3 w-3 rounded-full ${
                      server.status === "online"
                        ? "bg-green-500"
                        : server.status === "degraded"
                        ? "bg-yellow-500"
                        : "bg-red-500"
                    }`}
                  />
                  <div>
                    <p className="font-medium">{server.name}</p>
                    <p className="text-sm text-muted-foreground">{server.endpoint}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right text-sm">
                    <p className="font-medium">{server.toolCount} tools</p>
                    <p className="text-muted-foreground">{server.uptime} uptime</p>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/servers/${server.id}`}>View</Link>
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks and shortcuts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full justify-start" asChild>
              <a
                href="https://chat.openai.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                Test in ChatGPT
              </a>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/servers/demo-server">
                <Server className="mr-2 h-4 w-4" />
                Configure Server
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/tools">
                <Wrench className="mr-2 h-4 w-4" />
                Manage Tools
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/ui-components">
                <Palette className="mr-2 h-4 w-4" />
                Edit UI Components
              </Link>
            </Button>
            <Separator className="my-3" />
            <Button variant="outline" className="w-full justify-start" asChild>
              <a
                href="https://modelcontextprotocol.io/docs"
                target="_blank"
                rel="noopener noreferrer"
              >
                <FileText className="mr-2 h-4 w-4" />
                View Documentation
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest events from your MCP servers</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activity.map((entry) => (
              <div key={entry.id} className="flex items-start gap-4">
                <div className="mt-1">{getActivityIcon(entry.type)}</div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm">{entry.message}</p>
                  <div className="flex items-center gap-2">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">
                      {formatTimeAgo(entry.timestamp)}
                    </span>
                    {typeof entry.metadata?.toolId === "string" ? (
                      <Badge variant="secondary" className="text-xs">
                        {entry.metadata.toolId}
                      </Badge>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
