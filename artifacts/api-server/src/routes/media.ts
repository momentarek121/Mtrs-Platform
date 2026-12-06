import { Router, type IRouter } from "express";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { z } from "zod";
import { db, fileUploadsTable, mediaUsageTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/media", async (req, res): Promise<void> => {
  const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 120) : "";
  const category = typeof req.query.category === "string" ? req.query.category.trim().slice(0, 80) : "";
  const conditions = [];
  if (search) {
    conditions.push(or(
      ilike(fileUploadsTable.originalName, `%${search}%`),
      ilike(fileUploadsTable.altText, `%${search}%`),
    )!);
  }
  if (category) conditions.push(eq(fileUploadsTable.category, category));

  const files = await db.select({
    id: fileUploadsTable.id,
    filename: fileUploadsTable.filename,
    originalName: fileUploadsTable.originalName,
    url: fileUploadsTable.url,
    mimeType: fileUploadsTable.mimeType,
    size: fileUploadsTable.size,
    altText: fileUploadsTable.altText,
    category: fileUploadsTable.category,
    tags: fileUploadsTable.tags,
    uploadedBy: fileUploadsTable.uploadedBy,
    createdAt: fileUploadsTable.createdAt,
    usageCount: sql<number>`count(${mediaUsageTable.id})::int`,
  }).from(fileUploadsTable)
    .leftJoin(mediaUsageTable, eq(mediaUsageTable.mediaId, fileUploadsTable.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .groupBy(fileUploadsTable.id)
    .orderBy(desc(fileUploadsTable.createdAt))
    .limit(200);
  res.json(files);
});

router.patch("/media/:id", async (req, res): Promise<void> => {
  const id = z.coerce.number().int().positive().safeParse(req.params.id);
  const parsed = z.object({
    altText: z.string().trim().max(500).nullable().optional(),
    category: z.string().trim().min(1).max(80).optional(),
    tags: z.array(z.string().trim().min(1).max(40)).max(30).optional(),
  }).strict().safeParse(req.body);
  if (!id.success || !parsed.success || Object.keys(parsed.data).length === 0) {
    res.status(400).json({ error: "Invalid media details", details: parsed.success ? undefined : parsed.error.flatten() });
    return;
  }
  const [file] = await db.update(fileUploadsTable)
    .set(parsed.data)
    .where(eq(fileUploadsTable.id, id.data))
    .returning({
      id: fileUploadsTable.id,
      url: fileUploadsTable.url,
      originalName: fileUploadsTable.originalName,
      altText: fileUploadsTable.altText,
      category: fileUploadsTable.category,
      tags: fileUploadsTable.tags,
    });
  if (!file) {
    res.status(404).json({ error: "Media file not found" });
    return;
  }
  res.json(file);
});

export default router;
