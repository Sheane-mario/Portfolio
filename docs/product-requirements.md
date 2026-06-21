# Product Requirements: Personal Portfolio CMS

## 1. Document purpose

This document defines the product requirements for a single-owner professional portfolio and content management system. It is the primary source of truth for what the product must do. Technical implementation details belong in the supporting specifications in this directory.

## 2. Product vision

Build a professional, self-managed portfolio that presents its owner as a data science, AI/ML, computer science, research, evolutionary-computation, and mathematical problem-solving enthusiast.

The public experience should communicate rigor, curiosity, and technical depth without becoming theatrical. Its visual language should subtly evoke chalkboards, mathematical notes, and terminal interfaces while remaining polished, accessible, and suitable for employers, collaborators, clients, and academic contacts.

The owner must be able to maintain all major public content through a protected admin dashboard without editing source code or redeploying for ordinary content changes.

## 3. Product principles

1. **Professional first:** visual personality must support—not distract from—clear professional communication.
2. **Owner-controlled:** the owner can create, update, publish, unpublish, reorder, connect, and disconnect content through the CMS.
3. **Safe publishing:** editorial content is private while in draft and becomes public only through an explicit publish action.
4. **Technical depth:** Markdown, code formatting, project categorization, and mathematical notation support serious technical writing.
5. **Honest context:** the math journal clearly frames mathematical exploration as a hobby rather than a professional credential.
6. **Accessible by default:** keyboard access, readable contrast, semantic structure, and responsive layouts are requirements, not polish.
7. **Durable content:** stable URLs, clear models, and provider-neutral infrastructure should support long-term growth.

## 4. Target audiences

### 4.1 Primary audiences

- Recruiters and hiring managers evaluating the owner for data science, AI/ML, software engineering, or research-oriented roles.
- Engineers, researchers, and potential collaborators evaluating technical interests and project experience.
- Academic contacts reviewing research interests, publications-adjacent work, and profiles such as Google Scholar or ResearchGate.

### 4.2 Secondary audiences

- Prospective freelance clients reviewing prior work and professional links.
- Competitive programmers and peers exploring coding profiles and projects.
- Readers interested in technical articles, books currently being studied, or recreational mathematics.

### 4.3 Administrator

- A single owner who signs in with one GitHub identity whose verified email
  matches the configured `ADMIN_EMAIL`.
- No editor, contributor, reviewer, or visitor account roles are required in v1.

## 5. Goals

### G-01 — Establish a coherent professional identity

Visitors should quickly understand who the owner is, what roles and fields they care about, and where to find evidence of their work.

### G-02 — Make portfolio content maintainable

The owner should maintain profile information, projects, external links, current reading, certifications, math journal entries, and blog posts through protected forms.

### G-03 — Support technical and mathematical writing

Project descriptions and blog posts must support Markdown. The math journal must support Markdown plus inline and block LaTeX when that section launches.

### G-04 — Preserve selected history

Projects, certifications, blog posts, and math journal entries form an enduring body of work. Current reading is intentionally transient and represents only what the owner is currently studying.

### G-05 — Publish safely and professionally

The product must protect drafts, reject unauthorized administrators, sanitize authored content, validate uploaded images, and meet baseline accessibility, SEO, responsiveness, and performance requirements.

## 6. Non-goals for v1

- Multiple administrators, role-based editorial permissions, or public user registration.
- Comments, likes, reactions, bookmarks, or other visitor-generated content.
- Newsletter subscriptions or email marketing.
- Scheduled publication.
- Automatic synchronization of statistics from GitHub, Codeforces, AtCoder, LeetCode, RepoVive, or other third-party services.
- A historical reading library, reading-completion tracker, ratings, or reviews.
- Full digital asset management, image editing, or arbitrary file uploads.
- Localization or translated content.
- A site analytics dashboard.
- Native mobile applications.
- Claims that the math journal represents professional mathematical practice.

## 7. Success criteria

The first production release is successful when:

- A new visitor can identify the owner’s professional focus and reach projects, About information, and contact links within two interactions from the home page.
- The owner can manage every in-scope content type without changing application source files.
- Draft projects, journal entries, certifications, and blog posts cannot be reached through public routes, feeds, metadata, or search-engine discovery surfaces.
- Project content can be categorized and filtered, and every active GitHub link opens the correct repository.
- Markdown renders consistently and safely; math journal notation renders inline and in display blocks.
- Profile and certification images can be uploaded, replaced, served, and described with alternative text.
- The public experience works at supported mobile, tablet, and desktop widths and passes the accessibility acceptance gates in this specification.
- Critical public routes meet the performance budgets defined in section 12 under production-like conditions.
- The owner can recover from normal validation and network failures without losing already persisted content.

