import { Router, type IRouter } from "express";
import { db, customersTable, customerNotesTable, customerWhatsappMessagesTable } from "@workspace/db";
import { eq, desc, ilike, or, and, sql } from "drizzle-orm";
import { z } from "zod";

const router: IRouter = Router();

const CustomerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email().optional().nullable(),
  phone: z.string().optional().nullable(),
  whatsapp: z.string().optional().nullable(),
  type: z.enum(["player", "buyer", "lead", "general"]).default("general"),
  status: z.enum(["lead", "active", "inactive", "vip"]).default("lead"),
  source: z.string().optional().nullable(),
  tags: z.array(z.string()).optional().default([]),
  address: z.string().optional().nullable(),
  birthdate: z.string().optional().nullable(),
  gender: z.enum(["male", "female", "other"]).optional().nullable(),
  beltLevel: z.string().optional().nullable(),
  gymSystemId: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

const NoteSchema = z.object({
  content: z.string().min(1),
  type: z.enum(["note", "call", "whatsapp", "email", "meeting"]).default("note"),
  createdBy: z.string().optional(),
});

router.get("/customers", async (req, res): Promise<void> => {
  const { search, type, status, limit = "50", offset = "0" } = req.query as Record<string, string>;

  let query = db.select().from(customersTable);

  const conditions: any[] = [];
  if (search) {
    conditions.push(
      or(
        ilike(customersTable.name, `%${search}%`),
        ilike(customersTable.email, `%${search}%`),
        ilike(customersTable.phone, `%${search}%`),
        ilike(customersTable.whatsapp, `%${search}%`),
      )
    );
  }
  if (type) conditions.push(eq(customersTable.type, type));
  if (status) conditions.push(eq(customersTable.status, status));

  const customers = await db
    .select()
    .from(customersTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(customersTable.createdAt))
    .limit(parseInt(limit))
    .offset(parseInt(offset));

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(customersTable)
    .where(conditions.length ? and(...conditions) : undefined);

  res.json({ customers, total: count });
});

router.get("/customers/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  const [customer] = await db.select().from(customersTable).where(eq(customersTable.id, id));
  if (!customer) {
    res.status(404).json({ error: "Customer not found" });
    return;
  }
  const notes = await db.select().from(customerNotesTable).where(eq(customerNotesTable.customerId, id)).orderBy(desc(customerNotesTable.createdAt));
  const messages = await db.select().from(customerWhatsappMessagesTable).where(eq(customerWhatsappMessagesTable.customerId, id)).orderBy(desc(customerWhatsappMessagesTable.createdAt)).limit(50);
  res.json({ ...customer, notes, messages });
});

router.post("/customers", async (req, res): Promise<void> => {
  const parsed = CustomerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [customer] = await db.insert(customersTable).values(parsed.data as any).returning();
  res.status(201).json(customer);
});

router.put("/customers/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  const parsed = CustomerSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [customer] = await db.update(customersTable).set(parsed.data as any).where(eq(customersTable.id, id)).returning();
  if (!customer) {
    res.status(404).json({ error: "Customer not found" });
    return;
  }
  res.json(customer);
});

router.delete("/customers/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  await db.delete(customersTable).where(eq(customersTable.id, id));
  res.json({ ok: true });
});

router.post("/customers/:id/notes", async (req, res): Promise<void> => {
  const customerId = parseInt(req.params.id);
  const parsed = NoteSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [note] = await db.insert(customerNotesTable).values({ ...parsed.data, customerId }).returning();
  
  await db.update(customersTable).set({ lastContactedAt: new Date() }).where(eq(customersTable.id, customerId));
  
  res.status(201).json(note);
});

router.delete("/customers/:id/notes/:noteId", async (req, res): Promise<void> => {
  const noteId = parseInt(req.params.noteId);
  await db.delete(customerNotesTable).where(eq(customerNotesTable.id, noteId));
  res.json({ ok: true });
});

router.get("/customers/stats/summary", async (req, res): Promise<void> => {
  const [total] = await db.select({ count: sql<number>`count(*)::int` }).from(customersTable);
  const [players] = await db.select({ count: sql<number>`count(*)::int` }).from(customersTable).where(eq(customersTable.type, "player"));
  const [buyers] = await db.select({ count: sql<number>`count(*)::int` }).from(customersTable).where(eq(customersTable.type, "buyer"));
  const [leads] = await db.select({ count: sql<number>`count(*)::int` }).from(customersTable).where(eq(customersTable.status, "lead"));
  const [active] = await db.select({ count: sql<number>`count(*)::int` }).from(customersTable).where(eq(customersTable.status, "active"));

  res.json({
    total: total.count,
    players: players.count,
    buyers: buyers.count,
    leads: leads.count,
    active: active.count,
  });
});

export default router;
