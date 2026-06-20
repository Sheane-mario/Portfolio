# Implementation Roadmap

## 1. Purpose

This roadmap breaks the portfolio CMS into sequential, verifiable phases suitable for spec-driven development with Codex. Each phase has prerequisites, implementation tasks, required tests, and an exit gate. A phase is complete only when its gate passes; incomplete foundations should not be hidden by starting later features.

No application code is part of the current specification milestone.

## 2. Delivery strategy

### 2.1 Release increments

| Increment | Included phases | Outcome |
| --- | --- | --- |
| Specification baseline | Phase 0 | Approved, internally consistent product and technical specs |
| Foundation preview | Phase 1 | Deployable authenticated shell with database and design foundations |
| Portfolio core | Phases 2–3 | Professional public identity and maintainable project portfolio |
| Learning and credentials | Phase 4 | Current reading and certifications |
| Technical publishing | Phases 5–6 | Math journal and integrated blog |
| Production launch | Phase 7 | Hardened, accessible, observable, backed-up production release |

The project may be deployed to a private/staging environment after Phase 1. The public launch should wait for Phase 7.

### 2.2 Vertical-slice rule

Within each feature phase, implement in this order:

1. Confirm relevant specification and acceptance criteria.
2. Add/modify data model and migration.
3. Add server-side validation and authorization.
4. Add admin management workflow.
5. Add public query and presentation.
6. Add metadata/cache invalidation.
7. Add automated tests.
8. Perform manual responsive/accessibility verification.
9. Update specs when a discovered decision changes behavior.

This avoids building a public facade without a maintainable CMS or an admin form without a verified public outcome.

### 2.3 Branch and commit guidance

- Use one short-lived branch per coherent roadmap task.
- Prefer small commits that pair behavior with tests.
- Run the phase’s required checks before merging.
- Do not combine dependency upgrades with unrelated feature work.
- Database migrations are reviewed as first-class artifacts and committed with the schema change.

## 3. Cross-phase architecture decisions

These decisions are fixed unless the specifications are deliberately amended:

- Next.js App Router with TypeScript.
- PostgreSQL with Prisma.
- Auth.js GitHub OAuth.
- Single owner authorized by configured stable GitHub account ID.
- Tailwind CSS and shadcn/ui using semantic tokens.
- Server-rendered public content by default; client components only where interaction requires them.
- `DRAFT` and `PUBLISHED` for editorial content.
- `isActive` connect/disconnect behavior for external profiles and current reading.
- PostgreSQL `bytea` image storage behind a controlled media endpoint.
- Markdown with raw HTML disabled and safe link handling.
- Math-enabled Markdown introduced with the journal in Phase 5.
- English-only v1.
- Provider-neutral deployment with a managed PostgreSQL-compatible database.

## 4. Quality strategy

### 4.1 Recommended test layers

The exact compatible package versions must be selected from current official documentation when implementation begins.

- **Static checks:** TypeScript strict mode, ESLint, formatting check.
- **Unit tests:** validation, normalization, authorization helpers, Markdown/LaTeX policy, media inspection helpers.
- **Integration tests:** Prisma repositories/actions against a disposable PostgreSQL database.
- **Component tests:** complex forms, filters, status controls, and editor behavior where unit testing adds value.
- **End-to-end tests:** Playwright or equivalent for public navigation, authentication boundaries, publishing, and media workflows.
- **Accessibility tests:** automated axe-compatible checks plus manual keyboard/screen-reader spot checks.
- **Security tests:** unauthorized direct requests, draft leakage, unsafe Markdown/URL payloads, media spoofing.

Suggested tools:

- Vitest for unit/integration tests.
- React Testing Library for interactive components.
- Playwright for end-to-end tests.
- An axe integration for automated accessibility checks.

Alternatives are acceptable only if they provide equivalent coverage and the decision is documented.

### 4.2 Test database

