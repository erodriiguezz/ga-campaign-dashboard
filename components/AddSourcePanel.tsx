"use client";

import { useMemo, useState } from "react";
import { addSourceToProperty } from "@/lib/data/store";
import { SOURCE_CATALOG } from "@/lib/sources";
import type { DataSourceId, Property } from "@/lib/types";

export function AddSourcePanel({
  property,
  onAdded,
}: {
  property: Property;
  onAdded?: (next: Property) => void;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<DataSourceId | "">("");
  const [error, setError] = useState<string | null>(null);

  const available = useMemo(() => {
    return SOURCE_CATALOG.filter((source) => {
      const existing = property.sources.find((s) => s.id === source.id);
      return !existing || !existing.connected;
    });
  }, [property.sources]);

  function handleAdd() {
    if (!selected) {
      setError("Choose a source to connect.");
      return;
    }
    const next = addSourceToProperty(property.id, selected);
    if (!next) {
      setError("Could not update this property.");
      return;
    }
    setError(null);
    setSelected("");
    setOpen(false);
    onAdded?.(next);
  }

  return (
    <div className="report-panel mt-3 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div>
          <h3 className="report-panel-title">Data sources</h3>
          <p className="report-panel-desc">
            Connect another connector to this property report.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="rounded bg-accent px-3 py-1.5 text-sm font-medium text-white hover:bg-accent-strong"
        >
          {open ? "Close" : "Add source"}
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-panel-chrome px-4 py-4">
          {available.length === 0 ? (
            <p className="text-sm text-muted">
              All available sources are already connected.
            </p>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <label className="block min-w-0 flex-1">
                <span className="mb-1 block text-sm font-medium">Source</span>
                <select
                  value={selected}
                  onChange={(e) =>
                    setSelected(e.target.value as DataSourceId | "")
                  }
                  className="w-full rounded border border-border bg-surface-elevated px-3 py-2 text-sm outline-none focus:border-accent"
                >
                  <option value="">Select a source…</option>
                  {available.map((source) => {
                    const existing = property.sources.find(
                      (s) => s.id === source.id,
                    );
                    return (
                      <option key={source.id} value={source.id}>
                        {source.label}
                        {existing && !existing.connected
                          ? " (reconnect)"
                          : ""}
                      </option>
                    );
                  })}
                </select>
              </label>
              <button
                type="button"
                onClick={handleAdd}
                className="rounded border border-border bg-surface-elevated px-3 py-2 text-sm font-medium hover:bg-row-hover"
              >
                Connect source
              </button>
            </div>
          )}
          {error && <p className="mt-2 text-sm text-danger">{error}</p>}
        </div>
      )}
    </div>
  );
}
