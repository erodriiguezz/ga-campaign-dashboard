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
      <aside className="sticky top-0 flex h-screen w-56 shrink-0 flex-col border-r border-border bg-sidebar/95 backdrop-blur-md">
        <div className="border-b border-border px-4 py-4">
          <Link href="/" className="block">
            <div className="flex items-center gap-2">
              <span className="live-dot" aria-hidden />
              <p className="text-sm font-semibold tracking-tight text-foreground">
                Campaign Hub
              </p>
            </div>
            <p className="mt-1 pl-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              Signal reports
            </p>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-3">
          <p className="px-2 pb-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
            Portfolio
          </p>
          <ul className="space-y-0.5">
            {HOME_LINKS.map((link) => {
              const active = link.match(pathname);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`block rounded-md px-2 py-1.5 text-sm transition ${
                      active
                        ? "bg-accent-soft font-medium text-accent-strong shadow-[inset_2px_0_0_var(--accent)]"
                        : "text-foreground/90 hover:bg-sidebar-hover hover:text-foreground"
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
              <p className="mt-5 px-2 pb-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
                This property
              </p>
              <ul className="space-y-0.5">
                {PROPERTY_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="block rounded-md px-2 py-1.5 text-sm text-foreground/90 transition hover:bg-sidebar-hover hover:text-foreground"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </nav>

        <div className="border-t border-border px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          Mock · connectors stubbed
        </div>
      </aside>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