- Tests that exercise Prisma use PostgreSQL, not SQLite, because arrays, `bytea`, indexes, and constraints are PostgreSQL-specific.
- Use a disposable local container/database or isolated schema.
- Every test run starts from migrations.
- Seed data is deterministic and contains no real secrets.

### 4.3 Continuous integration baseline

By the end of Phase 1, CI must run:

1. Dependency install with lockfile enforcement.
2. Formatting check.
3. Lint.
4. Type check.
5. Unit/integration tests available at that phase.
6. Production build.
7. Migration validation against an ephemeral PostgreSQL service.

End-to-end and accessibility suites join CI in the phases where their target UI exists.

## 5. Phase 0 — Specifications and architecture validation

### Objective

Establish the decision-complete specification baseline before application implementation.

### Prerequisites

- Product requirements supplied by the owner.
- Agreed technology direction.
- Decisions on owner authentication, publishing, media storage, About structure, language, and LaTeX timing.

### Deliverables

- `docs/product-requirements.md`
- `docs/user-stories.md`
- `docs/information-architecture.md`
- `docs/data-model.md`
- `docs/design-system.md`
- `docs/admin-workflows.md`
- `docs/implementation-roadmap.md`

### Codex task sequence

1. Review all seven documents for contradictions.
2. Build a requirement-to-phase traceability check.
3. Confirm every public content type has:
   - a data model,
   - admin workflow,
   - public route/placement,
   - visibility rule,
   - validation and test expectations.
4. Confirm all user-requested providers and interests are represented.
5. Record any approved scope changes directly in all affected specs.

### Verification

- All seven files exist under `/docs`.
- Markdown headings and tables render correctly.
- Terms are consistent: `DRAFT`/`PUBLISHED`, `isActive`, “disconnect”, “unpublish”, and “delete”.
- No application code or premature package selection was introduced.

### Exit gate

The owner accepts the documents as the source of truth, and no unresolved high-impact product decision remains.

## 6. Phase 1 — Application, database, authentication, and design foundations

### Objective

Create a deployable foundation that proves the stack, protects admin routes, applies migrations, and establishes reusable design/security primitives.

### Prerequisites

- Phase 0 complete.
- Local PostgreSQL or approved managed development database available.
- GitHub OAuth application credentials available for local and staging callback URLs.
- Exact deployment environment can remain undecided, but required environment-variable behavior must be known.

### Deliverables

#### Application foundation

- Initialize Next.js App Router with strict TypeScript.
- Configure package manager and lockfile.
- Configure linting, formatting, import conventions, and environment validation.
- Establish route groups/layouts for public, authentication, and admin areas.
- Add global error, not-found, and loading foundations.

#### Styling foundation

- Install/configure Tailwind CSS and shadcn/ui.
- Implement semantic dark-theme tokens from `design-system.md`.
- Configure selected fonts through the Next.js font system.
- Build base public and admin shells.
- Add skip link, focus styles, typography/prose foundations, and reduced-motion behavior.

#### Database foundation

- Configure Prisma for PostgreSQL.
- Implement Auth.js adapter models required by the selected current version.
- Add initial core enums and the `SiteProfile`/media foundations needed to prove migrations.
- Create idempotent seed behavior for singleton profile and default project categories when their tables are introduced.
- Establish migration and test-database commands.

#### Authentication and authorization

- Configure Auth.js GitHub provider.
- Validate required environment variables.
- Implement owner authorization using `providerAccountId` and `OWNER_GITHUB_ID`.
- Protect `/admin`, preview paths, mutation actions, and owner-only data access.
- Add safe sign-in denial and sign-out behavior.

#### Quality foundation

- Add test runner and database integration harness.
- Add CI baseline.
- Document local setup and environment variables in project README without real secret values.

### Codex task sequence

Use separate scoped Codex requests:

1. “Initialize the application from the Phase 1 foundation specification; do not add feature content.”
2. “Configure semantic Tailwind/shadcn design tokens and the public/admin shells.”
3. “Add PostgreSQL/Prisma with the approved initial models and migration workflow.”
4. “Add Auth.js GitHub OAuth and server-side owner allowlist enforcement.”
5. “Add the test harness and CI checks for the current foundation.”
6. “Audit Phase 1 against its verification gate and fix only identified gaps.”

