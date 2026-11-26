CREATE TABLE IF NOT EXISTS account_tokens(token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, purpose TEXT NOT NULL CHECK(purpose IN ('reset','verify')), expires_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS account_tokens_user ON account_tokens(user_id,purpose);
CREATE TABLE IF NOT EXISTS verified_emails(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, verified_at INTEGER NOT NULL);
