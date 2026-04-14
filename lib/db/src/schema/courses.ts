import { pgTable, text, serial, timestamp, integer, real, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const coursesTable = pgTable("courses", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  shortDescription: text("short_description"),
  thumbnailUrl: text("thumbnail_url"),
  previewVideoUrl: text("preview_video_url"),
  price: real("price").notNull().default(0),
  discountPrice: real("discount_price"),
  status: text("status").notNull().default("draft"),
  featured: boolean("featured").notNull().default(false),
  categoryId: integer("category_id"),
  instructorName: text("instructor_name").notNull(),
  instructorBio: text("instructor_bio"),
  instructorAvatar: text("instructor_avatar"),
  duration: integer("duration"),
  level: text("level").notNull().default("all"),
  language: text("language").notNull().default("ar"),
  enrollmentCount: integer("enrollment_count").notNull().default(0),
  rating: real("rating"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertCourseSchema = createInsertSchema(coursesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type Course = typeof coursesTable.$inferSelect;
