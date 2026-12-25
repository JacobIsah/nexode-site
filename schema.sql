-- NEXODE D1 schema. Safe to run more than once.
CREATE TABLE IF NOT EXISTS enrolments (
  reference   TEXT PRIMARY KEY,          -- Paystack reference: one row per payment, never duplicated
  programme   TEXT NOT NULL,             -- key in content.js PROGRAMMES
  plan        TEXT NOT NULL,
  amount_kobo INTEGER NOT NULL,
  currency    TEXT NOT NULL DEFAULT 'NGN',
  status      TEXT NOT NULL,             -- 'pending' | 'success'
  name        TEXT,
  email       TEXT,
  phone       TEXT,
  paid_at     TEXT,
  channel     TEXT,
  source      TEXT NOT NULL,             -- 'callback', 'webhook' or both
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS enrolments_programme ON enrolments (programme, created_at);
CREATE INDEX IF NOT EXISTS enrolments_email ON enrolments (email);

CREATE TABLE IF NOT EXISTS enquiries (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  kind         TEXT NOT NULL,            -- 'lab' | 'contact' | 'kids'
  name         TEXT NOT NULL,
  email        TEXT NOT NULL,
  phone        TEXT,
  organisation TEXT,
  topic        TEXT,
  project_type TEXT,
  message      TEXT NOT NULL,
  timeline     TEXT,
  budget       TEXT,
  links        TEXT,
  status       TEXT NOT NULL DEFAULT 'new',
  created_at   TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS enquiries_created ON enquiries (created_at);
