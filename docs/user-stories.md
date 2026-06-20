# User Stories and Acceptance Criteria

## 1. Purpose

This document translates the product requirements into testable user outcomes. It covers two personas:

- **Visitor:** an unauthenticated person exploring the owner’s profile and work.
- **Owner:** the single allowlisted administrator maintaining the site.

Priority:

- **P0:** required for the first release of the relevant feature.
- **P1:** valuable follow-up.

## 2. Global acceptance rules

These rules apply to all stories unless a story explicitly overrides them:

1. Public content is visible only when its record is `PUBLISHED` or, for non-editorial current-state records, explicitly active.
2. Admin pages, preview pages, and mutation operations require an authenticated allowlisted owner.
3. Validation occurs on the server, with equivalent client feedback where useful.
4. All interactive controls are keyboard operable and have accessible names.
5. Every view has defined loading, empty, success, and error behavior.
6. External links are clearly labeled and protected against unsafe URL schemes.
7. Markdown is sanitized, and raw HTML is disabled by default.

## 3. Epic A — Discover the portfolio

### US-A01 — Understand the owner quickly

**Priority:** P0  
**As a** visitor,  
**I want** a concise introduction on the homepage,  
**so that** I can understand the owner’s professional identity and interests quickly.

**Acceptance criteria**

- The homepage displays the configured name, headline, summary, and profile image if one is active.
- The content communicates the owner’s focus without relying solely on decorative visuals.
- Clear links lead to About and Projects.
- Missing optional profile data does not create blank labels or broken image placeholders.
- The primary heading and page title identify the owner.

### US-A02 — Navigate all major areas

**Priority:** P0  
**As a** visitor,  
**I want** consistent navigation,  
**so that** I can move among About, Projects, Reading, Math Journal, Certifications, and Blog.

**Acceptance criteria**

- Desktop and mobile navigation expose the same destinations.
- The current section is identifiable without relying on color alone.
- Navigation is usable with keyboard only.
- Opening and closing mobile navigation manages focus predictably.
- A skip link moves focus to the main content.

### US-A03 — Scan featured and recent work

**Priority:** P0  
**As a** visitor,  
**I want** curated content summaries on the homepage,  
**so that** I can decide what to explore.

**Acceptance criteria**

- Only published or active records appear.
- Featured projects use explicit owner curation and deterministic ordering.
- Recent blog and journal entries are ordered by publication date.
- Each card identifies its content type and provides a meaningful link label.
- An absent content type does not leave an empty decorative section.

### US-A04 — Use the site on different devices

**Priority:** P0  
**As a** visitor,  
**I want** the site to remain readable and usable on mobile, tablet, and desktop,  
**so that** I can browse from any common device.

**Acceptance criteria**

- Pages remain usable at widths from 320 CSS pixels upward.
- Prose maintains a comfortable line length on large screens.
- Code and wide equations scroll within their content region rather than forcing the page width.
- Touch targets and spacing are sufficient for mobile interaction.

## 4. Epic B — Learn about the owner

### US-B01 — Read the owner’s story

**Priority:** P0  
**As a** visitor,  
**I want** to read a structured but personal About page,  
**so that** I understand the owner’s development, passions, and hobbies.

**Acceptance criteria**

- The page combines a Markdown introduction with ordered narrative sections.
- Structured education entries are visually distinguishable.
- Interests can include data science, AI/ML, research, evolutionary computation, computer science, self-learning, and recreational mathematics.
- Markdown links and formatting render safely.
- Empty optional sections are omitted.

### US-B02 — Maintain About narrative

**Priority:** P0  
**As the** owner,  
**I want** to edit and reorder About sections,  
**so that** the page can evolve with my experience.

**Acceptance criteria**

- The owner can create, edit, reorder, activate/deactivate, and delete narrative sections.
- Each section supports a heading and Markdown body.
- A rendered preview is available before saving.
- Deactivating a section removes it publicly without deleting its content.
- Reordering persists and is reflected publicly.

### US-B03 — Maintain education history

**Priority:** P0  
**As the** owner,  
**I want** to manage structured education entries,  
**so that** qualifications are consistent and easy to scan.

**Acceptance criteria**

- Institution and qualification/field are required.
- Date range, location, description, and external URL are optional.
- Invalid date ordering is rejected when both dates are supplied.
- Entries can be reordered and activated/deactivated.

