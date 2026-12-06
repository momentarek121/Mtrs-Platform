import { pgTable, text, serial, timestamp, boolean, integer } from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  whatsapp: text("whatsapp"),
  passwordHash: text("password_hash").notNull(),
  birthdate: text("birthdate"),
  gender: text("gender"),
  beltLevel: text("belt_level"),
  membershipType: text("membership_type"),
  interest: text("interest"),
  status: text("status").notNull().default("active"),
  source: text("source").notNull().default("website"),
  isActive: boolean("is_active").notNull().default(true),
  crmCustomerId: integer("crm_customer_id"),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
