const API_BASE = "/api";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export const adminApi = {
  auth: {
    login: (email: string, password: string) =>
      request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
    logout: () => request("/auth/logout", { method: "POST" }),
    me: () => request("/auth/me"),
  },
  customers: {
    list: (params: Record<string, string | number> = {}) => {
      const qs = new URLSearchParams(params as Record<string, string>).toString();
      return request<{ customers: any[]; total: number }>(`/customers${qs ? `?${qs}` : ""}`);
    },
    get: (id: number) => request<any>(`/customers/${id}`),
    create: (data: any) => request("/customers", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: any) => request(`/customers/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => request(`/customers/${id}`, { method: "DELETE" }),
    addNote: (id: number, data: any) => request(`/customers/${id}/notes`, { method: "POST", body: JSON.stringify(data) }),
    deleteNote: (customerId: number, noteId: number) => request(`/customers/${customerId}/notes/${noteId}`, { method: "DELETE" }),
    stats: () => request<any>("/customers/stats/summary"),
  },
  adminUsers: {
    list: () => request<any[]>("/admin-users"),
    roles: () => request<any>("/admin-users/roles"),
    create: (data: any) => request("/admin-users", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: any) => request(`/admin-users/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => request(`/admin-users/${id}`, { method: "DELETE" }),
  },
  settings: {
    get: (group?: string) => {
      const qs = group ? `?group=${group}` : "";
      return request<Record<string, { value: string | null; type: string; label: string; group: string }>>(`/site-settings${qs}`);
    },
    getPublic: () => request<Record<string, string | null>>("/site-settings/public"),
    update: (data: Record<string, string | null>) =>
      request("/site-settings", { method: "PUT", body: JSON.stringify(data) }),
    groups: () => request<any>("/site-settings/groups"),
  },
  whatsapp: {
    send: (data: { phone: string; message: string; customerId?: number }) =>
      request("/whatsapp/send", { method: "POST", body: JSON.stringify(data) }),
    sendBulk: (data: { customerIds: number[]; message: string }) =>
      request("/whatsapp/send-bulk", { method: "POST", body: JSON.stringify(data) }),
    testConfig: () => request<{ configured: boolean; provider: string }>("/whatsapp/test-config"),
  },
  upload: {
    single: async (file: File): Promise<{ url: string; id: number; originalName: string }> => {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`${API_BASE}/upload`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Upload failed");
      }
      return res.json();
    },
    list: () => request<any[]>("/uploads"),
  },
};
