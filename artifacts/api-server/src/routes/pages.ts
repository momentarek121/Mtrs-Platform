import { Router, type IRouter } from "express";
import { desc, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db, fileUploadsTable, mediaUsageTable, pagesTable, pageRevisionsTable, type PageContent } from "@workspace/db";

const router: IRouter = Router();
type PageTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

const LocalizedText = z.object({
  ar: z.string().trim().max(4000),
  en: z.string().trim().max(4000),
});

const SafeLink = z.string().trim().max(2048).refine(
  (value) => !value || (value.startsWith("/") && !value.startsWith("//")) || /^https:\/\//i.test(value),
  "Links must be relative paths or HTTPS URLs",
);

const PageContentSchema = z.object({
  title: z.object({ ar: z.string().trim().min(1).max(200), en: z.string().trim().min(1).max(200) }),
  sections: z.array(z.object({
    id: z.string().uuid(),
    type: z.enum(["hero", "story", "programs", "image", "text", "cta"]),
    enabled: z.boolean(),
    heading: LocalizedText,
    body: LocalizedText,
    imageUrl: SafeLink,
    buttonLabel: LocalizedText,
    buttonUrl: SafeLink,
    backgroundColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  })).max(32),
});

function getId(value: unknown): number | null {
  const parsed = z.coerce.number().int().positive().safeParse(value);
  return parsed.success ? parsed.data : null;
}

async function trackRevisionMediaUsage(
  tx: PageTransaction,
  revisionId: number,
  content: PageContent,
): Promise<void> {
  const imageUrls = [...new Set(content.sections.map((section) => section.imageUrl).filter(Boolean))];
  if (!imageUrls.length) return;

  const files = await tx.select({ id: fileUploadsTable.id, url: fileUploadsTable.url })
    .from(fileUploadsTable)
    .where(inArray(fileUploadsTable.url, imageUrls));
  const fileIdsByUrl = new Map(files.map((file) => [file.url, file.id]));
  const usages = content.sections.flatMap((section) => {
    const mediaId = fileIdsByUrl.get(section.imageUrl);
    return mediaId ? [{
      mediaId,
      resourceType: "page_revision",
      resourceId: String(revisionId),
      field: `imageUrl:${section.id}`,
    }] : [];
  });
  if (usages.length) {
    await tx.insert(mediaUsageTable).values(usages).onConflictDoNothing();
  }
}

router.get("/pages/public/:slug", async (req, res): Promise<void> => {
  const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).safeParse(req.params.slug);
  if (!slug.success) {
    res.status(400).json({ error: "Invalid page slug" });
    return;
  }
  const [page] = await db.select({
    slug: pagesTable.slug,
    content: pagesTable.publishedContent,
    publishedAt: pagesTable.publishedAt,
  }).from(pagesTable).where(eq(pagesTable.slug, slug.data)).limit(1);
  if (!page?.content) {
    res.status(404).json({ error: "Page not found" });
    return;
  }
  res.json(page);
});

router.get("/pages", async (_req, res): Promise<void> => {
  const pages = await db.select({
    id: pagesTable.id,
    slug: pagesTable.slug,
    draftTitle: pagesTable.draftContent,
    publishedAt: pagesTable.publishedAt,
    updatedAt: pagesTable.updatedAt,
  }).from(pagesTable).orderBy(desc(pagesTable.updatedAt));
  res.json(pages.map(({ draftTitle, ...page }) => ({
    ...page,
    title: draftTitle.title,
    isPublished: Boolean(page.publishedAt),
  })));
});

router.post("/pages", async (req, res): Promise<void> => {
  const parsed = z.object({
    slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80),
    content: PageContentSchema,
  }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid page data", details: parsed.error.flatten() });
    return;
  }
  const [existing] = await db.select({ id: pagesTable.id }).from(pagesTable)
    .where(eq(pagesTable.slug, parsed.data.slug)).limit(1);
  if (existing) {
    res.status(409).json({ error: "A page with this slug already exists" });
    return;
  }

  const actorId = (req as any).session.adminUser.id as number;
  const created = await db.transaction(async (tx) => {
    const [page] = await tx.insert(pagesTable).values({
      slug: parsed.data.slug,
      draftContent: parsed.data.content,
      createdBy: actorId,
      updatedBy: actorId,
    }).returning();
    const [revision] = await tx.insert(pageRevisionsTable).values({
      pageId: page.id,
      version: 1,
      action: "created",
      content: parsed.data.content,
      createdBy: actorId,
    }).returning({ id: pageRevisionsTable.id });
    await trackRevisionMediaUsage(tx, revision.id, parsed.data.content);
    return page;
  });
  res.status(201).json(created);
});

router.get("/pages/:id/preview", async (req, res): Promise<void> => {
  const id = getId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid page ID" });
    return;
  }
  const [page] = await db.select({
    id: pagesTable.id,
    slug: pagesTable.slug,
    content: pagesTable.draftContent,
    publishedAt: pagesTable.publishedAt,
  }).from(pagesTable).where(eq(pagesTable.id, id)).limit(1);
  if (!page) {
    res.status(404).json({ error: "Page not found" });
    return;
  }
  res.json(page);
});

