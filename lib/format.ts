import type {
  CampaignOutcome,
  PropertyStatus,
} from "@/lib/types";

export function formatMetricValue(
  value: number,
  unit: "count" | "percent" | "currency" | "seconds",
): string {
  if (unit === "currency") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value);
  }
  if (unit === "percent") {
    return `${value.toFixed(1)}%`;
  }
  if (unit === "seconds") {
    return `${value.toFixed(1)}s`;
  }
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDelta(delta: number): string {
  const sign = delta > 0 ? "+" : "";
  return `${sign}${delta.toFixed(1)}%`;
}

export function statusLabel(status: PropertyStatus): string {
  if (status === "healthy") return "Healthy";
  if (status === "attention") return "Needs attention";
  return "Critical";
}

export function outcomeLabel(outcome: CampaignOutcome): string {
  if (outcome === "worked") return "Worked";
  if (outcome === "mixed") return "Mixed";
  return "Failed";
}

export function sourceLabel(id: string): string {
  const map: Record<string, string> = {
    ga4: "GA4",
    clarity: "Clarity",
    search_console: "Search Console",
    manual: "Manual",
    combined: "Combined",
  };
  return map[id] ?? id;
}
