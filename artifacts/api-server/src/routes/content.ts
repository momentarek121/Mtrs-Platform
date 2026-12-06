import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { and, desc, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import {
  athleteProfilesTable,
  coachProfilesTable,
  customersTable,
  db,
  fileUploadsTable,
  mediaUsageTable,
  newsArticlesTable,
  type AthleteProfileContent,
  type CoachProfileContent,
  type NewsArticleContent,
} from "@workspace/db";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

const LocalizedText = z.object({
  ar: z.string().trim().max(8000),
  en: z.string().trim().max(8000),
});

const RequiredLocalizedText = z.object({
  ar: z.string().trim().min(1).max(8000),
  en: z.string().trim().min(1).max(8000),
});

const SafeImageUrl = z.string().trim().max(2048).refine(
  (value) => !value || (value.startsWith("/") && !value.startsWith("//")) || /^https:\/\//i.test(value),
  "Image URLs must be relative paths or HTTPS URLs",
);

const AthleteContentSchema = z.object({
  displayName: z.string().trim().min(2).max(120),
  program: RequiredLocalizedText,
  headline: LocalizedText,
  biography: LocalizedText,
  imageUrl: SafeImageUrl,
  achievements: z.array(LocalizedText).max(12),
  socialLinks: z.object({
    instagram: z.string().trim().max(2048).optional().default(""),
    facebook: z.string().trim().max(2048).optional().default(""),
    tiktok: z.string().trim().max(2048).optional().default(""),
    youtube: z.string().trim().max(2048).optional().default(""),
  }).optional(),
  development: z.object({
    technical: z.number().int().min(0).max(100).optional().default(0),
    competition: z.number().int().min(0).max(100).optional().default(0),
    discipline: z.number().int().min(0).max(100).optional().default(0),
    attendance: z.number().int().min(0).max(100).optional().default(0),
  }).optional(),
  stats: z.object({
    wins: z.number().int().min(0).max(10000).optional().default(0),
    losses: z.number().int().min(0).max(10000).optional().default(0),
    draws: z.number().int().min(0).max(10000).optional().default(0),
    medals: z.number().int().min(0).max(10000).optional().default(0),
  }).optional(),
});

const CoachContentSchema = z.object({
  displayName: z.string().trim().min(2).max(120),
  title: RequiredLocalizedText,
  biography: LocalizedText,
  imageUrl: SafeImageUrl,
  specialties: z.array(LocalizedText).max(12),
});

const NewsContentSchema = z.object({
  title: RequiredLocalizedText,
  excerpt: LocalizedText,
  body: z.object({
    ar: z.string().trim().max(30000),
    en: z.string().trim().max(30000),
  }),
  coverImageUrl: SafeImageUrl,
  category: RequiredLocalizedText,
  author: LocalizedText,
});

const SlugSchema = z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100);

function parseId(value: unknown): number | null {
  const parsed = z.coerce.number().int().positive().safeParse(value);
  return parsed.success ? parsed.data : null;
}

function getActorId(req: Request): number {
  return (req as any).session.adminUser.id as number;
}

function ageAt(dateOfBirth: string, today = new Date()): number | null {
  const birth = new Date(dateOfBirth);
  if (!Number.isFinite(birth.getTime()) || birth > today) return null;
  let age = today.getFullYear() - birth.getFullYear();
  const hasHadBirthday = today.getMonth() > birth.getMonth()
    || (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate());
  if (!hasHadBirthday) age -= 1;
  return age;
}

async function syncMediaUsage(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  resourceType: string,
  resourceId: number,
  imageUrls: string[],
): Promise<void> {
  await tx.delete(mediaUsageTable).where(and(
    eq(mediaUsageTable.resourceType, resourceType),
    eq(mediaUsageTable.resourceId, String(resourceId)),
  ));
  const distinctUrls = [...new Set(imageUrls.filter(Boolean))];
  if (!distinctUrls.length) return;
  const files = await tx.select({ id: fileUploadsTable.id, url: fileUploadsTable.url })
    .from(fileUploadsTable)
    .where(inArray(fileUploadsTable.url, distinctUrls));
  const usages = files.map((file) => ({
    mediaId: file.id,
    resourceType,
    resourceId: String(resourceId),
    field: "image",
  }));
  if (usages.length) await tx.insert(mediaUsageTable).values(usages).onConflictDoNothing();
}

