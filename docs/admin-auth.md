# Admin Authentication

## Purpose

The portfolio CMS has one administrator. Auth.js authenticates that owner with
GitHub OAuth, persists accounts and database sessions through the Prisma
adapter, and authorizes access by exact verified-email allowlisting.

## Required environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection used by Prisma and Auth.js |
| `CANONICAL_URL` | Public site origin. Required and HTTPS-only in production |
| `AUTH_SECRET` | Auth.js cookie/session cryptographic secret; use at least 32 random characters |
| `AUTH_GITHUB_ID` | GitHub OAuth application client ID |
| `AUTH_GITHUB_SECRET` | GitHub OAuth application client secret |
| `AUTH_TRUST_HOST` | Allows Auth.js to trust the deployment's forwarded host headers; configure only behind a trusted host/proxy |
| `ADMIN_EMAIL` | The single administrator's verified GitHub email address |
| `UPLOADS_ENABLED` | Enables protected image uploads; defaults to `true` |
| `UPLOADTHING_TOKEN` | Required when uploads are enabled |

The GitHub OAuth callback URL is the configured `CANONICAL_URL` followed by:

```text
/api/auth/callback/github
```

For local development this is normally
`http://localhost:3000/api/auth/callback/github`. Register the HTTPS
production URL in the production GitHub OAuth application.

## Authorization policy

1. GitHub OAuth requests `read:user user:email`.
2. During sign-in, the server calls GitHub's authenticated email endpoint.
3. At least one returned address must be verified and exactly match normalized
   `ADMIN_EMAIL`.
4. Failed GitHub API responses, missing tokens, malformed email data, and
   non-matching accounts are denied.
5. The accepted user's stored email is normalized to `ADMIN_EMAIL`.
6. A database session is authorized for admin work only while its email still
   matches the current `ADMIN_EMAIL`.

Authentication alone is insufficient. Existing users or sessions for any
other email cannot load admin pages or execute guarded Server Actions.

## Route and mutation protection

- `src/proxy.ts` applies Auth.js to every `/admin` route and redirects failed
  authorization to `/login`, preserving a safe internal callback path.
- `src/app/admin/layout.tsx` calls `requireAdmin()` before rendering any nested
  admin page. This is the authoritative page-level check.
- Admin Server Actions call `requireAdmin()` before performing protected work.
  Every future mutation must retain this pattern rather than relying on proxy
  coverage.
- Public pages do not import admin mutations and remain read-only.

The login and admin routes set `noindex, nofollow` metadata.

## Sign-in and sign-out behavior

- `/login` exposes only GitHub sign-in.
- An unauthorized authenticated session receives a generic denial and can sign
  out before trying the owner account.
- Successful sign-in returns only to a validated internal path; external and
  protocol-relative callback URLs fall back to `/admin`.
- Signing out deletes the database session and redirects to the public home
  page.

## Local verification

After configuring a real PostgreSQL database and GitHub OAuth application:

```bash
npm run db:migrate -- --name init
npm run dev
```

Smoke checks:

1. Visit `/admin` while signed out and confirm redirect to `/login`.
2. Sign in with a GitHub account that does not own `ADMIN_EMAIL`; confirm the
   generic access-denied message and no `/admin` access.
3. Sign in with the owner account; confirm `/admin` renders.
4. Sign out and revisit `/admin`; confirm authentication is required again.
5. Change `ADMIN_EMAIL`, restart the server, and confirm the old session is no
   longer authorized.
