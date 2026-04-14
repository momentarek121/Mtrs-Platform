import React, { createContext, useContext, useState, useEffect } from "react";

interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  belt_level?: string;
}

interface UserAuthCtx {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, phone: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const Ctx = createContext<UserAuthCtx>({
  user: null, loading: true,
  login: async () => {}, register: async () => {}, logout: async () => {},
});

async function req<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options?.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}

export function UserAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    req<{ user: User }>("/user/me")
      .then(d => setUser(d.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const d = await req<{ user: User }>("/user/login", { method: "POST", body: JSON.stringify({ email, password }) });
    setUser(d.user);
  };

  const register = async (name: string, email: string, phone: string, password: string) => {
    const d = await req<{ user: User }>("/user/register", { method: "POST", body: JSON.stringify({ name, email, phone, password }) });
    setUser(d.user);
  };

  const logout = async () => {
    await req("/user/logout", { method: "POST" }).catch(() => {});
    setUser(null);
  };

  return <Ctx.Provider value={{ user, loading, login, register, logout }}>{children}</Ctx.Provider>;
}

export const useUserAuth = () => useContext(Ctx);
