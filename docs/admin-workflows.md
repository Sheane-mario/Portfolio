# Admin Workflows

## 1. Purpose

This document defines how the single owner authenticates and manages portfolio content. It specifies state transitions, validation, confirmation, failure recovery, and the distinction among saving, publishing, connecting, disconnecting, and deleting.

## 2. Workflow principles

1. Authentication and owner authorization are separate checks.
2. Save never silently changes a draft into published content.
3. Publish, unpublish, connect, disconnect, replace, and delete use explicit verbs.
4. Reversible visibility actions are preferred over deletion.
5. Validation errors preserve the owner’s work.
6. The UI states whether a save affects public content.
7. Preview uses the same renderer and composition as public output.
8. Media replacement is atomic from the referenced content’s perspective.

## 3. Authentication workflow

### 3.1 Sign in

1. Owner visits `/admin`.
2. If no valid session exists, redirect to the Auth.js sign-in experience with a return target of `/admin`.
3. Owner selects GitHub.
4. GitHub authenticates and returns through the Auth.js callback.
5. Server obtains the GitHub account and its verified email addresses.
6. Server compares the verified addresses to normalized `ADMIN_EMAIL`.
7. If it matches, create/continue the session and redirect to the original protected destination.
8. If it does not match:
   - Do not grant admin authorization.
   - End or restrict the attempted session according to the Auth.js implementation.
   - Show a generic “This account is not authorized to administer this site” message.
   - Log provider, timestamp, and a safe opaque/account identifier; never log OAuth tokens.

### 3.2 Authorization enforcement

Every protected page, server action, route handler, preview, and owner-only media request must:

1. Resolve the server-side session.
2. Confirm the session email exactly matches normalized `ADMIN_EMAIL`.
3. Reject before querying or mutating private content if either check fails.

Middleware may provide an early redirect for user experience, but it is not the sole authorization layer.

### 3.3 Sign out

1. Owner selects Sign Out.
2. Auth.js invalidates the session.
3. Redirect to the public homepage or sign-in page.
4. Subsequent protected requests require sign-in.

## 4. Dashboard workflow

`/admin` provides orientation, not visitor analytics.

It may show:

- Draft and published counts for projects, journal entries, certifications, and posts.
- Active/inactive counts for external profiles and current reading.
- Recently updated records.
- Missing-profile-content prompts, such as no profile image or no active contact link.
- Direct create/manage actions.

Failure to load one summary must not expose private data or make all navigation unavailable. A retryable dashboard error is acceptable.

## 5. Shared editorial lifecycle

Applies to projects, math journal entries, certifications, and blog posts.

### 5.1 State machine

```text
New form
   │ Save draft
   ▼
DRAFT ───────── Publish ─────────▶ PUBLISHED
  ▲                                  │
  └──────────── Unpublish ───────────┘

DRAFT or PUBLISHED ── confirmed Delete ──▶ permanently removed
```

There is no scheduled or soft-deleted state in v1. Projects additionally
support `ARCHIVED`; archived projects are private, retained, and editable.

For Projects only:

```text
DRAFT or PUBLISHED â”€â”€ Archive â”€â”€â–¶ ARCHIVED
ARCHIVED â”€â”€ Save as draft / Publish â”€â”€â–¶ DRAFT or PUBLISHED
```

### 5.2 Create

1. Owner opens the “New” route.
2. Form initializes with:
   - `DRAFT`
   - sensible defaults,
   - generated slug after the title is entered, until the slug is manually edited.
3. Owner enters the minimum draft fields.
4. “Save draft” validates draft requirements.
5. Server authorizes, validates, creates the record, and returns its edit route.
6. UI confirms “Draft saved” and resets dirty state.

Failure:

- Field errors stay attached to fields and values remain.
- A duplicate slug focuses/identifies the slug.
- A network/server error leaves the form dirty and offers retry.
- Repeat submission must not create duplicates.

### 5.3 Edit a draft

