# Design System Specification

## 1. Design direction

The interface is dark, professional, mathematical, and computer-science-oriented. It should quietly suggest:

- chalk on a dark board,
- equations and technical notebooks,
- terminals and code editors,
- careful academic work.

It must not resemble a themed novelty website, a glowing “hacker” screen, or a literal classroom blackboard. The first impression should be capable and professional; the mathematical personality should emerge through typography, texture, notation, and details.

## 2. Design principles

1. **Content carries authority.** Layout and typography make work easy to evaluate.
2. **Subtle atmosphere.** Texture, equations, and terminal motifs stay low-contrast and sparse.
3. **Quiet hierarchy.** Use spacing, type scale, borders, and restrained accent colors rather than excessive cards and shadows.
4. **Readable technical content.** Prose, code, tables, and equations each receive an appropriate reading treatment.
5. **Dark by design.** Dark is the default and required v1 theme. A light theme is not required.
6. **Accessible interaction.** Focus, errors, status, and controls remain unmistakable.
7. **Shared foundations, distinct contexts.** Public pages feel editorial; admin pages feel efficient without becoming a separate visual product.

## 3. Brand character

### 3.1 Desired attributes

- Thoughtful
- Precise
- Curious
- Calm
- Technical
- Scholarly
- Contemporary

### 3.2 Avoid

- Neon-green-on-black as the dominant palette
- Dense animated equation backgrounds
- Fake command prompts as the main navigation
- Distressed chalk fonts for body copy
- Excessive glow, glass effects, gradients, or skeuomorphic blackboard frames
- Unexplained mathematical symbols used as decoration around important content
- Low-contrast gray text justified as “atmospheric”

## 4. Color system

Color values are initial design tokens and must be verified with automated and manual contrast testing before implementation is accepted.

### 4.1 Core palette

| Token | Hex | Use |
| --- | --- | --- |
| `--background` | `#0B0F0D` | Primary page background |
| `--surface-1` | `#111714` | Cards, panels, navigation |
| `--surface-2` | `#17201C` | Raised/interactive surfaces |
| `--surface-3` | `#1E2924` | Hovered or selected neutral surfaces |
| `--foreground` | `#EEF2EE` | Primary text |
| `--foreground-muted` | `#AAB6AE` | Secondary text |
| `--foreground-subtle` | `#7F8C84` | Tertiary metadata only when contrast passes |
| `--border` | `#2A3730` | Default border |
| `--border-strong` | `#405047` | Emphasized divider/control |
| `--chalk` | `#E4E1D5` | Warm equation/manuscript accent |
| `--accent` | `#79C7A3` | Primary action, links, selected state |
| `--accent-strong` | `#9ADCBF` | Accent text on dark backgrounds |
| `--accent-muted` | `#173C2D` | Accent-tinted surface |
| `--info` | `#7EB7D9` | Informational status |
| `--warning` | `#E1B866` | Warnings and in-progress status |
| `--danger` | `#E48282` | Errors and destructive actions |
| `--success` | `#78C69A` | Success and published status |

### 4.2 Semantic usage

- Body text uses `foreground`, not muted text.
- `foreground-muted` is appropriate for metadata, supporting copy, and labels.
- `foreground-subtle` is never used for essential content until contrast is verified at its actual size.
- Accent identifies links, focus, and primary actions. It is not used for long paragraphs.
- Status colors always appear with text and/or icons.
- Danger is reserved for errors and destructive actions.

### 4.3 Background texture

A subtle chalkboard/noise texture may be created using CSS gradients or a tiny optimized asset:

- Opacity should remain roughly 1–3%.
- It must not reduce text contrast or create visible tiling.
- It is disabled in print.
- It does not animate.
- Admin forms may use a cleaner solid background to reduce fatigue.

## 5. Typography

### 5.1 Font roles

| Role | Preferred family | Fallback |
| --- | --- | --- |
| Interface and body | Geist Sans or Inter | `system-ui`, sans-serif |
| Editorial/display headings | Source Serif 4 | Georgia, serif |
| Code, metadata accents, equations fallback | JetBrains Mono | `ui-monospace`, monospace |

