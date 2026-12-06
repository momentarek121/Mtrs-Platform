import { Router, type IRouter } from "express";
import { db, adminUsersTable, customersTable, pool } from "@workspace/db";
import { and, count, eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { requirePermission } from "../middleware/auth";

const router: IRouter = Router();

const ALL_PERMISSIONS = [
  "customers:read", "customers:write", "customers:delete",
  "players:read", "players:write",
  "coaches:read",
  "athletes:read", "athletes:write", "athletes:publish",
  "coaches:write", "coaches:publish",
  "website:read", "website:write", "website:publish",
  "media:read", "media:write",
  "news:read", "news:write", "news:publish",
  "gym:read", "gym:write",
  "attendance:read", "attendance:write",
  "courses:read", "courses:write", "courses:delete",
  "products:read", "products:write", "products:delete",
  "orders:read", "orders:write",
  "enrollments:read", "enrollments:write",
  "settings:read", "settings:write",
  "users:read", "users:write", "users:delete",
  "control:read",
  "whatsapp:send",
  "crm:read", "crm:write",
];

const ROLE_PERMISSIONS: Record<string, string[]> = {
  super_admin: ALL_PERMISSIONS,
  admin: ALL_PERMISSIONS.filter(p => !p.startsWith("users:") && p !== "control:read"),
  website_manager: ["website:read", "website:write", "website:publish", "media:read", "media:write"],
  store_manager: ["products:read", "products:write", "products:delete", "orders:read", "orders:write", "customers:read", "settings:read"],
  crm_manager: ["customers:read", "customers:write", "customers:delete", "crm:read", "crm:write", "whatsapp:send"],
  athlete_manager: ["athletes:read", "athletes:write", "athletes:publish", "players:read", "players:write", "media:read", "media:write"],
  coach_manager: ["coaches:read", "coaches:write", "coaches:publish", "media:read", "media:write"],
  content_manager: ["news:read", "news:write", "news:publish", "website:read", "website:write", "media:read", "media:write"],
  editor: ["website:read", "website:write", "media:read", "news:read", "news:write"],
  manager: ["customers:read", "customers:write", "players:read", "players:write", "coaches:read", "gym:read", "gym:write", "attendance:read", "attendance:write", "courses:read", "products:read", "orders:read", "enrollments:read", "crm:read", "crm:write", "whatsapp:send"],
  coach: ["players:read", "coaches:read", "gym:read", "attendance:read", "attendance:write", "courses:read", "courses:write", "enrollments:read", "customers:read", "crm:read"],
  staff: ["customers:read", "players:read", "gym:read", "attendance:read", "orders:read", "products:read", "crm:read"],
};

const PermissionSchema = z.array(z.string()).refine(
  permissions => permissions.every(permission => ALL_PERMISSIONS.includes(permission)),
  "Unknown permission",
);

router.get("/admin-users", requirePermission("users:read"), async (_req, res): Promise<void> => {
  const users = await db.select({
    id: adminUsersTable.id,
    name: adminUsersTable.name,
    email: adminUsersTable.email,
    role: adminUsersTable.role,
    permissions: adminUsersTable.permissions,
    isActive: adminUsersTable.isActive,
    lastLoginAt: adminUsersTable.lastLoginAt,
    createdAt: adminUsersTable.createdAt,
  }).from(adminUsersTable).orderBy(adminUsersTable.createdAt);
  res.json(users);
});

router.get("/admin-users/roles", requirePermission("users:read"), (_req, res): void => {
  res.json({ roles: Object.keys(ROLE_PERMISSIONS), permissions: ALL_PERMISSIONS, rolePermissions: ROLE_PERMISSIONS });
});

router.get("/coaches", requirePermission("coaches:read"), async (_req, res): Promise<void> => {
  const coaches = await db.select({
    id: adminUsersTable.id,
    name: adminUsersTable.name,
    email: adminUsersTable.email,
    role: adminUsersTable.role,
    isActive: adminUsersTable.isActive,
    lastLoginAt: adminUsersTable.lastLoginAt,
  }).from(adminUsersTable).where(eq(adminUsersTable.role, "coach")).orderBy(adminUsersTable.name);
  res.json(coaches);
});

router.get("/control-room/summary", requirePermission("control:read"), async (_req, res): Promise<void> => {
  const [users, coaches, players, activePlayers] = await Promise.all([
    db.select({ count: count() }).from(adminUsersTable),
    db.select({ count: count() }).from(adminUsersTable).where(and(eq(adminUsersTable.role, "coach"), eq(adminUsersTable.isActive, true))),
    db.select({ count: count() }).from(customersTable).where(eq(customersTable.type, "player")),
    db.select({ count: count() }).from(customersTable).where(and(eq(customersTable.type, "player"), eq(customersTable.status, "active"))),
  ]);
  const classes = await pool.query(
    "SELECT COUNT(*) FILTER (WHERE status='scheduled') AS upcoming, COUNT(*) AS total FROM classes",
  );
  res.json({
    users: users[0]?.count ?? 0,
    coaches: coaches[0]?.count ?? 0,
    players: players[0]?.count ?? 0,
    activePlayers: activePlayers[0]?.count ?? 0,
    upcomingClasses: Number(classes.rows[0]?.upcoming ?? 0),
    totalClasses: Number(classes.rows[0]?.total ?? 0),
  });
});

router.post("/admin-users", requirePermission("users:write"), async (req, res): Promise<void> => {
  const Schema = z.object({
    name: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(6),
    role: z.enum(["super_admin", "admin", "website_manager", "store_manager", "crm_manager", "athlete_manager", "coach_manager", "content_manager", "editor", "manager", "coach", "staff"]).default("staff"),
    permissions: PermissionSchema.optional(),
    isActive: z.boolean().default(true),
  });
  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { password, permissions, ...rest } = parsed.data;
  const actor = (req as any).session.adminUser;
  if (actor.role !== "super_admin" && (rest.role === "super_admin" || permissions)) {
    res.status(403).json({ error: "Only a system owner can assign system-owner access or custom permissions" });
    return;
  }
  const duplicate = await db.select({ id: adminUsersTable.id }).from(adminUsersTable).where(eq(adminUsersTable.email, rest.email)).limit(1);
  if (duplicate.length) {
    res.status(409).json({ error: "An account with this email already exists" });
    return;
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const actorPermissions = Array.isArray(actor.permissions) ? actor.permissions : [];
  const roleDefaults = ROLE_PERMISSIONS[parsed.data.role] ?? [];
  const perms = permissions
    ?? (actor.role === "super_admin" ? roleDefaults : roleDefaults.filter(permission => actorPermissions.includes(permission)));
  const [user] = await db.insert(adminUsersTable).values({ ...rest, passwordHash, permissions: perms }).returning({
    id: adminUsersTable.id, name: adminUsersTable.name, email: adminUsersTable.email, role: adminUsersTable.role, isActive: adminUsersTable.isActive, createdAt: adminUsersTable.createdAt,
  });
  res.status(201).json(user);
});

router.put("/admin-users/:id", requirePermission("users:write"), async (req, res): Promise<void> => {
  const rawId = typeof req.params.id === "string" ? req.params.id : "";
  const id = Number.parseInt(rawId, 10);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: "Invalid user ID" });
    return;
  }
  const Schema = z.object({
    name: z.string().min(1).optional(),
    email: z.string().email().optional(),
    password: z.string().min(6).optional(),
    role: z.enum(["super_admin", "admin", "website_manager", "store_manager", "crm_manager", "athlete_manager", "coach_manager", "content_manager", "editor", "manager", "coach", "staff"]).optional(),
    permissions: PermissionSchema.optional(),
    isActive: z.boolean().optional(),
  });
  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { password, ...rest } = parsed.data;
  const actor = (req as any).session.adminUser;
  if (actor.role !== "super_admin" && (rest.role === "super_admin" || rest.permissions)) {
    res.status(403).json({ error: "Only a system owner can assign system-owner access or custom permissions" });
    return;
  }
  if (actor.role !== "super_admin") {
    const [target] = await db.select({ role: adminUsersTable.role }).from(adminUsersTable).where(eq(adminUsersTable.id, id)).limit(1);
    if (target?.role === "super_admin") {
      res.status(403).json({ error: "Only a system owner can modify another system-owner account" });
      return;
    }
  }
  if (actor.id === id && (rest.role && rest.role !== actor.role || rest.isActive === false)) {
    res.status(400).json({ error: "You cannot change your own role or deactivate your own account" });
    return;
  }
  if (actor.role === "super_admin" && (rest.role && rest.role !== "super_admin" || rest.isActive === false)) {
    const [target] = await db.select({ role: adminUsersTable.role, isActive: adminUsersTable.isActive }).from(adminUsersTable).where(eq(adminUsersTable.id, id)).limit(1);
    if (target?.role === "super_admin" && target.isActive) {
      const [owners] = await db.select({ count: count() }).from(adminUsersTable).where(and(eq(adminUsersTable.role, "super_admin"), eq(adminUsersTable.isActive, true)));
      if (owners.count <= 1) {
        res.status(400).json({ error: "The last system owner cannot be removed or deactivated" });
        return;
      }
    }
  }
  const updateData: any = { ...rest };
  if (password) updateData.passwordHash = await bcrypt.hash(password, 12);
  if (rest.role && !rest.permissions) {
    const roleDefaults = ROLE_PERMISSIONS[rest.role] ?? [];
    const actorPermissions = Array.isArray(actor.permissions) ? actor.permissions : [];
    updateData.permissions = actor.role === "super_admin"
      ? roleDefaults
      : roleDefaults.filter(permission => actorPermissions.includes(permission));
  }
  
  const [user] = await db.update(adminUsersTable).set(updateData).where(eq(adminUsersTable.id, id)).returning({
    id: adminUsersTable.id, name: adminUsersTable.name, email: adminUsersTable.email, role: adminUsersTable.role, isActive: adminUsersTable.isActive,
  });
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(user);
});

router.delete("/admin-users/:id", requirePermission("users:delete"), async (req, res): Promise<void> => {
  const rawId = typeof req.params.id === "string" ? req.params.id : "";
  const id = Number.parseInt(rawId, 10);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: "Invalid user ID" });
    return;
  }
  if ((req as any).session.adminUser.id === id) {
    res.status(400).json({ error: "You cannot delete your own account" });
    return;
  }
  const actor = (req as any).session.adminUser;
  const [target] = await db.select({ role: adminUsersTable.role }).from(adminUsersTable).where(eq(adminUsersTable.id, id)).limit(1);
  if (target?.role === "super_admin" && actor.role !== "super_admin") {
    res.status(403).json({ error: "Only a system owner can delete another system-owner account" });
    return;
  }
  if (target?.role === "super_admin") {
    const [owners] = await db.select({ count: count() }).from(adminUsersTable).where(and(eq(adminUsersTable.role, "super_admin"), eq(adminUsersTable.isActive, true)));
    if (owners.count <= 1) {
      res.status(400).json({ error: "The last system owner cannot be deleted" });
      return;
    }
  }
  await db.delete(adminUsersTable).where(eq(adminUsersTable.id, id));
  res.json({ ok: true });
});

export default router;
