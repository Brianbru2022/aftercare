import { ReactNode } from "react";
import { SidebarNav } from "@/components/layout/sidebar-nav";

export async function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <SidebarNav />
      <main className="p-5 md:p-6">
        <div className="mx-auto max-w-[1500px]">{children}</div>
      </main>
    </div>
  );
}