Font files should use the Next.js font system or local assets to avoid layout shifts and uncontrolled third-party requests.

### 5.2 Type scale

Use fluid sizing for large public headings and fixed/rem-based sizes for interface text.

| Token | Intended size | Use |
| --- | --- | --- |
| `text-xs` | 0.75rem / 1rem | Compact metadata; sparingly |
| `text-sm` | 0.875rem / 1.25rem | Labels, dates, supporting UI |
| `text-base` | 1rem / 1.625rem | Interface/body minimum |
| `text-lg` | 1.125rem / 1.75rem | Lead paragraphs |
| `text-xl` | 1.25rem / 1.75rem | Card titles |
| `text-2xl` | 1.5rem / 2rem | Section headings |
| `text-3xl` | 1.875rem / 2.25rem | Page headings on small screens |
| `text-4xl` | 2.25rem / 2.5rem | Page headings |
| `text-hero` | `clamp(2.5rem, 7vw, 5.5rem)` | Homepage name/statement |

### 5.3 Typography rules

- Body copy uses at least 16px equivalent.
- Long-form prose line length targets 65–75 characters.
- Headings use balanced wrapping where supported.
- Serif headings supply the manuscript quality; body and controls remain highly legible sans-serif.
- Monospace is reserved for code, small technical labels, coordinates, and restrained decorative details.
- Do not render entire paragraphs in monospace.
- Underlines or other non-color affordances distinguish inline links.

## 6. Spacing and layout

### 6.1 Spacing scale

Base unit: 4px.

| Token | Value |
| --- | --- |
| `space-1` | 4px |
| `space-2` | 8px |
| `space-3` | 12px |
| `space-4` | 16px |
| `space-5` | 20px |
| `space-6` | 24px |
| `space-8` | 32px |
| `space-10` | 40px |
| `space-12` | 48px |
| `space-16` | 64px |
| `space-20` | 80px |
| `space-24` | 96px |

### 6.2 Containers

| Container | Maximum width | Use |
| --- | --- | --- |
| Reading | 48rem | Blog, About prose, journal narrative |
| Standard | 72rem | Public page layout |
| Wide | 88rem | Project grids and admin shell |
| Full | Viewport with gutters | Dense admin tables/editor split panes |

Responsive horizontal gutters:

- 16px at compact widths
- 24px at tablet widths
- 32–48px at desktop widths

### 6.3 Grid

- Public card collections use one column on compact screens, two at medium widths, and up to three where card content remains readable.
- Featured project layouts may use asymmetric spans only when DOM order remains logical.
- Admin forms use a main content column plus metadata rail at wide widths and a single column below that breakpoint.

### 6.4 Breakpoints

Follow Tailwind defaults unless testing establishes a reason to change:

- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px
- `2xl`: 1536px

Components must respond to available space rather than treating breakpoints as device names.

## 7. Shape, border, and elevation

### 7.1 Radius

| Token | Value | Use |
| --- | --- | --- |
| `radius-sm` | 4px | Tags, compact controls |
| `radius-md` | 8px | Inputs, buttons |
| `radius-lg` | 12px | Cards, dialogs |
| `radius-full` | 9999px | Status dots/pills only |

Avoid excessive rounded “bubble” styling. Technical/editorial surfaces should feel crisp.

### 7.2 Borders

- Default panels use a 1px `border`.
- Selected or focused structural elements may use `border-strong` or accent.
- Hairline dividers are preferred to stacking every item in a separate elevated card.

### 7.3 Shadows

- Dark-mode shadows are subtle and rare.
- Raised dialogs/popovers may use a broad black shadow plus a strong border.
- Cards should generally rely on surface contrast and borders.
- Accent glow is not a standard elevation treatment.

## 8. Motion

- Standard microinteraction duration: 120–180ms.
- Panel/menu transition: up to 240ms.
- Easing: restrained ease-out for entry, ease-in for exit.
- Only opacity and transform should animate routinely.
- Respect `prefers-reduced-motion` by removing nonessential movement.
- Decorative equations, cursors, and background textures do not continuously animate.
- Loading indicators must not be the sole status signal.

