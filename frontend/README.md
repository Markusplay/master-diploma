# Product Analytics Information System

Master's thesis frontend for an IT company product analytics platform. The app is a lightweight Amplitude / Mixpanel / PostHog-style system for KPI monitoring, event analysis, funnels, retention, cohorts, segmentation, feature usage, experiments, revenue analytics, forecasting, recommendations, reporting, integrations, and settings.

## Stack

- Vite, React, TypeScript
- TanStack Router, TanStack Query, TanStack Table
- Apollo Client for GraphQL transport and cache
- Zustand for client state
- React Hook Form + Zod for auth forms
- GraphQL endpoint support through the backend workspace
- Recharts for dashboards
- Tailwind CSS + shadcn/ui-style primitives
- Built-in i18n for English, Ukrainian, German, French, and Spanish
- Biome for linting

## Run

```bash
pnpm install
pnpm dev
pnpm build
pnpm lint
```

Mock login accepts the seeded users below with any password of 6+ characters:

- `admin@analytics.local`
- `pm@analytics.local`
- `analyst@analytics.local`

## Environment

The app uses the backend by default. Mock mode remains available for offline UI work.

```bash
VITE_MOCK_API=false
VITE_GRAPHQL_URL=http://localhost:4000/graphql
```

Set `VITE_MOCK_API=true` to use local mock data instead of the backend.

## Architecture

The source follows Feature-Sliced Design:

```text
src/
  app/                 providers, router, app layouts
  pages/               route-level product modules
  widgets/             reusable dashboard and layout blocks
  features/            auth, workspace filters, theme state
  entities/            exported domain model boundaries
  shared/
    api/               GraphQL client, operation documents, typed facades, query hooks
    config/            navigation, product selector, date ranges
    lib/               formatting, class helpers
    mocks/             realistic SaaS analytics data
    types/             domain TypeScript contracts
    ui/                shadcn-style UI primitives
```

## Routing Map

- `/auth/login`, `/auth/register`, `/auth/forgot`
- `/` Overview
- `/events`
- `/funnels`
- `/retention`
- `/cohorts`
- `/segments`
- `/feature-usage`
- `/experiments`
- `/revenue`
- `/forecasts`
- `/recommendations`
- `/reports`
- `/integrations`
- `/settings`

All product routes are protected by TanStack Router `beforeLoad` guards using persisted auth state.

## State Management

- `features/auth/model/auth-store.ts`: JWT-style token, current user, login, registration, forgot password, logout.
- `shared/i18n/i18n.ts`: i18next/react-i18next setup with browser language detection and persisted locale selection.
- `features/workspace/model/workspace-store.ts`: selected product and date range.
- `features/theme/model/theme-store.ts`: light/dark preference and root class synchronization.
- TanStack Query owns server/cache state for all analytics modules.

## Internationalization

The app supports `en`, `uk`, `de`, `fr`, and `es` through `i18next` and `react-i18next`. Message JSON files live in `src/shared/i18n/messages/*.json`; the selector is available on auth screens and in the main header. The active locale updates `<html lang>`, persists locally through `i18next-browser-languagedetector`, and drives translated UI text plus localized number, percent, and currency formatting.

## API Layer

Typed API facade namespaces are in `src/shared/api/product-analytics-api.ts`:

- `auth/*`
- `analytics/*`
- `events/*`
- `funnels/*`
- `retention/*`
- `cohorts/*`
- `segments/*`
- `features/*`
- `experiments/*`
- `revenue/*`
- `forecasts/*`
- `recommendations/*`
- `reports/*`
- `integrations/*`
- `settings/*`

GraphQL operation documents live in `src/shared/api/graphql-documents.ts`. `resolveGraphqlRequest` returns mock data when `VITE_MOCK_API=true`; otherwise it sends the matching query or mutation to `VITE_GRAPHQL_URL` with Apollo Client and attaches `Authorization: Bearer <token>` from `localStorage`.

The frontend expects GraphQL root fields such as `overview`, `eventsAnalytics`, `recommendations`, `login`, `register`, `updateRecommendationStatus`, `exportReport`, and `updateIntegration` to return DTOs matching `src/shared/types/product-analytics.ts`.

## Backend Integration

The backend workspace is a NestJS GraphQL app. It exposes `/graphql` with query and mutation names matching `src/shared/api/graphql-documents.ts`, and returns DTOs matching `src/shared/types/product-analytics.ts`.

Auth currently uses a mock JWT-style token returned by `login` and `register`. The Apollo Client attaches `Authorization: Bearer <token>` from `localStorage` for `currentUser` and later protected operations.

Recommendation status, report export, and integration actions are backed by in-memory state in the NestJS service. Replace that service layer with database persistence when moving beyond the diploma prototype.

## Product Analytics Coverage

The mock dataset models a SaaS product with 50k MAU, 12k DAU, 3.7% churn, $42 ARPU, $520 LTV, $25 CAC, $120k MRR, and $1.44M ARR. The health score is weighted by retention, activation, revenue, growth, and engagement.