async function syncProfileMedia(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  resource: "athlete_profile" | "coach_profile",
  id: number,
  draftImage: string,
  publishedImage?: string | null,
): Promise<void> {
  await syncMediaUsage(tx, `${resource}_draft`, id, [draftImage]);
  await syncMediaUsage(tx, `${resource}_published`, id, publishedImage ? [publishedImage] : []);
}

async function validateAthleteAssociation(
  customerId: number | null | undefined,
): Promise<string | null> {
  if (!customerId) return "Link the athlete profile to a player record before saving it";
  const [customer] = await db.select({
    id: customersTable.id,
    type: customersTable.type,
  }).from(customersTable).where(eq(customersTable.id, customerId)).limit(1);
  if (!customer || customer.type !== "player") return "Select an existing player record";
  return null;
}

router.get("/public/athletes", async (_req, res): Promise<void> => {
  const profiles = await db.select({
    slug: athleteProfilesTable.slug,
    content: athleteProfilesTable.publishedContent,
  }).from(athleteProfilesTable)
    .where(and(eq(athleteProfilesTable.isPublished, true), eq(athleteProfilesTable.publicConsent, true)))
    .orderBy(athleteProfilesTable.displayOrder, athleteProfilesTable.id);
  res.json(profiles.filter((profile) => profile.content));
});

router.get("/public/athletes/:slug", async (req, res): Promise<void> => {
  const slug = SlugSchema.safeParse(req.params.slug);
  if (!slug.success) {
    res.status(400).json({ error: "Invalid athlete slug" });
    return;
  }
  const [profile] = await db.select({
    slug: athleteProfilesTable.slug,
    content: athleteProfilesTable.publishedContent,
  }).from(athleteProfilesTable).where(and(
    eq(athleteProfilesTable.slug, slug.data),
    eq(athleteProfilesTable.isPublished, true),
    eq(athleteProfilesTable.publicConsent, true),
  )).limit(1);
  if (!profile?.content) {
    res.status(404).json({ error: "Athlete profile not found" });
    return;
  }
  res.json(profile);
});

router.get("/public/coaches", async (_req, res): Promise<void> => {
  const profiles = await db.select({
    slug: coachProfilesTable.slug,
    content: coachProfilesTable.publishedContent,
  }).from(coachProfilesTable)
    .where(eq(coachProfilesTable.isPublished, true))
    .orderBy(coachProfilesTable.displayOrder, coachProfilesTable.id);
  res.json(profiles.filter((profile) => profile.content));
});

router.get("/public/news", async (req, res): Promise<void> => {
  const page = z.coerce.number().int().positive().default(1).safeParse(req.query.page);
  const pageSize = z.coerce.number().int().min(1).max(30).default(12).safeParse(req.query.pageSize);
  if (!page.success || !pageSize.success) {
    res.status(400).json({ error: "Invalid news pagination" });
    return;
  }
  const articles = await db.select({
    slug: newsArticlesTable.slug,
    content: newsArticlesTable.publishedContent,
    publishedAt: newsArticlesTable.publishedAt,
  }).from(newsArticlesTable)
    .where(eq(newsArticlesTable.status, "published"))
    .orderBy(desc(newsArticlesTable.publishedAt), desc(newsArticlesTable.id))
    .limit(pageSize.data)
    .offset((page.data - 1) * pageSize.data);
  res.json(articles.filter((article) => article.content));
});

router.get("/public/news/:slug", async (req, res): Promise<void> => {
  const slug = SlugSchema.safeParse(req.params.slug);
  if (!slug.success) {
    res.status(400).json({ error: "Invalid article slug" });
    return;
  }
  const [article] = await db.select({
    slug: newsArticlesTable.slug,
    content: newsArticlesTable.publishedContent,
    publishedAt: newsArticlesTable.publishedAt,
  }).from(newsArticlesTable).where(and(
    eq(newsArticlesTable.slug, slug.data),
    eq(newsArticlesTable.status, "published"),
  )).limit(1);
  if (!article?.content) {
    res.status(404).json({ error: "Article not found" });
    return;
  }
  res.json(article);
});

