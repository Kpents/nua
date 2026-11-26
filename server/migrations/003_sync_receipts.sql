CREATE TABLE IF NOT EXISTS sync_receipts(
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 request_id TEXT NOT NULL,
 payload_hash TEXT NOT NULL,
 revision INTEGER NOT NULL,
 PRIMARY KEY(user_id,request_id)
);
CREATE INDEX IF NOT EXISTS sync_receipts_revision ON sync_receipts(user_id,revision);