## 9. Iconography and decorative language

- Use the icon set bundled with shadcn/ui (typically Lucide) for interface consistency.
- Provider brand icons may use a dedicated accessible brand-icon source where license permits.
- Icons supplement text; unfamiliar actions require labels or tooltips.
- Decorative equations should be authentic but generic, low contrast, and never imply false achievements.
- A small terminal-style prompt marker, coordinate notation, grid line, or chalk underline may be used as a section accent.
- Decorative content uses `aria-hidden="true"`.

## 10. Core components

### 10.1 Buttons

Variants:

- **Primary:** accent background, high-contrast dark text.
- **Secondary:** surface background with strong border.
- **Ghost:** transparent, visible hover/focus surface.
- **Link:** inline navigation styling.
- **Destructive:** danger treatment, reserved for confirmed destructive actions.

Rules:

- Minimum target height: 40px; 44px preferred on touch-heavy surfaces.
- Loading disables repeat submission and retains the original label context.
- Disabled controls remain readable and are not the only explanation for unavailable action.

### 10.2 Links

- Inline prose links use color plus underline.
- Navigation links may use underline, border, or shape for active state.
- External links use an icon and/or accessible text when context is not obvious.
- Focus ring is visible against all backgrounds.

### 10.3 Cards

Public card anatomy:

1. Optional media
2. Type/category metadata
3. Title
4. Summary/context
5. Date/status metadata
6. Clear destination affordance

Cards must not hide all meaning behind hover. If the whole card is clickable, nested links must remain valid and keyboard behavior unambiguous.

Platform/contact cards use a provider-appropriate Lucide symbol where an
official brand icon is unavailable, together with visible platform text,
accessible label, optional username, and an explicit external destination.

### 10.4 Badges

Use for categories and concise status:

- Neutral category badges
- Published/success
- Draft/neutral
- In progress/warning
- Unsolved/muted
- Assisted/info

Badges always contain readable text. Avoid a wall of pills; show only useful taxonomy.

### 10.5 Filters

- Project category filter uses a labeled control group.
- “All” is always available.
- Selected state uses color, shape, and appropriate ARIA state.
- Result count updates in a polite live region.
- On mobile, filters may horizontally scroll only if all choices remain discoverable; a select/popover is preferred when the list grows.

### 10.6 Navigation

- Header contrasts with page background through border or subtle surface.
- Sticky behavior is optional; if used, it must not consume excessive viewport height.
- Mobile menu uses shadcn Sheet/Dialog primitives with correct focus containment.
- Current-page state is explicit.

### 10.7 Breadcrumbs

- Compact, muted, and horizontally scrollable if necessary.
- Current item does not need a link.
- Separators are decorative.

## 11. Markdown content system

Implementation contract:

- `MarkdownRenderer` is the shared public and preview renderer.
- It uses `react-markdown`, GitHub-flavored Markdown, and Tailwind Typography.
- Raw HTML and Markdown images are disabled.
- Links allow only relative URLs, HTTP(S), and email; external HTTP(S) links
  open in a new tab with safe relationship attributes.
- Authored level-one headings render as level two to preserve page hierarchy.
- Tables use a keyboard-focusable horizontal overflow region.
- Math-enabled content opts into `remark-math` and `rehype-katex` through the
  shared renderer. Standard Markdown leaves math parsing disabled.
- Raw HTML remains disabled, KaTeX unsafe commands remain unavailable, and
  authored Markdown images remain suppressed in both modes.

### 11.1 Prose styling

The Markdown renderer uses a shared `.prose`-equivalent design:

- Clear heading spacing and hierarchy
- Warm chalk-toned headings
- Comfortable paragraph rhythm
- Visible links
- Styled lists and blockquotes
- Responsive tables
- Consistent code and preformatted blocks

### 11.2 Headings

