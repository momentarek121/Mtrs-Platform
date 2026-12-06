import { pgTable, text, serial, timestamp, integer, uniqueIndex } from "drizzle-orm/pg-core";

export const fileUploadsTable = pgTable("file_uploads", {
  id: serial("id").primaryKey(),
  filename: text("filename").notNull(),
  originalName: text("original_name").notNull(),
  url: text("url").notNull(),
  mimeType: text("mime_type"),
  size: integer("size"),
  altText: text("alt_text"),
  category: text("category").notNull().default("general"),
  tags: text("tags").array().notNull().default([]),
  uploadedBy: text("uploaded_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const mediaUsageTable = pgTable("media_usage", {
  id: serial("id").primaryKey(),
  mediaId: integer("media_id").notNull().references(() => fileUploadsTable.id, { onDelete: "cascade" }),
  resourceType: text("resource_type").notNull(),
  resourceId: text("resource_id").notNull(),
  field: text("field").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
  usageUnique: uniqueIndex("media_usage_resource_unique").on(table.mediaId, table.resourceType, table.resourceId, table.field),
}));