For each request, require Codex to inspect existing changes, state affected files, implement, run checks, and summarize deviations.

### Required tests

- Environment validation fails clearly when required values are missing.
- Allowlisted GitHub identity is authorized.
- Authenticated non-owner is denied.
- Unauthenticated admin and preview requests are denied/redirected.
- Direct mutation attempts fail without authorization.
- Initial migration applies to an empty PostgreSQL database.
- Production build succeeds.
- Base public/admin layouts pass smoke accessibility checks.

### Manual checks

- Keyboard navigation through sign-in, public header, mobile menu, and admin shell.
- Focus indicator visibility on all foundation surfaces.
- 320px and wide-desktop shell behavior.
- Auth callbacks in local and staging environments.

### Exit gate

- CI is green.
- A staging deployment can serve the public shell.
- Only the allowlisted GitHub account can open `/admin`.
- Database migrations and seed/setup commands work from a clean environment.
- No secret or OAuth token is exposed in browser output or logs.

## 7. Phase 2 — Public identity, About, profile, and external links

### Objective

Deliver the professional identity layer and make it fully maintainable through the owner dashboard.

### Prerequisites

- Phase 1 complete.
- Profile copy and at least provisional About content available.
- A valid profile image available for upload testing.

### Deliverables

#### Data

- Finalize `SiteProfile`.
- Add `AboutSection`, `Education`, and `ExternalProfile`.
- Add explicit profile-image relation and required indexes/constraints.
- Add migrations and seed-safe singleton creation.

#### Admin

- Profile editor with live-change warning.
- Profile image upload, preview, replacement, removal, and alt text.
- About biography Markdown preview.
- Narrative section CRUD, active/inactive state, and accessible reorder.
- Education CRUD, date rules, active/inactive state, and reorder.
- External profile add/edit/connect/disconnect/reconnect/delete/reorder.
- Provider-specific URL/scheme validation for every required provider.

#### Public

- Homepage hero and professional-focus sections.
- About page with structured education and narrative sections.
- Active external profile rendering in appropriate groups.
- Footer identity/contact links.
- Controlled public media endpoint for profile image.
- Metadata for Home and About.

### Codex task sequence

1. Add Phase 2 models, constraints, migration, and repository/query tests.
2. Implement media validation/storage and the controlled media response.
3. Implement profile and About admin workflows.
4. Implement external-profile workflows and provider validation.
5. Implement Home/About/footer public views and metadata.
6. Run the Phase 2 security, accessibility, and responsive audit.

### Required tests

- Singleton profile cannot accidentally duplicate.
- Profile save requires owner and detects stale version.
- Valid JPEG/PNG/WebP uploads succeed.
- oversized, disguised, malformed, animated, and unsupported files fail.
- Failed image replacement retains previous media.
- Unauthorized/private media requests fail without leakage.
- Active About/education/profile records render; inactive records do not.
- Every provider validates approved schemes and rejects unsafe schemes.
- Disconnect removes a link from every public surface while retaining admin data.
- Reorder persists deterministically.
- Markdown sanitization blocks raw/unsafe content.

### Manual checks

- Home and About at compact, tablet, and desktop widths.
- Mobile menu and external links by keyboard.
- Profile fallback and real image layout shift.
- About prose readability and education chronology.
- Admin forms and image upload on narrow screens.

### Exit gate

- A visitor can understand the owner’s identity and reach active contact/professional profiles.
- The owner can maintain all Phase 2 content without source changes.
- Private/inactive records and image bytes are protected.
- Home and About meet accessibility and responsive acceptance criteria.

## 8. Phase 3 — Projects and categories

### Objective

Deliver the central portfolio feature: categorized projects with GitHub links, Markdown case studies, public filtering, and safe publishing.

### Prerequisites

