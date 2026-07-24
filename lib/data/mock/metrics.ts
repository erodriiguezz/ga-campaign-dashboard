import type {
  DataSourceId,
  DateRangeKey,
  MetricPoint,
  MetricSeries,
} from "@/lib/types";

const RANGE_DAYS: Record<DateRangeKey, number> = {
  "7d": 7,
  "28d": 28,
  "90d": 90,
};

function seedFrom(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h || 1;
}

function mulberry32(seed: number) {
  return function next() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildPoints(
  days: number,
  base: number,
  volatility: number,
  trend: number,
  rng: () => number,
): MetricPoint[] {
  const points: MetricPoint[] = [];
  const end = new Date("2026-07-23T12:00:00Z");

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(end);
    d.setUTCDate(end.getUTCDate() - i);
    const progress = (days - 1 - i) / Math.max(days - 1, 1);
    const value = Math.max(
      0,
      base * (1 + trend * progress) + (rng() - 0.5) * volatility,
    );
    points.push({
      date: d.toISOString().slice(0, 10),
      value: Math.round(value * 100) / 100,
    });
  }
  return points;
}

function deltaFromPoints(points: MetricPoint[]): number {
  if (points.length < 2) return 0;
  const mid = Math.floor(points.length / 2);
  const first = points.slice(0, mid);
  const second = points.slice(mid);
  const avg = (arr: MetricPoint[]) =>
    arr.reduce((s, p) => s + p.value, 0) / arr.length;
  const a = avg(first);
  const b = avg(second);
  if (a === 0) return 0;
  return Math.round(((b - a) / a) * 1000) / 10;
}

type MetricDef = {
  id: string;
  label: string;
  unit: MetricSeries["unit"];
  sourceId: DataSourceId;
  base: number;
  volatility: number;
  trend: number;
};

const PROPERTY_METRICS: Record<string, MetricDef[]> = {
  "northwind-retail": [
    {
      id: "sessions",
      label: "Sessions",
      unit: "count",
      sourceId: "ga4",
      base: 4200,
      volatility: 800,
      trend: 0.12,
    },
    {
      id: "conversion_rate",
      label: "Conversion rate",
      unit: "percent",
      sourceId: "ga4",
      base: 2.4,
      volatility: 0.4,
      trend: 0.08,
    },
    {
      id: "revenue",
      label: "Revenue",
      unit: "currency",
      sourceId: "ga4",
      base: 18500,
      volatility: 3200,
      trend: 0.15,
    },
    {
      id: "rage_clicks",
      label: "Rage clicks",
      unit: "count",
      sourceId: "clarity",
      base: 120,
      volatility: 40,
      trend: -0.18,
    },
    {
      id: "scroll_depth",
      label: "Avg scroll depth",
      unit: "percent",
      sourceId: "clarity",
      base: 58,
      volatility: 8,
      trend: 0.05,
    },
    {
      id: "organic_clicks",
      label: "Organic clicks",
      unit: "count",
      sourceId: "search_console",
      base: 2100,
      volatility: 350,
      trend: 0.1,
    },
  ],
  "harbor-clinic": [
    {
      id: "sessions",
      label: "Sessions",
      unit: "count",
      sourceId: "ga4",
      base: 1800,
      volatility: 400,
      trend: -0.05,
    },
    {
      id: "conversion_rate",
      label: "Lead form rate",
      unit: "percent",
      sourceId: "ga4",
      base: 4.1,
      volatility: 0.9,
      trend: -0.22,
    },
    {
      id: "revenue",
      label: "Booked value",
      unit: "currency",
      sourceId: "manual",
      base: 9200,
      volatility: 1800,
      trend: -0.08,
    },
    {
      id: "rage_clicks",
      label: "Rage clicks",
      unit: "count",
      sourceId: "clarity",
      base: 210,
      volatility: 50,
      trend: 0.25,
    },
    {
      id: "scroll_depth",
      label: "Avg scroll depth",
      unit: "percent",
      sourceId: "clarity",
      base: 44,
      volatility: 7,
      trend: -0.04,
    },
  ],
  "lumen-saas": [
    {
      id: "sessions",
      label: "Sessions",
      unit: "count",
      sourceId: "ga4",
      base: 5600,
      volatility: 900,
      trend: 0.02,
    },
    {
      id: "conversion_rate",
      label: "Trial start rate",
      unit: "percent",
      sourceId: "ga4",
      base: 3.2,
      volatility: 0.5,
      trend: -0.15,
    },
    {
      id: "revenue",
      label: "MRR influenced",
      unit: "currency",
      sourceId: "ga4",
      base: 24000,
      volatility: 4000,
      trend: -0.1,
    },
    {
      id: "rage_clicks",
      label: "Rage clicks",
      unit: "count",
      sourceId: "clarity",
      base: 340,
      volatility: 70,
      trend: 0.35,
    },
    {
      id: "scroll_depth",
      label: "Avg scroll depth",
      unit: "percent",
      sourceId: "clarity",
      base: 51,
      volatility: 6,
      trend: -0.06,
    },
  ],
  "cedar-homes": [
    {
      id: "sessions",
      label: "Sessions",
      unit: "count",
      sourceId: "ga4",
      base: 2400,
      volatility: 500,
      trend: 0.06,
    },
    {
      id: "conversion_rate",
      label: "Tour request rate",
      unit: "percent",
      sourceId: "ga4",
      base: 1.8,
      volatility: 0.3,
      trend: 0.04,
    },
    {
      id: "revenue",
      label: "Pipeline value",
      unit: "currency",
      sourceId: "ga4",
      base: 64000,
      volatility: 12000,
      trend: 0.09,
    },
    {
      id: "organic_clicks",
      label: "Organic clicks",
      unit: "count",
      sourceId: "search_console",
      base: 1600,
      volatility: 280,
      trend: 0.07,
    },
  ],
};

