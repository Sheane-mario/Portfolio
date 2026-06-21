# Portfolio CMS

A personal portfolio and content management system built with Next.js App
Router, TypeScript, Tailwind CSS, Prisma ORM, and PostgreSQL.

## Getting started

1. Copy `.env.example` to `.env` and replace `DATABASE_URL` with the
   connection string for your PostgreSQL development database. Prisma Client
   generation reads this variable during installation.

2. Install dependencies:

```bash
npm install
```

3. Create and apply the initial migration:

```bash
npm run db:migrate -- --name init
```

4. Seed the database with the idempotent development fixtures:

```bash
npm run db:seed
```

5. Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in a browser.

## Database workflow

The Prisma schema lives at `prisma/schema.prisma`. Prisma reads the PostgreSQL
connection from `DATABASE_URL` through `prisma.config.ts`.

```bash
# Validate the Prisma schema
npm run db:validate

# Regenerate the typed client after schema changes
npm run db:generate

# Create and apply a development migration
npm run db:migrate -- --name describe_your_change

# Apply committed migrations in production
npx prisma migrate deploy

# Run the seed explicitly (Prisma 7 does not seed during migrate/reset)
npm run db:seed

# Inspect development data
npm run db:studio
```

The generated Prisma Client is written to `src/generated/prisma` and is not
committed. `npm install` regenerates it through the `postinstall` script.
Application code should import the shared singleton from `src/lib/db.ts`
instead of constructing additional Prisma clients.

The seed intentionally does not create a `User`, OAuth account, session, or
real owner credentials. Replace placeholder public content before deployment.

## Project structure

- `src/app` — App Router routes and layouts
- `src/components` — shared application components
- `src/components/ui` — reusable UI primitives
- `src/features` — feature-oriented modules
- `src/lib` — framework-agnostic utilities
- `src/server` — server-only application code
- `src/styles` — global styles
- `prisma` — PostgreSQL schema, migrations, and seed data
- `docs` — product and engineering specifications

## Checks

```bash
npm run lint
npm run typecheck
npm run db:validate
npm run build
```
