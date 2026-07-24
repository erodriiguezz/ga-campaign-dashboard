"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { createProperty } from "@/lib/data/store";
import { SOURCE_CATALOG } from "@/lib/sources";
import type { DataSourceId, PropertyStatus } from "@/lib/types";

const STEPS = [
  { id: 1, label: "Basics" },
  { id: 2, label: "Health" },
  { id: 3, label: "Sources" },
  { id: 4, label: "Review" },
] as const;

const STATUS_OPTIONS: PropertyStatus[] = ["healthy", "attention", "critical"];

function normalizeUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function CreatePropertyWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [industry, setIndustry] = useState("");
  const [status, setStatus] = useState<PropertyStatus>("healthy");
  const [healthScore, setHealthScore] = useState(70);
  const [summary, setSummary] = useState("");
  const [sourceIds, setSourceIds] = useState<DataSourceId[]>(["ga4"]);

  const selectedSources = useMemo(
    () => SOURCE_CATALOG.filter((s) => sourceIds.includes(s.id)),
    [sourceIds],
  );

  function toggleSource(id: DataSourceId) {
    setSourceIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  function validateStep(current: number): string | null {
    if (current === 1) {
      if (!name.trim()) return "Property name is required.";
      if (!url.trim()) return "Property URL is required.";
      if (!industry.trim()) return "Industry is required.";
    }
    if (current === 2) {
      if (healthScore < 0 || healthScore > 100) {
        return "Health score must be between 0 and 100.";
      }
      if (!summary.trim()) return "Add a short summary for the briefing.";
    }
    if (current === 3 && sourceIds.length === 0) {
      return "Select at least one data source.";
    }
    return null;
  }

  function goNext() {
    const message = validateStep(step);
    if (message) {
      setError(message);
      return;
    }
    setError(null);
    setStep((s) => Math.min(4, s + 1));
  }

  function goBack() {
    setError(null);
    setStep((s) => Math.max(1, s - 1));
  }

  function handleCreate() {
    const message = validateStep(3) ?? validateStep(1) ?? validateStep(2);
    if (message) {
      setError(message);
      return;
    }

    const property = createProperty({
      name,
      url: normalizeUrl(url),
      industry,
      status,
      healthScore,
      summary,
      sourceIds,
    });
    router.push(`/properties/${property.id}`);
  }

  return (
    <div className="animate-fade-up px-6 py-6 lg:px-8">
      <div className="mb-1 flex flex-wrap items-center gap-2 text-sm text-muted">
        <Link href="/" className="text-accent hover:underline">
          Home
        </Link>
        <span>/</span>
        <span>Create property</span>
      </div>

      <div className="mt-2 mb-5">
        <h1 className="text-2xl font-normal tracking-tight">Create property</h1>
        <p className="mt-1 text-sm text-muted">
          Multi-step setup for a new property in the hub.
        </p>
      </div>

      <ol className="report-panel mb-4 grid grid-cols-2 gap-0 sm:grid-cols-4">
        {STEPS.map((item, index) => {
          const active = step === item.id;
          const done = step > item.id;
          return (
            <li
              key={item.id}
              className={`border-border px-4 py-3 text-sm ${
                index > 0 ? "border-t sm:border-t-0 sm:border-l" : ""
              } ${active ? "bg-accent-soft" : done ? "bg-panel-chrome" : ""}`}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                Step {item.id}
              </p>
              <p
                className={`mt-0.5 font-medium ${
                  active ? "text-accent-strong" : "text-foreground"
                }`}
              >
                {item.label}
              </p>
            </li>
          );
        })}
      </ol>

      <div className="report-panel overflow-hidden">
        <div className="report-panel-header">
          <h2 className="report-panel-title">
            {STEPS.find((s) => s.id === step)?.label}
          </h2>
          <p className="report-panel-desc">
            {step === 1 && "Identify the property and where it lives."}
            {step === 2 && "Set current health and a one-line narrative."}
            {step === 3 && "Choose which connectors to attach now."}
            {step === 4 && "Confirm details before creating the property."}
          </p>
        </div>

        <div className="space-y-4 px-4 py-5">
          {step === 1 && (
            <>
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full max-w-lg rounded border border-border bg-surface-elevated px-3 py-2 text-sm outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                  placeholder="Acme Store"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium">URL</span>
                <input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full max-w-lg rounded border border-border bg-surface-elevated px-3 py-2 text-sm outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                  placeholder="shop.acme.example"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Industry</span>
                <input
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full max-w-lg rounded border border-border bg-surface-elevated px-3 py-2 text-sm outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                  placeholder="E-commerce"
                />
              </label>
            </>
          )}

          {step === 2 && (
            <>
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Status</span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as PropertyStatus)}
                  className="w-full max-w-xs rounded border border-border bg-surface-elevated px-3 py-2 text-sm outline-none focus:border-accent"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium">
                  Health score ({healthScore})
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={healthScore}
                  onChange={(e) => setHealthScore(Number(e.target.value))}
                  className="w-full max-w-lg"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Summary</span>
                <textarea
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  rows={3}
                  className="w-full max-w-xl rounded border border-border bg-surface-elevated px-3 py-2 text-sm outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                  placeholder="What’s true about this property right now?"
                />
              </label>
            </>
          )}

          {step === 3 && (
            <ul className="grid gap-3 sm:grid-cols-2">
              {SOURCE_CATALOG.map((source) => {
                const checked = sourceIds.includes(source.id);
                return (
                  <li key={source.id}>
                    <label
                      className={`flex h-full cursor-pointer gap-3 rounded border px-3 py-3 ${
                        checked
                          ? "border-accent bg-accent-soft"
                          : "border-border bg-surface-elevated hover:bg-row-hover"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSource(source.id)}
                        className="mt-1"
                      />
                      <span>
                        <span className="block text-sm font-medium">
                          {source.label}
                        </span>
                        <span className="mt-0.5 block text-xs text-muted">
                          {source.description}
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}

          {step === 4 && (
            <dl className="grid max-w-xl gap-3 text-sm">
              <div>
                <dt className="text-muted">Name</dt>
                <dd className="font-medium">{name || "—"}</dd>
              </div>
              <div>
                <dt className="text-muted">URL</dt>
                <dd className="font-medium">{normalizeUrl(url) || "—"}</dd>
              </div>
              <div>
                <dt className="text-muted">Industry</dt>
                <dd className="font-medium">{industry || "—"}</dd>
              </div>
              <div>
                <dt className="text-muted">Status / health</dt>
                <dd className="font-medium">
                  {status} · {healthScore}
                </dd>
              </div>
              <div>
                <dt className="text-muted">Summary</dt>
                <dd className="font-medium">{summary || "—"}</dd>
              </div>
              <div>
                <dt className="text-muted">Sources</dt>
                <dd className="font-medium">
                  {selectedSources.map((s) => s.label).join(", ") || "None"}
                </dd>
              </div>
            </dl>
          )}

          {error && <p className="text-sm text-danger">{error}</p>}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-panel-chrome px-4 py-3">
          <div className="flex gap-2">
            {step > 1 ? (
              <button
                type="button"
                onClick={goBack}
                className="rounded border border-border bg-surface-elevated px-3 py-1.5 text-sm font-medium hover:bg-row-hover"
              >
                Back
              </button>
            ) : (
              <Link
                href="/"
                className="rounded border border-border bg-surface-elevated px-3 py-1.5 text-sm font-medium hover:bg-row-hover"
              >
                Cancel
              </Link>
            )}
          </div>
          <div>
            {step < 4 ? (
              <button
                type="button"
                onClick={goNext}
                className="rounded bg-accent px-3 py-1.5 text-sm font-medium text-white hover:bg-accent-strong"
              >
                Continue
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCreate}
                className="rounded bg-accent px-3 py-1.5 text-sm font-medium text-white hover:bg-accent-strong"
              >
                Create property
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