router.get("/pages/:id/revisions", async (req, res): Promise<void> => {
  const id = getId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid page ID" });
    return;
  }
  const revisions = await db.select({
    id: pageRevisionsTable.id,
    version: pageRevisionsTable.version,
    action: pageRevisionsTable.action,
    createdBy: pageRevisionsTable.createdBy,
    createdAt: pageRevisionsTable.createdAt,
  }).from(pageRevisionsTable).where(eq(pageRevisionsTable.pageId, id))
    .orderBy(desc(pageRevisionsTable.version)).limit(100);
  res.json(revisions);
});

router.get("/pages/:id", async (req, res): Promise<void> => {
  const id = getId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid page ID" });
    return;
  }
  const [page] = await db.select().from(pagesTable).where(eq(pagesTable.id, id)).limit(1);
  if (!page) {
    res.status(404).json({ error: "Page not found" });
    return;
  }
  res.json(page);
});

router.put("/pages/:id/draft", async (req, res): Promise<void> => {
  const id = getId(req.params.id);
  const content = PageContentSchema.safeParse(req.body?.content);
  if (!id || !content.success) {
    res.status(400).json({ error: "Invalid page draft", details: content.success ? undefined : content.error.flatten() });
    return;
  }
  const actorId = (req as any).session.adminUser.id as number;
  const page = await db.transaction(async (tx) => {
    const [current] = await tx.select().from(pagesTable).where(eq(pagesTable.id, id)).for("update");
    if (!current) return null;
    const [latestRevision] = await tx.select({ version: pageRevisionsTable.version })
      .from(pageRevisionsTable).where(eq(pageRevisionsTable.pageId, id))
      .orderBy(desc(pageRevisionsTable.version)).limit(1);
    const [revision] = await tx.insert(pageRevisionsTable).values({
      pageId: id,
      version: (latestRevision?.version ?? 0) + 1,
      action: "draft-saved",
      content: content.data as PageContent,
      createdBy: actorId,
    }).returning({ id: pageRevisionsTable.id });
    await trackRevisionMediaUsage(tx, revision.id, content.data as PageContent);
    const [updated] = await tx.update(pagesTable).set({
      draftContent: content.data as PageContent,
      updatedBy: actorId,
      updatedAt: new Date(),
    }).where(eq(pagesTable.id, id)).returning();
    return updated;
  });
  if (!page) {
    res.status(404).json({ error: "Page not found" });
    return;
  }
  res.json(page);
});

router.post("/pages/:id/publish", async (req, res): Promise<void> => {
  const id = getId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid page ID" });
    return;
  }
  const actorId = (req as any).session.adminUser.id as number;
  const page = await db.transaction(async (tx) => {
    const [current] = await tx.select().from(pagesTable).where(eq(pagesTable.id, id)).for("update");
    if (!current) return null;
    const [latestRevision] = await tx.select({ version: pageRevisionsTable.version })
      .from(pageRevisionsTable).where(eq(pageRevisionsTable.pageId, id))
      .orderBy(desc(pageRevisionsTable.version)).limit(1);
    const now = new Date();
    const [revision] = await tx.insert(pageRevisionsTable).values({
      pageId: id,
      version: (latestRevision?.version ?? 0) + 1,
      action: "published",
      content: current.draftContent,
      createdBy: actorId,
    }).returning({ id: pageRevisionsTable.id });
    await trackRevisionMediaUsage(tx, revision.id, current.draftContent);
    const [published] = await tx.update(pagesTable).set({
      publishedContent: current.draftContent,
      publishedAt: now,
      updatedBy: actorId,
      updatedAt: now,
    }).where(eq(pagesTable.id, id)).returning();
    return published;
  });
  if (!page) {
    res.status(404).json({ error: "Page not found" });
    return;
  }
  res.json(page);
});

router.post("/pages/:id/revisions/:revisionId/restore", async (req, res): Promise<void> => {
  const id = getId(req.params.id);
  const revisionId = getId(req.params.revisionId);
  if (!id || !revisionId) {
    res.status(400).json({ error: "Invalid page or revision ID" });
    return;
  }
  const actorId = (req as any).session.adminUser.id as number;
  const page = await db.transaction(async (tx) => {
    const [current] = await tx.select().from(pagesTable).where(eq(pagesTable.id, id)).for("update");
    const [revision] = await tx.select().from(pageRevisionsTable)
      .where(eq(pageRevisionsTable.id, revisionId)).limit(1);
    if (!current || !revision || revision.pageId !== id) return null;
    const [latestRevision] = await tx.select({ version: pageRevisionsTable.version })
      .from(pageRevisionsTable).where(eq(pageRevisionsTable.pageId, id))
      .orderBy(desc(pageRevisionsTable.version)).limit(1);
    const [restoredRevision] = await tx.insert(pageRevisionsTable).values({
      pageId: id,
      version: (latestRevision?.version ?? 0) + 1,
      action: `restored-revision-${revision.version}`,
      content: revision.content,
      createdBy: actorId,
    }).returning({ id: pageRevisionsTable.id });
    await trackRevisionMediaUsage(tx, restoredRevision.id, revision.content);
    const [updated] = await tx.update(pagesTable).set({
      draftContent: revision.content,
      updatedBy: actorId,
      updatedAt: new Date(),
    }).where(eq(pagesTable.id, id)).returning();
    return updated;
  });
  if (!page) {
    res.status(404).json({ error: "Page or revision not found" });
    return;
  }
  res.json(page);
});

export default router;
