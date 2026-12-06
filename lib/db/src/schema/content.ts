import { pgTable, text, serial, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { adminUsersTable } from "./admin_users";
import { customersTable } from "./customers";

export type LocalizedCopy = { ar: string; en: string };

export type AthleteProfileContent = {
  displayName: string;
  program: LocalizedCopy;
  headline: LocalizedCopy;
  biography: LocalizedCopy;
  imageUrl: string;
  achievements: LocalizedCopy[];
  socialLinks?: {
    instagram?: string;
    facebook?: string;
    tiktok?: string;
    youtube?: string;
  };
  development?: {
    technical: number;
    competition: number;
    discipline: number;
    attendance: number;
  };
  stats?: {
    wins: number;
    losses: number;
    draws: number;
    medals: number;
  };
};

export type CoachProfileContent = {
  displayName: string;
  title: LocalizedCopy;
  biography: LocalizedCopy;
  imageUrl: string;
  specialties: LocalizedCopy[];
};

export type NewsArticleContent = {
  title: LocalizedCopy;
  excerpt: LocalizedCopy;
  body: LocalizedCopy;
  coverImageUrl: string;
  category: LocalizedCopy;
  author: LocalizedCopy;
};

export const athleteProfilesTable = pgTable("athlete_profiles", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").unique().references(() => customersTable.id, { onDelete: "set null" }),
  slug: text("slug").notNull().unique(),
  draftContent: jsonb("draft_content").$type<AthleteProfileContent>().notNull(),
  publishedContent: jsonb("published_content").$type<AthleteProfileContent>(),
  publicConsent: boolean("public_consent").notNull().default(false),
  guardianConsent: boolean("guardian_consent").notNull().default(false),
  publicConsentAt: timestamp("public_consent_at", { withTimezone: true }),
  guardianConsentAt: timestamp("guardian_consent_at", { withTimezone: true }),
  isPublished: boolean("is_published").notNull().default(false),
  displayOrder: integer("display_order").notNull().default(0),
  createdBy: integer("created_by").references(() => adminUsersTable.id, { onDelete: "set null" }),
  updatedBy: integer("updated_by").references(() => adminUsersTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const coachProfilesTable = pgTable("coach_profiles", {
  id: serial("id").primaryKey(),
  adminUserId: integer("admin_user_id").unique().references(() => adminUsersTable.id, { onDelete: "set null" }),
  slug: text("slug").notNull().unique(),
  draftContent: jsonb("draft_content").$type<CoachProfileContent>().notNull(),
  publishedContent: jsonb("published_content").$type<CoachProfileContent>(),
  isPublished: boolean("is_published").notNull().default(false),
  displayOrder: integer("display_order").notNull().default(0),
  createdBy: integer("created_by").references(() => adminUsersTable.id, { onDelete: "set null" }),
  updatedBy: integer("updated_by").references(() => adminUsersTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const newsArticlesTable = pgTable("news_articles", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  draftContent: jsonb("draft_content").$type<NewsArticleContent>().notNull(),
  publishedContent: jsonb("published_content").$type<NewsArticleContent>(),
  status: text("status").notNull().default("draft"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdBy: integer("created_by").references(() => adminUsersTable.id, { onDelete: "set null" }),
  updatedBy: integer("updated_by").references(() => adminUsersTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