router.get("/content/athletes", requireAuth, async (_req, res): Promise<void> => {
  res.json(await db.select().from(athleteProfilesTable)
    .orderBy(athleteProfilesTable.displayOrder, athleteProfilesTable.id));
});

router.post("/content/athletes", requireAuth, async (req, res): Promise<void> => {
  const parsed = z.object({
    slug: SlugSchema,
    content: AthleteContentSchema,
    customerId: z.number().int().positive().nullable().optional(),
    publicConsent: z.boolean(),
    guardianConsent: z.boolean().default(false),
    displayOrder: z.number().int().min(0).max(10000).default(0),
  }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid athlete profile", details: parsed.error.flatten() });
    return;
  }
  const associationError = await validateAthleteAssociation(parsed.data.customerId);
  if (associationError) {
    res.status(400).json({ error: associationError });
    return;
  }
  const actorId = getActorId(req);
  const profile = await db.transaction(async (tx) => {
    const [created] = await tx.insert(athleteProfilesTable).values({
      slug: parsed.data.slug,
      draftContent: parsed.data.content as AthleteProfileContent,
      customerId: parsed.data.customerId ?? null,
      publicConsent: parsed.data.publicConsent,
      guardianConsent: parsed.data.guardianConsent,
      publicConsentAt: parsed.data.publicConsent ? new Date() : null,
      guardianConsentAt: parsed.data.guardianConsent ? new Date() : null,
      displayOrder: parsed.data.displayOrder,
      createdBy: actorId,
      updatedBy: actorId,
    }).returning();
    await syncProfileMedia(tx, "athlete_profile", created.id, created.draftContent.imageUrl);
    return created;
  });
  res.status(201).json(profile);
});

router.put("/content/athletes/:id", requireAuth, async (req, res): Promise<void> => {
  const id = parseId(req.params.id);
  const parsed = z.object({
    slug: SlugSchema,
    content: AthleteContentSchema,
    customerId: z.number().int().positive().nullable(),
    publicConsent: z.boolean(),
    guardianConsent: z.boolean(),
    displayOrder: z.number().int().min(0).max(10000),
  }).safeParse(req.body);
  if (!id || !parsed.success) {
    res.status(400).json({ error: "Invalid athlete profile", details: parsed.success ? undefined : parsed.error.flatten() });
    return;
  }
  const associationError = await validateAthleteAssociation(parsed.data.customerId);
  if (associationError) {
    res.status(400).json({ error: associationError });
    return;
  }
  const customerId = parsed.data.customerId;
  if (!customerId) {
    res.status(400).json({ error: "Link the athlete profile to a player record before saving it" });
    return;
  }
  const [profile] = await db.transaction(async (tx) => {
    const [current] = await tx.select().from(athleteProfilesTable)
      .where(eq(athleteProfilesTable.id, id)).for("update");
    if (!current) return [undefined];
    const associationChanged = current.customerId !== customerId;
    const [customer] = await tx.select({ birthdate: customersTable.birthdate })
      .from(customersTable).where(eq(customersTable.id, customerId)).limit(1);
    const age = customer?.birthdate ? ageAt(customer.birthdate) : null;
    const guardianRequired = age === null || age < 18;
    const [updated] = await tx.update(athleteProfilesTable).set({
      slug: parsed.data.slug,
      draftContent: parsed.data.content as AthleteProfileContent,
      customerId,
      publicConsent: !associationChanged && parsed.data.publicConsent,
      guardianConsent: !associationChanged && parsed.data.guardianConsent,
      publicConsentAt: !associationChanged && parsed.data.publicConsent ? current.publicConsentAt ?? new Date() : null,
      guardianConsentAt: !associationChanged && parsed.data.guardianConsent ? current.guardianConsentAt ?? new Date() : null,
      isPublished: !associationChanged && current.isPublished && parsed.data.publicConsent && (!guardianRequired || parsed.data.guardianConsent),
      displayOrder: parsed.data.displayOrder,
      updatedBy: getActorId(req),
      updatedAt: new Date(),
    }).where(eq(athleteProfilesTable.id, id)).returning();
    if (updated) await syncProfileMedia(tx, "athlete_profile", id, updated.draftContent.imageUrl, updated.publishedContent?.imageUrl);
    return [updated];
  });
  if (!profile) {
    res.status(404).json({ error: "Athlete profile not found" });
    return;
  }
  res.json(profile);
});

