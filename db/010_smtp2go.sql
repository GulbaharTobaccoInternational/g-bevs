-- Freeze the recipient list on first dispatch. Keep previously sent jobs intact.
CREATE TABLE IF NOT EXISTS approval_delivery (
  request_id text NOT NULL,
  event text NOT NULL,
  recipient text NOT NULL,
  state text NOT NULL DEFAULT 'pending' CHECK (state IN ('pending','sending','accepted','unknown','failed')),
  attempts integer NOT NULL DEFAULT 0,
  next_attempt timestamptz NOT NULL DEFAULT now(),
  reserved_at timestamptz,
  provider_id text,
  http_status integer,
  PRIMARY KEY (request_id,event,recipient),
  FOREIGN KEY (request_id,event) REFERENCES approval_mail(request_id,event)
);
CREATE INDEX IF NOT EXISTS approval_delivery_pending ON approval_delivery(next_attempt) WHERE state='pending';
CREATE INDEX IF NOT EXISTS approval_delivery_budget ON approval_delivery(reserved_at) WHERE reserved_at IS NOT NULL;
INSERT INTO schema_migrations(version) VALUES(10) ON CONFLICT DO NOTHING;