## 5. Epic C — Explore and manage projects

### US-C01 — Browse published projects

**Priority:** P0  
**As a** visitor,  
**I want** a project index with concise summaries,  
**so that** I can assess the owner’s body of work.

**Acceptance criteria**

- Only published projects appear.
- Every card includes title, summary, and assigned categories.
- Featured state may affect homepage placement but does not hide non-featured projects from the project index.
- The project index has a useful empty state.

### US-C02 — Filter projects by category

**Priority:** P0  
**As a** visitor,  
**I want** to filter projects by categories such as Research or AI/ML,  
**so that** I can focus on relevant work.

**Acceptance criteria**

- Available filters come from categories assigned to at least one published project.
- Selecting a filter updates the visible results and selected state.
- A no-results state explains how to clear or change the filter.
- The control is usable by keyboard and announced meaningfully to assistive technology.
- If filters are URL-backed, refresh and browser back/forward preserve expected state.

### US-C03 — Read a project case study

**Priority:** P0  
**As a** visitor,  
**I want** a detailed project page,  
**so that** I can understand the project’s purpose, approach, and technologies.

**Acceptance criteria**

- The page displays title, summary, categories, technologies, and sanitized Markdown description.
- Repository and demo links appear only when configured.
- External links clearly identify their destinations.
- Unknown slugs and draft projects return the public not-found experience.
- Metadata and canonical URL describe the project.

### US-C04 — Create a project draft

**Priority:** P0  
**As the** owner,  
**I want** to create and privately save a project,  
**so that** I can develop its presentation before publication.

**Acceptance criteria**

- Title, slug, summary, description, and at least one category are required before publication.
- A draft can be saved with a smaller documented minimum: title plus unique slug.
- Slugs are normalized and checked for uniqueness within projects.
- Duplicate slugs show a field-level error and preserve all other form input.
- Saving a draft does not make it publicly reachable.

### US-C05 — Preview and publish a project

**Priority:** P0  
**As the** owner,  
**I want** to preview a draft and publish it explicitly,  
**so that** I can verify its public presentation.

**Acceptance criteria**

- Preview uses the public project layout and current unsaved or most recently saved draft content, according to the workflow defined in `admin-workflows.md`.
- Preview requires owner authorization and carries noindex behavior.
- Publishing validates all required public fields.
- On success, the project appears on its public URL and relevant lists.
- On failure, the project remains a draft and the error explains what must be fixed.

### US-C06 — Unpublish, reorder, or delete a project

**Priority:** P0  
**As the** owner,  
**I want** to control project visibility and ordering,  
**so that** the portfolio remains current.

**Acceptance criteria**

- Unpublishing removes the project from all public surfaces while retaining its content.
- Reordering affects deterministic list order where manual order is used.
- Deleting requires confirmation that names the project and explains permanence.
- A failed delete leaves the record intact.

### US-C07 — Manage categories

**Priority:** P0  
**As the** owner,  
**I want** reusable project categories,  
**so that** projects can be organized consistently.

**Acceptance criteria**

- Category name and slug are unique.
- A category cannot be deleted silently while assigned to projects.
- The owner must either remove assignments first or confirm a workflow that safely detaches them.
- Category renaming updates display labels without changing its slug unless explicitly requested.

## 6. Epic D — Use external profiles and contact links

### US-D01 — Reach an external profile

**Priority:** P0  
**As a** visitor,  
**I want** clearly labeled links to professional, research, coding, social, freelance, and contact profiles,  
**so that** I can verify work or make contact.

**Acceptance criteria**

- Only active profiles appear publicly.
- Each profile has an accessible provider label and optional public handle/label.
- Provider-appropriate schemes are supported, including `mailto:` where configured.
- External web destinations use safe new-context behavior when opened in a new tab.
- The site does not claim live statistics or synchronization.

### US-D02 — Connect a profile

**Priority:** P0  
**As the** owner,  
**I want** to add and activate an external profile,  
**so that** visitors can reach it.

**Acceptance criteria**

- The owner selects a supported provider or Custom.
- Provider, label/handle, destination, group, active state, display order, and homepage-featured state can be managed.
- The destination is validated according to provider or scheme.
- Activating a valid profile makes it appear in configured public surfaces.

