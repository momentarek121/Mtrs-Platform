# MTR Store Backend Setup

## Required environment variables

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
SESSION_SECRET=replace-with-a-long-random-secret
APP_ORIGIN=https://your-production-domain.example
```

## Payment provider configuration

Payment is intentionally disabled until merchant credentials are supplied. Required values depend on the selected provider:

- Merchant/public key
- Merchant secret key
- Webhook signing secret
- Sandbox public key
- Sandbox secret key
- Production callback and webhook URLs

Do not place secret keys in `VITE_*`, frontend code, or browser-visible configuration.
Set `PAYMENT_WEBHOOK_SECRET` only after a provider is selected and its webhook protocol is implemented.

## Database setup

Back up the existing database and review both additive migrations before applying them, in order, to the intended environment. They expect the current application's base tables (`users`, `customers`, `orders`, `admin_users`, `products`, `file_uploads`, and `site_settings`) to exist.

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f lib/db/migrations/0001_platform_foundation.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f lib/db/migrations/0002_profiles_newsroom.sql
```

The first migration adds the bilingual page CMS and revisions, CRM lifecycle/consent fields, media metadata and usage, customer-linked orders, and the store inventory, shipping, coupon, and payment tables. The second adds athlete/coach public profiles and newsroom drafts with media-use tracking, plus an unpublished founder-coach draft populated only from the verified MTR brief. Do not run `push-force` against a production database.

## Implemented backend behavior

- Checkout quote recalculates prices on the server.
- Checkout verifies product availability and stock.
- Coupon codes are validated for type, validity, minimum amount, and usage.
- Shipping zones are matched by Egyptian governorate.
- Order creation uses database-calculated totals.
- Inventory and coupon usage are reserved for pending orders and released when an eligible unpaid order is cancelled.
- Payment records use unique idempotency keys.
- Product mutation and order administration routes reuse the existing admin session.
- Public checkout cannot expose or trust client totals.
- Orders are explicitly pending and unpaid until a payment provider is selected and configured.

## Still required for live commerce

1. Configure PostgreSQL.
2. Choose an Egypt-operating payment provider.
3. Add provider credentials as server-only environment variables.
4. Implement provider session creation and provider-specific callback verification.
5. Adapt the raw-body HMAC webhook scaffold to the selected provider's exact signing protocol and event format.
6. Confirm payment only inside verified webhook/payment-event processing.
7. Define provider-specific refund and payment-reconciliation handling.
8. Seed shipping zones and rates.
9. Add courier tracking integrations only when credentials and contracts are available.