- Phase 2 complete.
- At least two representative project drafts and category examples available for realistic testing.

### Deliverables

#### Data

- `Project`, `ProjectCategory`, and `ProjectCategoryAssignment`.
- Technology string-array policy.
- Optional project cover media relation.
- Publishing, slug, feature/order, SEO, and index constraints.

#### Admin

- Project list with status and actions.
- Create/edit forms.
- Markdown source and preview.
- Category assignment and technology entry.
- Repository/demo URL validation.
- Featured and display-order controls.
- Draft preview and publish/unpublish/delete flows.
- Category management with blocked deletion while assigned.

#### Public

- Projects index.
- Single-category filtering with shareable query parameter if selected during implementation.
- Project detail route.
- Featured project homepage section.
- Breadcrumbs, metadata, canonical URLs, and sitemap entries.

### Codex task sequence

1. Add project/category schema, migration, seed categories, and data tests.
2. Implement project/category validation and owner-only mutations.
3. Implement project admin list/editor/preview/publish workflows.
4. Implement category management and accessible ordering.
5. Implement project public list, filter, detail, homepage feature, and metadata.
6. Add end-to-end publishing and draft-leakage tests.
7. Audit performance, accessibility, and unsafe Markdown/URL payloads.

### Required tests

- Duplicate project/category slugs fail without overwrite.
- Draft project is absent from list, detail, sitemap, homepage, and metadata.
- Publication requires summary, description, and a category.
- Category many-to-many assignments persist and filter correctly.
- Assigned category deletion is blocked.
- Repository/demo unsafe schemes are rejected.
- Markdown raw HTML/script payloads do not execute.
- Filter empty state and reset work.
- Publishing/unpublishing invalidates public surfaces.
- Published stale edit is rejected.

### Manual checks

- Filter by keyboard and browser navigation.
- Long project title, many technologies, and missing optional links.
- Code blocks, tables, links, and long prose on mobile.
- Featured/non-featured ordering.
- Public not-found behavior for draft and unknown slugs.

### Exit gate

- The owner can create, preview, publish, update, unpublish, reorder, and delete projects.
- Visitors can browse/filter published projects and follow valid GitHub links.
- Draft content cannot be inferred publicly.
- Projects meet public metadata, accessibility, and performance requirements.

## 9. Phase 4 — Current reading and certifications

### Objective

Add current learning status and durable credential presentation, preserving their intentionally different lifecycles.

### Prerequisites

- Phase 3 complete.
- Representative current book data.
- At least one valid certification image for test content.

### Deliverables

#### Current reading

- `CurrentReading` model and migration.
- Admin list/editor.
- Connect, disconnect, reconnect, update progress, reorder, and delete.
- Homepage summary and `/reading` page.
- Intentional empty state and current-state explanation.

#### Certifications

- `Certification` model and image relation.
- Admin draft/editor/preview/publish workflow.
- Certificate image validation and atomic replacement.
- `/certifications` public page.
- Optional accessible enlarged-image dialog.
- Public media authorization tied to publication.

### Codex task sequence

1. Add Phase 4 schema/migration and lifecycle validation.
2. Implement current-reading admin and public surfaces.
3. Implement certification editor, media behavior, and publishing.
4. Implement homepage reading integration and certification metadata.
5. Add lifecycle, media, and end-to-end tests.
6. Audit current-state wording and certificate accessibility.

### Required tests

- Active reading entries appear and inactive ones do not.
- Disconnect preserves admin record and creates no completed history.
- Reconnect revalidates required fields.
- Current-reading order is deterministic.
- Certification draft may omit image; publication may not.
- Unpublished certification media is owner-only.
- Image replacement failure keeps the published certificate image.
- Unpublish removes certification and public media eligibility.
- Verification URLs reject unsafe schemes.

### Manual checks

- Reading page with zero, one, and several active entries.
- Long book titles, author names, and progress text.
- Certification image containment at different aspect ratios.
- Enlarged image dialog keyboard/focus behavior if implemented.

