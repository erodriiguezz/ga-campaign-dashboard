"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const HOME_LINKS = [
  { href: "/", label: "Home", match: (path: string) => path === "/" },
  {
    href: "/properties/new",
    label: "Create property",
    match: (path: string) => path === "/properties/new",
  },
];

const PROPERTY_LINKS = [
  { href: "#overview", label: "Overview" },
  { href: "#sources", label: "Sources" },
  { href: "#insights", label: "Insights" },
  { href: "#cro", label: "CRO" },
  { href: "#campaigns", label: "Campaigns" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const propertyMatch = pathname.match(/^\/properties\/([^/]+)/);
  const propertyId =
    propertyMatch?.[1] && propertyMatch[1] !== "new"
      ? propertyMatch[1]
      : undefined;

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-56 shrink-0 flex-col border-r border-border bg-sidebar">
        <div className="border-b border-border px-4 py-4">
          <Link href="/" className="block">
            <p className="text-sm font-semibold tracking-tight text-foreground">
              Campaign Hub
            </p>
            <p className="mt-0.5 text-xs text-muted">Reports</p>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-3">
          <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
            Portfolio
          </p>
          <ul className="space-y-0.5">
            {HOME_LINKS.map((link) => {
              const active = link.match(pathname);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`block rounded-md px-2 py-1.5 text-sm ${
                      active
                        ? "bg-accent-soft font-medium text-accent-strong"
                        : "text-foreground hover:bg-sidebar-hover"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {propertyId && (
            <>
              <p className="mt-5 px-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                This property
              </p>
              <ul className="space-y-0.5">
                {PROPERTY_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="block rounded-md px-2 py-1.5 text-sm text-foreground hover:bg-sidebar-hover"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </nav>

        <div className="border-t border-border px-4 py-3 text-xs text-muted">
          Mock data · connectors stubbed
        </div>
      </aside>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