## 8. Product scope and functional requirements

Priority labels:

- **P0:** required for the first production launch of the relevant phase.
- **P1:** important enhancement after the core behavior is stable.
- **P2:** optional future enhancement and not part of the committed v1 scope.

### 8.1 Public site shell and homepage

| ID | Priority | Requirement |
| --- | --- | --- |
| PUB-001 | P0 | The public site must provide a consistent header, primary navigation, main-content landmark, and footer. |
| PUB-002 | P0 | The homepage must introduce the owner with name, professional headline, short summary, profile image when configured, and clear links to About and Projects. |
| PUB-003 | P0 | The homepage must feature a curated subset of published projects, active current-reading entries, recent published math journal entries, recent published blog posts, and selected external profiles where content exists. |
| PUB-004 | P0 | Homepage sections with no public content must be omitted or replaced by a concise intentional empty state; they must not show broken grids or placeholder data. |
| PUB-005 | P0 | All pages must expose a skip link, meaningful document title, visible keyboard focus, and responsive navigation. |
| PUB-006 | P1 | The homepage may include restrained decorative mathematical or terminal motifs that are hidden from assistive technology and do not impair readability. |

### 8.2 About

| ID | Priority | Requirement |
| --- | --- | --- |
| ABT-001 | P0 | The About page must support an owner-authored biographical introduction in Markdown. |
| ABT-002 | P0 | The owner must be able to manage structured education records with institution, qualification or field, optional date range, optional location, display order, and optional description. |
| ABT-003 | P0 | The owner must be able to manage ordered narrative sections for passions, hobbies, self-learning, interests, and other biographical themes. |
| ABT-004 | P0 | The page must communicate interest in data science, AI/ML, research, evolutionary algorithms/programming, computer science, and recreational mathematical problem solving when supplied in the content. |
| ABT-005 | P0 | About content must remain editable without a deployment. |

### 8.3 Projects

| ID | Priority | Requirement |
| --- | --- | --- |
| PRJ-001 | P0 | Visitors must be able to browse all published projects and open a dedicated project detail page. |
| PRJ-002 | P0 | Each project must support title, slug, summary, Markdown description, status, publication date, optional cover image, optional repository URL, optional live/demo URL, technology labels, display order, and featured state. |
| PRJ-003 | P0 | Projects must support one or more reusable categories such as Research, Software Engineering, AI/ML, Data Science, and Evolutionary Computation. |
| PRJ-004 | P0 | Visitors must be able to filter projects by category without losing a usable no-results state. |
| PRJ-005 | P0 | Repository and demo links must be visibly identified as external destinations and use safe external-link behavior. |
| PRJ-006 | P0 | Draft projects must be available only to the authenticated owner through admin editing or preview flows. |
| PRJ-007 | P1 | Project list filters may be reflected in the URL so filtered views are shareable and browser navigation behaves predictably. |

### 8.4 External profiles and contact links

| ID | Priority | Requirement |
| --- | --- | --- |
| LNK-001 | P0 | The owner must be able to add, edit, reorder, activate, deactivate, and remove typed external-profile links. |
| LNK-002 | P0 | Supported provider types must include WhatsApp, Gmail/email, Telegram, Discord, LinkedIn, Facebook, Instagram, X, Google Scholar, ResearchGate, Upwork, GitHub, Codeforces, AtCoder, RepoVive, LeetCode, and a generic custom link. |
| LNK-003 | P0 | A disconnected or inactive profile must disappear from all public surfaces without deleting its saved configuration. |
| LNK-004 | P0 | Public links must use an appropriate URL scheme and accessible label; email and messaging links must not be forced into ordinary `https` validation when their schemes differ. |
| LNK-005 | P0 | The UI must distinguish professional, research, competitive-programming, social, contact, and freelance links through grouping or labels without requiring separate database columns. |
| LNK-006 | P1 | The owner may choose whether an active link is featured on the homepage in addition to appearing on its normal profile/contact surface. |

### 8.5 Profile picture