router.post("/content/athletes/:id/publish", requireAuth, async (req, res): Promise<void> => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid athlete profile ID" });
    return;
  }
  const profile = await db.transaction(async (tx) => {
    const [current] = await tx.select().from(athleteProfilesTable)
      .where(eq(athleteProfilesTable.id, id)).for("update");
    if (!current) return null;
    if (!current.publicConsent) throw new Error("PUBLIC_CONSENT_REQUIRED");
    if (!current.customerId) throw new Error("PLAYER_LINK_REQUIRED");
    const [customer] = await tx.select({ birthdate: customersTable.birthdate })
      .from(customersTable).where(eq(customersTable.id, current.customerId)).limit(1);
    const age = customer?.birthdate ? ageAt(customer.birthdate) : null;
    if ((age === null || age < 18) && !current.guardianConsent) {
      throw new Error("GUARDIAN_CONSENT_REQUIRED");
    }
    const [published] = await tx.update(athleteProfilesTable).set({
      publishedContent: current.draftContent,
      isPublished: true,
      updatedBy: getActorId(req),
      updatedAt: new Date(),
    }).where(eq(athleteProfilesTable.id, id)).returning();
    await syncProfileMedia(tx, "athlete_profile", id, published.draftContent.imageUrl, published.publishedContent?.imageUrl);
    return published;
  }).catch((error: unknown) => {
    if (error instanceof Error && error.message === "PLAYER_LINK_REQUIRED") return "player-link-required" as const;
    if (error instanceof Error && error.message === "PUBLIC_CONSENT_REQUIRED") return "consent-required" as const;
    if (error instanceof Error && error.message === "GUARDIAN_CONSENT_REQUIRED") return "guardian-required" as const;
    throw error;
  });
  if (profile === "consent-required") {
    res.status(409).json({ error: "Public consent must be confirmed before publishing" });
    return;
  }
  if (profile === "player-link-required") {
    res.status(409).json({ error: "Link this profile to a player record before publishing" });
    return;
  }
  if (profile === "guardian-required") {
    res.status(409).json({ error: "Guardian consent is required before publishing this minor athlete" });
    return;
  }
  if (!profile) {
    res.status(404).json({ error: "Athlete profile not found" });
    return;
  }
  res.json(profile);
});

router.post("/content/athletes/:id/unpublish", requireAuth, async (req, res): Promise<void> => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid athlete profile ID" });
    return;
  }
  const [profile] = await db.update(athleteProfilesTable).set({
    isPublished: false,
    updatedBy: getActorId(req),
    updatedAt: new Date(),
  }).where(eq(athleteProfilesTable.id, id)).returning();
  if (!profile) {
    res.status(404).json({ error: "Athlete profile not found" });
    return;
  }
  res.json(profile);
});

router.delete("/content/athletes/:id", requireAuth, async (req, res): Promise<void> => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid athlete profile ID" });
    return;
  }
  await db.transaction(async (tx) => {
    await tx.delete(mediaUsageTable).where(and(
      eq(mediaUsageTable.resourceType, "athlete_profile_draft"),
      eq(mediaUsageTable.resourceId, String(id)),
    ));
    await tx.delete(mediaUsageTable).where(and(
      eq(mediaUsageTable.resourceType, "athlete_profile_published"),
      eq(mediaUsageTable.resourceId, String(id)),
    ));
  });
  const [profile] = await db.delete(athleteProfilesTable)
    .where(eq(athleteProfilesTable.id, id))
    .returning();
  if (!profile) {
    res.status(404).json({ error: "Athlete profile not found" });
    return;
  }
  res.status(204).send();
});

router.get("/content/coaches", requireAuth, async (_req, res): Promise<void> => {
  res.json(await db.select().from(coachProfilesTable)
    .orderBy(coachProfilesTable.displayOrder, coachProfilesTable.id));
});

