BEGIN;

CREATE TABLE IF NOT EXISTS athlete_profiles (
  id serial PRIMARY KEY,
  customer_id integer UNIQUE REFERENCES customers(id) ON DELETE SET NULL,
  slug text NOT NULL UNIQUE,
  draft_content jsonb NOT NULL,
  published_content jsonb,
  public_consent boolean NOT NULL DEFAULT false,
  guardian_consent boolean NOT NULL DEFAULT false,
  public_consent_at timestamptz,
  guardian_consent_at timestamptz,
  is_published boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  created_by integer REFERENCES admin_users(id) ON DELETE SET NULL,
  updated_by integer REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS coach_profiles (
  id serial PRIMARY KEY,
  admin_user_id integer UNIQUE REFERENCES admin_users(id) ON DELETE SET NULL,
  slug text NOT NULL UNIQUE,
  draft_content jsonb NOT NULL,
  published_content jsonb,
  is_published boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  created_by integer REFERENCES admin_users(id) ON DELETE SET NULL,
  updated_by integer REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS news_articles (
  id serial PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  draft_content jsonb NOT NULL,
  published_content jsonb,
  status text NOT NULL DEFAULT 'draft',
  published_at timestamptz,
  created_by integer REFERENCES admin_users(id) ON DELETE SET NULL,
  updated_by integer REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO coach_profiles (slug, draft_content)
VALUES (
  'moamen-tarek',
  '{
    "displayName": "Moamen Tarek",
    "title": { "ar": "المؤسس والمدرب الرئيسي", "en": "Founder & Head Coach" },
    "biography": {
      "ar": "حزام أسود في الجوجيتسو البرازيلية ورياضي MMA وبطل AJP وADCC. مدرب رئيسي منذ 2019 ومدرب منتخب مصر للجرافلينج.",
      "en": "Brazilian Jiu-Jitsu black belt, MMA athlete, and AJP and ADCC champion. Head Coach since 2019 and Coach of the Egypt Grappling National Team."
    },
    "imageUrl": "",
    "specialties": []
  }'::jsonb
)
ON CONFLICT (slug) DO NOTHING;

CREATE INDEX IF NOT EXISTS athlete_profiles_public_order_idx
  ON athlete_profiles (display_order, id) WHERE is_published = true;
CREATE INDEX IF NOT EXISTS coach_profiles_public_order_idx
  ON coach_profiles (display_order, id) WHERE is_published = true;
CREATE INDEX IF NOT EXISTS news_articles_public_date_idx
  ON news_articles (published_at DESC, id DESC) WHERE status = 'published';

COMMIT;
