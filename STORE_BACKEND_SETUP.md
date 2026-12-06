# MTR Platform: Vercel + Supabase Setup

## Architecture

- Vercel serves the Vite website and the Express API at `/api`.
- Supabase PostgreSQL stores athletes, members/CRM, courses, products, news, orders, permissions, and sessions.
- Supabase Storage stores uploaded media. Uploads use short-lived signed URLs, so files do not depend on Vercel's temporary filesystem.
- The browser never receives the database URL or Supabase service-role key.
- No payment provider is configured. Orders remain pending and unpaid until a provider is selected and its verified webhook is implemented.

## Required Vercel environment variables

Set these for Production, Preview, and Development as applicable. `APP_ORIGIN` is needed for a custom/canonical domain; Vercel supplies `VERCEL_URL` automatically for Preview and deployment URLs.

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | Supabase PostgreSQL connection string. Use the Supavisor transaction pooler for Vercel runtime traffic. |
| `SESSION_SECRET` | Random, high-entropy secret used to sign admin and member sessions. |
| `APP_ORIGIN` | Canonical/custom public origin, such as `https://your-domain.example` (no trailing slash). Vercel's automatic `VERCEL_URL` also allows each Preview URL. |
| `SUPABASE_URL` | Project URL from Supabase. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key used to create signed upload URLs. Never prefix it with `VITE_` or expose it to the browser. |
| `SUPABASE_STORAGE_BUCKET` | Public media bucket name; use `mtr-media`. |

Never commit `.env.local` or paste secret values into chat or logs. `.env.example` contains names only.

## Supabase setup

1. Create a new Supabase project and save its database password securely.
2. In **Project Settings → Database**, copy the transaction-pooler connection string for the Vercel runtime. Keep SSL enabled.
3. In **Project Settings → API**, copy the Project URL and the server-side service-role key into Vercel environment variables only.
4. In **Storage**, create a bucket named `mtr-media`, set it to **Public** so published images can be displayed, and set its file-size limit to 50 MB. Uploads are authorized through short-lived signed URLs created by the API.
5. Apply the SQL migrations below to the new, empty project in order. Review each migration before applying it to any database containing existing data.

The database is accessed only by the server API. Do not expose a Supabase key or direct database connection string in the frontend.

## Database migrations

The generated baseline creates all 33 tables for a fresh database. The next migrations add compatibility fields/indexes and the athlete/coach/news profile records:

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f lib/db/migrations/_0000_mtrs_baseline.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f lib/db/migrations/0001_platform_foundation.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f lib/db/migrations/0002_profiles_newsroom.sql
```

For migrations, use the direct connection or a session-mode pooler if the transaction pooler does not support the DDL session. Keep `DATABASE_URL` out of command history; configure it in a protected environment or run the SQL in Supabase's SQL Editor.

### Main data groups

- **Athletes and CRM:** `customers`, `users`, `athlete_profiles`, `customer_notes`, `customer_activities`, `customer_consents`, and `customer_whatsapp_messages`. Public athlete content is published separately from private CRM data and requires consent.
- **Coaches and news:** `coach_profiles`, `news_articles`, plus bilingual draft/published content and media references.
- **Courses:** `categories`, `courses`, `lessons`, `course_messages`, and `enrollments`.
- **Store:** `products`, `product_variants`, `inventory_events`, `orders`, `order_items`, `coupons`, `shipping_zones`, `shipping_rates`, `shipments`, `payments`, `payment_events`, and `store_settings`.
- **Administration and website:** `admin_users`, `site_settings`, `site_pages`, `site_page_revisions`, `audit_logs`, `file_uploads`, and `media_usage`.

The migrations do not create real athletes, members, courses, products, or news stories. Add verified records through the admin screens. The second migration adds an unpublished founder/coach draft from the verified project brief.

Do not use `push-force` against production.

After applying the migrations, create the first administrator from the repository root:

```bash
pnpm --filter @workspace/scripts run create-admin
```

The command prompts for a PostgreSQL connection string if `DATABASE_URL` is not set in the shell, then asks for the administrator's name, email, and password. Password input is hidden. It refuses to create another administrator if one already exists; manage later accounts in the admin panel.

## Vercel deployment

The repository is a pnpm monorepo. The Vercel project root must be the repository root so it can resolve workspace packages. Its build command bundles the Express app to `artifacts/api-server/dist/app.mjs` before building the frontend into `artifacts/mtrs-platform/dist/public`; `api/index.js` loads that bundle as the `/api` Function, and Vercel rewrites `/api/*` requests to it.

After Vercel CLI authentication, link the project named `MTR-WEB-NEW`, set the environment variables above, and deploy a Preview first. Verify:

- `/api/healthz` returns `{"status":"ok"}`.
- `/api/health/store` reports database configuration.
- Admin sign-in and session cookies work on the deployed origin.
- Athlete, news, course, and product reads/writes work through the admin UI.
- A media image upload produces a Supabase Storage public URL and remains available after deployment.

Only promote to Production after the Preview checks and database migrations succeed.

## Commerce limitations before launch

- Checkout recalculates totals and reserves inventory, but there is no payment provider configured.
- Select an Egypt-operating payment provider, implement its server-side checkout and signature-verified webhook, and test refunds/reconciliation before accepting online payments.
- Configure and verify shipping zones/rates before accepting store orders.
- For Supabase Storage uploads above 6 MB, Supabase recommends resumable TUS uploads for reliability; use them for large video files.
