import type { Property } from "@/lib/types";

export const properties: Property[] = [
  {
    id: "northwind-retail",
    name: "Northwind Retail",
    url: "https://shop.northwind.example",
    status: "healthy",
    industry: "E-commerce",
    healthScore: 86,
    summary: "Strong organic growth; checkout friction improving after last CRO pass.",
    sources: [
      {
        id: "ga4",
        label: "Google Analytics 4",
        connected: true,
        lastSyncedAt: "2026-07-23T14:10:00Z",
      },
      {
        id: "clarity",
        label: "Microsoft Clarity",
        connected: true,
        lastSyncedAt: "2026-07-23T14:05:00Z",
      },
      {
        id: "search_console",
        label: "Search Console",
        connected: true,
        lastSyncedAt: "2026-07-23T12:00:00Z",
      },
    ],
  },
  {
    id: "harbor-clinic",
    name: "Harbor Clinic",
    url: "https://harborclinic.example",
    status: "attention",
    industry: "Healthcare",
    healthScore: 62,
    summary: "Lead form drop-off spiked this week; paid search CPA climbing.",
    sources: [
      {
        id: "ga4",
        label: "Google Analytics 4",
        connected: true,
        lastSyncedAt: "2026-07-23T13:40:00Z",
      },
      {
        id: "clarity",
        label: "Microsoft Clarity",
        connected: true,
        lastSyncedAt: "2026-07-23T13:35:00Z",
      },
      {
        id: "manual",
        label: "Manual ingest",
        connected: true,
        lastSyncedAt: "2026-07-22T09:00:00Z",
      },
    ],
  },
  {
    id: "lumen-saas",
    name: "Lumen SaaS",
    url: "https://getlumen.example",
    status: "critical",
    industry: "B2B SaaS",
    healthScore: 41,
    summary: "Trial-to-paid conversion soft; onboarding rage clicks rising in Clarity.",
    sources: [
      {
        id: "ga4",
        label: "Google Analytics 4",
        connected: true,
        lastSyncedAt: "2026-07-23T11:20:00Z",
      },
      {
        id: "clarity",
        label: "Microsoft Clarity",
        connected: true,
        lastSyncedAt: "2026-07-23T11:15:00Z",
      },
    ],
  },
  {
    id: "cedar-homes",
    name: "Cedar Homes",
    url: "https://cedarhomes.example",
    status: "healthy",
    industry: "Real estate",
    healthScore: 78,
    summary: "Tour requests steady; seasonal paid social still underperforming.",
    sources: [
      {
        id: "ga4",
        label: "Google Analytics 4",
        connected: true,
        lastSyncedAt: "2026-07-23T10:00:00Z",
      },
      {
        id: "search_console",
        label: "Search Console",
        connected: true,
        lastSyncedAt: "2026-07-23T09:45:00Z",
      },
      {
        id: "manual",
        label: "Manual ingest",
        connected: false,
        lastSyncedAt: "2026-06-01T00:00:00Z",
      },
    ],
  },
];
