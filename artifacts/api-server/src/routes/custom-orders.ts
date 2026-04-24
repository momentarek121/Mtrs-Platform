import { Router, type Request, type Response, type NextFunction } from "express";
import { pool } from "@workspace/db";

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const admin = (req.session as any)?.admin;
  if (!admin) { res.status(401).json({ error: "Admin authentication required" }); return; }
  next();
}

const router = Router();

// Submit a custom order (public)
router.post("/custom-orders", async (req, res): Promise<void> => {
  try {
    const {
      customer_name, customer_phone, customer_email,
      governorate, city, description,
      image_urls, size, quantity, budget, notes,
    } = req.body;

    if (!customer_name?.trim() || !customer_phone?.trim() || !description?.trim()) {
      res.status(400).json({ error: "الاسم ورقم الهاتف والوصف مطلوبون" });
      return;
    }

    const result = await pool.query(
      `INSERT INTO custom_orders
         (customer_name, customer_phone, customer_email, governorate, city, description, image_urls, size, quantity, budget, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING *`,
      [
        customer_name.trim(),
        customer_phone.trim(),
        customer_email?.trim() || null,
        governorate || null,
        city?.trim() || null,
        description.trim(),
        image_urls || [],
        size || null,
        parseInt(quantity) || 1,
        budget?.trim() || null,
        notes?.trim() || null,
      ]
    );

    // Add to CRM customers
    await pool.query(
      `INSERT INTO customers (name, phone, email, type, status, source)
       VALUES ($1, $2, $3, 'customer', 'lead', 'custom_order')
       ON CONFLICT DO NOTHING`,
      [customer_name.trim(), customer_phone.trim(), customer_email?.trim() || null]
    ).catch(() => {});

    res.status(201).json({ order: result.rows[0] });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// List custom orders (admin only)
router.get("/custom-orders", requireAdminAuth, async (req, res): Promise<void> => {
  try {
    const result = await pool.query(
      `SELECT * FROM custom_orders ORDER BY created_at DESC LIMIT 200`
    );
    res.json(result.rows);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Update custom order status (admin only)
router.patch("/custom-orders/:id", requireAdminAuth, async (req, res): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    const result = await pool.query(
      `UPDATE custom_orders SET status=$1, notes=COALESCE($2, notes) WHERE id=$3 RETURNING *`,
      [status, notes || null, id]
    );
    if (!result.rows[0]) { res.status(404).json({ error: "Not found" }); return; }
    res.json(result.rows[0]);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
