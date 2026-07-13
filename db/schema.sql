CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS offerings (
  id          SERIAL PRIMARY KEY,
  slug        TEXT UNIQUE NOT NULL,
  name_en     TEXT NOT NULL,
  name_ru     TEXT NOT NULL,
  subtitle_en TEXT,
  subtitle_ru TEXT,
  by_line_en  TEXT,
  by_line_ru  TEXT,
  price       INTEGER NOT NULL,
  currency    TEXT DEFAULT 'USD',
  period      TEXT DEFAULT 'one-time',
  badge_en    TEXT,
  badge_ru    TEXT,
  features    JSONB NOT NULL DEFAULT '[]',
  cta_en      TEXT DEFAULT 'Get Access',
  cta_ru      TEXT DEFAULT 'Получить доступ',
  cta_url     TEXT DEFAULT '#community',
  is_featured BOOLEAN DEFAULT FALSE,
  is_visible  BOOLEAN DEFAULT TRUE,
  sort_order  INTEGER DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_updated_at ON offerings;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON offerings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
