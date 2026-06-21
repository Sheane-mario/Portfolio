# Information Architecture

## 1. Purpose

This document defines the route structure, navigation model, page hierarchy, content placement, and discovery behavior for the public portfolio and protected admin dashboard.

## 2. Architectural principles

- Public URLs are readable, stable, and centered on content.
- The homepage gives orientation and curated entry points; dedicated pages hold complete collections.
- Admin routes mirror the owner’s content-management mental model.
- Drafts and inactive records are never discoverable through public navigation or route resolution.
- Navigation remains shallow: every primary public section is one interaction from the global header.
- Mobile and desktop expose equivalent information, even when presentation differs.

## 3. Public route map

| Route | Page | Public content rule | Primary purpose |
| --- | --- | --- | --- |
| `/` | Home | Published/active content only | Establish identity and provide curated entry points |
| `/about` | About | Active About and education records | Tell the owner’s story, education, passions, and interests |
| `/projects` | Projects index | Published projects only | Browse and filter the complete project portfolio |
| `/projects/[slug]` | Project detail | Matching published project | Read a project case study and follow repository/demo links |
| `/reading` | Current reading | Active current-reading records only | Show what the owner is studying now |
| `/math-journal` | Math journal index | Published journal entries only | Browse historical recreational problem-solving entries |
| `/math-journal/[slug]` | Math journal detail | Matching published entry | Read the problem, attempts, solution state, and comparisons |
| `/certifications` | Certifications | Published certifications only | Browse credentials and their context |
| `/blog` | Blog index | Published posts only | Browse writing in reverse publication order |
| `/blog/[slug]` | Blog detail | Matching published post | Read a long-form article |

### 3.1 Supporting public routes

| Route | Purpose |
| --- | --- |
| `/media/[id]` | Serve public image bytes through controlled lookup and headers |
| `/robots.txt` | Declare crawler policy; disallow protected/preview surfaces |
| `/sitemap.xml` | List only canonical public and published URLs |
| `/not-found` or framework equivalent | Consistent not-found experience |

An RSS route is not required in v1. Authentication callbacks and framework-internal routes are implementation details, not public information architecture.

## 4. Global public navigation

### 4.1 Primary header

The primary navigation order is:

1. Home through the owner’s name/mark
2. About
3. Projects
4. Reading
5. Math Journal
6. Certifications
7. Blog

Contact and social links should not overcrowd the primary navigation. They belong in the footer and may also appear in the homepage introduction or About page.

### 4.2 Desktop behavior

- A persistent site identity links to `/`.
- Primary destinations are visible when space permits.
- The current destination uses text/shape/underline semantics in addition to color.
- A restrained contact action may link to the preferred active contact method, but it must disappear gracefully when none is configured.

### 4.3 Mobile behavior

- The primary navigation collapses behind an explicitly labeled menu control.
- Opening the menu moves focus into it; closing returns focus to the trigger.
- Escape closes the menu.
- Route selection closes the menu.
- Background content is not accidentally reachable while a modal-style menu is open.
- Menu order matches desktop navigation.

### 4.4 Footer

The footer contains:

- Owner name or short identity statement.
- Active selected professional/contact/social links, grouped or labeled.
- Copyright/year presentation.
- Optional small link to the preferred contact destination.

Admin sign-in is not required in public navigation. The owner may reach `/admin` directly.

## 5. Homepage composition

Homepage sections appear in this order when content exists:

1. **Hero / identity**
   - Name
   - Professional headline
   - Short summary
   - Profile image or designed fallback
   - Primary calls to action: View Projects and About Me
   - A restrained set of featured professional/contact profiles

2. **Professional focus**
   - Short owner-managed statement or selected About excerpt
   - Key areas such as data science, AI/ML, research, evolutionary computation, and software engineering

3. **Featured projects**
   - Explicitly featured and published projects
   - Maximum default: 3
   - Link to all projects

4. **Current reading**
   - Active reading entries
   - Maximum default: 2
   - Link to the full current-reading page

5. **Math journal**
   - Most recent published entries
   - Maximum default: 2
   - Compact hobby-context label
   - Link to the journal index

6. **Latest writing**
   - Most recent published blog posts
   - Maximum default: 3
   - Link to the blog index

7. **Connect**
   - Selected active professional, research, competitive-programming, freelance, social, and contact profiles

Certifications do not need a homepage grid in v1; a concise credential count or link may be included only if it improves the composition.

### 5.1 Homepage omission rules

- Sections with no qualifying records are omitted.
- The homepage should not display collection-level empty states; those belong on dedicated index pages.
- Hero identity remains usable without an uploaded image.
- No section should show draft counts, inactive content, admin controls, or placeholder cards.

## 6. Dedicated page structures

### 6.1 About `/about`

Recommended content order:

1. Page introduction
2. Biographical Markdown narrative
3. Education timeline/list
4. Ordered owner-defined narrative sections
5. Selected professional, research, coding, and contact links

About section headings participate in an on-page table of contents only if the page becomes long enough to justify it; this is not required in v1.

### 6.2 Projects index `/projects`

Page regions:

1. Title and short introduction
2. Category filter
3. Result count/status announcement
4. Project grid/list
5. No-results or collection-empty state

Default ordering:

1. Featured projects by manual display order
2. Remaining projects by manual display order
3. Stable fallback by publication date descending, then ID

Filtering is single-category in v1. “All” clears the filter. If query parameters are used, the canonical unfiltered page remains `/projects`.

### 6.3 Project detail `/projects/[slug]`

Page regions:

1. Breadcrumbs: Home / Projects / Project title
2. Title, summary, categories, technologies
3. Cover image when available
4. Repository and demo actions
5. Markdown case study
6. Optional link back to projects

The full title is the page’s only level-one heading.

### 6.4 Current reading `/reading`

Page regions:

1. Title and explanation that the page represents current study, not a permanent library
2. Active reading cards ordered manually
3. Collection empty state

Each card contains title, author, current chapter/section, learning/work context, and optional reference link.

### 6.5 Math journal index `/math-journal`

Page regions:

1. Title
2. Persistent journal disclaimer:
   - This is a record of recreational mathematical problem solving for curiosity and enjoyment.
   - It does not claim professional mathematician status.
3. Published entry list
4. Optional solution-state filters as a post-v1 enhancement
5. Collection empty state

### 6.6 Math journal detail `/math-journal/[slug]`

Page regions:

1. Breadcrumbs
2. Title, publication date, solution-state badge
3. Compact hobby-context note
4. Source and answer availability
5. Problem statement
6. Owner’s approach and current challenges
7. Solution or current progress
8. AI-assistance disclosure and AI approach, when applicable
9. Elegance and comparative assessment
10. Alternative perspective
11. Concluding notes

Empty optional fields are omitted; headings must not appear without content. The record’s structured fields determine labels and disclosure behavior.

### 6.7 Certifications `/certifications`

Page regions:

1. Title and short context
2. Published certification grid/list
3. Collection empty state

Each item includes image, title, issuer, issue date, context, and optional verification action. Image enlargement must be accessible if implemented.

### 6.8 Blog index `/blog`

Page regions:

1. Title and short introduction
2. Posts ordered by publication date descending
3. Collection empty state

Pagination is not required until content volume justifies it. The initial implementation may use a documented safe maximum and add pagination before that threshold is exceeded.

### 6.9 Blog detail `/blog/[slug]`

Page regions:

1. Breadcrumbs
2. Title, publication date, optional cover image
3. Excerpt or introduction
4. Markdown article body
5. Link back to the blog index

## 7. Breadcrumbs

- Breadcrumbs appear on public detail pages for projects, math journal entries, and blog posts.
- They are not required on top-level pages.
- Breadcrumbs use real links for ancestors and plain text or `aria-current` for the current page.
- Visual separators are hidden from assistive technology.
- Structured breadcrumb metadata may be added where accurate.

## 8. Public empty, loading, and error states

### 8.1 Collection empty states

| Page | Empty-state intent |
| --- | --- |
| Projects | Explain that projects will be published here; retain About/contact paths |
| Reading | State that no current reading is listed, without implying no learning activity |
| Math Journal | Explain that entries will appear as problems are documented; retain hobby context |
| Certifications | State that no certifications are currently published |
| Blog | State that writing will appear when published |

Empty states must not reveal drafts or inactive record counts.

### 8.2 Not found

- Unknown, malformed, inactive, and draft public detail slugs use the same not-found response.
- The response links to the relevant index and homepage.
- It must not reveal whether a private record exists.

### 8.3 Loading

- Server-rendered content should avoid unnecessary loading states.
- Where route-level streaming is used, skeletons must approximate final dimensions and carry no misleading content.

### 8.4 Public errors

- Unexpected failures show a calm recovery message and retry/navigation options.
- Error pages must not display stack traces, query details, secrets, or draft content.

## 9. Search and filtering

- Site-wide search is outside v1.
- Projects support single-category filtering.
- Math solution-state filtering is P1.
- Blog tag filtering is outside the initial blog release.
- Filter controls must report result changes accessibly.
- Empty filter results differ from an entirely empty collection and offer a clear reset.

## 10. Protected admin route map

| Route | Purpose |
| --- | --- |
| `/admin` | Dashboard overview |
| `/admin/profile` | Site identity and profile picture |
| `/admin/about` | Biography and About narrative sections |
| `/admin/about/education` | Education list |
| `/admin/about/education/new` | Create education entry |
| `/admin/about/education/[id]` | Edit education entry |
| `/admin/projects` | Project list |
| `/admin/projects/new` | Create project |
| `/admin/projects/[id]` | Edit project |
| `/admin/projects/[id]/preview` | Owner-only public-layout preview |
| `/admin/project-categories` | Manage reusable categories |
| `/admin/profiles` | Manage external/contact profiles |
| `/admin/reading` | Manage current-reading entries |
| `/admin/reading/new` | Create reading entry |
| `/admin/reading/[id]` | Edit reading entry |
| `/admin/math-journal` | Journal list |
| `/admin/math-journal/new` | Create journal entry |
| `/admin/math-journal/[id]/edit` | Edit journal entry |
| `/admin/math-journal/[id]/preview` | Owner-only public-layout preview |
| `/admin/certifications` | Certification list |
| `/admin/certifications/new` | Create certification |
| `/admin/certifications/[id]/edit` | Edit certification |
| `/admin/certifications/[id]/preview` | Owner-only public-layout preview |
| `/admin/blog` | Blog post list |
| `/admin/blog/new` | Create blog post |
| `/admin/blog/[id]/edit` | Edit blog post |
| `/admin/blog/[id]/preview` | Owner-only public-layout preview |