| ID | Priority | Requirement |
| --- | --- | --- |
| IMG-001 | P0 | The owner must be able to upload, preview, replace, and remove the profile picture. |
| IMG-002 | P0 | The image must be stored in PostgreSQL with metadata and served through a controlled media endpoint. |
| IMG-003 | P0 | The upload flow must require useful alternative text unless the product explicitly treats the image as decorative. |
| IMG-004 | P0 | Replacing an image must not leave the profile in a broken intermediate state if the new upload fails. |

### 8.6 Current reading

| ID | Priority | Requirement |
| --- | --- | --- |
| READ-001 | P0 | Visitors must be able to view the books or learning resources the owner is currently reading or following. |
| READ-002 | P0 | Each entry must support title, author, current chapter or section, a Markdown book description, a Markdown description of current learning/work based on the book, optional external reference URL, optional temporary HTTPS cover-image URL, display order, and active state. |
| READ-003 | P0 | The owner must be able to connect and disconnect an entry. Disconnecting must immediately remove it from public views while preserving it privately unless explicitly deleted. |
| READ-004 | P0 | The public product must not present inactive records as a completed-book history. |
| READ-005 | P0 | The section must provide a thoughtful empty state when no books are active. |
| READ-006 | P0 | A temporary HTTPS-only cover-image URL may be configured until controlled database-backed media is implemented; the URL bridge remains subject to the same reliability and privacy cautions as other remote images. |

### 8.7 Math problem-solving journal

| ID | Priority | Requirement |
| --- | --- | --- |
| MATH-001 | P0 | Visitors must be able to browse published journal entries and open stable detail pages. |
| MATH-002 | P0 | Every journal list and detail experience must make clear that this is recreational exploration for learning and enjoyment, not professional mathematical work. |
| MATH-003 | P0 | Entries must support title, slug, excerpt, source attribution, source URL, problem statement, approach, current challenges, solution status, answer availability, owner solution, AI-assistance disclosure, AI approach, elegance assessment, alternative perspective, comparative assessment, and concluding notes. |
| MATH-004 | P0 | Long-form journal fields must support sanitized Markdown and both inline and block LaTeX notation. |
| MATH-005 | P0 | The solution state must distinguish at least unsolved, in progress, solved independently, solved with assistance, and reviewed an existing solution. |
| MATH-006 | P0 | Entries must preserve history: unpublishing hides an entry publicly but does not convert the feature into a transient current-state list. |
| MATH-007 | P0 | If AI assistance was used, the public entry must make that fact and the described role of AI visible. |
| MATH-008 | P0 | Source attribution and answer availability must be represented honestly, including cases where no source URL or official answer exists. |
| MATH-009 | P1 | Journal browsing may support filtering by solution state or topic after a useful volume of entries exists. |

### 8.8 Certifications

| ID | Priority | Requirement |
| --- | --- | --- |
| CERT-001 | P0 | Visitors must be able to browse published certifications with title, issuer, issue date, optional credential identifier, optional verification URL, context/description, and certificate image. |
| CERT-002 | P0 | The owner must be able to configure and replace a temporary HTTPS certificate-image URL with descriptive alternative text. The existing PostgreSQL media relation remains the intended controlled-upload replacement. |
| CERT-003 | P0 | Certification records must use draft/publish behavior. |
| CERT-004 | P0 | The public UI must remain useful when a certification has no verification URL or credential identifier. |
| CERT-005 | P0 | Certificate images must have descriptive alternative text and a controlled full-size viewing experience. |

### 8.9 Blog

| ID | Priority | Requirement |
| --- | --- | --- |
| BLOG-001 | P0 | Visitors must be able to browse published posts in reverse publication order and open stable post detail pages. |
| BLOG-002 | P0 | Posts must support title, slug, excerpt, Markdown body, draft/published/archived status, publication date, optional temporary HTTPS cover-image URL, and SEO metadata. |
| BLOG-003 | P0 | Blog Markdown must support headings, lists, links, blockquotes, tables, code blocks, and inline code. |
| BLOG-004 | P0 | Draft posts must not appear in public lists, route resolution, sitemap output, feeds, or public metadata. |
| BLOG-005 | P1 | Blog tags, estimated reading time, and an RSS feed may be introduced after core publishing is stable. |

### 8.10 Admin dashboard

