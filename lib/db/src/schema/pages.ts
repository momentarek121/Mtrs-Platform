import { pgTable, text, serial, timestamp, integer, jsonb, uniqueIndex } from "drizzle-orm/pg-core";
import { adminUsersTable } from "./admin_users";

export type PageSection = {
  id: string;
  type: "hero" | "story" | "programs" | "image" | "text" | "cta";
  enabled: boolean;
  heading: { ar: string; en: string };
  body: { ar: string; en: string };
  imageUrl: string;
  buttonLabel: { ar: string; en: string };
  buttonUrl: string;
  backgroundColor: string;
};

export type PageContent = {
  title: { ar: string; en: string };
  sections: PageSection[];
};

export const pagesTable = pgTable("site_pages", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  draftContent: jsonb("draft_content").$type<PageContent>().notNull(),
  publishedContent: jsonb("published_content").$type<PageContent>(),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdBy: integer("created_by").references(() => adminUsersTable.id, { onDelete: "set null" }),
  updatedBy: integer("updated_by").references(() => adminUsersTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const pageRevisionsTable = pgTable("site_page_revisions", {
  id: serial("id").primaryKey(),
  pageId: integer("page_id").notNull().references(() => pagesTable.id, { onDelete: "cascade" }),
  version: integer("version").notNull(),
  action: text("action").notNull(),
  content: jsonb("content").$type<PageContent>().notNull(),
  createdBy: integer("created_by").references(() => adminUsersTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
  pageVersionUnique: uniqueIndex("site_page_revisions_page_version_unique").on(table.pageId, table.version),
}));

export const auditLogsTable = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  actorAdminId: integer("actor_admin_id").references(() => adminUsersTable.id, { onDelete: "set null" }),
  actorName: text("actor_name"),
  action: text("action").notNull(),
  resource: text("resource").notNull(),
  requestId: text("request_id"),
  statusCode: integer("status_code").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
