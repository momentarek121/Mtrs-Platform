import { Router } from "express";
import { pool } from "@workspace/db";
import crypto from "crypto";

const router = Router();

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "mtrs_salt_2024").digest("hex");
}

// Register
router.post("/user/register", async (req, res): Promise<void> => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password) { res.status(400).json({ error: "Name, email and password required" }); return; }
    if (password.length < 6) { res.status(400).json({ error: "Password must be at least 6 characters" }); return; }

    const existing = await pool.query("SELECT id FROM users WHERE email = $1", [email.toLowerCase()]);
    if (existing.rows[0]) { res.status(409).json({ error: "Email already registered" }); return; }

    const hash = hashPassword(password);
    const result = await pool.query(
      `INSERT INTO users (name, email, phone, password_hash) VALUES ($1, $2, $3, $4) RETURNING id, name, email, phone, belt_level, created_at`,
      [name, email.toLowerCase(), phone || null, hash]
    );
    const user = result.rows[0];

    // Also add as customer in CRM
    await pool.query(
      `INSERT INTO customers (name, email, phone, type, status, source) VALUES ($1, $2, $3, 'student', 'lead', 'website') ON CONFLICT DO NOTHING`,
      [name, email.toLowerCase(), phone || null]
    ).catch(() => {});

    (req.session as any).user = user;
    res.json({ user });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// Login
router.post("/user/login", async (req, res): Promise<void> => {
  try {
    const { email, password } = req.body;
    if (!email || !password) { res.status(400).json({ error: "Email and password required" }); return; }

    const hash = hashPassword(password);
    const result = await pool.query(
      `SELECT id, name, email, phone, belt_level, status FROM users WHERE email = $1 AND password_hash = $2`,
      [email.toLowerCase(), hash]
    );
    if (!result.rows[0]) { res.status(401).json({ error: "Invalid email or password" }); return; }

    const user = result.rows[0];
    if (user.status === "suspended") { res.status(403).json({ error: "Account suspended" }); return; }

    (req.session as any).user = user;
    res.json({ user });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// Me
router.get("/user/me", (req, res) => {
  const user = (req.session as any)?.user;
  if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }
  res.json({ user });
});

// Logout
router.post("/user/logout", (req, res) => {
  (req.session as any).user = null;
  res.json({ ok: true });
});

// Update profile
router.put("/user/me", async (req, res): Promise<void> => {
  const user = (req.session as any)?.user;
  if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }
  try {
    const { name, phone } = req.body;
    const result = await pool.query(
      `UPDATE users SET name=$1, phone=$2, updated_at=NOW() WHERE id=$3 RETURNING id, name, email, phone, belt_level`,
      [name || user.name, phone || user.phone, user.id]
    );
    (req.session as any).user = result.rows[0];
    res.json({ user: result.rows[0] });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

export default router;
