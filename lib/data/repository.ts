import { connectors } from "@/lib/connectors";
import { campaigns } from "@/lib/data/mock/campaigns";
import { croOpportunities } from "@/lib/data/mock/cro";
import { insights } from "@/lib/data/mock/insights";
import { getAllMockMetrics } from "@/lib/data/mock/metrics";
import { properties } from "@/lib/data/mock/properties";
import type {
  Campaign,
  CroOpportunity,
  DataSourceId,
  DateRangeKey,
  Insight,
  MetricSeries,
  Property,
  PropertyStatus,
} from "@/lib/types";

export async function listProperties(filters?: {
  query?: string;
  status?: PropertyStatus | "all";
}): Promise<Property[]> {
  const q = filters?.query?.trim().toLowerCase() ?? "";
  const status = filters?.status ?? "all";

  return properties.filter((p) => {
    const matchesStatus = status === "all" || p.status === status;
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.url.toLowerCase().includes(q) ||
      p.industry.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });
}

export async function getProperty(id: string): Promise<Property | null> {
  return properties.find((p) => p.id === id) ?? null;
}

export async function getMetrics(
  propertyId: string,
  range: DateRangeKey = "28d",
  connectedSourceIds?: DataSourceId[],
): Promise<MetricSeries[]> {
  const property = await getProperty(propertyId);
  const sourceIds =
    connectedSourceIds ??
    property?.sources.filter((s) => s.connected).map((s) => s.id);

  if (property) {
    await Promise.all(
      property.sources
        .filter((s) => s.connected)
        .map(async (s) => {
          const connector = connectors.find((c) => c.id === s.id);
          if (connector) await connector.fetchMetrics(propertyId, range);
        }),
    );
  }

  return getAllMockMetrics(propertyId, range, sourceIds);
}

export async function getInsights(propertyId: string): Promise<Insight[]> {
  return insights.filter((i) => i.propertyId === propertyId);
}

export async function getCroOpportunities(
  propertyId: string,
): Promise<CroOpportunity[]> {
  return croOpportunities
    .filter((c) => c.propertyId === propertyId)
    .sort((a, b) => a.rank - b.rank);
}

export async function getCampaigns(propertyId: string): Promise<Campaign[]> {
  return campaigns
    .filter((c) => c.propertyId === propertyId)
    .sort((a, b) => (a.startedAt < b.startedAt ? 1 : -1));
}
