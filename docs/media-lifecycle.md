# Media lifecycle

## Scope

This policy applies to uploaded media owned by projects, certifications, blog
posts, and current-reading records. Profile image replacement follows the same
local-first, remote-after-commit principle but profile deletion is not an
ordinary workflow.

## Content deletion

Deleting content performs these steps:

1. Authorize the administrator and validate the expected record version.
2. Start a database transaction.
3. Claim and lock the content row using its expected version.
4. Read the content record's actual `MediaAsset` ID.
5. Delete the content record and its normal relational data.
6. Check all supported media-owner relations.
7. Delete the local `MediaAsset` only when no profile, project,
   certification, blog post, or current-reading record still references it.
8. Commit the database transaction.
9. Best-effort delete the UploadThing object using the saved `storageKey`.
10. Revalidate affected public and admin routes.

The remote provider call is deliberately outside the database transaction.
Slow or failed UploadThing requests therefore cannot hold database locks or
roll back an already valid local deletion.

## Shared media protection

Although each owner field is unique within its own table, one `MediaAsset`
could be referenced across different content tables. Cleanup checks every
relation before deleting the asset. If any reference remains, both the local
metadata row and remote UploadThing object are preserved.

## Failure behavior

- A stale content version leaves both content and media unchanged.
- A local database failure rolls back content and media metadata changes
  together.
- A remote deletion failure is logged with the storage key and does not make
  the completed database transaction appear failed.
- Remote deletion is best-effort. Operations should periodically reconcile
  UploadThing objects against stored `MediaAsset.storageKey` values to remove
  provider-side orphans.

## Smoke check

In a non-production environment:

1. Create one record in each affected module and upload an image.
2. Record its content ID, media ID, and UploadThing storage key.
3. Delete the content through the corresponding admin screen.
4. Confirm the content and unreferenced `MediaAsset` rows are gone.
5. Confirm the UploadThing object is deleted.
6. Temporarily make provider deletion fail, delete another record, and confirm
   the database deletion still commits while a cleanup error is logged.
7. Create a controlled cross-table shared media reference, delete one owner,
   and confirm the media row and remote object remain for the other owner.

Automated unit coverage for the shared-reference check and best-effort remote
failure behavior lives in `src/features/media/media-cleanup.test.ts`.
