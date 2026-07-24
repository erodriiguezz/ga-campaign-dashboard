import type { DataSource, DataSourceId } from "@/lib/types";

export const SOURCE_CATALOG: Array<{
  id: DataSourceId;
  label: string;
  description: string;
}> = [
  {
    id: "ga4",
    label: "Google Analytics 4",
    description: "Traffic, conversions, and revenue events.",
  },
  {
    id: "clarity",
    label: "Microsoft Clarity",
    description: "Session replays, rage clicks, and scroll depth.",
  },
  {
    id: "search_console",
    label: "Search Console",
    description: "Organic clicks, impressions, and query coverage.",
  },
  {
    id: "manual",
    label: "Manual ingest",
    description: "CSV / spreadsheet metrics pushed into the hub.",
  },
];

export function sourceMeta(id: DataSourceId) {
  return SOURCE_CATALOG.find((s) => s.id === id);
}

export function makeDataSource(
  id: DataSourceId,
  connected = true,
): DataSource {
  const meta = sourceMeta(id);
  return {
    id,
    label: meta?.label ?? id,
    connected,
    lastSyncedAt: connected ? new Date().toISOString() : "1970-01-01T00:00:00Z",
  };
}
