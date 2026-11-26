# NUA v5 implementation log

2026-10-24: Audited the supplied PWA, Node HTTP API, SQLite schema, cloud client, test suites and release notes. No React or Express dependencies exist; retain the working implementation rather than rewrite it. No Git metadata was supplied.

Plan and sequence:
1. Preserve and run the existing tests.
2. Harden JSON boundaries, credential handling, origin validation and resource limits.
3. Add bounded backoff for durable pending sync snapshots.
4. Apply reference-inspired cream, forest and terracotta styling across existing screens.
5. Package the single-instance SQLite deployment with persistent volumes, health checks, CI and backup procedures.
6. Add regression coverage, execute checks, and document unverified scope explicitly.

Architecture decision: SQLite on a persistent local volume is the supported deployment for this release. PostgreSQL and horizontally scaled workers require a separate database adapter and migration; they are not silently simulated. Existing user databases remain compatible.

Validation outcome: 46 tests passed on Node 24.18.0 after rerunning API tests with loopback permission (initial sandbox run returned EACCES). Desktop guest food logging and reload persistence verified in the in-app browser. Mobile dashboard/explorer inspected at 390x844; new screenshots captured. Docker executable not found; packaging runtime not verified. No production deployment performed. Scope remains a partial v5 foundation; see V5_RELEASE_STATUS.md.

Client review update: added a responsive welcome/onboarding flow, explicit static-preview mode, GitHub Pages export and Actions deployment. Built and browser-tested at /nua/; onboarding stores the selected name and navigates to a real empty diary. The separately hosted backend remains required for accounts. External integrations remain unfinished; publishing the client preview does not certify full production readiness.

Published source to Kpents/nua using Git Credential Manager after the connector returned 403 for writes. GitHub Actions validated tests and Docker build. Enabled Pages Actions source, reran the initial deploy after enabling Pages, and verified the reachable HTTPS client preview. End-to-end live guest flow and reload persistence passed. Account backend hosting and external integrations remain outstanding.

24 October 2026: Replaced all five generated food assets with user-supplied food photographs, optimized as WebP without generative processing. Updated offline cache version; documented photo provenance and the doro wat-only image. Nutritional data was not changed.

24 October 2026 — Account hosting preparation: implemented schema v2 account-action tokens, password reset, email verification, server-only Resend mail adapter, capability-aware settings forms, and a single-instance Render blueprint with a persistent disk. Added backend smoke tooling. 50 tests passed, including reset expiry/replay/purpose isolation, session revocation, non-enumerating API responses, verified-email state, disabled mail behavior and provider adapter requests. Local backend smoke passed using a disposable synthetic account, which was then removed. No real mail was sent and no paid hosting was provisioned. Render sign-in and cost approval remain external prerequisites.

## 26 November 2026 — Account reliability milestone

Finished the previously uncommitted account-recovery and email-verification implementation and Render configuration. Added an immutable pending-save envelope in browser storage and bounded server receipts (latest 100 saves per account). Repeated identical saves return their original revision; reused IDs with changed payloads are rejected. Receipt eviction fails safely with a conflict. Newer local edits remain queued after an old save is acknowledged.

Introduced numbered, transactional migrations through schema v3 and a migration CLI. Added regressions for real legacy upgrades, migration rollback, replay after server/browser restart, account isolation, expired sessions and late activation responses. Added syntax checks to CI and Docker verification. Git/Docker now ignore all .env variants except the example.

Browser automation was attempted but its session expired; no fresh visual or browser end-to-end certification is claimed for this milestone. Hosting and live email still require user-owned service access and configuration. No paid deployment was started.

Validation on 26 November 2026: 56 automated tests passed with loopback enabled; backend smoke checks passed and removed the synthetic account; syntax checks passed for 33 JavaScript files; static preview build succeeded. Docker was not rerun locally in this milestone. No live hosting or email credentials were used.

26 November 2026: Renamed the public application and GitHub repository to NUA. Updated wordmarks, titles, install metadata, export filenames, messages and email branding. Preserved invisible storage/session compatibility for existing records. All 57 automated tests passed, including the new public-branding sweep. Public preview target: https://kpents.github.io/nua/.