router.post("/content/coaches", requireAuth, async (req, res): Promise<void> => {
  const parsed = z.object({
    slug: SlugSchema,
    content: CoachContentSchema,
    adminUserId: z.number().int().positive().nullable().optional(),
    displayOrder: z.number().int().min(0).max(10000).default(0),
  }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid coach profile", details: parsed.error.flatten() });
    return;
  }
  const [profile] = await db.transaction(async (tx) => {
    const [created] = await tx.insert(coachProfilesTable).values({
      slug: parsed.data.slug,
      draftContent: parsed.data.content as CoachProfileContent,
      adminUserId: parsed.data.adminUserId ?? null,
      displayOrder: parsed.data.displayOrder,
      createdBy: getActorId(req),
      updatedBy: getActorId(req),
    }).returning();
    await syncProfileMedia(tx, "coach_profile", created.id, created.draftContent.imageUrl);
    return [created];
  });
  res.status(201).json(profile);
});

router.put("/content/coaches/:id", requireAuth, async (req, res): Promise<void> => {
  const id = parseId(req.params.id);
  const parsed = z.object({
    slug: SlugSchema,
    content: CoachContentSchema,
    adminUserId: z.number().int().positive().nullable(),
    displayOrder: z.number().int().min(0).max(10000),
  }).safeParse(req.body);
  if (!id || !parsed.success) {
    res.status(400).json({ error: "Invalid coach profile", details: parsed.success ? undefined : parsed.error.flatten() });
    return;
  }
  const [profile] = await db.transaction(async (tx) => {
    const [updated] = await tx.update(coachProfilesTable).set({
      slug: parsed.data.slug,
      draftContent: parsed.data.content as CoachProfileContent,
      adminUserId: parsed.data.adminUserId,
      displayOrder: parsed.data.displayOrder,
      updatedBy: getActorId(req),
      updatedAt: new Date(),
    }).where(eq(coachProfilesTable.id, id)).returning();
    if (updated) await syncProfileMedia(tx, "coach_profile", id, updated.draftContent.imageUrl, updated.publishedContent?.imageUrl);
    return [updated];
  });
  if (!profile) {
    res.status(404).json({ error: "Coach profile not found" });
    return;
  }
  res.json(profile);
});

router.post("/content/coaches/:id/publish", requireAuth, async (req, res): Promise<void> => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid coach profile ID" });
    return;
  }
  const [profile] = await db.transaction(async (tx) => {
    const [current] = await tx.select().from(coachProfilesTable)
      .where(eq(coachProfilesTable.id, id)).for("update");
    if (!current) return [undefined];
    const [published] = await tx.update(coachProfilesTable).set({
      publishedContent: current.draftContent,
      isPublished: true,
      updatedBy: getActorId(req),
      updatedAt: new Date(),
    }).where(eq(coachProfilesTable.id, id)).returning();
    await syncProfileMedia(tx, "coach_profile", id, published.draftContent.imageUrl, published.publishedContent?.imageUrl);
    return [published];
  });
  if (!profile) {
    res.status(404).json({ error: "Coach profile not found" });
    return;
  }
  res.json(profile);
});

router.post("/content/coaches/:id/unpublish", requireAuth, async (req, res): Promise<void> => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid coach profile ID" });
    return;
  }
  const [profile] = await db.update(coachProfilesTable).set({
    isPublished: false,
    updatedBy: getActorId(req),
    updatedAt: new Date(),
  }).where(eq(coachProfilesTable.id, id)).returning();
  if (!profile) {
    res.status(404).json({ error: "Coach profile not found" });
    return;
  }
  res.json(profile);
});

router.delete("/content/coaches/:id", requireAuth, async (req, res): Promise<void> => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid coach profile ID" });
    return;
  }
  await db.transaction(async (tx) => {
    await tx.delete(mediaUsageTable).where(and(
      eq(mediaUsageTable.resourceType, "coach_profile_draft"),
      eq(mediaUsageTable.resourceId, String(id)),
    ));
    await tx.delete(mediaUsageTable).where(and(
      eq(mediaUsageTable.resourceType, "coach_profile_published"),
      eq(mediaUsageTable.resourceId, String(id)),
    ));
  });
  const [profile] = await db.delete(coachProfilesTable)
    .where(eq(coachProfilesTable.id, id))
    .returning();
  if (!profile) {
    res.status(404).json({ error: "Coach profile not found" });
    return;
  }
  res.status(204).send();
});

