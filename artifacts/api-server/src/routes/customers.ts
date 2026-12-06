import { Router, type IRouter } from "express";
import {
  db,
  customersTable,
  customerActivitiesTable,
  customerConsentsTable,
  customerNotesTable,
  customerWhatsappMessagesTable,
  adminUsersTable,
} from "@workspace/db";
import { eq, desc, ilike, or, and, sql } from "drizzle-orm";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

const PublicLeadSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().optional().nullable(),
  phone: z.string().trim().min(6).max(30),
  whatsapp: z.string().trim().max(30).optional().nullable(),
  interest: z.enum(["bjj", "mma", "youth", "fitness", "competition", "general"]).default("general"),
  source: z.string().trim().max(50).default("landing_page"),
  city: z.string().trim().max(120).optional().nullable(),
  birthdate: z.string().trim().max(20).optional().nullable(),
  gender: z.enum(["male", "female", "other"]).optional().nullable(),
  notes: z.string().trim().max(1000).optional().nullable(),
  marketingConsent: z.boolean().optional(),
});

router.post("/leads", async (req, res): Promise<void> => {
  const parsed = PublicLeadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid lead data", details: parsed.error.flatten() });
    return;
  }

  const email = parsed.data.email?.toLowerCase() ?? null;
  const normalizedPhone = parsed.data.phone.replace(/\D/g, "");
  if (normalizedPhone.length < 6) {
    res.status(400).json({ error: "Phone number must contain at least six digits" });
    return;
  }

  const result = await db.transaction(async (tx) => {
    if (email) await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`email:${email}`})::bigint)`);
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`phone:${normalizedPhone}`})::bigint)`);
    const matches = await tx.select().from(customersTable).where(sql`
      ${email ? sql`lower(coalesce(${customersTable.email}, '')) = ${email} OR` : sql``}
      regexp_replace(coalesce(${customersTable.phone}, ''), '[^0-9]', '', 'g') = ${normalizedPhone}
    `).limit(2);
    if (matches.length > 1) return { ambiguous: true as const };

    const now = new Date();
    let customer;
    let deduplicated: boolean;
    if (matches.length === 1) {
      const current = matches[0];
      const [updated] = await tx.update(customersTable).set({
        status: current.status === "inactive" ? "lead" : current.status,
        city: current.city || parsed.data.city || null,
        tags: Array.from(new Set([...(current.tags ?? []), parsed.data.interest])),
        lastContactedAt: now,
      }).where(eq(customersTable.id, current.id)).returning();
      customer = updated;
      deduplicated = true;
    } else {
      const [created] = await tx.insert(customersTable).values({
        name: parsed.data.name,
        email,
        phone: parsed.data.phone,
        whatsapp: parsed.data.whatsapp ?? parsed.data.phone,
        city: parsed.data.city,
        type: "lead",
        status: "lead",
        source: parsed.data.source,
        birthdate: parsed.data.birthdate,
        gender: parsed.data.gender,
        notes: parsed.data.notes,
        tags: [parsed.data.interest],
        leadStatus: "new",
      }).returning();
      customer = created;
      deduplicated = false;
    }

    if (parsed.data.marketingConsent !== undefined) {
      await tx.insert(customerConsentsTable).values({
        customerId: customer.id,
        purpose: "marketing",
        granted: parsed.data.marketingConsent,
        source: parsed.data.source,
      });
    }
    await tx.insert(customerActivitiesTable).values({
      customerId: customer.id,
      type: "lead_received",
      content: `Website inquiry received (${parsed.data.source})${parsed.data.notes ? `: ${parsed.data.notes}` : ""}`,
    });
    return { ambiguous: false as const, customer, deduplicated };
  });

  if (result.ambiguous) {
    res.status(409).json({ error: "These contact details match multiple customer records. Please contact MTR." });
    return;
  }
  res.status(result.deduplicated ? 200 : 201).json({ customer: result.customer, deduplicated: result.deduplicated });
});

const CustomerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email().optional().nullable(),
  phone: z.string().optional().nullable(),
  whatsapp: z.string().optional().nullable(),
  city: z.string().trim().max(120).optional().nullable(),
  type: z.enum(["player", "buyer", "lead", "general"]).default("general"),
  status: z.enum(["lead", "active", "inactive", "vip"]).default("lead"),
  leadStatus: z.enum(["new", "contacted", "interested", "qualified", "trial_scheduled", "converted", "not_interested", "lost"]).default("new"),
  assignedAdminId: z.coerce.number().int().positive().nullable().optional(),
  followUpAt: z.coerce.date().nullable().optional(),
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

const ActivitySchema = z.object({
  type: z.enum(["call", "email", "whatsapp", "meeting", "note", "follow_up"]),
  content: z.string().trim().min(1).max(2000),
});

function getCustomerId(value: unknown): number | null {
  const parsed = z.coerce.number().int().positive().safeParse(value);
  return parsed.success ? parsed.data : null;
}

router.get("/crm/assignees", requireAuth, async (_req, res): Promise<void> => {
  const assignees = await db.select({
    id: adminUsersTable.id,
    name: adminUsersTable.name,
  }).from(adminUsersTable)
    .where(eq(adminUsersTable.isActive, true))
    .orderBy(adminUsersTable.name);
  res.json(assignees);
});

