# ADR-0002: Keep blog images as files on a cluster volume

## Status

Accepted

## Date

2026-12-24

## Context

Blog images were in a Google Drive folder, read on every request with a service account. On 2026-12-18 Google suspended the project that owns the account, and every image on the site started returning 500. Even when it worked, each uncached view made a round trip to Google. There are about ten images, uploads are capped at 5 MB, and only the admin uploads.

## Decision

1. Images are plain files on a `local-path` PVC (`me-images`), read and written by the app itself (`lib/image-store.ts`).
2. Public URLs do not change. Old images keep their Drive file id as the file name, so no post or database row is rewritten. New images get a UUID.
3. Backups come from backup-hub: its nightly `volumes` plan already covers every PVC in `/var/lib/rancher/k3s/storage` and stores snapshots on the server's second disk.
4. The type is detected from the file's bytes, not the client's claim. SVG is refused because it can run scripts on this origin.

## Alternatives rejected

- **MinIO, Garage or another S3-compatible server at home:** one more service, credential set and upgrade path, on the same disk and with the same backup. Worth it when several apps need shared object storage.
- **Cloudflare R2 or another hosted bucket:** survives the house, but brings back an outside account that can be suspended. Better used as the offsite destination for backup-hub, which would protect everything and not only these images.
- **Images in the git repo:** every new image would need a release.

## Consequences

- The site serves images without any outside service.
- The volume is tied to one node, which is fine on a single-node cluster.
- There is no offsite copy until backup-hub has an offsite repo.