- Markdown content begins below the page’s H1, so authored Markdown should start at H2.
- The renderer must prevent accidental duplicate page-level H1 or restyle it as H2 according to the content policy.
- Heading anchors may be added later; if added, they must be keyboard accessible and avoid changing author text.

### 11.3 Blockquotes

- Use a left border and slightly warm surface.
- Do not rely on italics alone.
- Quotations and callouts are visually distinct but restrained.

### 11.4 Tables

- Wrap tables in a region with contained horizontal overflow.
- Preserve headers and scope semantics.
- Do not reduce text below the minimum readable size to force fitting.

### 11.5 Images in Markdown

Arbitrary Markdown image embedding is outside v1 unless a controlled media selection flow is designed. Remote images must not be enabled casually because of privacy, reliability, and layout concerns.

Current-reading cards may use an owner-configured HTTPS cover-image URL as a
temporary bridge. Covers use a stable 3:4 frame, meaningful alternative text,
and a book icon fallback. The Markdown renderer continues to reject authored
images.

Blog cards and article headers may use an owner-configured HTTPS cover-image
URL as a temporary bridge. They use a stable 16:9 frame, title-derived
alternative text, and a writing icon fallback.

## 12. Code presentation

### 12.1 Inline code

- Monospace font.
- Slight surface tint and border.
- Must wrap or scroll safely for long tokens.

### 12.2 Code blocks

- Darker inset surface distinct from the page.
- Optional language label.
- Horizontal scrolling within the block.
- Copy action may be P1 and must announce success accessibly.
- Syntax highlighting colors must pass reasonable contrast and avoid rainbow-heavy presentation.
- Server-side highlighting is preferred to reduce client JavaScript.

### 12.3 Terminal motifs

Actual code blocks may use a subtle top rule or prompt detail. Do not add fake traffic-light window controls to every block.

## 13. Mathematical notation

- Use a proven renderer such as KaTeX or an equivalently safe, accessible option selected during implementation.
- Inline math aligns with surrounding text and does not enlarge line boxes excessively.
- Display math receives vertical spacing and contained horizontal scrolling.
- Equation text uses chalk/foreground tones, not neon accent.
- Rendering errors show readable source or a localized fallback in admin preview.
- Public error fallback must not expose unsafe markup.
- Assistive semantics from the renderer must remain enabled.

## 14. Forms

### 14.1 Fields

- Persistent visible label above the control.
- Optional description below label.
- Input surface uses `surface-1`/`surface-2`, clear border, and strong focus ring.
- Required state is communicated in text, not only an asterisk.
- Error text appears adjacent and is programmatically associated.
- Placeholder text never substitutes for a label.

### 14.2 Validation

- Validate on submit by default; optionally validate after blur for obvious local rules.
- Do not show errors before the owner has interacted or submitted.
- On failed submit, focus the error summary or first invalid field.
- Preserve values.

### 14.3 Markdown editor

Desktop:

- Source and rendered preview can be side by side.
- Pane headings identify “Markdown” and “Preview”.
- Independent contained scrolling is acceptable only if it remains understandable.

Mobile:

- Use tabs or stacked regions.
- Tab selection is keyboard accessible and state is announced.

The source remains plain text; syntax assistance must not make ordinary typing inaccessible.

Admin Markdown fields use the shared `MarkdownEditor`, which provides a
textarea, live `MarkdownRenderer` preview, a Save control that submits the
enclosing Server Action form, and a Cancel control that restores the last
persisted Markdown value.

## 15. Dialogs, confirmations, and feedback

### 15.1 Dialogs

- Use for consequential confirmation, image preview/crop-free inspection, and focused tasks.
- Title states the action.
- Body explains impact.
- Initial focus goes to the least destructive sensible control.
- Escape closes non-blocking dialogs.

### 15.2 Destructive confirmation

- Name the affected record.
- Distinguish unpublish/disconnect (reversible) from delete (permanent).
- Primary destructive button uses a verb such as “Delete project”.
- Typing the record name is not required for ordinary v1 deletion; clear confirmation is sufficient.

### 15.3 Toasts and inline status