- Primary save action is labeled **Save draft**.
- Saving preserves `DRAFT`.
- Full-page Preview is enabled after the first successful save.
- If the form is dirty when Preview is selected, offer **Save & Preview** or **Cancel**.
- Save & Preview persists the draft, then opens the protected preview.
- Split-pane Markdown/LaTeX preview may reflect unsaved local text because it is not a public or persisted page.

### 5.4 Publish

1. Owner selects **Publish**.
2. Client performs convenience validation.
3. Server re-authorizes and applies full publication validation.
4. If valid, transaction sets:
   - `status = PUBLISHED`
   - `publishedAt = now` when it has never been published
   - increments `version`
5. Relevant route/data caches are invalidated.
6. UI confirms publication and provides **View live**.

If invalid:

- Status remains `DRAFT`.
- Errors identify missing/invalid public requirements.
- No partial media or relationship changes are presented as published.

### 5.5 Edit published content

The v1 model does not include parallel revisions.

- Primary save action is labeled **Save live changes**.
- Supporting copy states “This content is published; saving will update the public page.”
- Markdown/LaTeX local preview is available before saving.
- Full-page preview represents the last persisted version; if private staging is required, the owner must unpublish first.
- Save requires version matching to prevent stale overwrite.
- Successful save invalidates relevant public caches.

This behavior must remain conspicuous. A future revision system can replace it without changing public URLs.

### 5.6 Unpublish

1. Owner selects **Unpublish**.
2. Confirmation explains that the content will disappear publicly but remain editable.
3. Server authorizes and changes status to `DRAFT`.
4. `publishedAt` is retained.
5. Public route and lists are invalidated.
6. UI returns to draft actions.

Unpublish is reversible and must not be styled like permanent deletion.

### 5.7 Delete

1. Owner selects **Delete** from editor or list action.
2. Confirmation names the record and states that deletion is permanent.
3. Server re-authorizes, checks expected version, and deletes inside a transaction.
4. Join records are cascaded where specified.
5. Owned media is deleted only after references are safely removed.
6. Redirect to the collection with a confirmation.

If deletion fails, keep the record and show a persistent error.

## 6. Preview workflow

### 6.1 Draft preview

- Preview requires a persisted draft.
- Dirty forms use **Save & Preview**; no separate temporary preview database model is introduced.
- Preview opens `/admin/<type>/<id>/preview`.
- The route uses public page components and the same Markdown/LaTeX pipeline.
- It displays a clear admin-only preview banner.
- It sets `noindex, nofollow` and private/no-store cache behavior.

### 6.2 Published preview

- The full-page preview shows the currently persisted live version.
- Unsaved text can be reviewed in the editor’s rendered pane.
- Owners needing a private whole-page staging cycle unpublish, edit as draft, preview, and republish.

### 6.3 Preview failures

- Missing/invalid content displays the same validation context without publishing.
- Renderer failures identify the affected content region where practical.
- Unauthorized preview requests return a denial/not-found response without record data.

## 7. Dirty forms and stale edits

### 7.1 Dirty-form warning

- Form state becomes dirty after a value differs from the last successful server response.
- Internal route changes trigger a custom confirmation.
- Browser close/reload uses the browser-supported unload warning.
- Successful save resets dirty state.
- Failed save does not.

### 7.2 Stale version conflict

Every update sends the loaded `version`.

If the stored version differs:

1. Reject the update with a conflict response.
2. Explain that the record changed after the editor was opened.
3. Offer **Reload latest** and, only if deliberately implemented, **Overwrite**.
4. Default to Reload; never silently overwrite.

Because v1 has one owner, conflicts are uncommon but still possible across tabs/devices.

## 8. Profile workflow

`SiteProfile` is a public singleton and does not use draft/publish.

### 8.1 Edit profile text

1. Owner opens `/admin/profile`.
2. Form loads name, headline, short bio, optional location/availability, section introductions, and current profile image metadata.
3. The page states that saving changes public content immediately.
4. Owner edits and previews Markdown-capable fields locally.
5. **Save live changes** authorizes, validates, checks version, updates, and invalidates public profile/home/About routes.

### 8.2 Upload initial profile image

