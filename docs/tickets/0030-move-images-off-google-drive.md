# 0030 — Move blog images from Google Drive to the home server

**Status:** done
**Type:** infra
**Created:** 2026-12-24
**Related:** [ADR 0002](../adr/0002-images-on-a-cluster-volume.md)

## Description

Every image on the site returns 500 since Google suspended the project behind the Drive service account
(`invalid_grant: account not found`). Images move to the `me-images` volume.

## Images to recover

From the production database on 2026-12-24. Each file must be stored under exactly this id, without an extension.

| Id | Used by |
| --- | --- |
| `1w_Y7cgWgkUDTAeseuu41peREAcY1jMiO` | post 6, Samsung TV (cover) |
| `1fQ3Dt6XKbj5Iu1ZlyDGuC7yYy2qCfxGM` | post 6, Samsung TV |
| `1r-P10xlKpL8zLAKhX6k7VTSn6OwF7RPI` | post 6, Samsung TV |
| `1phkdlvLq6D3xxkwp0xkp4wfORZwn_bpk` | post 3, Mastering Prisma (cover) |
| `10XXlK_RpYqFKaQNhWXKKZ3uiOJDCdf0K` | post 10, Private Docker Registry (cover) |
| `18urQGWuJ011UUL9tqfrIZlZrTaMVjwk8` | post 9, Essential Docker Commands (cover) |
| `1pApntSQ4oRCd9DCfV51n-i01yrI8yZio` | post 2, Launching My Personal Blog (cover) |
| `13OPybssWlJPRhQgcp-xp3d9t_2WlMhVL` | a user's avatar |
| `1p80KUg34t6r85vXH_49YD62eguyavywF` | abandoned upload, optional |
| `1FPq-U44aPZdkA8TAdgFXJeD7rdUDna_B` | abandoned upload, optional |

## Steps

- [x] Store and serve images from `IMAGE_DIR`
- [x] Push the volume and mount to `k8s-config` (before the tag: the new image needs the mount)
- [x] Copy the replacement images into the volume (see [images.md](../images.md))
- [x] Remove the two lost photos from post 6
- [x] Release `v1.4.0` and check every page and image on the live site
- [x] Upload one image from the editor while logged in (test file removed afterwards)
- [x] From 2026-12-25, confirm the files are in the Backrest `volumes` snapshot and restore one
- [x] Reseal `me-secrets` without the `GOOGLE_CLIENT_EMAIL`, `GOOGLE_PRIVATE_KEY` and `GOOGLE_DRIVE_FOLDER_ID` keys

## Outcome (2026-12-24)

The originals could not be recovered. The five covers were redrawn and the avatar is `sajit.jpg`, all under the original
ids, so no links changed. `1fQ3Dt6X...` and `1r-P10xl...` were removed from post 6 (content and `Image` rows); a copy
of the post from before that is in `data/backups/post-6-before-2026-12-24.json` on the PC (gitignored). The two
abandoned uploads were not replaced.

Snapshot `cbea579a` (2026-12-25 04:20 UTC) was checked: all six images read back out of it match the originals.