- Success toasts are brief and do not contain the only evidence of success.
- Errors that require action remain inline.
- Screen readers receive polite success and assertive critical-error announcements.
- “Saving…” and “Saved” states appear near the primary actions.

## 16. Admin tables and lists

- Use semantic tables for genuinely tabular desktop data.
- At narrow widths, transform into labeled cards or permit contained scrolling; do not hide essential columns without another route to the data.
- Recommended columns: title/label, status, updated, published/active, and actions.
- Row actions use a labeled menu when more than two.
- Status is text plus icon/color.
- Empty states contain the relevant create action.
- Bulk actions are outside v1.

## 17. Image upload and preview

- Drop zone is optional; a standard file input always remains available.
- Display allowed formats and 5 MB maximum before selection.
- Show local preview, filename, byte size, and required alt-text field.
- Replacement UI keeps the current active image visible until save succeeds.
- Certification images use `object-fit: contain`; profile images use a controlled portrait crop in presentation without mutating the source.
- A remove action clearly describes the resulting fallback.
- Until controlled certificate uploads are implemented, certification editors
  accept an HTTPS image URL plus required descriptive alt text. Public cards
  use the same contained preview and provide a full-size external image link.

## 18. Public page motifs

### 18.1 Hero

- Strong editorial name/headline.
- Profile image balanced with prose, not centered inside a novelty frame.
- Optional low-opacity equation/grid field occupies negative space.
- Calls to action are conventional and clear.

### 18.2 Section headings

May include a restrained monospace eyebrow such as `01 / PROJECTS` or a small chalk rule. Numbering must remain decorative and must not conflict with heading semantics.

### 18.3 Math journal

- Slightly more manuscript-like typography is appropriate.
- Structured status and disclosure blocks prevent the page from becoming an unstructured wall of prose.
- The hobby disclaimer is visible but not styled as an error or apology.

### 18.4 Admin

- Reduce decorative equations and texture.
- Prioritize clear data density, form grouping, and status.
- Retain shared color, typography, borders, and focus language.

## 19. Accessibility specifications

- Target WCAG 2.2 AA.
- Normal text contrast: at least 4.5:1.
- Large text and meaningful non-text UI contrast follow WCAG thresholds.
- Focus indicators have at least 3:1 contrast against adjacent colors and are not clipped.
- Target sizes follow WCAG 2.2 guidance; compact exceptions require sufficient spacing.
- Heading hierarchy follows document structure, not visual size.
- Reduced-motion support is mandatory.
- Dialogs, sheets, menus, tabs, and tooltips use accessible primitives and are tested with keyboard and screen reader.
- Charts are not planned; if introduced later, they require non-visual equivalents.
- Decorative motifs are ignored by assistive technology.

## 20. Responsive specifications

- No page-level horizontal scrolling at 320px.
- Code, equations, tables, and admin tables may scroll within labeled/obvious containers.
- Hero content stacks with text before or alongside image according to visual testing; DOM order should prioritize identity text.
- Cards become a single column before content feels compressed.
- Admin action bars may become stacked or sticky at small widths but must not cover fields.
- Markdown editor changes from split panes to tabs/stacking below the practical editing width.

## 21. Token implementation contract

- Semantic CSS variables are defined at the application root and mapped into Tailwind/shadcn tokens.
- Components consume semantic tokens, not literal hex values.
- shadcn components are adapted to this system rather than retaining default colors blindly.
- Public and admin components share tokens.
- Theme tokens are documented in Storybook or an internal design-system route only if such tooling is adopted; Storybook is not required in v1.

## 22. Visual acceptance checklist

- The interface reads as professional before its chalkboard influence is noticed.
- Body text, metadata, links, focus, errors, and statuses pass contrast checks.
- The design remains coherent with decorative texture disabled.
- Public prose, code, equations, and tables are readable on mobile and desktop.
- No interaction depends on hover.
- Admin forms clearly distinguish Save, Publish, Unpublish, Disconnect, and Delete.
- Reduced-motion mode removes nonessential transitions.
- Missing images and empty collections have designed states.
