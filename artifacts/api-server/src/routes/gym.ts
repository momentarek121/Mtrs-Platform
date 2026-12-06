import { Router } from "express";
import { pool } from "@workspace/db";
import { z } from "zod";

const router = Router();

const UpdateMemberSchema = z.object({
  belt_level: z.enum(["white", "blue", "purple", "brown", "black"]),
  membership_type: z.enum(["monthly", "annual", "trial", "vip", "none"]),
  monthly_fee: z.coerce.number().min(0).max(1_000_000),
  status: z.enum(["active", "inactive", "lead", "vip"]),
  join_date: z.string().max(20),
  emergency_contact: z.string().max(120),
  notes: z.string().max(2000),
});

function requireAdmin(req: any, res: any, next: any) {
  if (!req.session?.adminUser) return res.status(401).json({ error: "Unauthorized" });
  next();
}

// ─── CLASSES ──────────────────────────────────────────────────────────────────

router.get("/gym/classes", requireAdmin, async (req, res): Promise<void> => {
  try {
    const { date, status, type } = req.query;
    const parts: string[] = [];
    const params: any[] = [];
    if (date) { params.push(date); parts.push(`DATE(c.scheduled_at AT TIME ZONE 'UTC') = $${params.length}::date`); }
    if (status) { params.push(status); parts.push(`c.status = $${params.length}`); }
    if (type) { params.push(type); parts.push(`c.type = $${params.length}`); }
    const where = parts.length ? "WHERE " + parts.join(" AND ") : "";
    const rows = await pool.query(`
      SELECT c.*,
        COUNT(a.id) FILTER (WHERE a.status = 'present') AS present_count,
        COUNT(a.id) FILTER (WHERE a.status = 'absent') AS absent_count,
        COUNT(a.id) FILTER (WHERE a.status = 'late') AS late_count,
        COUNT(a.id) AS total_marked
      FROM classes c
      LEFT JOIN attendance a ON a.class_id = c.id
      ${where}
      GROUP BY c.id ORDER BY c.scheduled_at DESC LIMIT 200
    `, params);
    res.json(rows.rows);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

router.get("/gym/classes/:id", requireAdmin, async (req, res): Promise<void> => {
  try {
    const classRow = await pool.query("SELECT * FROM classes WHERE id = $1", [req.params.id]);
    if (!classRow.rows[0]) { res.status(404).json({ error: "Not found" }); return; }
    const attendance = await pool.query(`
      SELECT a.*, c.name AS customer_name, c.phone, c.whatsapp, c.belt_level, c.membership_type, c.status AS customer_status
      FROM attendance a LEFT JOIN customers c ON c.id = a.customer_id
      WHERE a.class_id = $1 ORDER BY a.id
    `, [req.params.id]);
    res.json({ ...classRow.rows[0], attendance: attendance.rows });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

router.post("/gym/classes", requireAdmin, async (req, res): Promise<void> => {
  try {
    const { name, type, instructor, scheduled_at, duration_minutes, capacity, location, notes } = req.body;
    if (!name || !scheduled_at) { res.status(400).json({ error: "name and scheduled_at required" }); return; }
    const r = await pool.query(
      `INSERT INTO classes (name,type,instructor,scheduled_at,duration_minutes,capacity,location,notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [name, type || "gi", instructor, scheduled_at, duration_minutes || 60, capacity || 20, location || "Main Mat", notes]
    );
    res.status(201).json(r.rows[0]);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

router.put("/gym/classes/:id", requireAdmin, async (req, res): Promise<void> => {
  try {
    const { name, type, instructor, scheduled_at, duration_minutes, capacity, location, notes, status } = req.body;
    const r = await pool.query(
      `UPDATE classes SET name=$1,type=$2,instructor=$3,scheduled_at=$4,duration_minutes=$5,capacity=$6,location=$7,notes=$8,status=$9
       WHERE id=$10 RETURNING *`,
      [name, type, instructor, scheduled_at, duration_minutes, capacity, location, notes, status || "scheduled", req.params.id]
    );
    res.json(r.rows[0]);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

router.delete("/gym/classes/:id", requireAdmin, async (req, res): Promise<void> => {
  try {
    await pool.query("DELETE FROM classes WHERE id=$1", [req.params.id]);
    res.json({ ok: true });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// ─── ATTENDANCE ───────────────────────────────────────────────────────────────

router.get("/gym/attendance/:classId", requireAdmin, async (req, res): Promise<void> => {
  try {
    const rows = await pool.query(`
      SELECT a.*, cu.name AS customer_name, cu.phone, cu.belt_level, cu.membership_type, cu.status AS customer_status
      FROM attendance a LEFT JOIN customers cu ON cu.id = a.customer_id
      WHERE a.class_id = $1 ORDER BY a.id
    `, [req.params.classId]);
    res.json(rows.rows);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

router.post("/gym/attendance/:classId/mark", requireAdmin, async (req, res): Promise<void> => {
  try {
    const { records } = req.body;
    if (!Array.isArray(records)) { res.status(400).json({ error: "records array required" }); return; }
    const markedBy = (req.session as any)?.adminUser?.name || "admin";
    for (const r of records) {
      if (r.id) {
        await pool.query(
          "UPDATE attendance SET status=$1,notes=$2,marked_by=$3,marked_at=NOW() WHERE id=$4",
          [r.status || "present", r.notes || null, markedBy, r.id]
        );
      } else {
        await pool.query(
          `INSERT INTO attendance (class_id,customer_id,student_name,status,notes,marked_by)
           VALUES ($1,$2,$3,$4,$5,$6)
           ON CONFLICT (class_id,customer_id) DO UPDATE SET status=EXCLUDED.status,notes=EXCLUDED.notes,marked_by=EXCLUDED.marked_by,marked_at=NOW()`,
          [req.params.classId, r.customer_id || null, r.student_name || null, r.status || "present", r.notes || null, markedBy]
        );
      }
    }
    res.json({ ok: true });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

router.post("/gym/attendance/:classId/add-member", requireAdmin, async (req, res): Promise<void> => {
  try {
    const { customer_id, student_name, status } = req.body;
    const markedBy = (req.session as any)?.adminUser?.name || "admin";
    const r = await pool.query(
      `INSERT INTO attendance (class_id,customer_id,student_name,status,marked_by)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (class_id,customer_id) DO UPDATE SET status=EXCLUDED.status,marked_by=EXCLUDED.marked_by,marked_at=NOW()
       RETURNING *`,
      [req.params.classId, customer_id || null, student_name || null, status || "present", markedBy]
    );
    res.json(r.rows[0]);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

router.delete("/gym/attendance/:id", requireAdmin, async (req, res): Promise<void> => {
  try {
    await pool.query("DELETE FROM attendance WHERE id=$1", [req.params.id]);
    res.json({ ok: true });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// Customer attendance history
router.get("/gym/customer-attendance/:customerId", requireAdmin, async (req, res): Promise<void> => {
  try {
    const rows = await pool.query(`
      SELECT a.*, cl.name AS class_name, cl.type AS class_type, cl.scheduled_at, cl.instructor
      FROM attendance a JOIN classes cl ON cl.id = a.class_id
      WHERE a.customer_id = $1 ORDER BY cl.scheduled_at DESC LIMIT 100
    `, [req.params.customerId]);
    res.json(rows.rows);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// ─── REPORTS ─────────────────────────────────────────────────────────────────

router.get("/gym/reports", requireAdmin, async (req, res): Promise<void> => {
  try {
    const [classStats, memberStats, attendanceRate, topAttendees, recentClasses, beltDist, membershipDist] = await Promise.all([
      pool.query(`SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE status='completed') AS completed, COUNT(*) FILTER (WHERE status='scheduled') AS upcoming, COUNT(*) FILTER (WHERE status='cancelled') AS cancelled FROM classes`),
      pool.query(`SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE status='active') AS active, COUNT(*) FILTER (WHERE membership_type='monthly') AS monthly_members, COUNT(*) FILTER (WHERE status='lead') AS leads, COUNT(*) FILTER (WHERE status='vip') AS vip FROM customers`),
      pool.query(`SELECT COALESCE(ROUND(AVG(rate)*100),0) AS avg_rate FROM (SELECT CASE WHEN COUNT(*)>0 THEN COUNT(*) FILTER (WHERE status='present')::float/COUNT(*) ELSE 0 END AS rate FROM attendance GROUP BY class_id) t`),
      pool.query(`SELECT cu.name, cu.belt_level, cu.membership_type, COUNT(a.id) AS sessions, COUNT(a.id) FILTER (WHERE a.status='present') AS present FROM customers cu JOIN attendance a ON a.customer_id=cu.id GROUP BY cu.id,cu.name,cu.belt_level,cu.membership_type ORDER BY present DESC LIMIT 10`),
      pool.query(`SELECT cl.id, cl.name, cl.type, cl.scheduled_at, cl.instructor, COUNT(a.id) FILTER (WHERE a.status='present') AS present_count, cl.capacity FROM classes cl LEFT JOIN attendance a ON a.class_id=cl.id WHERE cl.status='completed' GROUP BY cl.id ORDER BY cl.scheduled_at DESC LIMIT 6`),
      pool.query(`SELECT COALESCE(belt_level,'unranked') AS belt, COUNT(*) AS count FROM customers WHERE status='active' GROUP BY belt_level ORDER BY count DESC`),
      pool.query(`SELECT COALESCE(membership_type,'none') AS membership, COUNT(*) AS count FROM customers GROUP BY membership_type ORDER BY count DESC`),
    ]);
    res.json({
      classes: classStats.rows[0],
      members: memberStats.rows[0],
      attendanceRate: Number(attendanceRate.rows[0]?.avg_rate || 0),
      topAttendees: topAttendees.rows,
      recentClasses: recentClasses.rows,
      beltDistribution: beltDist.rows,
      membershipDistribution: membershipDist.rows,
    });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// Members list with full info
router.get("/gym/members", requireAdmin, async (req, res): Promise<void> => {
  try {
    const { search, status, belt, membership, type } = req.query;
    const parts: string[] = [];
    const params: any[] = [];
    const adminUser = (req as any).session?.adminUser;
    const permissions = Array.isArray(adminUser?.permissions) ? adminUser.permissions : [];
    const canReadAllCustomers = adminUser?.role === "super_admin"
      || permissions.includes("customers:read")
      || permissions.includes("crm:read");
    if (search) { params.push(`%${search}%`); parts.push(`(c.name ILIKE $${params.length} OR c.phone ILIKE $${params.length} OR c.email ILIKE $${params.length})`); }
    if (status) { params.push(status); parts.push(`c.status = $${params.length}`); }
    if (belt) { params.push(belt); parts.push(`c.belt_level = $${params.length}`); }
    if (membership) { params.push(membership); parts.push(`c.membership_type = $${params.length}`); }
    if (type) { params.push(type); parts.push(`c.type = $${params.length}`); }
    if (!canReadAllCustomers) parts.push("c.type = 'player'");
    const where = parts.length ? "WHERE " + parts.join(" AND ") : "";
    const rows = await pool.query(`
      SELECT c.*,
        COUNT(a.id) AS total_sessions,
        COUNT(a.id) FILTER (WHERE a.status='present') AS present_sessions,
        MAX(cl.scheduled_at) AS last_attendance
      FROM customers c
      LEFT JOIN attendance a ON a.customer_id = c.id
      LEFT JOIN classes cl ON cl.id = a.class_id AND a.status = 'present'
      ${where}
      GROUP BY c.id ORDER BY c.created_at DESC LIMIT 200
    `, params);
    res.json(rows.rows);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

router.put("/gym/members/:id", requireAdmin, async (req, res): Promise<void> => {
  const parsed = UpdateMemberSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const memberId = Number.parseInt(typeof req.params.id === "string" ? req.params.id : "", 10);
  if (!Number.isInteger(memberId) || memberId < 1) {
    res.status(400).json({ error: "Invalid member ID" });
    return;
  }
  const adminUser = (req as any).session?.adminUser;
  const permissions = Array.isArray(adminUser?.permissions) ? adminUser.permissions : [];
  const canWriteAllCustomers = adminUser?.role === "super_admin"
    || permissions.includes("customers:write")
    || permissions.includes("crm:write");
  try {
    const result = await pool.query(
      `UPDATE customers
       SET belt_level=$1,membership_type=$2,monthly_fee=$3,status=$4,join_date=$5,
           emergency_contact=$6,notes=$7
       WHERE id=$8 AND ($9::boolean OR type='player') RETURNING *`,
      [
        parsed.data.belt_level,
        parsed.data.membership_type,
        parsed.data.monthly_fee,
        parsed.data.status,
        parsed.data.join_date || null,
        parsed.data.emergency_contact || null,
        parsed.data.notes || null,
        memberId,
        canWriteAllCustomers,
      ],
    );
    if (!result.rows[0]) {
      res.status(404).json({ error: "Member not found" });
      return;
    }
    res.json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