Until the binary upload workflow is implemented, `/admin/profile` accepts an
optional HTTPS profile-image URL. This temporary field is validated on the
server, changes the public homepage immediately, and does not replace the
`MediaAsset` design below.

1. Owner selects JPEG, PNG, or WebP.
2. Client shows filename, size, local preview, and alt-text field.
3. Server:
   - authorizes,
   - enforces 5 MB limit,
   - inspects file signature,
   - decodes safely,
   - rejects animation/unsupported format,
   - validates dimensions,
   - calculates SHA-256,
   - stores bytes and metadata,
   - links the new asset to `SiteProfile` in a transaction.
4. Public media/profile caches are invalidated.

### 8.3 Replace profile image

- Keep the old image linked while validating/storing the new one.
- Transaction switches the reference only after new media succeeds.
- Delete the old asset after it is confirmed unreferenced.
- Any failure leaves the old image public.

### 8.4 Remove profile image

- Confirmation explains that a designed fallback will appear.
- Transaction clears the relation and deletes the unreferenced asset.
- Profile text remains unchanged.

## 9. About workflows

### 9.1 Main biography

- Main biography lives on `SiteProfile` and saves live.
- Markdown preview is local.
- Save copy clearly states immediate public effect.

### 9.2 Narrative sections

Workflow supports:

- Create with heading, Markdown body, active state, and order.
- Edit live with clear immediate-effect copy.
- Activate/deactivate.
- Reorder.
- Delete permanently after confirmation.

Deactivation is the recommended temporary removal action.

### 9.3 Education

Workflow supports:

- Create/edit institution, qualification, field, location, dates, current status, URL, Markdown description, active state, and order.
- `isCurrent` clears/disables end date.
- Date validation occurs client-side for convenience and server-side authoritatively.
- Deactivate instead of delete when temporary public removal is desired.

### 9.4 Reorder behavior

1. Owner uses accessible move up/down controls; drag-and-drop may supplement but not replace them.
2. UI previews order.
3. Explicit **Save order** submits all affected IDs and expected versions.
4. Server validates ownership/existence and updates in one transaction.
5. Failure restores or reloads persisted order and explains the error.

## 10. Project workflows

### 10.1 Project list

Shows:

- title,
- Draft/Published,
- featured state,
- categories,
- updated time,
- publication time,
- actions: Edit, Preview, View live when published, Unpublish/Publish, Delete.

### 10.2 Create/edit project

Fields:

- title and slug,
- summary,
- Markdown description,
- category assignments,
- technologies,
- repository URL,
- demo URL,
- featured state,
- display order,
- optional cover image,
- SEO title/description.

Rules:

- Slug auto-generation stops after manual slug editing.
- At least one category is required to publish.
- Repository URL should be a valid GitHub HTTPS URL for the intended requirement; other source hosts require an explicit future policy.
- Technology labels are normalized and deduplicated.
- Featured affects homepage eligibility, not publication.
- The current Projects module accepts an optional HTTPS cover-image URL until
  the database-backed project media workflow is implemented.
- Archiving removes a project from all public pages without deleting it.

### 10.3 Category management

- Create name, generated/editable slug, description, active state, and order.
- Rename does not automatically change slug.
- Deactivate removes the category from new-selection defaults but preserves existing associations and public display where attached.
- Delete is blocked while assignments exist.
- The delete dialog lists assignment count and directs the owner to detach it first.

## 11. External profile workflows

External profiles use connect/disconnect, not draft/publish.

### 11.1 Add/connect

1. Select provider.
2. Default label, group, and validation help populate from provider.
3. Enter handle/label and destination.
4. Choose homepage featured state and order.
5. Save with `isActive = true` by default.
6. Public surfaces update after successful save.

### 11.2 Edit

- Destination validation changes with provider.
- Saving an active record updates public links immediately.
- Changing provider asks for destination revalidation.

### 11.3 Disconnect

1. Select **Disconnect**.
2. Confirmation states that the link will disappear publicly but remain saved.
3. Set `isActive = false`.
4. Invalidate all public surfaces where profiles appear.
5. Admin list shows Inactive and offers **Reconnect**.

