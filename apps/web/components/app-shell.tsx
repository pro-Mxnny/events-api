import type { ReactNode } from "react";
import { Sidebar } from "@/components/sidebar";

export function AppShell({
  active,
  children
}: {
  active: "discover" | "organiser" | "settings" | "saved";
  children: ReactNode;
}) {
  return (
    <div className="app-layout">
      <Sidebar active={active} />
      <main className="main-panel">{children}</main>
    </div>
  );
}
