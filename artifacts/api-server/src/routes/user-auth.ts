import crypto from "crypto";
import bcrypt from "bcryptjs";
import { Router, type IRouter } from "express";
import { and, eq, or, sql } from "drizzle-orm";
import { z } from "zod";
import { athleteProfilesTable, customersTable, db, usersTable } from "@workspace/db";
import { regenerateSession } from "../middleware/auth";

const router: IRouter = Router();

const RegistrationBody = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  phone: z.string().trim().min(6).max(30),
  alternativePhone: z.string().trim().max(30).optional(),
  whatsapp: z.string().trim().max(30).optional(),
  password: z.string().min(6).max(128),
  birthdate: z.string().trim().max(20).optional(),
  gender: z.enum(["male", "female", "other"]).optional(),
  beltLevel: z.string().trim().max(50).optional(),
  membershipType: z.enum(["beginner", "advanced", "youth", "competition", "mma", "general"]).default("general"),
  interest: z.enum(["bjj", "mma", "youth", "fitness", "competition", "general"]).default("general"),
  source: z.string().trim().max(50).default("website"),
  address: z.string().trim().max(500).optional(),
  notes: z.string().trim().max(1000).optional(),
});

const LoginBody = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(128),
});

async function verifyPassword(password: string, storedHash: string): Promise<{ valid: boolean; needsRehash: boolean }> {
  if (/^\$2[aby]\$/.test(storedHash)) {
    return { valid: await bcrypt.compare(password, storedHash), needsRehash: false };
  }
  if (!/^[a-f0-9]{64}$/i.test(storedHash)) {
    return { valid: false, needsRehash: false };
  }
  const expected = Buffer.from(storedHash, "hex");
  const actual = crypto.createHash("sha256").update(password + "mtrs_salt_2024").digest();
  return {
    valid: expected.length === actual.length && crypto.timingSafeEqual(expected, actual),
    needsRehash: true,
  };
}

router.post("/user/register", async (req, res): Promise<void> => {
  const parsed = RegistrationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid registration data", details: parsed.error.flatten() });
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (existing) {
    res.status(409).json({ error: "Email already registered" });
    return;
  }
  const existingCustomer = await db.select().from(customersTable).where(
    and(
      or(
        parsed.data.phone ? eq(customersTable.phone, parsed.data.phone) : sql`false`,
        eq(customersTable.email, email),
      ),
    ),
  );

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const created = await db.transaction(async (tx) => {
    let crmCustomerId: number | null = null;
    if (existingCustomer.length > 0) {
      crmCustomerId = existingCustomer[0].id;
      await tx.update(customersTable).set({
        name: parsed.data.name,
        email,
        phone: parsed.data.phone,
        whatsapp: parsed.data.whatsapp ?? parsed.data.phone,
        type: "player",
        status: "lead",
        source: parsed.data.source,
        address: parsed.data.address,
        birthdate: parsed.data.birthdate,
        gender: parsed.data.gender,
        beltLevel: parsed.data.beltLevel,
        notes: parsed.data.notes,
      }).where(eq(customersTable.id, crmCustomerId));
    } else {
      const [customer] = await tx.insert(customersTable).values({
        name: parsed.data.name,
        email,
        phone: parsed.data.phone,
        whatsapp: parsed.data.whatsapp ?? parsed.data.phone,
        type: "player",
        status: "lead",
        source: parsed.data.source,
        address: parsed.data.address,
        birthdate: parsed.data.birthdate,
        gender: parsed.data.gender,
        beltLevel: parsed.data.beltLevel,
        notes: parsed.data.notes,
        tags: [parsed.data.membershipType, parsed.data.interest],
      }).returning();
      crmCustomerId = customer.id;
    }

    const [user] = await tx.insert(usersTable).values({
      name: parsed.data.name,
      email,
      phone: parsed.data.phone,
      whatsapp: parsed.data.whatsapp ?? parsed.data.phone,
      passwordHash,
      birthdate: parsed.data.birthdate,
      gender: parsed.data.gender,
      beltLevel: parsed.data.beltLevel,
      membershipType: parsed.data.membershipType,
      interest: parsed.data.interest,
      source: parsed.data.source,
      crmCustomerId,
    }).returning();
    return { ...user, passwordHash: undefined };
  });

  await regenerateSession(req);
  (req as any).session.user = created;
  res.status(201).json({ user: created });
});

router.post("/user/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Email and password required" });
    return;
  }
  const email = parsed.data.email.toLowerCase();
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  const passwordCheck = user ? await verifyPassword(parsed.data.password, user.passwordHash) : null;
  if (
    !user
    || !passwordCheck?.valid
    || !user.isActive
    || user.status === "suspended"
  ) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }
  const upgradedHash = passwordCheck.needsRehash
    ? await bcrypt.hash(parsed.data.password, 12)
    : undefined;
  await db.update(usersTable).set({
    lastLoginAt: new Date(),
    ...(upgradedHash ? { passwordHash: upgradedHash } : {}),
  }).where(eq(usersTable.id, user.id));
  const publicUser = { ...user, passwordHash: undefined };
  await regenerateSession(req);
  (req as any).session.user = publicUser;
  res.json({ user: publicUser });
});

