"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useState, useTransition } from "react";
import { AddSourcePanel } from "@/components/AddSourcePanel";
import { SourceChips } from "@/components/SourceChips";
import { StatusBadge } from "@/components/StatusBadge";
import { getMetrics } from "@/lib/data/repository";
import { useProperties, useProperty } from "@/lib/data/use-properties";
import {
  formatDelta,
  formatMetricValue,
  outcomeLabel,
  sourceLabel,
} from "@/lib/format";
import type {
  Campaign,
  CroOpportunity,
  DateRangeKey,
  Insight,
  MetricSeries,
  MetricViewMode,
  Property,
} from "@/lib/types";

const RANGES: Array<{ value: DateRangeKey; label: string }> = [
  { value: "7d", label: "Last 7 days" },
  { value: "28d", label: "Last 28 days" },
  { value: "90d", label: "Last 90 days" },
];

function AreaChart({ series }: { series: MetricSeries | undefined }) {
  const gradId = useId().replace(/:/g, "");

  if (!series || series.points.length < 2) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-muted">
        No chart data
      </div>
    );
  }

  const values = series.points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const w = 640;
  const h = 220;
  const padY = 16;

  const coords = series.points.map((p, i) => {
    const x = (i / (series.points.length - 1)) * w;
    const y = padY + (1 - (p.value - min) / span) * (h - padY * 2);
    return { x, y };
  });

  const line = coords
    .map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");
  const area = `${line} L${w} ${h} L0 ${h} Z`;

  return (
    <div className="w-full pb-3">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        preserveAspectRatio="none"
        className="block h-56 w-full"
        role="img"
      >
        <title>{`${series.label} over time`}</title>
        <defs>
          <linearGradient id={`area-${gradId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((t) => (
          <line
            key={t}
            x1={0}
            x2={w}
            y1={padY + t * (h - padY * 2)}
            y2={padY + t * (h - padY * 2)}
            stroke="var(--border)"
            strokeWidth={1}
            strokeDasharray="4 6"
          />
        ))}
        <path d={area} fill={`url(#area-${gradId})`} />
        <path
          d={line}
          className="chart-line"
          fill="none"
          stroke="var(--accent)"
          strokeWidth={2.4}
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="flex justify-between px-4 pt-1 font-mono text-[11px] text-muted">
        <span>{series.points[0]?.date}</span>
        <span>{series.points[series.points.length - 1]?.date}</span>
      </div>
    </div>
  );
}

function Scorecards({
  series,
  mode,
  selectedId,
  onSelect,
}: {
  series: MetricSeries[];
  mode: MetricViewMode;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const cards = useMemo(() => {
    if (mode === "combined") {
      return series.filter((s) => s.sourceId === "combined");
    }
    return series.filter((s) => s.sourceId !== "combined");
  }, [series, mode]);

  return (
    <div className="report-panel grid grid-cols-1 divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      {cards.map((metric) => {
        const latest = metric.points[metric.points.length - 1]?.value ?? 0;
        const positive = metric.deltaPercent >= 0;
        const key = `${metric.sourceId}:${metric.id}`;
        const active = selectedId === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onSelect(key)}
            className={`px-4 py-4 text-left transition ${
              active ? "scorecard-active" : "hover:bg-row-hover"
            }`}
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              {metric.label}
              {mode === "by_source"
                ? ` · ${sourceLabel(metric.sourceId)}`
                : ""}
            </p>
            <p className="metric-value mt-1.5 text-2xl text-foreground">
              {formatMetricValue(latest, metric.unit)}
            </p>
            <p
              className={`mt-1 font-mono text-xs font-medium ${
                positive ? "text-success" : "text-danger"
              }`}
            >
              {formatDelta(metric.deltaPercent)}
            </p>
          </button>
        );
      })}
    </div>
  );
}

