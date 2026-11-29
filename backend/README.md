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

## Google integrations

The authenticated REST routes under `/integrations/google` use a ProductPulse bearer session. Google Identity Services supplies a short-lived Google access token in the body of a synchronization or send request. The server forwards it only to the selected Google API. Configure the web OAuth client in the frontend and enable Google Analytics Data API and Gmail API in the same Google Cloud project. The user must have read access to the requested GA4 property and authorize Gmail sending separately.

Run `pnpm db:generate` and `pnpm db:push` after updating the schema. Set `PUBLIC_APP_URL` to the frontend's public origin to include a link to the selected property and dates in the report. Production deployments should serve the frontend and API over HTTPS.

- `GET /integrations/google/ga4/properties` lists properties already synchronized by the current ProductPulse user.
- `POST /integrations/google/ga4/sync` accepts `propertyId`, inclusive `from` and `to` dates, and `accessToken`. `GET /integrations/google/ga4` reads the same range from PostgreSQL.
- `POST /integrations/google/gmail/preview` accepts the property, dates and optional `locale` (`uk` or `en`). `POST /integrations/google/gmail/send` requires the same inputs, the exact previewed `subject` and `body`, one `recipient` and a Gmail `accessToken`. After an ambiguous delivery error, check the sender's Sent folder before retrying.

To exercise the routes locally, point `PRODUCTPULSE_TEST_DATABASE_URL` at a separate schema-initialized test database, run `pnpm build`, then run `node test/google-integrations-acceptance.mjs`. It uses real HTTP and PostgreSQL, registers temporary accounts and simulates Google's responses.