### Exit gate

- Current reading behaves as a transient public status with retained private inactive records.
- Certifications use durable editorial publishing and secure database-backed media.
- Both sections work responsively and accessibly.

## 10. Phase 5 — Math problem-solving journal with Markdown and LaTeX

### Objective

Deliver a historical recreational math journal with honest solution/AI context and safe, readable mathematical notation.

### Prerequisites

- Phase 4 complete.
- Markdown pipeline stable.
- A rendering-library decision recorded after reviewing current official documentation, security posture, accessibility behavior, server-rendering support, and bundle impact.
- At least three representative entries:
  - unsolved/in progress,
  - solved independently,
  - solved/reviewed with AI or reference assistance.

### Deliverables

#### Data

- `MathJournalEntry` and its enums.
- Conditional validation for solution status, answer availability, and AI assistance.
- Topics string-array normalization.
- Publishing/slug/SEO indexes.

#### Rendering

- Shared math-enabled Markdown pipeline.
- Inline and block LaTeX.
- Raw HTML disabled.
- Unsafe LaTeX features constrained.
- Accessible renderer output retained.
- Wide-equation overflow handling.
- Admin-local error feedback for invalid notation.

#### Admin

- Structured long-form journal editor.
- Markdown/LaTeX split preview.
- Solution-state and answer-availability controls.
- Conditional AI-assistance fields and contradiction prevention.
- Draft preview, publication review summary, publish/unpublish/delete.

#### Public

- Journal index with persistent hobby disclaimer.
- Journal detail with structured sections and disclosures.
- Homepage recent entries.
- Breadcrumbs, metadata, canonical URLs, and sitemap entries.

### Codex task sequence

1. Evaluate and document the exact math-rendering dependency choice against the requirements.
2. Add journal schema, enums, migration, conditional validation, and tests.
3. Build the secure server rendering pipeline and adversarial fixtures.
4. Implement the journal admin editor and preview.
5. Implement journal index/detail/homepage integration and disclaimer.
6. Add end-to-end scenarios for each solution/AI state.
7. Conduct accessibility, security, mobile-equation, and performance audits.

### Required tests

- Every solution status renders the correct public label.
- Independent solution plus AI assistance is rejected.
- AI usage requires a role summary to publish.
- Solved states require solution content.
- Source/answer availability combinations behave correctly.
- Draft entries are absent from all public surfaces.
- Inline and display math render from known fixtures.
- Unsafe HTML, links, macros, and renderer escape attempts do not execute.
- Invalid notation preserves source and fails safely.
- Long equations remain contained at 320px.
- Hobby disclaimer appears on index and detail context.

### Manual checks

- Screen-reader spot check of representative equations with the chosen renderer.
- Keyboard navigation through the long editor and preview.
- Dense notation, aligned equations, matrices, and ordinary prose.
- Entry with no source URL, unknown answer, and in-progress state.
- AI disclosure wording for accuracy and tone.

### Exit gate

- All representative journal states can be authored, previewed, and published honestly.
- Math rendering is safe, accessible within renderer capability, and responsive.
- The journal visibly communicates recreational intent without undermining professional presentation.

## 11. Phase 6 — Blog

### Objective

Add integrated long-form publishing using the proven editorial and Markdown foundations.

### Prerequisites

- Phase 5 complete.
- At least two representative post drafts, including code, table, blockquote, and long-form prose fixtures.

### Deliverables

#### Data and admin

- `BlogPost` model and migration.
- Admin list/editor.
- Markdown preview.
- Optional cover image.
- Draft/publish/unpublish/delete.
- SEO title/description.

#### Public

- Blog index in reverse publication order.
- Blog detail route.
- Homepage recent posts.
- Breadcrumbs, canonical metadata, social preview metadata, and sitemap entries.
- Reading typography and code presentation.

RSS, tags, comments, scheduling, and newsletter features remain outside v1.

### Codex task sequence

