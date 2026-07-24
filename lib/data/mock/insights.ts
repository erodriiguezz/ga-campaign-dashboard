import type { Insight } from "@/lib/types";

export const insights: Insight[] = [
  {
    id: "nw-1",
    propertyId: "northwind-retail",
    title: "Checkout step 2 is leaking mobile sessions",
    hypothesis:
      "GA4 funnel drop at payment + Clarity dead clicks on the promo field suggest the discount input is competing with Pay now.",
    confidence: 0.84,
    linkedMetricId: "conversion_rate",
    severity: "medium",
    suggestedAction:
      "Move promo code behind a text link and A/B test a single primary CTA on mobile.",
  },
  {
    id: "nw-2",
    propertyId: "northwind-retail",
    title: "Organic category pages outperforming paid landing pages",
    hypothesis:
      "Search Console click growth on /collections/* coincides with higher GA4 revenue/session than paid LP traffic.",
    confidence: 0.72,
    linkedMetricId: "organic_clicks",
    severity: "low",
    suggestedAction:
      "Route a share of paid spend to top organic category templates instead of thin LPs.",
  },
  {
    id: "hc-1",
    propertyId: "harbor-clinic",
    title: "Lead form abandonment after insurance question",
    hypothesis:
      "Clarity session replays show hesitation and rage clicks on the insurance dropdown; GA4 form_start → form_submit fell 22%.",
    confidence: 0.91,
    linkedMetricId: "conversion_rate",
    severity: "high",
    suggestedAction:
      "Make insurance optional on step 1 and collect it post-booking confirmation.",
  },
  {
    id: "hc-2",
    propertyId: "harbor-clinic",
    title: "Paid search CPA rising without intent match",
    hypothesis:
      "Manual ingest CPA climbed while GA4 engagement time for paid sessions dropped — likely broad match waste.",
    confidence: 0.68,
    linkedMetricId: "sessions",
    severity: "medium",
    suggestedAction:
      "Tighten negatives for informational queries and pause keywords with <10s engagement.",
  },
  {
    id: "ls-1",
    propertyId: "lumen-saas",
    title: "Onboarding tour blocking trial activation",
    hypothesis:
      "Clarity rage clicks cluster on the skip control of the product tour; trial_start→activated_workspace conversion is soft.",
    confidence: 0.88,
    linkedMetricId: "rage_clicks",
    severity: "high",
    suggestedAction:
      "Replace forced tour with contextual tips and measure activation within 24h.",
  },
  {
    id: "ls-2",
    propertyId: "lumen-saas",
    title: "Pricing page scroll depth collapsing",
    hypothesis:
      "Avg scroll depth on /pricing fell while sessions held flat — visitors bounce before plan comparison.",
    confidence: 0.76,
    linkedMetricId: "scroll_depth",
    severity: "high",
    suggestedAction:
      "Lead with a recommended plan and collapse feature matrix behind progressive disclosure.",
  },
  {
    id: "ch-1",
    propertyId: "cedar-homes",
    title: "Tour requests correlate with listing photo quality",
    hypothesis:
      "Listings with ≥12 photos convert 1.9× higher in GA4; organic clicks to thin listings underperform.",
    confidence: 0.7,
    linkedMetricId: "conversion_rate",
    severity: "medium",
    suggestedAction:
      "Gate paid promotion on listings that meet a photo completeness threshold.",
  },
];