### US-D03 — Disconnect without losing configuration

**Priority:** P0  
**As the** owner,  
**I want** to disconnect a profile temporarily,  
**so that** it disappears publicly without being erased.

**Acceptance criteria**

- Disconnecting sets the profile inactive.
- The profile disappears from homepage, footer, About/contact areas, and any provider grouping.
- Its stored destination and metadata remain available in admin.
- Reconnecting restores it using the stored data.

## 7. Epic E — Manage the profile image

### US-E01 — View the owner’s profile image

**Priority:** P0  
**As a** visitor,  
**I want** a properly sized profile image,  
**so that** the portfolio has a recognizable personal identity.

**Acceptance criteria**

- The image is requested through the controlled media endpoint.
- The response has the correct MIME type, safe headers, cache behavior, and no content sniffing.
- The page reserves image dimensions to avoid layout shift.
- Missing or removed media produces a designed fallback, not a broken-image icon.

### US-E02 — Upload or replace the profile image

**Priority:** P0  
**As the** owner,  
**I want** to upload and replace my profile image,  
**so that** it remains current.

**Acceptance criteria**

- JPEG, PNG, and WebP up to 5 MB are accepted when their content signature is valid.
- Unsupported, malformed, animated, oversized, or disguised files are rejected with an actionable message.
- The owner previews the selected image and supplies alternative text.
- A failed replacement leaves the previous image active.
- A successful replacement updates the public image and does not expose the binary in ordinary profile queries.

## 8. Epic F — Share current reading

### US-F01 — See what the owner is learning now

**Priority:** P0  
**As a** visitor,  
**I want** to see current books and study progress,  
**so that** I understand the owner’s present learning interests.

**Acceptance criteria**

- Only active reading entries appear.
- Each entry displays title, author, current chapter/section when supplied, and brief learning/work context.
- Optional reference links are clearly external.
- The page does not present inactive records as reading history.

### US-F02 — Add or update a current-reading entry

**Priority:** P0  
**As the** owner,  
**I want** to record a book and my current progress,  
**so that** the public status stays accurate.

**Acceptance criteria**

- Title and author are required.
- Current chapter/section and learning/work context can be edited repeatedly.
- The owner can set display order and active state.
- Saving valid changes updates the public entry when active.

### US-F03 — Disconnect a finished or paused book

**Priority:** P0  
**As the** owner,  
**I want** to disconnect a book,  
**so that** it no longer appears as current reading.

**Acceptance criteria**

- Disconnecting immediately removes it from public pages.
- The record remains available in admin as inactive.
- Permanent deletion is a separate confirmed action.
- No automatic “completed” archive is created.

## 9. Epic G — Explore and maintain the math journal

### US-G01 — Understand the journal’s intent

**Priority:** P0  
**As a** visitor,  
**I want** clear context for the journal,  
**so that** I understand it is recreational problem solving rather than a professional mathematics claim.

**Acceptance criteria**

- The journal index includes a concise persistent disclaimer.
- Detail pages include or link to the same context.
- The wording is respectful and confident, not apologetic or misleading.

### US-G02 — Browse historical entries

**Priority:** P0  
**As a** visitor,  
**I want** to browse published problems over time,  
**so that** I can follow the owner’s mathematical exploration.

**Acceptance criteria**

- Entries appear in reverse publication order unless the owner sets a supported manual order.
- Cards include title, excerpt, solution state, source when available, and publication date.
- Draft entries do not appear.
- The list provides an intentional empty state before the first publication.

### US-G03 — Read mathematical content

**Priority:** P0  
**As a** visitor,  
**I want** readable Markdown and mathematical notation,  
**so that** I can understand the problem and approaches.

**Acceptance criteria**

- Inline and display LaTeX render without executing unsafe commands.
- Long equations have a contained responsive fallback.
- Markdown structure, code, links, and tables are sanitized and styled consistently.
- Source, solution state, answer availability, and AI-assistance status are visible.
- Unknown or draft entry slugs return the public not-found experience.

### US-G04 — Record an evolving problem

**Priority:** P0  
**As the** owner,  
**I want** to document an unsolved or in-progress problem,  
**so that** the journal captures the process rather than only polished answers.

**Acceptance criteria**

