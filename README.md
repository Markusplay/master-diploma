# Product Analytics Information System

Monorepo for the master's diploma product analytics platform.

## Apps

- `frontend` - Vite, React, TypeScript, Apollo Client, TanStack Query, Tailwind CSS
- `backend` - NestJS, TypeScript, GraphQL, Apollo driver, Prisma, PostgreSQL

## Run Both Apps

```bash
pnpm install
docker compose up -d postgres
pnpm db:generate
pnpm db:push
pnpm db:seed
pnpm dev
```

The frontend runs on `http://localhost:5173`.
The backend GraphQL endpoint runs on `http://localhost:4000/graphql`.

## Useful Scripts

```bash
pnpm dev:frontend
pnpm dev:backend
pnpm db:generate
pnpm db:push
pnpm db:seed
pnpm build
pnpm lint
```

## Environment

The frontend calls the backend GraphQL API directly. Create `frontend/.env.local` only when the GraphQL URL changes:

```bash
VITE_GRAPHQL_URL=http://localhost:4000/graphql
```

The backend reads PostgreSQL from `backend/.env`:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/master_diploma?schema=public"
```
