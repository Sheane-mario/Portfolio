# Media storage policy

## Decision

UploadThing is the durable storage provider for new image uploads. PostgreSQL
stores the media record, ownership relation, validation metadata, checksum,
UploadThing storage key, and hosted URL. New uploads do not store a second
binary copy in PostgreSQL.

The application still downloads each uploaded image temporarily after
UploadThing accepts it. The in-memory buffer is limited to 5 MB and is used to
verify the received size, inspect the real image format and dimensions, reject
unsupported or animated content, and calculate the SHA-256 checksum. The
buffer is released after the request and is not persisted in the database.

## `MediaAsset` fields

For new UploadThing-backed records:

- `hostedUrl` is the public delivery URL used by content pages.
- `storageKey` is the unique provider key used for replacement and deletion.
- `byteLength`, dimensions, format, MIME type, checksum, filename, and alt text
  are retained as trusted metadata.
- `binaryData` is `NULL`.

Application code must not treat `binaryData` as the delivery source for new
uploads.

## Existing records

`binaryData` remains as a nullable compatibility column. Existing rows keep
their current bytes; the transition migration does not delete or rewrite
them. This avoids breaking or irreversibly discarding legacy media while the
remote-storage policy is established.

Do not bulk-clear or drop legacy binary data until:

1. every retained asset has a verified remote storage key and reachable URL;
2. backup and restore procedures for UploadThing metadata have been tested;
3. media deletion and orphan cleanup are operational; and
4. the desired retention period has elapsed.

A later reviewed migration may remove the legacy bytes or drop the column.
That migration must be treated as destructive and should be preceded by a
database backup.

## Failure and lifecycle policy

- If verification or database attachment fails, the newly uploaded
  UploadThing file is deleted on a best-effort basis.
- Image replacement switches the content relation transactionally, then
  deletes the previous remote object on a best-effort basis.
- Database backups contain content and media metadata, but they are no longer
  complete backups of new image bytes. UploadThing availability and account
  retention are therefore production dependencies.
- Content deletion must remove unreferenced `MediaAsset` metadata and its
  UploadThing object. Failed provider cleanup should be logged and reconciled
  operationally.

## Migration and rollback

The transition migration changes `MediaAsset.binaryData` from `BYTEA NOT NULL`
to nullable. It does not backfill, copy, or delete data.

Rolling back the application code is safe while the column remains nullable,
but restoring the database `NOT NULL` constraint requires first backfilling
all records created under this policy. Do not reapply `NOT NULL` without that
backfill.
