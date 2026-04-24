import { Router, type IRouter } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { db, fileUploadsTable } from "@workspace/db";
import { desc } from "drizzle-orm";

const router: IRouter = Router();

const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, uniqueSuffix + ext);
  },
});

const fileFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowed = ["image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml", "video/mp4", "application/pdf"];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("File type not allowed"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 500 * 1024 * 1024 },
});

router.post("/upload", upload.single("file"), async (req, res): Promise<void> => {
  if (!req.file) {
    res.status(400).json({ error: "No file uploaded" });
    return;
  }

  const url = `/uploads/${req.file.filename}`;
  const [fileRecord] = await db.insert(fileUploadsTable).values({
    filename: req.file.filename,
    originalName: req.file.originalname,
    url,
    mimeType: req.file.mimetype,
    size: req.file.size,
    uploadedBy: (req as any).session?.adminUser?.name ?? "system",
  }).returning();

  res.json({
    id: fileRecord.id,
    url,
    filename: req.file.filename,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
  });
});

router.post("/upload/multiple", upload.array("files", 10), async (req, res): Promise<void> => {
  const files = req.files as Express.Multer.File[];
  if (!files || files.length === 0) {
    res.status(400).json({ error: "No files uploaded" });
    return;
  }

  const results = await Promise.all(files.map(async (file) => {
    const url = `/uploads/${file.filename}`;
    const [fileRecord] = await db.insert(fileUploadsTable).values({
      filename: file.filename,
      originalName: file.originalname,
      url,
      mimeType: file.mimetype,
      size: file.size,
      uploadedBy: (req as any).session?.adminUser?.name ?? "system",
    }).returning();
    return { id: fileRecord.id, url, filename: file.filename, originalName: file.originalname };
  }));

  res.json(results);
});

router.get("/uploads", async (req, res): Promise<void> => {
  const files = await db.select().from(fileUploadsTable).orderBy(desc(fileUploadsTable.createdAt)).limit(100);
  res.json(files);
});

export default router;
