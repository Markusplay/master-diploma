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

## Імпорт продуктових показників

Після оновлення залежностей виконайте `pnpm db:generate` і `pnpm db:push` у потрібній локальній базі, потім запустіть `pnpm dev`. У новій демонстраційній базі команда `pnpm db:seed` готує демообліковий запис. Повторний seed перезаписує демонстраційні дані. Для імпорту також можна зареєструвати окремий обліковий запис.

На сторінці **Імпорт даних** виберіть CSV у кодуванні UTF-8, введіть назву джерела та його часовий пояс. Приклад файлу доступний на цій сторінці. Один рядок містить дату, DAU і кількість зареєстрованих, активованих та платних користувачів однієї когорти. Попередній перегляд перевіряє файл. Підтвердження зберігає весь пакет у PostgreSQL. Повтор того самого пакета зберігає попередні рішення й пізніші виправлення. Інший пакет для тієї самої дати оновлює значення.

Щоб перевірити підставу рекомендації, оберіть джерело і період. Правило оцінює останнє доступне спостереження у вибраному періоді. Для прогнозу DAU потрібні щонайменше 14 послідовних щоденних спостережень. Імпортовані джерела прив’язані до облікового запису. Після переходу зі старої версії потрібно ввійти знову. Для облікових записів старого формату, у яких відсутній хеш пароля, потрібне окреме відновлення доступу.

## Підключення MCP-клієнта

Локальний MCP-сервер працює через stdio. У налаштуваннях MCP-клієнта задайте команду `node` та єдиний аргумент — повний шлях до `backend/mcp/server.mjs`. Передайте процесу три змінні середовища:

| Змінна | Значення |
|---|---|
| PRODUCTPULSE_API_URL | Адреса запущеного сервера, типово `http://127.0.0.1:4000` |
| PRODUCTPULSE_SOURCE | Точна назва імпортованого джерела |
| PRODUCTPULSE_TOKEN | Чинний токен сесії, повернений мутацією GraphQL `login` |

Токен передавайте як секрет середовища процесу. Інструменти `get_metric_history` та `get_recommendation_evidence` приймають початкову і кінцеву дати та читають дані обраного джерела. Для історії оберіть один із показників `dau`, `signups`, `activated`, `paid`. Для пояснень можна передати `locale` зі значенням `uk` або `en`. Наприклад, попросіть клієнт пояснити рекомендацію щодо оплати за 1–14 червня 2026 року після завантаження демонстраційного CSV.

Наскрізна перевірка в `backend/test/import-acceptance.mjs` створює два тестові облікові записи. Для її запуску встановіть `PRODUCTPULSE_TEST_API` на адресу окремого тестового сервера з підготовленою базою та виконайте `node backend/test/import-acceptance.mjs` з кореня проєкту.