- A draft can represent `UNSOLVED` or `IN_PROGRESS`.
- The owner can record source, problem statement, attempted approach, obstacles, and current state.
- A completed owner solution is not required for these states.
- The preview clearly displays the selected state.

### US-G05 — Document a solved problem and comparison

**Priority:** P0  
**As the** owner,  
**I want** to record my solution, existing answers, AI assistance, and alternative perspectives,  
**so that** the entry honestly compares approaches.

**Acceptance criteria**

- The owner can select a precise solution state.
- Answer availability can be unknown, unavailable, or available.
- If AI assistance is marked as used, the form requires a meaningful disclosure of its role before publication.
- AI approach, elegance assessment, owner’s alternative perspective, and comparative assessment are independently optional except where required by selected flags.
- Public output does not imply independent solving when assistance was recorded.

### US-G06 — Preview LaTeX and handle invalid notation

**Priority:** P0  
**As the** owner,  
**I want** a rendered preview while editing,  
**so that** I can correct notation before publication.

**Acceptance criteria**

- Markdown and LaTeX preview uses the public rendering pipeline.
- Invalid LaTeX produces a localized, non-destructive error or readable fallback.
- A rendering error does not erase source text.
- Publication is blocked only for errors classified as unsafe or structurally invalid by the chosen renderer policy.

### US-G07 — Preserve entries

**Priority:** P0  
**As the** owner,  
**I want** journal history to remain manageable over time,  
**so that** previous exploration is not lost.

**Acceptance criteria**

- Editing updates an existing entry rather than replacing it with a transient status record.
- Unpublishing preserves all entry data.
- Permanent deletion requires explicit confirmation.
- There is no connect/disconnect behavior that implicitly discards old journal entries.

## 10. Epic H — Present certifications

### US-H01 — Browse certifications

**Priority:** P0  
**As a** visitor,  
**I want** to inspect certifications and their context,  
**so that** I can understand formal learning and credentials.

**Acceptance criteria**

- Only published certifications appear.
- Title, issuer, issue date, context, and certificate image are displayed.
- Credential identifier and verification URL appear only when configured.
- The image has descriptive alternative text and a keyboard-accessible enlarged view if enlargement is offered.

### US-H02 — Create a certification draft with image

**Priority:** P0  
**As the** owner,  
**I want** to upload a certificate and describe it,  
**so that** I can publish it professionally.

**Acceptance criteria**

- Title and issuer are required for a draft; all public requirements are validated at publication.
- Image validation follows the common image policy.
- Context supports Markdown if specified by the data model; rendered output is sanitized.
- The draft remains private until published.

### US-H03 — Replace a certificate image

**Priority:** P0  
**As the** owner,  
**I want** to replace an incorrect certificate image,  
**so that** the public record remains accurate.

**Acceptance criteria**

- The current image remains active until the replacement is validated and stored.
- The owner can preview the replacement.
- Failed replacement does not break the published certification.
- Successful replacement invalidates or versions relevant media caches.

## 11. Epic I — Read and publish blog posts

### US-I01 — Browse blog posts

**Priority:** P0  
**As a** visitor,  
**I want** to browse published writing,  
**so that** I can learn from the owner’s technical interests and experience.

**Acceptance criteria**

- Posts are ordered by publication date descending.
- Cards display title, excerpt, and publication date.
- Drafts never appear.
- Empty state explains that writing will appear here when published.

### US-I02 — Read a blog post

**Priority:** P0  
**As a** visitor,  
**I want** a comfortable long-form reading view,  
**so that** I can follow technical content.

**Acceptance criteria**

- Headings, lists, tables, quotes, links, inline code, and fenced code render safely.
- Content has readable line length and responsive overflow behavior.
- The page provides title, publication date, canonical URL, and social metadata.
- Unknown and draft slugs resolve as public not found.

### US-I03 — Draft, preview, and publish a post

**Priority:** P0  
**As the** owner,  
**I want** a Markdown writing workflow,  
**so that** I can maintain a blog within the portfolio.

**Acceptance criteria**

- Draft minimum fields are title and unique slug.
- Publication requires title, slug, excerpt, and non-empty body.
- Preview uses the public blog layout and is owner-only.
- Explicit publish and unpublish actions control public visibility.
- Unsafe Markdown is removed or rejected according to the rendering policy.

## 12. Epic J — Authenticate and administer safely