const DEFAULT_METRICS: MetricDef[] = [
  {
    id: "sessions",
    label: "Sessions",
    unit: "count",
    sourceId: "ga4",
    base: 1200,
    volatility: 220,
    trend: 0.04,
  },
  {
    id: "conversion_rate",
    label: "Conversion rate",
    unit: "percent",
    sourceId: "ga4",
    base: 2.1,
    volatility: 0.35,
    trend: 0.02,
  },
  {
    id: "revenue",
    label: "Revenue",
    unit: "currency",
    sourceId: "ga4",
    base: 8400,
    volatility: 1400,
    trend: 0.05,
  },
  {
    id: "rage_clicks",
    label: "Rage clicks",
    unit: "count",
    sourceId: "clarity",
    base: 90,
    volatility: 25,
    trend: -0.05,
  },
  {
    id: "scroll_depth",
    label: "Avg scroll depth",
    unit: "percent",
    sourceId: "clarity",
    base: 52,
    volatility: 7,
    trend: 0.03,
  },
  {
    id: "organic_clicks",
    label: "Organic clicks",
    unit: "count",
    sourceId: "search_console",
    base: 900,
    volatility: 160,
    trend: 0.06,
  },
  {
    id: "manual_leads",
    label: "Logged leads",
    unit: "count",
    sourceId: "manual",
    base: 40,
    volatility: 10,
    trend: 0.01,
  },
];

function defsForProperty(
  propertyId: string,
  connectedSourceIds?: DataSourceId[],
): MetricDef[] {
  const seeded = PROPERTY_METRICS[propertyId];
  if (seeded) return seeded;
  if (!connectedSourceIds?.length) return DEFAULT_METRICS;
  return DEFAULT_METRICS.filter((d) => connectedSourceIds.includes(d.sourceId));
}

function seriesFromDef(
  propertyId: string,
  def: MetricDef,
  range: DateRangeKey,
): MetricSeries {
  const days = RANGE_DAYS[range];
  const rng = mulberry32(seedFrom(`${propertyId}:${def.id}:${range}`));
  const points = buildPoints(days, def.base, def.volatility, def.trend, rng);
  return {
    id: def.id,
    label: def.label,
    unit: def.unit,
    sourceId: def.sourceId,
    points,
    deltaPercent: deltaFromPoints(points),
  };
}

export function getMockMetricsBySource(
  propertyId: string,
  sourceId: DataSourceId,
  range: DateRangeKey,
  connectedSourceIds?: DataSourceId[],
): MetricSeries[] {
  const defs = defsForProperty(propertyId, connectedSourceIds);
  return defs
    .filter((d) => d.sourceId === sourceId)
    .map((d) => seriesFromDef(propertyId, d, range));
}

export function getAllMockMetrics(
  propertyId: string,
  range: DateRangeKey,
  connectedSourceIds?: DataSourceId[],
): MetricSeries[] {
  const defs = defsForProperty(propertyId, connectedSourceIds);
  const bySource = defs.map((d) => seriesFromDef(propertyId, d, range));

  const combineIds = ["sessions", "conversion_rate", "revenue"] as const;
  const combined: MetricSeries[] = [];

  for (const id of combineIds) {
    const match = bySource.find((s) => s.id === id);
    if (!match) continue;
    combined.push({
      ...match,
      sourceId: "combined",
      id: `combined_${id}`,
      label: match.label,
    });
  }

  return [...combined, ...bySource];
}
