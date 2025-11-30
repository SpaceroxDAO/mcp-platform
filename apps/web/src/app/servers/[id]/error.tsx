"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, ArrowLeft, Server } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ServerDetailError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("Server detail error:", error);
  }, [error]);

  return (
    <main className="flex-1 flex items-center justify-center p-6">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/20">
            <Server className="h-7 w-7 text-red-600 dark:text-red-400" />
          </div>
          <CardTitle className="text-xl">Couldn't Load Server</CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <p className="text-muted-foreground">
            We couldn't load the server configuration. 
            The server may not exist or there might be a connection issue.
          </p>
        </CardContent>
        <CardFooter className="flex justify-center gap-3">
          <Button onClick={reset}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Try Again
          </Button>
          <Button variant="outline" asChild>
            <Link href="/servers">
              <ArrowLeft className="mr-2 h-4 w-4" />
              All Servers
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
