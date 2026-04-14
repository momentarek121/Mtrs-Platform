import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";

export const courseMessagesTable = pgTable("course_messages", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").notNull(),
  userId: integer("user_id"),
  userName: text("user_name").notNull(),
  message: text("message").notNull(),
  isAdmin: boolean("is_admin").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type CourseMessage = typeof courseMessagesTable.$inferSelect;