The final implementation may use route groups or intercepting routes internally, but visible URLs and authorization behavior should remain equivalent.

## 11. Admin navigation

### 11.1 Primary admin sections

1. Dashboard
2. Profile
3. About
4. Projects
5. External Profiles
6. Current Reading
7. Math Journal
8. Certifications
9. Blog
10. View Site
11. Sign Out

Project Categories may appear as a secondary item beneath Projects.

### 11.2 Admin shell behavior

- Desktop uses a persistent or collapsible sidebar.
- Mobile uses an accessible drawer.
- The page header identifies the current management area and primary action.
- “View Site” opens the public homepage; preview actions remain distinct.
- Status and save feedback appear close to the editing context.

## 12. Admin list-page pattern

Each editorial list page provides:

- Page title and “Create” action.
- Rows/cards with title, status, last updated time, publication date where relevant, and contextual actions.
- Deterministic sorting.
- Status filtering at minimum for All, Draft, and Published when volume warrants it.
- Empty state with a direct create action.
- Confirmation for destructive actions.

Current reading and external profiles use Active/Inactive rather than Draft/Published. About sections and education also use Active/Inactive. Profile is a singleton editing page.

## 13. Admin editor pattern

Each editor uses:

1. Header with record title or “New …”
2. Status summary
3. Primary fields
4. Content/Markdown editor where applicable
5. Metadata and relationships
6. Media section where applicable
7. SEO section for public detail content
8. Save, Preview, Publish/Unpublish, and Delete actions according to record state

On desktop, Markdown editing may use source and preview panes side by side. On narrow screens, source and preview become accessible tabs or stacked regions.

## 14. Preview architecture

- Preview routes live under `/admin/.../[id]/preview` and require owner authorization.
- Preview renders the same page composition and content renderer as the corresponding public route.
- Preview responses carry `noindex, nofollow` and private/no-store cache behavior.
- Draft preview URLs are never placed in public markup, sitemap output, or unauthenticated API responses.
- Previewing unsaved content may use an explicit “Update preview” action that validates the current form payload without publishing; the implementation must not rely on publicly shareable tokens in v1.

## 15. Media information architecture

- Media is contextual rather than a standalone library in v1.
- Profile media is managed from `/admin/profile`.
- Project cover media is managed from the project editor if included in its phase.
- Certification media is managed from the certification editor.
- Blog cover media is managed from the blog editor if included.
- Public bytes are served by opaque media ID, never original filename.
- Admin-only or unreferenced media is not publicly retrievable merely because its ID is known.

## 16. SEO and metadata map

| Page type | Title pattern | Description source | Indexing |
| --- | --- | --- | --- |
| Home | Owner name — professional headline | Site profile summary | Index |
| About | About — owner name | About summary | Index |
| Projects | Projects — owner name | Configured projects introduction | Index |
| Project detail | Project title — owner name | Project SEO description or summary | Published only |
| Reading | Current Reading — owner name | Configured section introduction | Index |
| Math Journal | Math Journal — owner name | Journal introduction/disclaimer summary | Index |
| Journal detail | Entry title — Math Journal | SEO description or excerpt | Published only |
| Certifications | Certifications — owner name | Configured section introduction | Index |
| Blog | Blog — owner name | Configured blog introduction | Index |
| Blog detail | Post title — owner name | SEO description or excerpt | Published only |
| Admin/preview/auth | Internal title | None public | Noindex |

Canonical URLs use the configured production origin and the stable public route.

## 17. Content ownership and placement matrix

| Content | Homepage | Dedicated index | Detail page | Footer/About |
| --- | --- | --- | --- | --- |
| Site profile | Full hero summary | About context | No separate detail | Footer identity |
| About narrative | Short excerpt only | `/about` | No | Selected contact links |
| Projects | Featured subset | All published | Yes | No |
| External profiles | Selected active subset | No standalone index | No | Grouped active links |
| Current reading | Small active subset | All active | No | No |
| Math journal | Recent subset | All published | Yes | No |
| Certifications | Optional link/count | All published | Modal/lightbox optional, no route required | No |
| Blog | Recent subset | All published | Yes | No |

## 18. Information architecture acceptance checks

- Every primary public page is reachable from global navigation.
- Every public detail page has an index parent and breadcrumb.
- Draft or inactive records cannot be inferred through navigation, metadata, sitemap, response differences, or error wording.
- Homepage content is a curated summary rather than a duplicate of every index.
- Admin navigation gives every managed content type a clear home.
- Mobile navigation and editor layouts retain feature parity.
- Empty states provide orientation without exposing private state.
