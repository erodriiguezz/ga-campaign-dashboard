import type { DataSourceId, DateRangeKey, MetricSeries } from "@/lib/types";

export interface DataSourceConnector {
  id: DataSourceId;
  label: string;
  fetchMetrics(propertyId: string, range: DateRangeKey): Promise<MetricSeries[]>;
}
