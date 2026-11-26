# AfriTrack v5 deployment

Supported topology: one Node 24 process, SQLite on a durable local volume, same-origin frontend and API, HTTPS reverse proxy. Do not scale to multiple hosts against this SQLite file. PostgreSQL is not implemented.

Local: `cd app`, then `npm start`; open http://localhost:4173. Run `npm test` for API and calculation tests. No install step is required. Production build: `docker build -t afritrack:v5 .` (runs tests in its build stage).

Production:
1. Provision a Linux Docker host with persistent disk and an HTTPS domain.
2. Copy `.env.example` to `.env` and set AFRITRACK_ORIGIN to the exact HTTPS origin, without a trailing slash. Compose reads this file; direct Node execution needs exported environment variables or `node --env-file=.env server/server.mjs`.
3. Run `docker compose up -d --build`.
4. Configure Caddy or another TLS reverse proxy to send that domain to 127.0.0.1:4173. Only expose HTTPS publicly. The application port is bound to localhost.
5. Verify `/api/health`, create a test account, log a meal, restart the container and verify retrieval, then test another browser and a sync conflict. No production URL has been provisioned by this work.

Database schema is initialized idempotently by `openDatabase`; existing users, sessions and backups are retained. Numbered SQL files in server/migrations upgrade legacy databases through PRAGMA user_version=3 inside one transaction. Newer schemas are refused. To migrate explicitly, run node server/migrate-cli.mjs PATH.sqlite after taking a backup.

Backups: use `node server/backup.mjs SOURCE.sqlite NEW_BACKUP.sqlite` on the host where Node 24 can read the database, or run it inside the container with a destination in a mounted backup directory. VACUUM INTO captures a consistent snapshot including WAL changes; copying the live main SQLite file alone is unsafe. Encrypt backups, store them independently, restrict access, and set a retention policy. The destination must not already exist.

Recovery drill: stop writes, preserve the current database and WAL/SHM files together, restore a backup into an empty data directory with node-user ownership, start the service, check health and a known test account's state. Perform this drill before accepting real data.

Rollback: retain the previous image digest and an independently verified pre-release backup. Stop the service before restoring data. Do not delete the named volume during routine redeployment. Restore both the previous image and compatible database if a future schema migration prevents a code-only rollback.

External requirements: hosting/domain credentials, reviewed privacy policy and retention procedures, verified food dataset licensing and nutrition review. Email reset, payments, wearables, AI recognition, PostgreSQL and dietitian collaboration are not configured and must not be represented as connected.


## GitHub Pages client review

Build with `node scripts/build-pages.mjs`. Test its project-subpath layout with `node scripts/preview-pages.mjs`, then open http://127.0.0.1:4174/afritrack/. This static client build contains no database files, backend code or secrets. `app/src/deployment.js` is rewritten only inside dist to disable cloud account requests. The source flag stays false for the full server build.

GitHub Actions Pages deployment needs repository Settings → Pages → Source: GitHub Actions. The workflow uploads only dist. Reviewers can use logging, recipes, reports and export in their own browser; data does not sync to other devices. No production user records are published. Clearing browser storage removes that browser's diary, so use JSON backup for retention.

## Account service on Render

`render.yaml` defines one Node 24 service with a 1 GB persistent disk, health check and deploys after CI passes. It uses a paid Starter compute plan; confirm the dashboard's current compute and disk price before provisioning. No Render service has been created by this update.

Deployment steps:
1. Sign in to Render and choose New → Blueprint. Connect `Kpents/afritrack` on `main` and review `render.yaml`.
2. Review the paid service and disk details before clicking the provisioning button. Keep one instance; SQLite must remain on `/var/data/afritrack.sqlite`.
3. Render provides `RENDER_EXTERNAL_URL`; the server uses it as its HTTPS origin. For a custom domain, set `AFRITRACK_ORIGIN` to the exact new HTTPS origin without a trailing slash.
4. After deployment, open the Render URL itself for the complete app. GitHub Pages remains the separate device-local review build; it does not send cookies or health records across origins.
5. Run `node scripts/smoke-backend.mjs https://ACTUAL-SERVICE-URL --account`. This creates and deletes only its own randomly named disposable test account, checks login, persistence and retrieval, and never prints credentials. Restart the service and manually verify a separate test account's saved data to confirm disk persistence.
6. Configure encrypted independent backups and test restoration before accepting real client health records.

Optional account email:
- Add server-only `RESEND_API_KEY` and `AFRITRACK_MAIL_FROM` using a verified sender/domain from your Resend account. Never put these in GitHub Pages or source code.
- Without both settings and a public origin, email endpoints return unavailable and the UI explains that recovery/verification are not configured.
- Users request verification from Settings after signing in. Verification status is displayed; existing accounts are preserved and verification does not currently gate diary access.
- Reset and verification links use fragments so tokens do not enter server access logs. Tokens are stored only as SHA-256 hashes, expire after 30 minutes, and are single-use. A new link replaces previous links of the same type. Password resets revoke all sessions and preserve health records.
- Reset requests return the same message for registered and unregistered addresses. On provider failure the reset link is invalidated; the generic response remains the same to avoid revealing whether an account exists. Delivery is not claimed until the provider is configured and a real inbox test passes.

Schema v2 adds account token and email-verification tables; v3 adds account-scoped sync receipts. Both preserve existing users, sessions and diaries. Back up before upgrading. Older application versions refuse the newer schema, so rollback requires the pre-upgrade backup.


## Durable pending saves (schema v3)

The browser persists an immutable request ID, base revision and snapshot before upload. A response lost after a successful write can be retried with the same envelope, including after browser/server restart. The server transaction stores the snapshot and receipt together; matching retries replay the original acknowledgement and changed payloads using the same ID are rejected. Receipt history is bounded to 100 saves per account; an older retry conflicts safely instead of overwriting records. Newer local edits upload afterward as a new request. This remains whole-document synchronization with explicit conflict resolution, not record-level merging or cold offline authenticated access.

Back up before schema changes. Use the full server URL for cloud accounts, keeping frontend and API on the same origin. Do not point GitHub Pages at a cross-origin cookie API. Deployment cost and service access must be reviewed before provisioning.