router.get("/content/news", requireAuth, async (_req, res): Promise<void> => {
  res.json(await db.select().from(newsArticlesTable).orderBy(desc(newsArticlesTable.updatedAt)));
});

router.post("/content/news", requireAuth, async (req, res): Promise<void> => {
  const parsed = z.object({
    slug: SlugSchema,
    content: NewsContentSchema,
  }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid article", details: parsed.error.flatten() });
    return;
  }
  const [article] = await db.transaction(async (tx) => {
    const [created] = await tx.insert(newsArticlesTable).values({
      slug: parsed.data.slug,
      draftContent: parsed.data.content as NewsArticleContent,
      createdBy: getActorId(req),
      updatedBy: getActorId(req),
    }).returning();
    await syncMediaUsage(tx, "news_draft", created.id, [created.draftContent.coverImageUrl]);
    return [created];
  });
  res.status(201).json(article);
});

router.put("/content/news/:id", requireAuth, async (req, res): Promise<void> => {
  const id = parseId(req.params.id);
  const parsed = z.object({
    slug: SlugSchema,
    content: NewsContentSchema,
  }).safeParse(req.body);
  if (!id || !parsed.success) {
    res.status(400).json({ error: "Invalid article", details: parsed.success ? undefined : parsed.error.flatten() });
    return;
  }
  const [article] = await db.transaction(async (tx) => {
    const [updated] = await tx.update(newsArticlesTable).set({
      slug: parsed.data.slug,
      draftContent: parsed.data.content as NewsArticleContent,
      updatedBy: getActorId(req),
      updatedAt: new Date(),
    }).where(eq(newsArticlesTable.id, id)).returning();
    if (updated) {
      await syncMediaUsage(tx, "news_draft", id, [updated.draftContent.coverImageUrl]);
      await syncMediaUsage(tx, "news_published", id, [updated.publishedContent?.coverImageUrl ?? ""]);
    }
    return [updated];
  });
  if (!article) {
    res.status(404).json({ error: "Article not found" });
    return;
  }
  res.json(article);
});

router.post("/content/news/:id/publish", requireAuth, async (req, res): Promise<void> => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid article ID" });
    return;
  }
  const publishResult = await db.transaction(async (tx) => {
    const [current] = await tx.select().from(newsArticlesTable)
      .where(eq(newsArticlesTable.id, id)).for("update");
    if (!current) return { kind: "missing" as const };
    if (!current.draftContent.body.ar.trim() || !current.draftContent.body.en.trim()) {
      return { kind: "content-required" as const };
    }
    const [published] = await tx.update(newsArticlesTable).set({
      publishedContent: current.draftContent,
      status: "published",
      publishedAt: new Date(),
      updatedBy: getActorId(req),
      updatedAt: new Date(),
    }).where(eq(newsArticlesTable.id, id)).returning();
    await syncMediaUsage(tx, "news_draft", id, [published.draftContent.coverImageUrl]);
    await syncMediaUsage(tx, "news_published", id, [published.publishedContent?.coverImageUrl ?? ""]);
    return { kind: "published" as const, article: published };
  });
  if (publishResult.kind === "content-required") {
    res.status(409).json({ error: "Add the article body in both Arabic and English before publishing" });
    return;
  }
  if (publishResult.kind === "missing") {
    res.status(404).json({ error: "Article not found" });
    return;
  }
  res.json(publishResult.article);
});

router.post("/content/news/:id/unpublish", requireAuth, async (req, res): Promise<void> => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid article ID" });
    return;
  }
  const [article] = await db.update(newsArticlesTable).set({
    status: "draft",
    updatedBy: getActorId(req),
    updatedAt: new Date(),
  }).where(eq(newsArticlesTable.id, id)).returning();
  if (!article) {
    res.status(404).json({ error: "Article not found" });
    return;
  }
  res.json(article);
});

router.use((error: unknown, _req: Request, res: Response, next: NextFunction): void => {
  const code = typeof error === "object" && error !== null && "code" in error
    ? (error as { code?: string }).code
    : undefined;
  if (code === "23505") {
    res.status(409).json({ error: "A record with this slug or linked account already exists" });
    return;
  }
  next(error);
});

export default router;
