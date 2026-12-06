import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { customersTable } from "./customers";
import { couponsTable } from "./store";

export const ordersTable = pgTable("orders", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").references(() => customersTable.id, { onDelete: "set null" }),
  couponId: integer("coupon_id").references(() => couponsTable.id, { onDelete: "set null" }),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  productId: integer("product_id").notNull(),
  quantity: integer("quantity").notNull().default(1),
  totalAmount: real("total_amount").notNull(),
  status: text("status").notNull().default("pending"),
  notes: text("notes"),
  customerPhone: text("customer_phone"),
  alternativePhone: text("alternative_phone"),
  governorate: text("governorate"),
  city: text("city"),
  address: text("address"),
  deliveryNotes: text("delivery_notes"),
  shippingFee: real("shipping_fee").notNull().default(0),
  discountAmount: real("discount_amount").notNull().default(0),
  subtotalAmount: real("subtotal_amount").notNull().default(0),
  paymentStatus: text("payment_status").notNull().default("pending"),
  paymentProvider: text("payment_provider"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertOrderSchema = createInsertSchema(ordersTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof ordersTable.$inferSelect;
