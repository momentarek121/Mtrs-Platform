import { Router, type IRouter } from "express";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { db, fileUploadsTable } from "@workspace/db";
import { desc } from "drizzle-orm";

const router: IRouter = Router();

const MAX_FILE_SIZE = 50 * 1024 * 1024;
const allowedTypes = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/gif", "gif"],
  ["image/webp", "webp"],
  ["image/svg+xml", "svg"],
  ["video/mp4", "mp4"],
  ["application/pdf", "pdf"],
]);

const uploadRequestSchema = z.object({
  originalName: z.string().trim().min(1).max(255),
  mimeType: z.string().refine((value) => allowedTypes.has(value), "File type not allowed"),
  size: z.number().int().positive().max(MAX_FILE_SIZE),
}).strict();

const completeUploadSchema = uploadRequestSchema.extend({
  filename: z.string().regex(/^[0-9a-f-]{36}\.(jpg|png|gif|webp|svg|mp4|pdf)$/),
}).strict();

function getStorageConfig() {
  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET;

  if (!supabaseUrl || !serviceRoleKey || !bucket) {
    throw new Error("Supabase Storage is not configured");
  }

  return { supabaseUrl, serviceRoleKey, bucket };
}

router.post("/upload", async (req, res): Promise<void> => {
  const parsed = uploadRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid upload details", details: parsed.error.flatten() });
    return;
  }

  const { supabaseUrl, serviceRoleKey, bucket } = getStorageConfig();
  const extension = allowedTypes.get(parsed.data.mimeType)!;
  const filename = `${randomUUID()}.${extension}`;
  const storagePath = `${encodeURIComponent(bucket)}/${encodeURIComponent(filename)}`;
  const response = await fetch(`${supabaseUrl}/storage/v1/object/upload/sign/${storagePath}`, {
    method: "POST",
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ upsert: false }),
  });

  if (!response.ok) {
    throw new Error(`Supabase Storage could not create an upload URL (${response.status})`);
  }

  const signedUpload = await response.json() as { url?: string };
  if (!signedUpload.url) {
    throw new Error("Supabase Storage returned an invalid upload URL");
  }
  const signedUploadUrl = signedUpload.url.startsWith("http")
    ? signedUpload.url
    : `${supabaseUrl}/storage/v1${signedUpload.url.startsWith("/") ? signedUpload.url : `/${signedUpload.url}`}`;

  res.json({
    filename,
    signedUploadUrl,
    url: `${supabaseUrl}/storage/v1/object/public/${storagePath}`,
  });
});

router.post("/upload/complete", async (req, res): Promise<void> => {
  const parsed = completeUploadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid uploaded file details", details: parsed.error.flatten() });
    return;
  }

  const { supabaseUrl, bucket } = getStorageConfig();
  const extension = allowedTypes.get(parsed.data.mimeType)!;
  if (!parsed.data.filename.endsWith(`.${extension}`)) {
    res.status(400).json({ error: "Uploaded file type does not match its filename" });
    return;
  }

  const url = `${supabaseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${encodeURIComponent(parsed.data.filename)}`;
  const [fileRecord] = await db.insert(fileUploadsTable).values({
    filename: parsed.data.filename,
    originalName: parsed.data.originalName,
    url,
    mimeType: parsed.data.mimeType,
    size: parsed.data.size,
    uploadedBy: (req as any).session?.adminUser?.name ?? "system",
  }).returning();

  res.status(201).json({
    id: fileRecord.id,
    url,
    filename: fileRecord.filename,
    originalName: fileRecord.originalName,
    mimeType: fileRecord.mimeType,
    size: fileRecord.size,
  });
});

router.get("/uploads", async (req, res): Promise<void> => {
  const files = await db.select().from(fileUploadsTable).orderBy(desc(fileUploadsTable.createdAt)).limit(100);
  res.json(files);
});

export default router;