router.get("/customers", requireAuth, async (req, res): Promise<void> => {
  const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 120) : "";
  const type = typeof req.query.type === "string" ? req.query.type : "";
  const status = typeof req.query.status === "string" ? req.query.status : "";
  const leadStatus = typeof req.query.leadStatus === "string" ? req.query.leadStatus : "";
  const assignedAdminId = typeof req.query.assignedAdminId === "string" ? Number(req.query.assignedAdminId) : null;
  const rawLimit = typeof req.query.limit === "string" ? Number(req.query.limit) : 50;
  const rawOffset = typeof req.query.offset === "string" ? Number(req.query.offset) : 0;
  const limit = Number.isInteger(rawLimit) ? Math.min(Math.max(rawLimit, 1), 200) : 50;
  const offset = Number.isInteger(rawOffset) ? Math.max(rawOffset, 0) : 0;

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
  if (leadStatus) conditions.push(eq(customersTable.leadStatus, leadStatus));
  if (assignedAdminId !== null && Number.isInteger(assignedAdminId) && assignedAdminId > 0) {
    conditions.push(eq(customersTable.assignedAdminId, assignedAdminId));
  }

  const customers = await db
    .select()
    .from(customersTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(customersTable.createdAt))
    .limit(limit)
    .offset(offset);

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(customersTable)
    .where(conditions.length ? and(...conditions) : undefined);

  res.json({ customers, total: count });
});

router.get("/customers/:id", requireAuth, async (req, res): Promise<void> => {
  const id = getCustomerId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid customer ID" });
    return;
  }
  const [customer] = await db.select().from(customersTable).where(eq(customersTable.id, id));
  if (!customer) {
    res.status(404).json({ error: "Customer not found" });
    return;
  }
  const [notes, messages, activities, consents] = await Promise.all([
    db.select().from(customerNotesTable).where(eq(customerNotesTable.customerId, id)).orderBy(desc(customerNotesTable.createdAt)),
    db.select().from(customerWhatsappMessagesTable).where(eq(customerWhatsappMessagesTable.customerId, id)).orderBy(desc(customerWhatsappMessagesTable.createdAt)).limit(50),
    db.select().from(customerActivitiesTable).where(eq(customerActivitiesTable.customerId, id)).orderBy(desc(customerActivitiesTable.createdAt)).limit(100),
    db.select().from(customerConsentsTable).where(eq(customerConsentsTable.customerId, id)).orderBy(desc(customerConsentsTable.recordedAt)).limit(100),
  ]);
  res.json({ ...customer, notes, messages, activities, consents });
});

router.post("/customers", requireAuth, async (req, res): Promise<void> => {
  const parsed = CustomerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [customer] = await db.insert(customersTable).values(parsed.data as any).returning();
  res.status(201).json(customer);
});

router.put("/customers/:id", requireAuth, async (req, res): Promise<void> => {
  const id = getCustomerId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid customer ID" });
    return;
  }
  const parsed = CustomerSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [current] = await db.select().from(customersTable).where(eq(customersTable.id, id)).limit(1);
  if (!current) {
    res.status(404).json({ error: "Customer not found" });
    return;
  }
  const [customer] = await db.update(customersTable).set(parsed.data as any).where(eq(customersTable.id, id)).returning();
  if (!customer) {
    res.status(404).json({ error: "Customer not found" });
    return;
  }
  if (parsed.data.leadStatus && parsed.data.leadStatus !== current.leadStatus) {
    await db.insert(customerActivitiesTable).values({
      customerId: customer.id,
      actorAdminId: (req as any).session.adminUser.id,
      type: "stage_changed",
      content: `Lead stage changed from ${current.leadStatus} to ${parsed.data.leadStatus}`,
    });
  }
  res.json(customer);
});

router.delete("/customers/:id", requireAuth, async (req, res): Promise<void> => {
  const id = getCustomerId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid customer ID" });
    return;
  }
  await db.delete(customersTable).where(eq(customersTable.id, id));
  res.json({ ok: true });
});

router.post("/customers/:id/notes", requireAuth, async (req, res): Promise<void> => {
  const customerId = getCustomerId(req.params.id);
  if (!customerId) {
    res.status(400).json({ error: "Invalid customer ID" });
    return;
  }
  const parsed = NoteSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [note] = await db.insert(customerNotesTable).values({
    content: parsed.data.content,
    type: parsed.data.type,
    createdBy: (req as any).session.adminUser.name,
    customerId,
  }).returning();
  
  await db.update(customersTable).set({ lastContactedAt: new Date() }).where(eq(customersTable.id, customerId));
  
  res.status(201).json(note);
});

router.post("/customers/:id/activities", requireAuth, async (req, res): Promise<void> => {
  const customerId = getCustomerId(req.params.id);
  const parsed = ActivitySchema.safeParse(req.body);
  if (!customerId || !parsed.success) {
    res.status(400).json({ error: "Invalid customer activity", details: parsed.success ? undefined : parsed.error.flatten() });
    return;
  }
  const [customer] = await db.select({ id: customersTable.id }).from(customersTable)
    .where(eq(customersTable.id, customerId)).limit(1);
  if (!customer) {
    res.status(404).json({ error: "Customer not found" });
    return;
  }
  const [activity] = await db.insert(customerActivitiesTable).values({
    customerId,
    actorAdminId: (req as any).session.adminUser.id,
    type: parsed.data.type,
    content: parsed.data.content,
  }).returning();
  await db.update(customersTable).set({ lastContactedAt: new Date() }).where(eq(customersTable.id, customerId));
  res.status(201).json(activity);
});

router.delete("/customers/:id/notes/:noteId", requireAuth, async (req, res): Promise<void> => {
  const customerId = getCustomerId(req.params.id);
  const noteId = getCustomerId(req.params.noteId);
  if (!customerId || !noteId) {
    res.status(400).json({ error: "Invalid customer or note ID" });
    return;
  }
  await db.delete(customerNotesTable).where(and(eq(customerNotesTable.id, noteId), eq(customerNotesTable.customerId, customerId)));
  res.json({ ok: true });
});

router.get("/customers/stats/summary", requireAuth, async (req, res): Promise<void> => {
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
