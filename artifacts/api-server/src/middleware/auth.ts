import type { Request, Response, NextFunction } from "express";
import { db, adminUsersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export function regenerateSession(req: Request): Promise<void> {
  return new Promise((resolve, reject) => {
    (req as any).session.regenerate((error: Error | null) => {
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });
}

export async function refreshAdminSession(req: Request, res: Response): Promise<boolean> {
  const sessionUser = (req as any).session?.adminUser;
  if (!sessionUser) return false;

  const [user] = await db.select({
    id: adminUsersTable.id,
    name: adminUsersTable.name,
    email: adminUsersTable.email,
    role: adminUsersTable.role,
    permissions: adminUsersTable.permissions,
    isActive: adminUsersTable.isActive,
  }).from(adminUsersTable).where(eq(adminUsersTable.id, sessionUser.id)).limit(1);

  if (!user || !user.isActive) {
    (req as any).session.adminUser = null;
    res.status(401).json({ error: "Admin account is unavailable" });
    return false;
  }

  (req as any).session.adminUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    permissions: user.permissions ?? [],
  };
  return true;
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const user = (req as any).session?.adminUser;
  if (!user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = (req as any).session?.adminUser;
    if (!user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    if (roles.length && !roles.includes(user.role)) {
      res.status(403).json({ error: "Forbidden: insufficient permissions" });
      return;
    }
    next();
  };
}

export function requirePermission(permission: string) {
  return requireAnyPermission(permission);
}

export function requireAnyPermission(...requiredPermissions: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = (req as any).session?.adminUser;
    if (!user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const userPermissions = Array.isArray(user.permissions) ? user.permissions : [];
    const hasPermission = user.role === "super_admin" || requiredPermissions.some(permission =>
      userPermissions.includes(permission)
      || (permission.startsWith("customers:") && userPermissions.includes(`crm:${permission.split(":")[1]}`))
      || (permission.startsWith("crm:") && userPermissions.includes(`customers:${permission.split(":")[1]}`)),
    );

    if (!hasPermission) {
      res.status(403).json({ error: "Forbidden: insufficient permissions" });
      return;
    }
    next();
  };
}
