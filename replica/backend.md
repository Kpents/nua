# Backend milestone — 26 November 2026

The existing architecture is documented in README.md and DEPLOYMENT.md. This milestone preserves the dependency-free Node HTTP service and SQLite instead of replacing working authentication.

- [x] Server-side sessions, account ownership and user-isolation regression coverage.
- [x] Password reset and email verification with hashed, expiring single-use tokens.
- [x] Resend adapter uses the official API and server-only environment variables; disabled when unconfigured.
- [x] Auth/email request throttling, payload limits, origin checks and secure production cookies.
- [x] Numbered SQLite migrations applied together in a transaction; legacy preservation and rollback tests.
- [x] Retry receipts and a durable browser outbox prevent duplicate saves after a lost response.
- [x] Expired sessions preserve pending records; late account-loading responses cannot cross storage scopes.
- [x] Environment variants ignored by Git and Docker, with only the example file retained.
- [x] Persistent-disk Render blueprint and disposable-account smoke script prepared.
- [ ] Host provisioning, paid plan approval and deployment verification.
- [ ] Real verified sender/domain, mail credentials and inbox delivery tests.
- [ ] Independent backups configured and a host-specific restoration drill.
- [ ] Comprehensive hostile nested-record validation, load/abuse testing and accessibility/browser certification.
- [ ] Privacy policy naming the eventual host and email processor, retention terms and operational review.

No payments or wearable/AI integrations were added. No paid services were provisioned and no email was sent externally. The repository has no third-party Node runtime dependencies. No replica architecture/recon files were supplied; existing repository documentation remains the architecture source.
