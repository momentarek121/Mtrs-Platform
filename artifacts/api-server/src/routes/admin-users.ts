import { Router, type IRouter } from "express";
import { db, adminUsersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";

const router: IRouter = Router();

const ALL_PERMISSIONS = [
  "customers:read", "customers:write", "customers:delete",
  "courses:read", "courses:write", "courses:delete",
  "products:read", "products:write", "products:delete",
  "orders:read", "orders:write",
  "enrollments:read", "enrollments:write",
  "settings:read", "settings:write",
  "users:read", "users:write", "users:delete",
  "whatsapp:send",
  "crm:read", "crm:write",
];

const ROLE_PERMISSIONS: Record<string, string[]> = {
  super_admin: ALL_PERMISSIONS,
  admin: ALL_PERMISSIONS.filter(p => !p.startsWith("users:")),
  manager: ["customers:read", "customers:write", "courses:read", "products:read", "orders:read", "enrollments:read", "crm:read", "crm:write", "whatsapp:send"],
  coach: ["courses:read", "courses:write", "enrollments:read", "customers:read", "crm:read"],
  staff: ["customers:read", "orders:read", "products:read", "crm:read"],
};

router.get("/admin-users", async (req, res): Promise<void> => {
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

router.get("/admin-users/roles", (req, res): void => {
  res.json({ roles: Object.keys(ROLE_PERMISSIONS), permissions: ALL_PERMISSIONS, rolePermissions: ROLE_PERMISSIONS });
});

router.post("/admin-users", async (req, res): Promise<void> => {
  const Schema = z.object({
    name: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(6),
    role: z.enum(["super_admin", "admin", "manager", "coach", "staff"]).default("staff"),
    permissions: z.array(z.string()).optional(),
    isActive: z.boolean().default(true),
  });
  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { password, permissions, ...rest } = parsed.data;
  const passwordHash = await bcrypt.hash(password, 12);
  const perms = permissions ?? ROLE_PERMISSIONS[parsed.data.role] ?? [];
  const [user] = await db.insert(adminUsersTable).values({ ...rest, passwordHash, permissions: perms }).returning({
    id: adminUsersTable.id, name: adminUsersTable.name, email: adminUsersTable.email, role: adminUsersTable.role, isActive: adminUsersTable.isActive, createdAt: adminUsersTable.createdAt,
  });
  res.status(201).json(user);
});

router.put("/admin-users/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  const Schema = z.object({
    name: z.string().min(1).optional(),
    email: z.string().email().optional(),
    password: z.string().min(6).optional(),
    role: z.enum(["super_admin", "admin", "manager", "coach", "staff"]).optional(),
    permissions: z.array(z.string()).optional(),
    isActive: z.boolean().optional(),
  });
  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { password, ...rest } = parsed.data;
  const updateData: any = { ...rest };
  if (password) updateData.passwordHash = await bcrypt.hash(password, 12);
  if (rest.role && !rest.permissions) updateData.permissions = ROLE_PERMISSIONS[rest.role] ?? [];
  
  const [user] = await db.update(adminUsersTable).set(updateData).where(eq(adminUsersTable.id, id)).returning({
    id: adminUsersTable.id, name: adminUsersTable.name, email: adminUsersTable.email, role: adminUsersTable.role, isActive: adminUsersTable.isActive,
  });
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(user);
});

router.delete("/admin-users/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  await db.delete(adminUsersTable).where(eq(adminUsersTable.id, id));
  res.json({ ok: true });
});

export default router;
