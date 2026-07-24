# Campaign Hub

Multi-property marketing dashboard that consolidates analytics and engagement signals into a single property report. Today it runs on mock fixtures and stub connectors; the UI and data layer are shaped so real sources (GA4, Microsoft Clarity, Search Console, manual ingest) can plug in later.

## What it does

- **Property portfolio** — list, search, and filter properties by health status
- **Property reports** (GA4-style layout) — scorecards, time-series chart, insights, CRO opportunities, and campaign history
- **Combined vs by-source metrics** — toggle framing across connected connectors
- **Create property** — multi-step wizard (basics → health → sources → review)
- **Add sources** — attach or reconnect connectors on an existing property
- **Session persistence** — created properties and source changes live in `sessionStorage` for the browser session

## Stack

- [Next.js](https://nextjs.org/) 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4

## Getting started

Requirements: Node.js 20+ recommended.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Script | Description |
|--------|-------------|
| `npm run dev` | Start local development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |

## App routes

| Route | Description |
|-------|-------------|
| `/` | Property portfolio |
| `/properties/new` | Multi-step create-property flow |
| `/properties/[id]` | Single-property report |

## Project structure

```
app/                    # App Router pages and layout
components/             # UI (shell, portfolio, report, wizards)
lib/
  types.ts              # Domain model
  sources.ts            # Source catalog (GA4, Clarity, etc.)
  connectors/           # Connector contract + stubs
  data/
    repository.ts       # Read API over fixtures / metrics
    store.ts            # Client session store (create / add source)
    use-properties.ts   # React hooks for the store
    mock/               # Seed properties, metrics, insights, CRO, campaigns
```

## Architecture

```
UI (App Router)
  → repository (reads) + session store (writes)
    → mock fixtures / generated metrics
    → DataSourceConnector stubs (ga4, clarity, search_console, manual)
```

- **Domain types** live in `lib/types.ts` (`Property`, `DataSource`, `MetricSeries`, `Insight`, `CroOpportunity`, `Campaign`).
- **Connectors** implement `fetchMetrics(propertyId, range)` so the UI can stay source-agnostic.
- **Repository** loads portfolio/report data from fixtures (and generates fallback metrics for newly created properties).
- **Session store** handles create-property and add-source mutations without a backend yet.

## Mock data notes

Seed properties ship with sample metrics, AI-style insights, CRO recommendations, and campaign outcomes. New properties created in the UI get synthetic metric series based on the sources you connect. Clearing the browser tab/session resets custom properties back to the seed set.

## Roadmap (not in this slice)

- Real OAuth / API connectors for GA4, Clarity, and Search Console
- Auth, roles, and multi-user workspaces
- Durable database persistence for properties and historical campaigns
- Deploy pipeline

## License

Private project — all rights reserved.
