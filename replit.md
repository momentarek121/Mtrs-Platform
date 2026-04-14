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
- `/admin/*` — Full admin panel (dashboard, courses, products, orders, enrollments, categories)

**Backend API** (all at `/api`):
- `/courses`, `/lessons`, `/products`, `/orders`, `/enrollments`, `/categories`, `/stats/dashboard`

**Database**: PostgreSQL via Drizzle ORM. Schema at `lib/db/src/schema/index.ts`.
