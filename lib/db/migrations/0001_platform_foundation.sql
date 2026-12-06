BEGIN;

CREATE TABLE IF NOT EXISTS site_pages (
  id serial PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  draft_content jsonb NOT NULL,
  published_content jsonb,
  published_at timestamptz,
  created_by integer,
  updated_by integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS site_page_revisions (
  id serial PRIMARY KEY,
  page_id integer NOT NULL REFERENCES site_pages(id) ON DELETE CASCADE,
  version integer NOT NULL,
  action text NOT NULL,
  content jsonb NOT NULL,
  created_by integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT site_page_revisions_page_version_unique UNIQUE (page_id, version)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id serial PRIMARY KEY,
  actor_admin_id integer,
  actor_name text,
  action text NOT NULL,
  resource text NOT NULL,
  request_id text,
  status_code integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS product_variants (
  id serial PRIMARY KEY,
  product_id integer NOT NULL,
  sku text NOT NULL UNIQUE,
  name text NOT NULL,
  name_ar text,
  size text,
  color text,
  color_ar text,
  price real,
  stock integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS inventory_events (
  id serial PRIMARY KEY,
  product_id integer NOT NULL,
  variant_id integer,
  type text NOT NULL,
  quantity integer NOT NULL,
  reason text,
  reference_id text,
  created_by integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
  id serial PRIMARY KEY,
  order_id integer NOT NULL,
  product_id integer NOT NULL,
  variant_id integer,
  name text NOT NULL,
  sku text,
  size text,
  color text,
  unit_price real NOT NULL,
  quantity integer NOT NULL,
  line_total real NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS shipping_zones (
  id serial PRIMARY KEY,
  name text NOT NULL,
  name_ar text,
  governorates jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  estimated_days text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS shipping_rates (
  id serial PRIMARY KEY,
  zone_id integer NOT NULL,
  fee real NOT NULL DEFAULT 0,
  free_above real,
  is_active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS shipments (
  id serial PRIMARY KEY,
  order_id integer NOT NULL UNIQUE,
  carrier text,
  tracking_reference text,
  status text NOT NULL DEFAULT 'preparing',
  estimated_delivery text,
  internal_notes text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS coupons (
  id serial PRIMARY KEY,
  code text NOT NULL UNIQUE,
  type text NOT NULL,
  value real NOT NULL,
  minimum_amount real NOT NULL DEFAULT 0,
  max_uses integer,
  used_count integer NOT NULL DEFAULT 0,
  starts_at timestamptz,
  expires_at timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payments (
  id serial PRIMARY KEY,
  order_id integer NOT NULL,
  provider text NOT NULL,
  provider_session_id text,
  provider_payment_id text,
  amount real NOT NULL,
  currency text NOT NULL DEFAULT 'EGP',
  status text NOT NULL DEFAULT 'pending',
  idempotency_key text NOT NULL UNIQUE,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payment_events (
  id serial PRIMARY KEY,
  payment_id integer NOT NULL,
  provider_event_id text NOT NULL UNIQUE,
  event_type text NOT NULL,
  payload jsonb NOT NULL,
  processed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS store_settings (
  id serial PRIMARY KEY,
  key text NOT NULL UNIQUE,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'site_pages_created_by_admin_fk') THEN
    ALTER TABLE site_pages ADD CONSTRAINT site_pages_created_by_admin_fk
      FOREIGN KEY (created_by) REFERENCES admin_users(id) ON DELETE SET NULL NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'site_pages_updated_by_admin_fk') THEN
    ALTER TABLE site_pages ADD CONSTRAINT site_pages_updated_by_admin_fk
      FOREIGN KEY (updated_by) REFERENCES admin_users(id) ON DELETE SET NULL NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'site_page_revisions_created_by_admin_fk') THEN
    ALTER TABLE site_page_revisions ADD CONSTRAINT site_page_revisions_created_by_admin_fk
      FOREIGN KEY (created_by) REFERENCES admin_users(id) ON DELETE SET NULL NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'audit_logs_actor_admin_fk') THEN
    ALTER TABLE audit_logs ADD CONSTRAINT audit_logs_actor_admin_fk
      FOREIGN KEY (actor_admin_id) REFERENCES admin_users(id) ON DELETE SET NULL NOT VALID;
  END IF;
END $$;

ALTER TABLE users ADD COLUMN IF NOT EXISTS whatsapp text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS birthdate text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS gender text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS membership_type text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS interest text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'website';
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;
ALTER TABLE users ADD COLUMN IF NOT EXISTS crm_customer_id integer;
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at timestamptz;
ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE customers ADD COLUMN IF NOT EXISTS lead_status text NOT NULL DEFAULT 'new';
ALTER TABLE customers ADD COLUMN IF NOT EXISTS assigned_admin_id integer;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS follow_up_at timestamptz;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS city text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_id integer;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS coupon_id integer;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_phone text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS alternative_phone text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS governorate text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS city text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS address text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_notes text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_fee real NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS discount_amount real NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS subtotal_amount real NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'pending';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_provider text;
ALTER TABLE file_uploads ADD COLUMN IF NOT EXISTS alt_text text;
ALTER TABLE file_uploads ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'general';
ALTER TABLE file_uploads ADD COLUMN IF NOT EXISTS tags text[] NOT NULL DEFAULT '{}';

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'customers_assigned_admin_fk') THEN
    ALTER TABLE customers ADD CONSTRAINT customers_assigned_admin_fk
      FOREIGN KEY (assigned_admin_id) REFERENCES admin_users(id) ON DELETE SET NULL NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_customer_fk') THEN
    ALTER TABLE orders ADD CONSTRAINT orders_customer_fk
      FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_coupon_fk') THEN
    ALTER TABLE orders ADD CONSTRAINT orders_coupon_fk
      FOREIGN KEY (coupon_id) REFERENCES coupons(id) ON DELETE SET NULL NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'users_crm_customer_fk') THEN
    ALTER TABLE users ADD CONSTRAINT users_crm_customer_fk
      FOREIGN KEY (crm_customer_id) REFERENCES customers(id) ON DELETE SET NULL NOT VALID;
  END IF;
END $$;

WITH unambiguous_order_customers AS (
  SELECT
    o.id AS order_id,
    min(c.id) AS customer_id
  FROM orders o
  JOIN customers c
    ON (
      nullif(trim(o.customer_email), '') IS NOT NULL
      AND lower(trim(c.email)) = lower(trim(o.customer_email))
    )
    OR (
      length(regexp_replace(coalesce(o.customer_phone, ''), '[^0-9]', '', 'g')) >= 6
      AND regexp_replace(coalesce(c.phone, ''), '[^0-9]', '', 'g')
        = regexp_replace(o.customer_phone, '[^0-9]', '', 'g')
    )
  WHERE o.customer_id IS NULL
  GROUP BY o.id
  HAVING count(DISTINCT c.id) = 1
)
UPDATE orders o
SET customer_id = matches.customer_id
FROM unambiguous_order_customers matches
WHERE o.id = matches.order_id;

CREATE INDEX IF NOT EXISTS customers_lead_status_created_idx ON customers (lead_status, created_at DESC);
CREATE INDEX IF NOT EXISTS customers_assigned_followup_idx ON customers (assigned_admin_id, follow_up_at);
CREATE INDEX IF NOT EXISTS orders_customer_created_idx ON orders (customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS payments_order_idx ON payments (order_id);
CREATE INDEX IF NOT EXISTS order_items_order_idx ON order_items (order_id);
CREATE INDEX IF NOT EXISTS inventory_events_product_created_idx ON inventory_events (product_id, created_at DESC);

CREATE TABLE IF NOT EXISTS customer_activities (
  id serial PRIMARY KEY,
  customer_id integer NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  actor_admin_id integer REFERENCES admin_users(id) ON DELETE SET NULL,
  type text NOT NULL,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS customer_consents (
  id serial PRIMARY KEY,
  customer_id integer NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  purpose text NOT NULL,
  granted boolean NOT NULL,
  source text NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS customer_activities_timeline_idx ON customer_activities (customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS customer_consents_history_idx ON customer_consents (customer_id, purpose, recorded_at DESC);

CREATE TABLE IF NOT EXISTS media_usage (
  id serial PRIMARY KEY,
  media_id integer NOT NULL REFERENCES file_uploads(id) ON DELETE CASCADE,
  resource_type text NOT NULL,
  resource_id text NOT NULL,
  field text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT media_usage_resource_unique UNIQUE (media_id, resource_type, resource_id, field)
);

CREATE INDEX IF NOT EXISTS media_usage_media_idx ON media_usage (media_id);

UPDATE site_settings SET value = '1,000+', label = 'Athletes trained'
  WHERE key = 'stats_members' AND value = '500+';
UPDATE site_settings SET value = '2021', label = 'Year founded'
  WHERE key = 'stats_years' AND value = '10+';
UPDATE site_settings SET value = '', label = 'Verified medal count (optional)'
  WHERE key = 'stats_medals' AND value = '50+';
UPDATE site_settings SET value = '', label = 'Verified coach count (optional)'
  WHERE key = 'stats_coaches' AND value = '8';

COMMIT;
