import type { DataSourceConnector } from "@/lib/connectors/types";
import { getMockMetricsBySource } from "@/lib/data/mock/metrics";
import type { DateRangeKey } from "@/lib/types";

function createStubConnector(
  id: DataSourceConnector["id"],
  label: string,
): DataSourceConnector {
  return {
    id,
    label,
    async fetchMetrics(propertyId: string, range: DateRangeKey) {
      return getMockMetricsBySource(propertyId, id, range, [id]);
    },
  };
}

export const ga4Connector = createStubConnector("ga4", "Google Analytics 4");
export const clarityConnector = createStubConnector(
  "clarity",
  "Microsoft Clarity",
);
export const searchConsoleConnector = createStubConnector(
  "search_console",
  "Search Console",
);
export const manualConnector = createStubConnector("manual", "Manual ingest");

export const connectors: DataSourceConnector[] = [
  ga4Connector,
  clarityConnector,
  searchConsoleConnector,
  manualConnector,
];

export function getConnector(id: DataSourceConnector["id"]) {
  return connectors.find((c) => c.id === id);
}