router.get("/user/me", (req, res): void => {
  const user = (req.session as any)?.user;
  if (!user) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  res.json({ user });
});

router.post("/user/logout", (req, res): void => {
  (req.session as any).user = null;
  res.json({ ok: true });
});

const AthleteSelfEditBody = z.object({
  displayName: z.string().trim().min(2).max(120),
  headlineAr: z.string().trim().max(8000).default(""),
  headlineEn: z.string().trim().max(8000).default(""),
  biographyAr: z.string().trim().max(8000).default(""),
  biographyEn: z.string().trim().max(8000).default(""),
  imageUrl: z.string().trim().max(2048).refine(
    (value) => !value || (value.startsWith("/") && !value.startsWith("//")) || /^https:\/\//i.test(value),
  ).default(""),
  socialLinks: z.object({
    instagram: z.string().trim().max(2048).default(""),
    facebook: z.string().trim().max(2048).default(""),
    tiktok: z.string().trim().max(2048).default(""),
    youtube: z.string().trim().max(2048).default(""),
  }).default({ instagram: "", facebook: "", tiktok: "", youtube: "" }),
  development: z.object({
    technical: z.number().int().min(0).max(100).default(0),
    competition: z.number().int().min(0).max(100).default(0),
    discipline: z.number().int().min(0).max(100).default(0),
    attendance: z.number().int().min(0).max(100).default(0),
  }).default({ technical: 0, competition: 0, discipline: 0, attendance: 0 }),
  stats: z.object({
    wins: z.number().int().min(0).max(10000).default(0),
    losses: z.number().int().min(0).max(10000).default(0),
    draws: z.number().int().min(0).max(10000).default(0),
    medals: z.number().int().min(0).max(10000).default(0),
  }).default({ wins: 0, losses: 0, draws: 0, medals: 0 }),
});

router.get("/user/athlete-profile", async (req, res): Promise<void> => {
  const current = (req.session as any)?.user;
  if (!current) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  const crmCustomerId = current.crmCustomerId as number | null;
  if (!crmCustomerId) {
    res.status(404).json({ error: "No athlete profile is linked to this account" });
    return;
  }
  const [profile] = await db.select()
    .from(athleteProfilesTable)
    .where(eq(athleteProfilesTable.customerId, crmCustomerId))
    .limit(1);
  if (!profile) {
    res.status(404).json({ error: "Athlete profile not found" });
    return;
  }
  res.json({ profile });
});

router.put("/user/athlete-profile", async (req, res): Promise<void> => {
  const current = (req.session as any)?.user;
  if (!current) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  const crmCustomerId = current.crmCustomerId as number | null;
  if (!crmCustomerId) {
    res.status(404).json({ error: "No athlete profile is linked to this account" });
    return;
  }
  const parsed = AthleteSelfEditBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid profile data", details: parsed.error.flatten() });
    return;
  }
  const [profile] = await db.select()
    .from(athleteProfilesTable)
    .where(eq(athleteProfilesTable.customerId, crmCustomerId))
    .limit(1);
  if (!profile) {
    res.status(404).json({ error: "Athlete profile not found" });
    return;
  }
  const draftContent = {
    ...profile.draftContent,
    displayName: parsed.data.displayName,
    headline: { ar: parsed.data.headlineAr, en: parsed.data.headlineEn },
    biography: { ar: parsed.data.biographyAr, en: parsed.data.biographyEn },
    imageUrl: parsed.data.imageUrl,
    socialLinks: parsed.data.socialLinks,
    development: parsed.data.development,
    stats: parsed.data.stats,
  };
  const [updated] = await db.update(athleteProfilesTable)
    .set({ draftContent, updatedAt: new Date() })
    .where(eq(athleteProfilesTable.id, profile.id))
    .returning();
  res.json({ profile: updated });
});

router.put("/user/me", async (req, res): Promise<void> => {
  const current = (req.session as any)?.user;
  if (!current) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  const parsed = z.object({
    name: z.string().trim().min(2).max(120).optional(),
    phone: z.string().trim().min(6).max(30).optional(),
    whatsapp: z.string().trim().max(30).optional(),
    birthdate: z.string().trim().max(20).optional(),
    gender: z.enum(["male", "female", "other"]).optional(),
    beltLevel: z.string().trim().max(50).optional(),
    membershipType: z.string().trim().max(50).optional(),
  }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid profile data" });
    return;
  }
  const [user] = await db.update(usersTable).set({
    name: parsed.data.name,
    phone: parsed.data.phone,
    whatsapp: parsed.data.whatsapp,
    birthdate: parsed.data.birthdate,
    gender: parsed.data.gender,
    beltLevel: parsed.data.beltLevel,
    membershipType: parsed.data.membershipType,
  }).where(eq(usersTable.id, current.id)).returning();
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  if (user.crmCustomerId) {
    await db.update(customersTable).set({
      name: user.name,
      phone: user.phone,
      whatsapp: user.whatsapp,
      birthdate: user.birthdate,
      gender: user.gender,
      beltLevel: user.beltLevel,
    }).where(eq(customersTable.id, user.crmCustomerId));
  }
  const publicUser = { ...user, passwordHash: undefined };
  (req.session as any).user = publicUser;
  res.json({ user: publicUser });
});

export default router;
