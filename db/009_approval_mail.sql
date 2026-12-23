CREATE TABLE IF NOT EXISTS approval_mail (
  request_id text NOT NULL REFERENCES review_requests(id),
  event text NOT NULL CHECK (event IN ('submitted','approved','rejected')),
  queued_at timestamptz NOT NULL DEFAULT now(),
  next_attempt timestamptz NOT NULL DEFAULT now(),
  attempts integer NOT NULL DEFAULT 0,
  sent_at timestamptz,
  provider_id text,
  PRIMARY KEY(request_id,event)
);
CREATE INDEX IF NOT EXISTS approval_mail_due ON approval_mail(next_attempt) WHERE sent_at IS NULL;
INSERT INTO schema_migrations(version) VALUES(9) ON CONFLICT DO NOTHING;
