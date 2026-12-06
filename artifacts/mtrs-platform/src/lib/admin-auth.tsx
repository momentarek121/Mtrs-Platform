import React, { createContext, useContext, useEffect, useState } from "react";
import { adminApi } from "./admin-api";

interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
  permissions: string[];
}

interface AdminAuthContextType {
  user: AdminUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
  isSuper: boolean;
}

const AdminAuthContext = createContext<AdminAuthContextType | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.auth.me()
      .then((u: any) => setUser(u))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const u: any = await adminApi.auth.login(email, password);
    setUser(u);
  };

  const logout = async () => {
    await adminApi.auth.logout();
    setUser(null);
  };

  const hasPermission = (permission: string) => {
    if (!user) return false;
    if (user.role === "super_admin") return true;
    const permissions = user.permissions ?? [];
    if (permissions.includes(permission)) return true;
    if (permission.startsWith("customers:")) return permissions.includes(`crm:${permission.split(":")[1]}`);
    if (permission.startsWith("crm:")) return permissions.includes(`customers:${permission.split(":")[1]}`);
    return false;
  };

  return (
    <AdminAuthContext.Provider value={{ user, loading, login, logout, hasPermission, isSuper: user?.role === "super_admin" }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return ctx;
}
