import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Toaster } from "@/components/ui/sonner";
import { DemoModeProvider } from "@/lib/demo-mode-context";
import { DemoDataStoreProvider } from "@/lib/demo-data-store";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MCP Platform - Admin Dashboard",
  description: "Configure MCP tools and UI components for ChatGPT",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased`}>
        <DemoModeProvider>
          <DemoDataStoreProvider>
            <SidebarProvider>
              <AppSidebar />
              <SidebarInset>
                {children}
              </SidebarInset>
            </SidebarProvider>
            <Toaster />
          </DemoDataStoreProvider>
        </DemoModeProvider>
      </body>
    </html>
  );
}
