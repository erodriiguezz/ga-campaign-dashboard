import { insights } from "@/lib/data/mock/insights";
import { croOpportunities } from "@/lib/data/mock/cro";
import type { Insight, Property, PropertyStatus } from "@/lib/types";

const STATUS_PRIORITY: Record<PropertyStatus, number> = {
  critical: 0,
  attention: 1,
  healthy: 2,
};

export interface BriefingItem {
  property: Property;
  headline: string;
  action: string;
  priorityLabel: string;
}

function topInsight(propertyId: string): Insight | undefined {
  const list = insights.filter((i) => i.propertyId === propertyId);
  return [...list].sort((a, b) => {
    const sev = { high: 0, medium: 1, low: 2 } as const;
    if (sev[a.severity] !== sev[b.severity]) {
      return sev[a.severity] - sev[b.severity];
    }
    return b.confidence - a.confidence;
  })[0];
}

export function buildBriefing(properties: Property[]): BriefingItem[] {
  return [...properties]
    .sort((a, b) => {
      const byStatus = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status];
      if (byStatus !== 0) return byStatus;
      return a.healthScore - b.healthScore;
    })
    .map((property) => {
      const insight = topInsight(property.id);
      const cro = croOpportunities
        .filter((c) => c.propertyId === property.id)
        .sort((a, b) => a.rank - b.rank)[0];

      return {
        property,
        headline: insight?.title ?? property.summary,
        action:
          insight?.suggestedAction ??
          cro?.recommendation ??
          "Review connected sources and recent campaigns.",
        priorityLabel:
          property.status === "critical"
            ? "Act today"
            : property.status === "attention"
              ? "Watch closely"
              : "Steady",
      };
    });
}
