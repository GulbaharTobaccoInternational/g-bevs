-- Explicit, additive migration. Old login identities are never auto-enrolled.
CREATE TABLE IF NOT EXISTS editorial_accounts (
 user_id text PRIMARY KEY REFERENCES users(id),
 mfa text, last_step bigint NOT NULL DEFAULT -1,
 invitation text UNIQUE, expires timestamptz,
 revoked boolean NOT NULL DEFAULT false,
 version integer NOT NULL DEFAULT 1,
 parent text, changes jsonb NOT NULL DEFAULT '[]'
);
ALTER TABLE editorial_accounts ADD COLUMN IF NOT EXISTS valid_until timestamptz;
CREATE TABLE IF NOT EXISTS review_requests (
 id text PRIMARY KEY, author text NOT NULL REFERENCES editorial_accounts(user_id),
 created timestamptz NOT NULL DEFAULT now(), changes jsonb NOT NULL CHECK(jsonb_array_length(changes)>0),
 parent text REFERENCES review_requests(id)
);
CREATE TABLE IF NOT EXISTS review_decisions (
 request_id text PRIMARY KEY REFERENCES review_requests(id),
 reviewer text NOT NULL REFERENCES editorial_accounts(user_id),
 status text NOT NULL CHECK(status IN ('approved','returned','rejected')),
 comment text NOT NULL, decided timestamptz NOT NULL DEFAULT now(),
 published jsonb NOT NULL DEFAULT '[]', seen boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS review_author ON review_requests(author,created DESC);
CREATE UNIQUE INDEX IF NOT EXISTS review_followup ON review_requests(parent) WHERE parent IS NOT NULL;
INSERT INTO schema_migrations(version) VALUES(8) ON CONFLICT DO NOTHING;
