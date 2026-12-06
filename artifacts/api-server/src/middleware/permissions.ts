import type { Request, Response, NextFunction } from "express";
import { refreshAdminSession, requireAnyPermission, requireAuth, requirePermission } from "./auth";

const publicPaths = new Set([
  "/health/store",
  "/healthz",
  "/auth/login",
  "/auth/logout",
  "/auth/me",
  "/leads",
  "/user/register",
  "/user/login",
  "/user/me",
  "/user/logout",
  "/user/athlete-profile",
  "/store/checkout/quote",
  "/store/orders",
  "/store/coupons/validate",
  "/store/payments/webhook",
]);

function permissionForRequest(req: Request): string | string[] | null | undefined {
  const { method, path } = req;
  const isRead = method === "GET";

  if (path.startsWith("/content/")) {
    if (path.startsWith("/content/athletes")) {
      if (path.endsWith("/publish") || path.endsWith("/unpublish")) return "athletes:publish";
      return isRead ? "athletes:read" : "athletes:write";
    }
    if (path.startsWith("/content/coaches")) {
      if (path.endsWith("/publish") || path.endsWith("/unpublish")) return "coaches:publish";
      return isRead ? "coaches:read" : "coaches:write";
    }
    if (path.startsWith("/content/news")) {
      if (path.endsWith("/publish") || path.endsWith("/unpublish")) return "news:publish";
      return isRead ? "news:read" : "news:write";
    }
  }
  if (path.startsWith("/public/")) return null;
  if (path.startsWith("/pages/public/")) return null;
  if (path.startsWith("/pages/")) {
    if (path.endsWith("/publish")) return "website:publish";
    return isRead ? "website:read" : "website:write";
  }
  if (path === "/media" || path.startsWith("/media/")) {
    return isRead ? "media:read" : "media:write";
  }
  if (path === "/crm" || path.startsWith("/crm/")) {
    return isRead ? "crm:read" : "crm:write";
  }
  if (path === "/coaches") return "coaches:read";
  if (path === "/control-room/summary") return "control:read";
  if (path === "/admin-users/roles") return "users:read";
  if (path === "/admin-users" || path.startsWith("/admin-users/")) {
    if (isRead) return path === "/coaches" ? "coaches:read" : "users:read";
    if (method === "DELETE") return "users:delete";
    return "users:write";
  }
  if (path === "/customers/stats/summary" || path === "/customers" || path.startsWith("/customers/")) {
    if (isRead) return req.query.type === "player" ? "players:read" : "customers:read";
    if (req.body?.type === "player" && method !== "DELETE") return "players:write";
    if (method === "DELETE") return "customers:delete";
    return "customers:write";
  }
  if (path.startsWith("/gym/")) {
    if (path === "/gym/members") return isRead ? "players:read" : "players:write";
    if (path.startsWith("/gym/members/") && method === "PUT") return "players:write";
    if (path.includes("/attendance/") && !isRead) return "attendance:write";
    if (path.includes("/attendance/") || path.startsWith("/gym/customer-attendance/")) return "attendance:read";
    return isRead ? "gym:read" : "gym:write";
  }
  if (path === "/courses" || path.startsWith("/courses/")) {
    if (method === "POST" && path.endsWith("/messages") && (req as any).session?.user) return null;
    if (isRead && !(req as any).session?.adminUser) return null;
    if (isRead) return "courses:read";
    if (method === "DELETE") return "courses:delete";
    return "courses:write";
  }
  if (path === "/categories" || path.startsWith("/categories/")) {
    if (isRead) return null;
    if (method === "DELETE") return "courses:delete";
    return "courses:write";
  }
  if (path === "/products" || path.startsWith("/products/")) {
    if (isRead) return (req as any).session?.adminUser ? "products:read" : null;
    if (method === "DELETE") return "products:delete";
    return "products:write";
  }
  if (path === "/enrollments" || path.startsWith("/enrollments/")) {
    if (method === "POST") return null;
    return isRead ? "enrollments:read" : "enrollments:write";
  }
  if (path === "/orders" || path.startsWith("/orders/")) {
    if (method === "POST") return null;
    return isRead ? "orders:read" : "orders:write";
  }
  if (path.startsWith("/store/admin/orders")) return isRead ? "orders:read" : "orders:write";
  if (path.startsWith("/store/admin/")) return isRead ? "settings:read" : "settings:write";
  if (path === "/store/settings/payment") return "settings:read";
  if (path === "/site-settings/public") return null;
  if (path === "/site-settings" || path.startsWith("/site-settings/")) {
    return method === "PUT" ? "settings:write" : "settings:read";
  }
  if (path === "/whatsapp/test-config") return "whatsapp:send";
  if (path.startsWith("/whatsapp/")) return "whatsapp:send";
  if (path === "/upload" || path.startsWith("/upload/")) return ["settings:write", "media:write"];
  if (path === "/uploads") return ["settings:write", "media:read"];
  if (path === "/stats/dashboard") return "crm:read";
  return undefined;
}

export async function requireApiPermission(req: Request, res: Response, next: NextFunction): Promise<void> {
  if (
    publicPaths.has(req.path)
    || req.path.startsWith("/public/athletes")
    || req.path.startsWith("/public/coaches")
    || req.path.startsWith("/public/news")
  ) {
    next();
    return;
  }
  if ((req as any).session?.adminUser) {
    try {
      if (!await refreshAdminSession(req, res)) return;
    } catch (error) {
      next(error);
      return;
    }
  }
  const permission = permissionForRequest(req);
  if (permission === null) {
    next();
    return;
  }
  if (permission === undefined) {
    requireAuth(req, res, next);
    return;
  }
  if (permission === "players:write") {
    requireAnyPermission("players:write", "customers:write")(req, res, next);
    return;
  }
  if (Array.isArray(permission)) {
    requireAnyPermission(...permission)(req, res, next);
    return;
  }
  requirePermission(permission)(req, res, next);
}
