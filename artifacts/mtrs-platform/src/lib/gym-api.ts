const BASE = "/api";

async function req<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options?.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || res.statusText);
  }
  return res.json();
}

export const gymApi = {
  classes: {
    list: (params?: { date?: string; status?: string; type?: string }) => {
      const qs = new URLSearchParams(Object.entries(params || {}).filter(([, v]) => v) as any).toString();
      return req<any[]>(`/gym/classes${qs ? "?" + qs : ""}`);
    },
    get: (id: number) => req<any>(`/gym/classes/${id}`),
    create: (data: any) => req<any>("/gym/classes", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: any) => req<any>(`/gym/classes/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => req<any>(`/gym/classes/${id}`, { method: "DELETE" }),
  },
  attendance: {
    get: (classId: number) => req<any[]>(`/gym/attendance/${classId}`),
    mark: (classId: number, records: any[]) =>
      req<any>(`/gym/attendance/${classId}/mark`, { method: "POST", body: JSON.stringify({ records }) }),
    addMember: (classId: number, data: any) =>
      req<any>(`/gym/attendance/${classId}/add-member`, { method: "POST", body: JSON.stringify(data) }),
    remove: (id: number) => req<any>(`/gym/attendance/${id}`, { method: "DELETE" }),
    customerHistory: (customerId: number) => req<any[]>(`/gym/customer-attendance/${customerId}`),
  },
  reports: () => req<any>("/gym/reports"),
  members: (params?: any) => {
    const qs = new URLSearchParams(Object.entries(params || {}).filter(([, v]) => v) as any).toString();
    return req<any[]>(`/gym/members${qs ? "?" + qs : ""}`);
  },
  updateMember: (id: number, data: any) =>
    req<any>(`/gym/members/${id}`, { method: "PUT", body: JSON.stringify(data) }),
};