1. Add blog schema/migration and validation.
2. Implement blog admin workflow using shared editorial primitives.
3. Implement blog index/detail/homepage integration and metadata.
4. Add code highlighting using a server-compatible, accessible approach.
5. Add publishing, sanitization, and end-to-end tests.
6. Audit long-form readability and bundle cost.

### Required tests

- Draft post is absent publicly.
- Publication requires title, slug, excerpt, and body.
- Duplicate slug is rejected.
- Heading, list, table, quote, link, inline code, and fenced code fixtures render.
- Raw HTML and unsafe links do not execute.
- Published order uses `publishedAt` descending.
- Unpublish removes route, homepage card, sitemap entry, and public cover-media eligibility where applicable.

### Manual checks

- Long article on mobile and desktop.
- Code block horizontal scrolling and copy behavior if present.
- Heading hierarchy with authored content.
- Social metadata output.
- Empty blog index.

### Exit gate

- The owner can maintain a safe Markdown blog entirely through the CMS.
- Published posts are readable, discoverable, and correctly excluded when draft.

## 12. Phase 7 — Production hardening and launch

### Objective

Validate the whole system under production-like conditions, establish operational safety, and launch.

### Prerequisites

- Phases 1–6 complete.
- Production domain and deployment target selected.
- Managed PostgreSQL database selected with backup capability.
- GitHub OAuth production callback configured.
- Initial real content reviewed by the owner.

### Deliverables

#### Security

- Threat review for authentication, authorization, Markdown/LaTeX, uploads, media access, CSRF/origin handling, and secret management.
- Dependency vulnerability review.
- Security headers appropriate to the app, including a tested Content Security Policy.
- Rate limiting or equivalent abuse controls for authentication callbacks and upload/mutation endpoints where appropriate.
- Production error responses without sensitive details.

#### Accessibility

- Automated accessibility suite for representative routes.
- Manual keyboard pass for every public and admin workflow.
- Screen-reader spot checks for navigation, forms, dialogs, Markdown, and math.
- Contrast verification of semantic tokens and component states.
- Reduced-motion verification.

#### Performance

- Production-like Core Web Vitals measurement.
- Public JavaScript/bundle review.
- Database query review for N+1 and accidental `bytea` selection.
- Media caching, validators, dimensions, and response-header verification.
- Markdown/LaTeX rendering cost review.

#### SEO

- Unique metadata and canonical URLs.
- Production-origin sitemap with published pages only.
- Robots policy excluding admin, preview, and auth surfaces.
- Social-sharing previews.
- Structured data only where accurate.
- Not-found behavior for private/unknown slugs.

#### Data operations

- Automated managed-database backup schedule.
- Written restore procedure tested against a non-production database.
- Migration deployment/runbook.
- Seed policy that cannot overwrite production content.
- Orphan-media audit/cleanup procedure with dry-run support.

#### Observability

- Structured server logs with request correlation where practical.
- Error monitoring for server and client failures.
- Health checks that do not expose secrets.
- Alerts for repeated auth errors, database failures, and media-serving failures according to hosting capability.
- No visitor analytics requirement; operational monitoring is distinct from behavioral tracking.

#### Deployment

- Separate local, preview/staging, and production environment configuration.
- Production database uses encrypted connections where provided.
- Secrets stored in deployment secret management.
- Domain, TLS, OAuth callback, and canonical origin verified.
- Rollback plan for application deployment and forward-fix plan for migrations.

### Codex task sequence

1. Generate a requirements-to-test traceability report.
2. Run and fix the full static, unit, integration, end-to-end, and build suite.
3. Perform a targeted authorization/draft/media leakage audit.
4. Perform accessibility and responsive audits route by route.
5. Perform performance/query/bundle audits against production build.
6. Configure metadata, sitemap, robots, headers, and canonical origin.
7. Document and rehearse backup, restore, migration, and rollback runbooks.
8. Deploy staging, run smoke tests, then deploy production after owner content review.
9. Run post-deployment smoke tests and monitor errors.

### Required automated scenarios