### 11.4 Reconnect

- Revalidate the stored destination before activation.
- On success, set active and restore public visibility.

### 11.5 Delete

- Separate permanent action.
- Confirmation explains that stored URL, handle, order, and settings will be erased.

### 11.6 Competitive-programming accounts

- `/admin/cp-accounts` manages Codeforces, AtCoder, RepoVive, and LeetCode
  profiles separately from general social/contact links.
- Create and edit support platform, accessible label, username/handle, HTTPS
  profile URL, active state, featured state, and display order.
- Deactivation removes the account from `/competitive-programming` while
  retaining its configuration.
- Accessible Move up/down actions persist deterministic order; delete remains a
  separate confirmed permanent action.

## 12. Current-reading workflows

Current reading also uses connect/disconnect.

### 12.1 Add

Fields:

- title,
- author,
- current chapter/section,
- Markdown book description,
- Markdown learning/work context based on the book,
- optional reference URL,
- optional temporary HTTPS cover-image URL,
- display order,
- active state.

Saving active content updates public Reading and homepage sections.

### 12.2 Update progress

- Active records are labeled as live.
- Save action is **Save live changes**.
- Changes to chapter/section, book description, current-work context, and cover
  image appear publicly after success.

### 12.3 Disconnect

1. Select **Disconnect from portfolio**.
2. Explain that it will no longer appear as current reading and no completed-history item will be created.
3. Set inactive.
4. Keep it in the admin Inactive filter.

### 12.4 Reconnect or delete

- Reconnect revalidates required fields and makes it public.
- Delete permanently removes it after confirmation.

## 13. Math journal workflows

### 13.1 Editor sections

Organize the long form into:

1. Identity: title, slug, excerpt, topics.
2. Source: source name and optional URL.
3. Problem: Markdown + LaTeX.
4. Exploration: approach and challenges.
5. Status: solution status and answer availability.
6. Solution/reference answer.
7. AI assistance.
8. Assessment: elegance, alternative perspective, comparison.
9. Conclusion.
10. Publishing and SEO.

### 13.2 AI-assistance logic

- Default: not used.
- When enabled:
  - reveal tool name, role summary, and AI approach fields;
  - require role summary to publish;
  - prevent `SOLVED_INDEPENDENTLY`.
- When disabled after AI fields contain text:
  - warn that AI-specific content will be cleared or retained privately but not published;
  - v1 default is to clear after explicit confirmation to avoid contradictory stored state.

### 13.3 Solution validation

- Solved states require solution content.
- Independent state conflicts with AI assistance and must be rejected.
- Reviewed-existing-solution requires enough content to explain what was reviewed.
- Unsolved/in-progress may publish without a complete solution if the problem and current exploration are substantive.

### 13.4 Markdown and LaTeX preview

- Preview pane updates from local source after a short debounce or explicit refresh.
- Use the same parsing/sanitizing/rendering configuration as public output.
- Invalid safe syntax shows a localized preview error and preserves source.
- Unsafe constructs are blocked and identified before publication.
- Wide equations scroll inside the preview.

### 13.5 Publish disclosure

Before publication, a review summary displays:

- solution state,
- answer availability,
- AI assistance yes/no,
- source presence,
- required hobby-context wording supplied by the public template.

The disclaimer is product-controlled and cannot be removed from the journal index.

## 14. Certification workflows

### 14.1 Create/edit

Fields:

- title,
- issuer,
- issue date,
- credential ID,
- verification URL,
- context Markdown,
- temporary HTTPS certificate-image URL and alt text,
- display order,
- SEO is unnecessary without a detail route.

### 14.2 Image handling

- Draft may be saved without an image.
- During the URL-bridge phase, publishing requires a valid HTTPS image URL and
  descriptive alt text.
- Preview uses `object-fit: contain` and the public card treatment.
- The database-backed `MediaAsset` relation remains the future replacement for
  the temporary URL bridge.

### 14.3 Publish/unpublish/delete

