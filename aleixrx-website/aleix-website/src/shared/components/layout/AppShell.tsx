import type { NavItem } from "@/shared/types/nav";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { Footer } from "./Footer";

interface AppShellProps {
  navItems: readonly NavItem[];
  children: React.ReactNode;
}

export function AppShell({ navItems, children }: AppShellProps) {
  return (
    <div className="app-shell">
      <Sidebar items={navItems} />
      <Header />
      <main className="app-shell__main">{children}</main>
      <Footer />
    </div>
  );
}