- Public navigation through every section and representative detail page.
- Owner sign-in and non-owner denial.
- Draft create/preview/publish/unpublish for every editorial type.
- Connect/disconnect/reconnect for profile links and reading.
- Profile and certification media upload/replacement/failure/access.
- Project category filtering.
- Journal LaTeX and AI-disclosure states.
- Blog Markdown and code.
- Sitemap excludes all private records.
- Direct requests to admin, preview, mutation, and private media fail without owner authorization.

### Manual launch checklist

- Real content proofread and links verified.
- No placeholder names, OAuth URLs, images, or descriptions remain.
- Public email/contact choices reviewed for privacy.
- Profile and certificate alt text reviewed.
- Mobile navigation, all dialogs, and all forms tested by keyboard.
- 404/error pages tested.
- Social preview checked on representative platforms or validators.
- Backup exists and restore rehearsal succeeded.
- Monitoring receives a controlled test error.

### Exit gate

- Full CI and production build pass.
- No open critical/high security or accessibility defects.
- Core Web Vitals targets are met or documented exceptions are explicitly accepted.
- Backup/restore, migration, rollback, and monitoring procedures are operational.
- Production smoke tests pass after deployment.

## 13. Post-v1 backlog

These items require separate specifications before implementation:

- Parallel content revisions and private staging for edits to published records.
- Scheduled publication.
- Blog tags, RSS, reading time, search, and pagination.
- Math journal topic/solution filtering.
- Book-cover images or historical reading log.
- Automated third-party profile statistics.
- Additional administrators and roles.
- Light theme.
- Localization.
- Analytics dashboard.
- Contact form, comments, newsletter, or visitor accounts.
- Redirect history for changed slugs.
- Dedicated certification detail pages.
- General media library or rich Markdown media embedding.

## 14. Codex operating procedure

For each implementation task, use the following request pattern:

1. Name the roadmap phase and exact deliverable.
2. Instruct Codex to inspect the repository and relevant `/docs` files first.
3. State that existing unrelated changes must be preserved.
4. Ask for a short implementation plan when the task crosses multiple subsystems.
5. Require implementation with migrations/tests in the same task where feasible.
6. Require commands/checks to be run and failures to be reported accurately.
7. Require a summary of:
   - changed behavior,
   - changed files,
   - migration/environment impact,
   - tests run,
   - remaining risks.

Suggested task size:

- One model/migration plus its validation/repository tests.
- One admin workflow plus tests.
- One public feature slice plus metadata/accessibility tests.
- One focused hardening audit.

Avoid requests such as “build the whole portfolio” after Phase 0; smaller verified slices are easier to review and recover.

## 15. Requirement traceability

| Requirement area | Main phase | Final verification |
| --- | --- | --- |
| Authentication/owner allowlist | 1 | 7 security/E2E audit |
| Dark design/public/admin shell | 1 | 7 accessibility/performance |
| About, education, profile image | 2 | 7 full-route audit |
| External/contact/coding profiles | 2 | 7 link/privacy audit |
| Projects/categories/GitHub links | 3 | 7 publishing and SEO audit |
| Current reading connect/disconnect | 4 | 7 lifecycle E2E |
| Certifications and image context | 4 | 7 media/accessibility audit |
| Math journal/LaTeX/AI disclosure | 5 | 7 security/accessibility audit |
| Blog | 6 | 7 publishing/SEO audit |
| Backups, deployment, observability | 7 | Launch gate |

## 16. Project completion definition

The v1 project is complete when:

- Every P0 requirement is implemented or explicitly moved through an approved spec change.
- Every user story assigned to v1 meets its acceptance criteria.
- The owner can manage all in-scope content without source edits.
- Drafts and inactive content never leak publicly.
- Authentication and media access withstand direct-request testing.
- Public pages are responsive, accessible, discoverable, and performant.
- Math content renders safely with honest hobby and AI context.
- Production data is backed up and restorable.
- Operational documentation is sufficient to deploy and maintain the site using Codex-guided work.