- Shared editorial lifecycle applies.
- Unpublishing removes the certification and prevents unauthenticated media access if no other public reference exists.
- Delete removes the associated unreferenced media in the same logical operation.

## 15. Blog workflows

### 15.1 Editor fields

- title,
- slug,
- excerpt,
- Markdown body,
- optional temporary HTTPS cover-image URL,
- SEO title and description.

### 15.2 Markdown preview

- Supports headings, lists, links, blockquotes, tables, fenced code, and inline code.
- Raw HTML is disabled.
- LaTeX is not required for blog v1.
- Unsafe links are rejected or omitted.
- The reusable `MarkdownEditor` supplies live preview plus Save and Cancel
  controls. Save submits the enclosing protected form; Cancel restores the
  last persisted Markdown source without changing other fields.

### 15.3 Publication

- Shared editorial lifecycle applies.
- Publication requires title, slug, excerpt, and body.
- Published order uses retained `publishedAt`.
- Archive removes a post from all public routes while retaining it privately
  and preserving its publication date.

## 16. Media upload failure matrix

| Failure | Required response | Existing media |
| --- | --- | --- |
| File over 5 MB | Reject and state limit | Unchanged |
| Unsupported type | Reject and list JPEG/PNG/WebP | Unchanged |
| MIME/signature mismatch | Reject as invalid image | Unchanged |
| Animated/malformed image | Reject safely | Unchanged |
| Invalid dimensions | Reject with general explanation | Unchanged |
| Database write failure | Report retryable save failure | Unchanged |
| Reference update failure | Roll back new reference; clean orphan safely | Unchanged |
| Cache invalidation failure | Persist success, log operational issue, use conservative media caching/versioning | New asset remains authoritative |

## 17. Validation and error presentation

### 17.1 Field validation

- Errors appear beneath fields and in an error summary for long forms.
- Error text states how to fix the issue.
- The first invalid field receives focus after summary activation.
- Values remain.

### 17.2 Form-level errors

Examples:

- stale version,
- database unavailable,
- relation changed,
- authorization expired,
- media transaction failed.

Form-level errors remain visible until dismissed or resolved.

### 17.3 Expired authentication

If a save occurs after session expiry:

1. Reject without mutation.
2. Preserve local form state where feasible.
3. Prompt reauthentication.
4. After sign-in, return to the editor.
5. Require the owner to review and resubmit; do not replay sensitive mutations blindly.

## 18. Confirmation matrix

| Action | Confirmation | Reversible | Public effect |
| --- | --- | --- | --- |
| Save draft | No | Yes via further edit | None |
| Publish | Optional final review, explicit action | Yes via unpublish | Becomes public |
| Save live changes | Clear inline warning; no modal required | Further edit | Updates public content |
| Unpublish | Yes | Yes | Removes public content |
| Connect/Reconnect | No after validation | Yes | Makes record public |
| Disconnect | Yes | Yes | Removes record publicly |
| Replace image | Confirm through explicit save | Yes by another replacement | Updates referenced image |
| Remove profile image | Yes | Yes by upload | Shows fallback |
| Delete | Yes, names record | No | Permanently removes record |
| Reorder | Explicit Save order | Yes via reorder | Changes public ordering |

## 19. Cache and public consistency

Every successful public-affecting mutation must invalidate:

- The record’s public detail route where one exists.
- Its public index.
- Homepage sections that can include it.
- Sitemap/metadata caches when publication or slug changes.
- Media cache/version when references change.

The success response must not be shown until the authoritative database transaction succeeds. Cache invalidation should be idempotent and observable.

## 20. Admin workflow acceptance checklist

- A non-owner cannot load or mutate private content.
- Saving a draft never publishes it.
- Published saves are clearly labeled as live changes.
- Unpublish and disconnect preserve content.
- Delete is distinct and confirmed.
- Dirty forms warn before navigation.
- Stale versions cannot silently overwrite newer changes.
- Preview is owner-only and uses public renderers.
- Invalid media never replaces valid existing media.
- Every failed save preserves entered source content.
- Public caches update after state and media changes.