| ID | Priority | Requirement |
| --- | --- | --- |
| ADM-001 | P0 | All `/admin` pages and mutation endpoints must require an authenticated, allowlisted owner. |
| ADM-002 | P0 | The dashboard must expose management areas for profile, About, projects, categories, external profiles, current reading, math journal, certifications, blog, and media associated with those records. |
| ADM-003 | P0 | Editorial content types must support create, save draft, preview, publish, unpublish, edit, reorder where relevant, and delete. |
| ADM-004 | P0 | Publishing and destructive actions must be explicit and visually distinct from ordinary saving. |
| ADM-005 | P0 | Forms must show field-level validation, preserve entered values after validation errors, and warn before abandoning unsaved changes. |
| ADM-006 | P0 | Markdown fields must provide source editing and rendered preview. Math journal editing must additionally preview LaTeX. |
| ADM-007 | P0 | List views must show status, last-updated time, and relevant actions; they must support useful empty and loading states. |
| ADM-008 | P0 | Duplicate slugs, invalid links, unsupported images, oversized images, and failed saves must produce actionable errors. |
| ADM-009 | P1 | The dashboard may provide summary counts and recently updated content, but it is not an analytics product. |

## 9. Publishing and content rules

### 9.1 Publishing states

- Editorial records use `DRAFT` and `PUBLISHED` in v1. Projects and blog posts
  additionally support `ARCHIVED` for private historical records.
- Saving a draft does not publish it.
- Publishing is an explicit owner action.
- Unpublishing returns a record to `DRAFT`, removes it from all public discovery surfaces, and retains its content and slug.
- `publishedAt` is set on first publication and may be preserved across later edits and unpublishing unless the owner explicitly republishes as a new date through a future feature.
- Scheduled publication is outside v1. `ARCHIVED` is available to Projects and
  Blog posts and is never publicly visible.

### 9.2 Slugs

- Slugs are human-readable, URL-safe, and unique within their content type.
- The UI may generate an initial slug from a title, but the owner can edit it before publication.
- Published slugs are treated as stable. Changing one requires an explicit warning that existing links may break.
- Automatic redirect history is not required in v1; therefore slug changes after publication should be rare and deliberate.

### 9.3 Ordering

- Ordered collections use deterministic integer positions.
- Reordering must be explicit and persist across sessions.
- Public queries must have a stable secondary sort, such as publication date or identifier, to prevent inconsistent ordering.

### 9.4 Preview

- Preview must render draft content using the same presentation rules as the public detail page.
- Preview access must remain owner-only.
- Preview URLs must not be indexed or exposed in public navigation or metadata.

## 10. Authentication and authorization

### 10.1 Authentication

- Auth.js must provide GitHub OAuth sign-in.
- Authentication alone is insufficient for admin access.

### 10.2 Owner allowlist

- The server must compare a verified email returned by GitHub against the
  normalized `ADMIN_EMAIL` deployment setting.
- Email matching is case-insensitive and exact. A GitHub account without the
  configured verified email is not an authorized owner.
- A valid GitHub user who is not allowlisted must be denied access and must not receive an admin session with mutation privileges.
- Authorization must be enforced server-side for page access, data access, media mutations, previews, and every content mutation.

### 10.3 Session behavior

- Sessions must use secure, HTTP-only cookies in production.
- Sign-out must invalidate access to protected pages and mutation endpoints.
- Authentication errors must not reveal sensitive configuration or whether unrelated accounts exist.

## 11. Content safety and security

### 11.1 Markdown and LaTeX

- Raw HTML in authored Markdown must be disabled by default.
- If raw HTML is ever enabled, it must pass through a strict allowlist sanitizer before output.
- Links must reject unsafe protocols such as `javascript:`.
- Code blocks and mathematical notation must render as text/structured output, never executable client code.
- LaTeX commands that enable arbitrary HTML, file access, URLs outside the approved rendering model, or macro abuse must be disabled or constrained.

### 11.2 Input validation

- Client-side validation may improve usability but never replaces server-side validation.
- All URLs, slugs, enumerations, text lengths, file sizes, and foreign-key references must be validated server-side.
- Database constraints must enforce important uniqueness and relationship invariants.

### 11.3 Image uploads

- Allowed v1 image formats: JPEG, PNG, and WebP. Animated images and SVG uploads are excluded.
- Default maximum upload size: 5 MB per image.
- File type must be determined from trusted content inspection/signature validation, not filename or browser-provided MIME type alone.
- Images must store MIME type, byte length, dimensions, checksum, alternative text, and creation/update timestamps.
- Media responses must set correct content type, content length where practical, cache policy, `X-Content-Type-Options: nosniff`, and authorization rules where applicable.
- Original filenames are metadata only and must not become executable paths.
- Image replacement must be transactional from the referencing record’s perspective.

