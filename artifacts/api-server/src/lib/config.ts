import path from "path";

export const isVercel = process.env.VERCEL === "1";
export const isProduction = process.env.NODE_ENV === "production";

export const UPLOADS_DIR = isVercel
  ? "/tmp/uploads"
  : path.join(process.cwd(), "public", "uploads");
