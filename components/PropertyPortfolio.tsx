"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { SourceChips } from "@/components/SourceChips";
import { StatusBadge } from "@/components/StatusBadge";
import { useProperties } from "@/lib/data/use-properties";
import type { PropertyStatus } from "@/lib/types";

const STATUS_FILTERS: Array<{ value: PropertyStatus | "all"; label: string }> =
  [
    { value: "all", label: "All" },
    { value: "healthy", label: "Healthy" },
    { value: "attention", label: "Needs attention" },
    { value: "critical", label: "Critical" },
  ];

export function PropertyPortfolio() {
  const router = useRouter();
  const properties = useProperties();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<PropertyStatus | "all">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return properties.filter((p) => {
      const matchesStatus = status === "all" || p.status === status;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.url.toLowerCase().includes(q) ||
        p.industry.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [properties, query, status]);

  return (
    <div className="animate-fade-up px-6 py-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-normal tracking-tight text-foreground">
            Properties
          </h1>
          <p className="mt-1 text-sm text-muted">
            Select a property to open its combined report.
          </p>
        </div>
        <Link
          href="/properties/new"
          className="rounded bg-accent px-3 py-1.5 text-sm font-medium text-white hover:bg-accent-strong"
        >
          Create property
        </Link>
      </div>

      <div className="report-panel mb-4 flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="block w-full max-w-sm">
          <span className="sr-only">Search properties</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search properties"
            className="w-full rounded border border-border bg-surface px-3 py-1.5 text-sm outline-none focus:border-accent focus:ring-1 focus:ring-accent"
          />
        </label>
        <div className="flex flex-wrap gap-1">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setStatus(filter.value)}
              className={`rounded px-2.5 py-1 text-sm ${
                status === filter.value
                  ? "bg-accent-soft font-medium text-accent-strong"
                  : "text-muted hover:bg-sidebar-hover hover:text-foreground"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="report-panel overflow-hidden">
        <div className="report-panel-header">
          <h2 className="report-panel-title">Property list</h2>
          <p className="report-panel-desc">
            {filtered.length} of {properties.length} properties
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="table-head text-xs font-semibold">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Property</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
                <th className="px-4 py-2.5 font-semibold">Health</th>
                <th className="px-4 py-2.5 font-semibold">Sources</th>
                <th className="px-4 py-2.5 font-semibold">Industry</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((property) => {
                const href = `/properties/${property.id}`;
                return (
                  <tr
                    key={property.id}
                    role="link"
                    tabIndex={0}
                    onClick={() => router.push(href)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        router.push(href);
                      }
                    }}
                    className="cursor-pointer border-t border-border hover:bg-row-hover focus-visible:bg-row-hover focus-visible:outline-none"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-accent">{property.name}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        {property.url.replace(/^https?:\/\//, "")}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={property.status} />
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      {property.healthScore}
                    </td>
                    <td className="px-4 py-3">
                      <SourceChips sources={property.sources} />
                    </td>
                    <td className="px-4 py-3 text-muted">{property.industry}</td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-10 text-center text-sm text-muted"
                  >
                    No properties match this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
