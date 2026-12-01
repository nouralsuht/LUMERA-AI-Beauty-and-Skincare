# LUMÉRA Laravel backend

The active API is Laravel 13 with MySQL 8.4. React and its OpenAPI-generated hooks retain their existing endpoints under `/api`.

## Development

Start the configured **MySQL Development** workflow, then **artifacts/api-server: API Server**. The API workflow uses `scripts/laravel-dev.sh` and runs pending Laravel migrations before serving.

MySQL listens only on a Unix socket under `.local/mysql/`. That directory is excluded from Git and publishing. It is development data, not production hosting. Never publish it or start this MySQL service in a published app.

Secrets come from the existing workspace secret store. No real keys or credentials belong in `.env`, logs, commands or commits. The default Laravel encryption key is domain-separated from the existing session secret at runtime.

## Data migration

The one-time `beauty:import-postgres` command is restricted to the local environment. It reads a transactionally consistent, read-only snapshot of PostgreSQL, imports all seven application tables into empty MySQL tables, compares each record and count, then records completion. It refuses to overwrite nonempty target tables; repeated invocations after successful completion are no-ops. It never deletes or changes PostgreSQL.

The old Express backend and Drizzle workspace package have been removed, including their run/build/schema-push commands. The original PostgreSQL database and uploaded project are untouched. The importer uses PHP PDO directly and does not depend on the deleted Node package. Do not switch back to the old database after new writes without a separately reviewed reverse migration.

## Verification

From the workspace root:

```sh
pnpm run test:laravel
pnpm run test:compat
pnpm run test:studio
pnpm run typecheck
PORT=5000 BASE_PATH=/ pnpm --filter @workspace/lumera run build
```

Tests write only to the dedicated `lumera_test` database. They cover official Clerk session-token verification, owner isolation, CRUD, exact JSON contracts, independent makeup strengths, AI consent/quota/refunds, and catalog selection. External AI is mocked in tests.

The test launcher overrides inherited database URLs and forces the local test
connection. Both the launcher and the feature-test base class refuse cached
configuration or a resolved connection outside `lumera_test` on the expected
local socket. A read-only database-name probe runs before any test migrations.

The Node compatibility tests use the generated OpenAPI schemas and a frozen,
test-only catalog reference under `scripts/src/reference`, not an inactive API
server. They complement, rather than replace, tests of the live Laravel service.
OpenAPI and the generated React client remain in `lib/api-spec`,
`lib/api-zod` and `lib/api-client-react`.

## Publishing

Not ready for publishing. The production entry point deliberately refuses to run until persistent hosted MySQL and a hardened PHP-serving runtime are configured. This prevents accidental deployment against ephemeral local data or the retired PostgreSQL backend.
