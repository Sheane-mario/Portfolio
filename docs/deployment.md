# Deployment configuration

## Runtime tooling

Build and run the application with Node.js `24.17.0`. npm `11.13.0` is pinned
as the preferred package manager, while compatible npm 11 releases from
`11.4.2` onward satisfy the engine constraint. Use the pinned versions in
local development, CI, migration jobs, and container build and runtime stages.

## Docker image targets

The production `Dockerfile` uses a multi-stage build and defaults to the
non-root `runner` target. It installs dependencies with `npm ci`, generates the
Prisma client, builds Next.js standalone output, and copies `public` plus
`.next/static` into the runtime image.

Build the application image:

```bash
docker build --target runner -t portfolio-cms .
```

The default runtime command is `node server.js` on `0.0.0.0:3000`.
Runtime secrets must be injected by the deployment platform or Compose; `.env`
files are excluded from the Docker build context.

`GET /api/health` performs a minimal database readiness query. It returns
HTTP 200 with `{"status":"ok"}` when PostgreSQL is reachable and HTTP 503
with a generic unavailable status otherwise. The endpoint does not expose
connection details or error messages.

The separate `migrator` target contains Prisma CLI, schema, and committed
migrations:

```bash
docker build --target migrator -t portfolio-cms-migrator .
docker run --rm \
  --env DATABASE_URL="postgresql://user:password@postgres:5432/portfolio_cms?schema=public" \
  portfolio-cms-migrator
```

Replace every example credential. The migration container runs
`npm run db:migrate:deploy` only when explicitly started; migrations are never
executed during image build or application startup.

## Local production testing with Docker Compose

Copy `.env.example` to the ignored `.env` file and replace every secret
placeholder. In particular, set `POSTGRES_PASSWORD`, the Auth.js/GitHub
settings, and UploadThing settings if uploads are enabled.

Start PostgreSQL and the production standalone web image:

```bash
docker compose up --build -d
```

The stack:

- runs PostgreSQL 16 with data persisted in the `postgres_data` named volume;
- waits for `pg_isready` before starting the web container;
- connects the web container to PostgreSQL using the `postgres` service
  hostname;
- exposes only the web service at `http://localhost:3000`; and
- loads runtime settings from the ignored `.env` file.

The committed Compose configuration does not contain real credentials.
`POSTGRES_PASSWORD` is required. Use an URL-safe local password because Compose
also embeds it in `DATABASE_URL`.

The application enforces an HTTPS canonical origin in production.
`COMPOSE_CANONICAL_URL` therefore defaults to `https://localhost:3000`, even
though this two-service local stack exposes plain HTTP directly. For OAuth or
canonical-URL testing, place a local TLS reverse proxy in front of the web
service and set `COMPOSE_CANONICAL_URL` to that HTTPS origin.

Apply committed migrations explicitly before testing database-backed pages:

```bash
docker build --target migrator -t portfolio-cms-migrator .
docker run --rm \
  --network portfolio_project_default \
  --env-file .env \
  --env DATABASE_URL="postgresql://portfolio_user:replace-with-compose-password@postgres:5432/portfolio_cms?schema=public" \
  portfolio-cms-migrator
```

The default Compose network name is derived from the directory. If Compose
reports a different network name, inspect it with `docker network ls` and use
that value. Replace the example credentials with the same URL-safe values used
by the PostgreSQL service.

Stop the stack without deleting PostgreSQL data:

```bash
docker compose down
```

Delete the local database volume only when an intentional reset is wanted:

```bash
docker compose down --volumes
```

## PostgreSQL connection URLs

`DATABASE_URL` is a server-only PostgreSQL connection string used by Prisma,
Auth.js, migrations, and the application runtime. Never commit production
credentials.

### Local development without Docker

When the Next.js process and PostgreSQL both run directly on the host machine,
use `localhost`:

```dotenv
DATABASE_URL="postgresql://portfolio_user:replace-with-local-password@localhost:5432/portfolio_cms?schema=public"
```

### Docker Compose

Inside a container, `localhost` refers to that container itself. If PostgreSQL
is a separate Compose service named `postgres`, the application and migration
containers must use `postgres` as the database hostname:

```dotenv
DATABASE_URL="postgresql://portfolio_user:replace-with-compose-password@postgres:5432/portfolio_cms?schema=public"
```

The database name, user, and password must match the PostgreSQL service
configuration. The app container should wait for database readiness before
running:

```bash
npm run db:migrate:deploy
```

Run migrations as an explicit deployment or CI/CD step. Do not add migrations
to `npm start`.

Commands run from the host machine are different: if Compose publishes the
database port to the host, host-side tools normally connect through
`localhost`, while containers still connect through `postgres`.

### Managed PostgreSQL

Use the hostname, port, database, user, password, and query parameters supplied
by the provider:

```dotenv
DATABASE_URL="postgresql://managed_user:replace-with-managed-password@db.example-provider.com:5432/portfolio_cms?schema=public&sslmode=require"
```

Many managed providers require SSL/TLS. Follow the provider's documented
connection parameters, certificate requirements, and pooling recommendations.
`sslmode=require` is only an example; some providers require stricter
verification settings or additional certificate configuration.

Store the final connection URL in the deployment platform's secret manager,
not in the repository or container image.