### 11.4 General security

- Secrets must remain in environment configuration and must never be exposed to the browser or committed.
- Mutation requests must use Auth.js/Next.js protections appropriate to the chosen server-action or route-handler mechanism, including origin and CSRF considerations.
- Error responses and logs must not expose OAuth tokens, session tokens, raw image bytes, database credentials, or private draft content.
- Dependencies must be reviewed for known vulnerabilities before production release.

## 12. Non-functional requirements

### 12.1 Accessibility

The public site and admin dashboard must target WCAG 2.2 AA:

- Text and meaningful icons meet required contrast ratios.
- Every function is operable by keyboard.
- Focus order follows reading order, and focus indicators remain visible.
- Forms have persistent labels, clear instructions, associated errors, and error summaries where appropriate.
- Page structure uses semantic landmarks and hierarchical headings.
- Images have suitable alternative text or are explicitly decorative.
- Color is never the only means of conveying status.
- Motion respects `prefers-reduced-motion`.
- Math output exposes meaningful assistive semantics supported by the selected renderer.

### 12.2 Responsive behavior

- Core experiences must work from 320 CSS pixels through large desktop widths without horizontal page scrolling.
- Dense content such as code, equations, and admin tables may use contained horizontal scrolling with visible affordances.
- Navigation must remain keyboard and screen-reader accessible in both desktop and collapsed mobile forms.
- Admin forms must remain usable on mobile, though desktop is the primary authoring environment.

### 12.3 Performance budgets

Measured on production-like infrastructure for representative public pages:

- Target Core Web Vitals at the 75th percentile: LCP at or below 2.5 seconds, INP at or below 200 ms, and CLS at or below 0.1.
- Public pages should minimize client-side JavaScript and default to server-rendered/static-compatible content where possible.
- Profile and certification images must be served with appropriate dimensions and responsive behavior.
- Database-backed media must support cache validators and avoid loading full image records in unrelated content queries.
- Markdown and LaTeX rendering choices must avoid unnecessary hydration of otherwise static content.

### 12.4 Reliability and data integrity

- Failed writes must not leave partially updated record relationships.
- Database migrations must be versioned and repeatable.
- Production data must have a documented backup and restore process before launch.
- User-facing errors should provide recovery actions; server logs should retain diagnostic context without secrets.

### 12.5 SEO and discoverability

- Every public route must provide a unique title and useful meta description.
- Published detail pages must define canonical URLs and social-sharing metadata.
- The site must generate sitemap entries only for public, published routes.
- Drafts, previews, admin routes, authentication routes, and media administration surfaces must not be indexed.
- Semantic HTML and stable URLs are required.
- Structured data may be added for person/profile, articles, and creative works where accurate.

### 12.6 Browser support

- Support the current and previous major versions of Chrome, Edge, Firefox, and Safari at release time.
- Progressive enhancement is preferred; core reading and navigation must not depend on decorative effects.

## 13. Data and privacy

- The product stores owner-authored public content, authentication account/session data required by Auth.js, and uploaded image bytes.
- The public site must not expose private OAuth tokens, private email addresses not explicitly configured as public, inactive links, drafts, or admin-only metadata.
- Contact links are public only when the owner explicitly activates them.
- No visitor profiling, advertising, or analytics tracking is required in v1.
- If analytics is added later, it requires a separate privacy and consent review.

## 14. Dependencies and constraints

- Next.js App Router and TypeScript.
- PostgreSQL as the system of record.
- Prisma for schema and database access.
- Auth.js with GitHub OAuth.
- Tailwind CSS and shadcn/ui.
- Markdown rendering with sanitization.
- LaTeX rendering introduced with the math journal.
- Images stored in PostgreSQL, with metadata separated from binary selection in ordinary queries.
- English-only content and interface in v1.

## 15. Release acceptance checklist

A release for a phase is acceptable only when:

- All P0 requirements assigned to that phase are implemented and tested.
- Unauthorized users cannot access protected data or mutations.
- Draft content is absent from every public discovery path.
- New migrations apply cleanly to an empty database and the supported deployment database.
- Automated checks pass, and manual keyboard/responsive checks cover affected routes.
- Error, empty, loading, and success states are present for new workflows.
- Relevant specs are updated if implementation decisions changed.