export function PropertyDashboard({
  propertyId,
  seedProperty,
  initialMetrics,
  insights,
  cro,
  campaigns,
}: {
  propertyId: string;
  seedProperty: Property | null;
  initialMetrics: MetricSeries[];
  insights: Insight[];
  cro: CroOpportunity[];
  campaigns: Campaign[];
}) {
  const router = useRouter();
  const storeProperty = useProperty(propertyId);
  const allProperties = useProperties();
  const property = storeProperty ?? seedProperty;

  const [mounted, setMounted] = useState(false);
  const [range, setRange] = useState<DateRangeKey>("28d");
  const [mode, setMode] = useState<MetricViewMode>("combined");
  const [metrics, setMetrics] = useState(initialMetrics);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setMounted(true);
  }, []);

  const sourceKey = property?.sources
    .map((s) => `${s.id}:${s.connected ? "1" : "0"}`)
    .join("|");

  const visibleCards = useMemo(() => {
    if (mode === "combined") {
      return metrics.filter((s) => s.sourceId === "combined");
    }
    return metrics.filter((s) => s.sourceId !== "combined");
  }, [metrics, mode]);

  const activeKey =
    selectedKey &&
    visibleCards.some((m) => `${m.sourceId}:${m.id}` === selectedKey)
      ? selectedKey
      : visibleCards[0]
        ? `${visibleCards[0].sourceId}:${visibleCards[0].id}`
        : null;

  const chartSeries = visibleCards.find(
    (m) => `${m.sourceId}:${m.id}` === activeKey,
  );

  useEffect(() => {
    if (!property) return;
    let cancelled = false;
    const connected = property.sources
      .filter((s) => s.connected)
      .map((s) => s.id);
    startTransition(() => {
      void getMetrics(property.id, range, connected).then((next) => {
        if (!cancelled) {
          setMetrics(next);
          setSelectedKey(null);
        }
      });
    });
    return () => {
      cancelled = true;
    };
  }, [property, range, sourceKey]);

  if (!property) {
    if (!mounted) {
      return (
        <div className="px-6 py-16 text-sm text-muted lg:px-8">
          Loading property…
        </div>
      );
    }
    return (
      <div className="px-6 py-16 text-center lg:px-8">
        <h1 className="text-2xl font-normal">Property not found</h1>
        <p className="mt-2 text-sm text-muted">
          This property is not in the current session store.
        </p>
        <Link
          href="/"
          className="mt-4 inline-block text-sm font-medium text-accent hover:underline"
        >
          Back to properties
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-up px-6 py-6 lg:px-8">
      <div className="mb-1 flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
        <Link href="/" className="text-accent hover:underline">
          Home
        </Link>
        <span>/</span>
        <span>Reports</span>
      </div>

      <div className="mt-2 flex flex-col gap-4 border-b border-border pb-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">
              {property.name}
            </h1>
            <StatusBadge status={property.status} />
          </div>
          <p className="mt-1 text-sm text-muted">
            <span className="font-mono text-xs">
              {property.url.replace(/^https?:\/\//, "")}
            </span>
            {" · "}
            {property.industry} · Health{" "}
            <span className="metric-value text-accent-strong">
              {property.healthScore}
            </span>
          </p>
          <div className="mt-2">
            <SourceChips sources={property.sources} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-sm">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              Property
            </span>
            <select
              className="field-control px-2 py-1.5 text-sm"
              value={property.id}
              onChange={(e) => router.push(`/properties/${e.target.value}`)}
            >
              {allProperties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              Date range
            </span>
            <select
              className="field-control px-2 py-1.5 text-sm"
              value={range}
              onChange={(e) => setRange(e.target.value as DateRangeKey)}
            >
              {RANGES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <section id="sources" className="mt-5 scroll-mt-6">
        <AddSourcePanel property={property} />
      </section>

      <section id="overview" className="mt-5 scroll-mt-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Overview</h2>
            <p className="text-sm text-muted">
              Combined performance across connected sources
              {isPending ? " · updating…" : ""}
            </p>
          </div>
          <div className="inline-flex rounded border border-border bg-surface p-0.5 text-sm">
            {(
              [
                { value: "combined", label: "Combined" },
                { value: "by_source", label: "By source" },
              ] as const
            ).map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => {
                  setMode(item.value);
                  setSelectedKey(null);
                }}
                className={`rounded px-3 py-1 transition ${
                  mode === item.value
                    ? "bg-accent-soft font-medium text-accent-strong"
                    : "text-muted hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <Scorecards
          series={metrics}
          mode={mode}
          selectedId={activeKey}
          onSelect={setSelectedKey}
        />

        <div className="report-panel mt-4 overflow-hidden">
          <div className="report-panel-header flex items-start justify-between gap-3">
            <div>
              <h3 className="report-panel-title">
                {chartSeries?.label ?? "Metric"} over time
              </h3>
              <p className="report-panel-desc">
                Select a scorecard above to change the chart series.
              </p>
            </div>
            <span className="mt-1 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              <span className="live-dot" aria-hidden />
              Live series
            </span>
          </div>
          <AreaChart series={chartSeries} />
        </div>
      </section>

      <section id="insights" className="mt-6 scroll-mt-6">
        <div className="report-panel overflow-hidden">
          <div className="report-panel-header">
            <h2 className="report-panel-title">Insights</h2>
            <p className="report-panel-desc">
              AI suggestions grounded in combined property signals
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="table-head text-xs font-semibold">
                <tr>
                  <th className="px-4 py-2.5">Insight</th>
                  <th className="px-4 py-2.5">Severity</th>
                  <th className="px-4 py-2.5">Confidence</th>
                  <th className="px-4 py-2.5">Suggested action</th>
                </tr>
              </thead>
              <tbody>
                {insights.map((insight) => (
                  <tr
                    key={insight.id}
                    className="border-t border-border align-top hover:bg-row-hover"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium">{insight.title}</p>
                      <p className="mt-1 max-w-md text-xs leading-relaxed text-muted">
                        {insight.hypothesis}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs uppercase tracking-wide text-muted">
                      {insight.severity}
                    </td>
                    <td className="metric-value px-4 py-3 text-accent-strong">
                      {Math.round(insight.confidence * 100)}%
                    </td>
                    <td className="px-4 py-3 max-w-xs text-muted">
                      {insight.suggestedAction}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="cro" className="mt-6 scroll-mt-6">
        <div className="report-panel overflow-hidden">
          <div className="report-panel-header">
            <h2 className="report-panel-title">Site analysis / CRO</h2>
            <p className="report-panel-desc">
              Ranked modification opportunities for this property
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="table-head text-xs font-semibold">
                <tr>
                  <th className="px-4 py-2.5">#</th>
                  <th className="px-4 py-2.5">Page</th>
                  <th className="px-4 py-2.5">Issue</th>
                  <th className="px-4 py-2.5">Recommendation</th>
                  <th className="px-4 py-2.5">Impact</th>
                  <th className="px-4 py-2.5">Effort</th>
                </tr>
              </thead>
              <tbody>
                {cro.map((item) => (
                  <tr
                    key={item.id}
                    className="border-t border-border align-top hover:bg-row-hover"
                  >
                    <td className="metric-value px-4 py-3 text-muted">
                      {item.rank}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-accent-strong">
                      {item.page}
                    </td>
                    <td className="px-4 py-3 max-w-xs">{item.issue}</td>
                    <td className="px-4 py-3 max-w-xs text-muted">
                      {item.recommendation}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs uppercase tracking-wide">
                      {item.expectedImpact}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs uppercase tracking-wide text-muted">
                      {item.effort}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="campaigns" className="mt-6 scroll-mt-6 pb-8">
        <div className="report-panel overflow-hidden">
          <div className="report-panel-header">
            <h2 className="report-panel-title">Campaign history</h2>
            <p className="report-panel-desc">
              Historical campaigns and outcomes for this property
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="table-head text-xs font-semibold">
                <tr>
                  <th className="px-4 py-2.5">Campaign</th>
                  <th className="px-4 py-2.5">Channel</th>
                  <th className="px-4 py-2.5">Dates</th>
                  <th className="px-4 py-2.5">Spend</th>
                  <th className="px-4 py-2.5">Lift</th>
                  <th className="px-4 py-2.5">Outcome</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((campaign) => (
                  <tr
                    key={campaign.id}
                    className="border-t border-border align-top hover:bg-row-hover"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium">{campaign.name}</p>
                      <p className="mt-1 max-w-xs text-xs text-muted">
                        {campaign.notes}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-muted">{campaign.channel}</td>
                    <td className="metric-value px-4 py-3 text-xs text-muted">
                      {campaign.startedAt} – {campaign.endedAt}
                    </td>
                    <td className="metric-value px-4 py-3">
                      {formatMetricValue(campaign.spend, "currency")}
                    </td>
                    <td
                      className={`metric-value px-4 py-3 font-medium ${
                        campaign.liftPercent >= 0
                          ? "text-success"
                          : "text-danger"
                      }`}
                    >
                      {formatDelta(campaign.liftPercent)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded border px-1.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wide ${
                          campaign.outcome === "worked"
                            ? "border-success/35 bg-success/10 text-success"
                            : campaign.outcome === "mixed"
                              ? "border-warning/35 bg-warning/10 text-warning"
                              : "border-danger/35 bg-danger/10 text-danger"
                        }`}
                      >
                        {outcomeLabel(campaign.outcome)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
