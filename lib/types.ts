export type DataSourceId = "ga4" | "clarity" | "manual" | "search_console";

export type PropertyStatus = "healthy" | "attention" | "critical";

export type CampaignOutcome = "worked" | "mixed" | "failed";

export type DateRangeKey = "7d" | "28d" | "90d";

export type MetricViewMode = "combined" | "by_source";

export interface DataSource {
  id: DataSourceId;
  label: string;
  connected: boolean;
  lastSyncedAt: string;
}

export interface Property {
  id: string;
  name: string;
  url: string;
  status: PropertyStatus;
  industry: string;
  sources: DataSource[];
  healthScore: number;
  summary: string;
}

export interface MetricPoint {
  date: string;
  value: number;
}

export interface MetricSeries {
  id: string;
  label: string;
  unit: "count" | "percent" | "currency" | "seconds";
  sourceId: DataSourceId | "combined";
  points: MetricPoint[];
  deltaPercent: number;
}

export interface Insight {
  id: string;
  propertyId: string;
  title: string;
  hypothesis: string;
  confidence: number;
  linkedMetricId: string;
  severity: "low" | "medium" | "high";
  suggestedAction: string;
}

export interface CroOpportunity {
  id: string;
  propertyId: string;
  page: string;
  issue: string;
  recommendation: string;
  expectedImpact: "low" | "medium" | "high";
  effort: "low" | "medium" | "high";
  rank: number;
}

export interface Campaign {
  id: string;
  propertyId: string;
  name: string;
  channel: string;
  startedAt: string;
  endedAt: string;
  spend: number;
  outcome: CampaignOutcome;
  notes: string;
  liftPercent: number;
}
