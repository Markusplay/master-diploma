# Product Analytics Backend

NestJS GraphQL API for the product analytics platform.

## Stack

- NestJS
- `@nestjs/graphql` with Apollo driver
- Prisma ORM
- PostgreSQL
- Schema-first GraphQL contract in `src/schema.ts`
- Product analytics resolver/service backed by PostgreSQL tables

## Run

```bash
pnpm db:generate
pnpm db:push
pnpm db:seed
pnpm dev
pnpm build
pnpm lint
pnpm test
pnpm test:e2e
```

From the repo root, use:

```bash
pnpm dev:backend
```

The GraphQL endpoint runs at `http://localhost:4000/graphql`.

## Database

Use the root Compose file for local PostgreSQL:

```bash
docker compose up -d postgres
```

The default connection string is:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/master_diploma?schema=public"
```
