-- KidsFinder initial schema
-- Run via: /api/migrate (POST, requires SCRAPE_SECRET auth)

CREATE TABLE IF NOT EXISTS activities (
  id               TEXT PRIMARY KEY,
  title            TEXT NOT NULL,
  description      TEXT NOT NULL,
  category         TEXT NOT NULL,
  age_min          INTEGER NOT NULL DEFAULT 0,
  age_max          INTEGER NOT NULL DEFAULT 18,
  source           TEXT NOT NULL,
  source_url       TEXT NOT NULL,
  provider         TEXT NOT NULL,

  -- location (flattened)
  location_name    TEXT NOT NULL DEFAULT '',
  location_address TEXT NOT NULL DEFAULT '',
  location_city    TEXT NOT NULL DEFAULT '',
  location_state   TEXT NOT NULL DEFAULT 'MA',
  location_zip     TEXT NOT NULL DEFAULT '',

  -- schedule (flattened)
  start_date       DATE,
  end_date         DATE,
  schedule_days    TEXT[] NOT NULL DEFAULT '{}',
  schedule_time    TEXT NOT NULL DEFAULT '',
  recurring        BOOLEAN NOT NULL DEFAULT false,

  -- registration (flattened)
  reg_required     BOOLEAN NOT NULL DEFAULT false,
  reg_deadline     DATE,
  reg_url          TEXT NOT NULL DEFAULT '',
  reg_fee          INTEGER NOT NULL DEFAULT 0,
  fee_description  TEXT NOT NULL DEFAULT '',

  tags             TEXT[] NOT NULL DEFAULT '{}',
  scraped_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  normalized_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activities_category    ON activities(category);
CREATE INDEX IF NOT EXISTS idx_activities_city        ON activities(location_city);
CREATE INDEX IF NOT EXISTS idx_activities_start_date  ON activities(start_date);
CREATE INDEX IF NOT EXISTS idx_activities_fee         ON activities(reg_fee);

CREATE TABLE IF NOT EXISTS waitlist (
  id         SERIAL PRIMARY KEY,
  email      TEXT NOT NULL,
  zip        TEXT NOT NULL,
  joined_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(email)
);

CREATE TABLE IF NOT EXISTS analytics_events (
  id         BIGSERIAL PRIMARY KEY,
  event_type TEXT NOT NULL,
  payload    JSONB,
  ip_partial TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_analytics_type ON analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_time ON analytics_events(created_at);
