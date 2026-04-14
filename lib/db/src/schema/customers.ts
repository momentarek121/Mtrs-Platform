import { pgTable, text, serial, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const customersTable = pgTable("customers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  whatsapp: text("whatsapp"),
  type: text("type").notNull().default("general"),
  status: text("status").notNull().default("lead"),
  source: text("source").default("website"),
  tags: text("tags").array().default([]),
  address: text("address"),
  birthdate: text("birthdate"),
  gender: text("gender"),
  beltLevel: text("belt_level"),
  gymSystemId: text("gym_system_id"),
  notes: text("notes"),
  lastContactedAt: timestamp("last_contacted_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const customerNotesTable = pgTable("customer_notes", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").notNull().references(() => customersTable.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  type: text("type").notNull().default("note"),
  createdBy: text("created_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const customerWhatsappMessagesTable = pgTable("customer_whatsapp_messages", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").references(() => customersTable.id, { onDelete: "set null" }),
  phone: text("phone").notNull(),
  message: text("message").notNull(),
  direction: text("direction").notNull().default("outbound"),
  status: text("status").notNull().default("pending"),
  errorMessage: text("error_message"),
  sentBy: text("sent_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertCustomerSchema = createInsertSchema(customersTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertCustomerNoteSchema = createInsertSchema(customerNotesTable).omit({ id: true, createdAt: true });
export const insertWhatsappMessageSchema = createInsertSchema(customerWhatsappMessagesTable).omit({ id: true, createdAt: true });
