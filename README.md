# Product Analytics Information System

Monorepo for the master's diploma product analytics platform.

## Apps

- `frontend` - Vite, React, TypeScript, Apollo Client, TanStack Query, Tailwind CSS
- `backend` - NestJS, TypeScript, GraphQL, Apollo driver

## Run Both Apps

```bash
pnpm install
pnpm dev
```

The frontend runs on `http://localhost:5173`.
The backend GraphQL endpoint runs on `http://localhost:4000/graphql`.

## Useful Scripts

```bash
pnpm dev:frontend
pnpm dev:backend
pnpm build
pnpm lint
```

## Frontend API Mode

The frontend uses the backend by default and still supports mock mode for offline UI work. Create `frontend/.env.local` when you want to override the defaults:

```bash
VITE_MOCK_API=false
VITE_GRAPHQL_URL=http://localhost:4000/graphql
```
