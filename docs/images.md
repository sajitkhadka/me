# Blog images

How images are stored, served, backed up and restored. The reasons are in
[ADR 0002](adr/0002-images-on-a-cluster-volume.md).

## Where they are

| Place | Path |
| --- | --- |
| In the app container | `/data/images` (`IMAGE_DIR`) |
| Kubernetes | PVC `me-images`, namespace `me`, 5 Gi, `local-path` (`k8s-config/me/me-pvc.yaml`) |
| On the server's main disk | `/var/lib/rancher/k3s/storage/pvc-<id>_me_me-images/` |
| Local development | `data/images/` in this repo (gitignored) |

Each image is one file named by its id, **with no extension**. The type is read from the file's first bytes. Ids from
before December 2026 are Google Drive file ids; newer ones are UUIDs. Posts and database rows refer to images by id, so
never rename a file.

## How a request works

1. A page asks for `/api/image/<id>`. Traffic reaches the app through the Cloudflare Tunnel.
2. `app/api/image/[fileName]/route.ts` reads the file through `lib/image-store.ts` and returns it. Browsers may keep it
   for a year, so replacing a file under the same id does not reach people who already have it cached.
3. A missing or unrecognised file is a 404, and errors are never cached.

Uploads go to `POST /api/image/create`: admin session only, 5 MB at most, PNG, JPEG, GIF, WebP or AVIF. SVG is refused
because it can run scripts on this origin.

## Common tasks

Run these from a machine with `kubectl` access. In Git Bash, set `MSYS_NO_PATHCONV=1` first and run them from the folder
that holds the file, because `kubectl cp` reads a `C:` path as a pod name.

```bash
POD=$(kubectl -n me get pod -l app=me -o jsonpath='{.items[0].metadata.name}')

# list
kubectl -n me exec $POD -c me -- ls -la /data/images

# add or replace a file under a known id
kubectl -n me cp ./photo.jpg $POD:/data/images/<id> -c me

# download everything
kubectl -n me cp $POD:/data/images ./images-copy -c me
```

## Backup and restore

backup-hub's Backrest plan `volumes` runs daily at 04:20 UTC. It covers every volume in `/var/lib/rancher/k3s/storage`,
so this one needs no setup of its own. Snapshots go to the server's second disk and are kept 7 daily, 5 weekly and
6 monthly.

To restore: open `https://backup.int.sajitkhadka.com` (LAN or WireGuard), choose the plan `volumes` and a snapshot, and
find `/host/k3s-storage/pvc-<id>_me_me-images`. Restore it to a new folder, never over the live one, then copy the files
back with `kubectl cp`. Without the UI, follow `docs/runbooks/restore.md` in the backup-hub repo.

Not covered: images added since the last snapshot, and losing the whole server. Both disks are in one machine until
backup-hub has an offsite repo.

**Deleting the `me-images` PVC deletes the files.**

## What was lost in December 2026

Google suspended the project behind the old Drive login, and the originals could not be recovered. The five covers are
replacements stored under the original ids, and the profile picture is `sajit.jpg`. Two photos were removed from the
Samsung TV post. See [ticket 0030](tickets/0030-move-images-off-google-drive.md).
