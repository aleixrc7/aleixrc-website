"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/shared/types/nav";
import { useI18n } from "@/shared/lib/i18n/I18nProvider";

interface SidebarProps {
  items: readonly NavItem[];
}

function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

export function Sidebar({ items }: SidebarProps) {
  const pathname = usePathname();
  const { t } = useI18n();

  return (
    <aside className="app-shell__sidebar p-3 d-flex flex-row flex-md-column align-items-center align-items-md-stretch gap-2">
      <div className="px-2 py-md-3 mb-md-2">
        <span className="app-brand">aleixrc</span>
      </div>
      <nav aria-label={t("nav.label")} className="overflow-x-auto">
        <ul className="list-unstyled d-flex flex-row flex-md-column gap-1 m-0">
          {items.map((item) => {
            const isActive = isActivePath(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`sidebar-link ${isActive ? "sidebar-link--active" : ""}`}
                  aria-current={isActive ? "page" : undefined}
                >
                  {t(item.labelKey)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
