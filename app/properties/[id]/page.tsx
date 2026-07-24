import { PropertyDashboard } from "@/components/PropertyDashboard";
import {
  getCampaigns,
  getCroOpportunities,
  getInsights,
  getMetrics,
  getProperty,
  listProperties,
} from "@/lib/data/repository";

export async function generateStaticParams() {
  const properties = await listProperties();
  return properties.map((p) => ({ id: p.id }));
}

export default async function PropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const property = await getProperty(id);

  const [metrics, insights, cro, campaigns] = await Promise.all([
    property
      ? getMetrics(id, "28d")
      : getMetrics(id, "28d", ["ga4", "clarity", "search_console", "manual"]),
    getInsights(id),
    getCroOpportunities(id),
    getCampaigns(id),
  ]);

  return (
    <PropertyDashboard
      propertyId={id}
      seedProperty={property}
      initialMetrics={metrics}
      insights={insights}
      cro={cro}
      campaigns={campaigns}
    />
  );
}
