# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## MTRS Platform

**Purpose**: Full-stack platform for MTRS — a Brazilian Jiu-Jitsu (BJJ) team.

**Artifacts**:
- `artifacts/mtrs-platform` — React + Vite frontend (port from `PORT` env, preview at `/`)
- `artifacts/api-server` — Express API server (port 8080, prefix `/api`)

**Design System** (matches mtrs.app):
- Background: `#FFFFFF` (white)
- Text: `#101828` (dark navy)
- Primary/CTA: `#E7000B` (red)
- Secondary: `#99A1AF` (gray)
- Footer: `#101828` (dark navy)
- Border radius: `0.5rem` (rounded-lg for buttons)
- Font: Inter (system sans-serif fallback)

**Frontend pages**:
- `/` — Landing page: Hero, Stats bar, About, Programs, Courses, Team Store, Testimonials, Instagram, Footer
- `/courses` — Courses catalog
- `/courses/:id` — Course detail + enrollment
- `/store` — Merchandise store
- `/store/:id` — Product detail + cart
- `/admin` — Admin dashboard (stats overview)
- `/admin/reports` — Upper management analytics: KPI cards, belt distribution, top attendees, recent classes
- `/admin/gym` — Gym: class scheduling (CRUD, calendar, type/status filters, attendance bar)
- `/admin/attendance/:classId` — Attendance marking per class (present/absent/late/excused, add members)
- `/admin/members` — Members management (belt level, membership type, fees, attendance history)
- `/admin/crm` — CRM: customers list with search/filter, bulk WhatsApp, stats cards
- `/admin/crm/:id` — Customer detail: profile, notes timeline, WhatsApp quick-send
- `/admin/users` — Admin user management with roles (super_admin, admin, manager, coach, staff)
- `/admin/settings` — Site settings editor: general, design/colors, landing page content, contact, social, integrations
- `/admin/courses`, `/admin/products`, `/admin/orders`, `/admin/enrollments`, `/admin/categories` — Content management

**Admin Auth**:
- Session-based auth with `express-session` + `connect-pg-simple` (table: `admin_sessions`)
- Login: POST `/api/auth/login` — credentials: admin@mtrs.app / admin123
- Auth guard in `AdminAuthProvider` — shows login page when not authenticated
- Roles & permissions system: each role has a predefined permissions array stored in DB

**Backend API** (all at `/api`):
- `/auth/login`, `/auth/logout`, `/auth/me` — Session auth
- `/customers`, `/customers/:id`, `/customers/:id/notes` — CRM CRUD + notes
- `/customers/stats/summary` — Customer stats
- `/admin-users` — Admin user CRUD
- `/site-settings`, `/site-settings/public` — Site settings (admin vs public)
- `/upload` — File upload (multer, stored at `public/uploads/`, served at `/uploads/`)
- `/whatsapp/send`, `/whatsapp/send-bulk`, `/whatsapp/test-config` — WhatsApp (UltraMsg provider)
- `/courses`, `/lessons`, `/products`, `/orders`, `/enrollments`, `/categories`, `/stats/dashboard`
- `/gym/classes` — Class scheduling CRUD with attendance counts
- `/gym/classes/:id` — Class detail with attendance list
- `/gym/attendance/:classId` — Get attendance for a class
- `/gym/attendance/:classId/mark` — Bulk mark attendance
- `/gym/attendance/:classId/add-member` — Add member to class
- `/gym/attendance/:id` DELETE — Remove attendance record
- `/gym/customer-attendance/:customerId` — Customer's full attendance history
- `/gym/reports` — Reports: class stats, member counts, attendance rate, top attendees, belt distribution
- `/gym/members` — Enhanced members list with attendance counts

**WhatsApp Integration**: UltraMsg provider. Configure via Site Settings → Integrations (instance_id + token).

**Vite Proxy**: `/api` and `/uploads` are proxied to `http://localhost:8080` in development.

**Database**: PostgreSQL via Drizzle ORM. Schema at `lib/db/src/schema/index.ts`.
Tables: categories, courses, lessons, products, enrollments, orders, customers, customer_notes, customer_whatsapp_messages, admin_users, site_settings, file_uploads, admin_sessions, classes, attendance.
Customers enhanced with: belt_level, membership_type, membership_expires_at, monthly_fee, join_date, emergency_contact.
