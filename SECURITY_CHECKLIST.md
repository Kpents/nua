# AfriTrack v5 security checklist

Implemented and covered by API/unit tests: scrypt password hashing, opaque hashed session tokens, account ownership, optimistic revision checks, origin filtering, JSON object/type boundaries, credential input types, payload limits, bounded login rate-limit storage, path restrictions, HTTP security headers and HTTPS-only production configuration. Secure cookies are enabled with an HTTPS public origin. Existing server tests cover password changes and account deletion.

Operational gates still required:
- Configure TLS proxy, exact public origin, persistent disk, encrypted backups and restricted host access.
- Run Docker build and smoke tests on the deployment host; Docker is unavailable in the development shell.
- Test the actual public URL and mobile browsers; finish keyboard, contrast and screen-reader audit.
- Supply a reviewed privacy policy, retention/deletion rules covering backups, and incident response contacts.
- Implement email ownership verification and secure password recovery with a real mail service before public account enrollment.
- Review the complete imported/synchronized record schema and security-test hostile nested records. Top-level backup validation alone is not comprehensive.
- Replace illustrative foods with licensed, reviewed records. No nutrition verification was performed.

Limits: single-process in-memory authentication throttling is intentionally conservative behind a proxy (all proxy traffic may share one bucket); no trusted forwarded-IP parsing. No MFA, independent penetration test, regulatory certification, record-level sync merge, or encryption of database contents by the application.

Account update: expiring single-use reset/verification tokens are hashed in the database; reset revokes sessions, password changes invalidate outstanding reset links, email capability is explicitly disabled without configuration, and the API does not expose raw tokens. Resend provider calls are covered with injected HTTP tests; no live provider delivery was performed. Verification is optional for existing account access. Complete inbox delivery, abuse/load and host-specific rate-limit testing before enrollment.

November reliability update: v3 migrations apply atomically; per-account sync receipts bind request IDs to payload/revision hashes and are bounded to the latest 100 saves. Same IDs with altered payloads return 422. Expired sessions preserve the client outbox without retry loops. Late account activation responses are ignored after an account switch. All .env variants are ignored except .env.example. Reset-request response bodies are generic, but provider-dependent timing still needs abuse/privacy review before public enrollment.