### US-J01 — Sign in as the owner

**Priority:** P0  
**As the** owner,  
**I want** to sign in using GitHub,  
**so that** I can access the CMS without maintaining a password.

**Acceptance criteria**

- The sign-in page offers GitHub authentication.
- A successfully authenticated account is compared server-side with the configured allowlisted GitHub account ID.
- The allowlisted account reaches the admin dashboard.
- Authentication failures show a safe, actionable error without revealing secrets.

### US-J02 — Reject a non-owner GitHub user

**Priority:** P0  
**As the** owner,  
**I want** other GitHub users denied,  
**so that** authentication cannot be mistaken for authorization.

**Acceptance criteria**

- A valid but non-allowlisted GitHub user cannot access any admin page, preview, protected media, or mutation.
- Direct requests to protected endpoints receive an appropriate denial or redirect.
- No draft titles, counts, IDs, or other private content leak in the response.
- The denial is logged without storing sensitive OAuth tokens.

### US-J03 — Sign out

**Priority:** P0  
**As the** owner,  
**I want** to sign out,  
**so that** the current browser no longer has CMS access.

**Acceptance criteria**

- Signing out removes or invalidates the authenticated session.
- Revisiting an admin URL requires authentication.
- Browser back navigation does not restore usable protected actions.

### US-J04 — See dashboard status

**Priority:** P1  
**As the** owner,  
**I want** a concise dashboard overview,  
**so that** I can find unfinished and recently changed content.

**Acceptance criteria**

- The dashboard may show counts by status and recently updated records.
- It does not claim visitor analytics.
- Every summary links to the relevant management area.

### US-J05 — Avoid losing unsaved changes

**Priority:** P0  
**As the** owner,  
**I want** a warning before leaving a dirty form,  
**so that** accidental navigation does not discard my work.

**Acceptance criteria**

- Internal navigation and browser-exit behavior use the strongest reliable warning supported by the platform.
- The warning appears only when the form differs from the last successfully saved state.
- Successful saves reset the dirty state.
- Choosing to remain returns focus to the editing context.

### US-J06 — Recover from a failed save

**Priority:** P0  
**As the** owner,  
**I want** my entered values retained after a failed save,  
**so that** I can correct the problem or retry.

**Acceptance criteria**

- Validation failures preserve entered values and identify fields.
- A transient server/network failure provides a retry path.
- The UI does not announce success before persistence is confirmed.
- Repeated submissions are idempotent or protected against accidental duplicate records.

## 13. Cross-cutting failure scenarios

### FS-01 — Duplicate slug

- Applies to projects, math journal entries, blog posts, categories, and any other slugged type.
- The server rejects the collision within the relevant type.
- The UI identifies the slug field and suggests editing it.
- No existing record is overwritten.

### FS-02 — Invalid or unsafe URL

- Unsupported schemes and malformed destinations are rejected.
- Existing saved values remain unchanged if an edit fails.
- Public rendering never outputs an unsafe destination.

### FS-03 — Invalid image

- Signature mismatch, unsupported format, excessive size, malformed dimensions, and animated content are rejected.
- The previous image remains linked during failed replacement.
- Error messages state allowed formats and size limit without exposing parser internals.

### FS-04 — Unauthorized access

- Protected page access is denied before private data loads.
- Mutation requests fail even when called outside the normal UI.
- Draft identifiers and content are not returned.

### FS-05 — Stale edit conflict

**Priority:** P1

- If the saved record changed after the form loaded, the server detects the stale version or timestamp.
- The owner is prompted to reload or consciously overwrite rather than silently losing newer data.

### FS-06 — Missing referenced media

- Public pages show a designed fallback and continue rendering.
- Admin surfaces identify the broken association.
- The server logs enough context to repair the record without exposing sensitive data.

### FS-07 — Markdown or LaTeX render failure

- Source content remains intact.
- Public output fails safely without executable markup.
- Admin preview identifies the affected region where practical.

## 14. Definition of done for a user story

A story is done only when:

- Its acceptance criteria pass.
- Authorization is tested for public, owner, and non-owner states where relevant.
- Loading, empty, error, and success states are implemented.
- Keyboard and responsive behavior are manually verified.
- Automated tests cover the highest-risk business rule.
- Related product, workflow, data, and architecture specifications remain consistent.

