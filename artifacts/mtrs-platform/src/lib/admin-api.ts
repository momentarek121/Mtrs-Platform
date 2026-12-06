const API_BASE = "/api";

export interface CmsPageSection {
  id: string;
  type: "hero" | "story" | "programs" | "image" | "text" | "cta";
  enabled: boolean;
  heading: { ar: string; en: string };
  body: { ar: string; en: string };
  imageUrl: string;
  buttonLabel: { ar: string; en: string };
  buttonUrl: string;
  backgroundColor: string;
}

export interface CmsPageContent {
  title: { ar: string; en: string };
  sections: CmsPageSection[];
}

export interface CmsPageSummary {
  id: number;
  slug: string;
  title: { ar: string; en: string };
  publishedAt: string | null;
  updatedAt: string;
  isPublished: boolean;
}

export interface CmsPage {
  id: number;
  slug: string;
  draftContent: CmsPageContent;
  publishedContent: CmsPageContent | null;
  publishedAt: string | null;
}

export interface LocalizedCopy {
  ar: string;
  en: string;
}

export interface AthleteProfileContent {
  displayName: string;
  program: LocalizedCopy;
  headline: LocalizedCopy;
  biography: LocalizedCopy;
  imageUrl: string;
  achievements: LocalizedCopy[];
  socialLinks?: {
    instagram?: string;
    facebook?: string;
    tiktok?: string;
    youtube?: string;
  };
  development?: {
    technical: number;
    competition: number;
    discipline: number;
    attendance: number;
  };
  stats?: {
    wins: number;
    losses: number;
    draws: number;
    medals: number;
  };
}

export interface CoachProfileContent {
  displayName: string;
  title: LocalizedCopy;
  biography: LocalizedCopy;
  imageUrl: string;
  specialties: LocalizedCopy[];
}

export interface NewsArticleContent {
  title: LocalizedCopy;
  excerpt: LocalizedCopy;
  body: LocalizedCopy;
  coverImageUrl: string;
  category: LocalizedCopy;
  author: LocalizedCopy;
}

export interface AdminContentRecord<T> {
  id: number;
  slug: string;
  draftContent: T;
  publishedContent: T | null;
  isPublished?: boolean;
  status?: "draft" | "published" | "archived";
  publishedAt: string | null;
  updatedAt: string;
  publicConsent?: boolean;
  guardianConsent?: boolean;
  customerId?: number | null;
  adminUserId?: number | null;
  displayOrder?: number;
}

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
  if (res.status === 204) return undefined as T;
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
    activities: (id: number, data: { type: "call" | "email" | "whatsapp" | "meeting" | "note" | "follow_up"; content: string }) =>
      request(`/customers/${id}/activities`, { method: "POST", body: JSON.stringify(data) }),
    assignees: () => request<Array<{ id: number; name: string }>>("/crm/assignees"),
  },
  adminUsers: {
    list: () => request<any[]>("/admin-users"),
    roles: () => request<any>("/admin-users/roles"),
    create: (data: any) => request("/admin-users", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: any) => request(`/admin-users/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => request(`/admin-users/${id}`, { method: "DELETE" }),
  },
  coaches: {
    list: () => request<any[]>("/coaches"),
  },
  controlRoom: {
    summary: () => request<{
      users: number;
      coaches: number;
      players: number;
      activePlayers: number;
      upcomingClasses: number;
      totalClasses: number;
    }>("/control-room/summary"),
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
  pages: {
    list: () => request<CmsPageSummary[]>("/pages"),
    get: (id: number) => request<CmsPage>(`/pages/${id}`),
    create: (data: { slug: string; content: CmsPageContent }) =>
      request<CmsPage>("/pages", { method: "POST", body: JSON.stringify(data) }),
    saveDraft: (id: number, content: CmsPageContent) =>
      request<CmsPage>(`/pages/${id}/draft`, { method: "PUT", body: JSON.stringify({ content }) }),
    publish: (id: number) => request<CmsPage>(`/pages/${id}/publish`, { method: "POST" }),
    preview: (id: number) => request<{ id: number; slug: string; content: CmsPageContent; publishedAt: string | null }>(`/pages/${id}/preview`),
    revisions: (id: number) => request<Array<{ id: number; version: number; action: string; createdAt: string }>>(`/pages/${id}/revisions`),
    restore: (id: number, revisionId: number) =>
      request<CmsPage>(`/pages/${id}/revisions/${revisionId}/restore`, { method: "POST" }),
  },
  content: {
    athletes: {
      list: () => request<AdminContentRecord<AthleteProfileContent>[]>("/content/athletes"),
      create: (data: {
        slug: string; content: AthleteProfileContent; customerId: number | null;
        publicConsent: boolean; guardianConsent: boolean; displayOrder: number;
      }) => request<AdminContentRecord<AthleteProfileContent>>("/content/athletes", { method: "POST", body: JSON.stringify(data) }),
      update: (id: number, data: {
        slug: string; content: AthleteProfileContent; customerId: number | null;
        publicConsent: boolean; guardianConsent: boolean; displayOrder: number;
      }) => request<AdminContentRecord<AthleteProfileContent>>(`/content/athletes/${id}`, { method: "PUT", body: JSON.stringify(data) }),
      publish: (id: number) => request<AdminContentRecord<AthleteProfileContent>>(`/content/athletes/${id}/publish`, { method: "POST" }),
      unpublish: (id: number) => request<AdminContentRecord<AthleteProfileContent>>(`/content/athletes/${id}/unpublish`, { method: "POST" }),
      delete: (id: number) => request<void>(`/content/athletes/${id}`, { method: "DELETE" }),
    },
    coaches: {
      list: () => request<AdminContentRecord<CoachProfileContent>[]>("/content/coaches"),
      create: (data: { slug: string; content: CoachProfileContent; adminUserId: number | null; displayOrder: number }) =>
        request<AdminContentRecord<CoachProfileContent>>("/content/coaches", { method: "POST", body: JSON.stringify(data) }),
      update: (id: number, data: { slug: string; content: CoachProfileContent; adminUserId: number | null; displayOrder: number }) =>
        request<AdminContentRecord<CoachProfileContent>>(`/content/coaches/${id}`, { method: "PUT", body: JSON.stringify(data) }),
      publish: (id: number) => request<AdminContentRecord<CoachProfileContent>>(`/content/coaches/${id}/publish`, { method: "POST" }),
      unpublish: (id: number) => request<AdminContentRecord<CoachProfileContent>>(`/content/coaches/${id}/unpublish`, { method: "POST" }),
      delete: (id: number) => request<void>(`/content/coaches/${id}`, { method: "DELETE" }),
    },
    news: {
      list: () => request<AdminContentRecord<NewsArticleContent>[]>("/content/news"),
      create: (data: { slug: string; content: NewsArticleContent }) =>
        request<AdminContentRecord<NewsArticleContent>>("/content/news", { method: "POST", body: JSON.stringify(data) }),
      update: (id: number, data: { slug: string; content: NewsArticleContent }) =>
        request<AdminContentRecord<NewsArticleContent>>(`/content/news/${id}`, { method: "PUT", body: JSON.stringify(data) }),
      publish: (id: number) => request<AdminContentRecord<NewsArticleContent>>(`/content/news/${id}/publish`, { method: "POST" }),
      unpublish: (id: number) => request<AdminContentRecord<NewsArticleContent>>(`/content/news/${id}/unpublish`, { method: "POST" }),
    },
  },
  publicContent: {
    athletes: () => request<Array<{ slug: string; content: AthleteProfileContent }>>("/public/athletes"),
    athlete: (slug: string) => request<{ slug: string; content: AthleteProfileContent }>(`/public/athletes/${encodeURIComponent(slug)}`),
    coaches: () => request<Array<{ slug: string; content: CoachProfileContent }>>("/public/coaches"),
    news: (page = 1) => request<Array<{ slug: string; content: NewsArticleContent; publishedAt: string | null }>>(`/public/news?page=${page}`),
    article: (slug: string) => request<{ slug: string; content: NewsArticleContent; publishedAt: string | null }>(`/public/news/${encodeURIComponent(slug)}`),
  },
  media: {
    list: (params: { search?: string; category?: string } = {}) => {
      const query = new URLSearchParams(params).toString();
      return request<Array<{
        id: number; filename: string; originalName: string; url: string; mimeType: string | null;
        size: number | null; altText: string | null; category: string; tags: string[];
        uploadedBy: string | null; createdAt: string; usageCount: number;
      }>>(`/media${query ? `?${query}` : ""}`);
    },
    update: (id: number, data: { altText?: string | null; category?: string; tags?: string[] }) =>
      request(`/media/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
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
      const signed = await request<{ filename: string; signedUploadUrl: string; url: string }>("/upload", {
        method: "POST",
        body: JSON.stringify({
          originalName: file.name,
          mimeType: file.type,
          size: file.size,
        }),
      });

      const uploadResponse = await fetch(signed.signedUploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!uploadResponse.ok) {
        throw new Error(`File upload failed (HTTP ${uploadResponse.status})`);
      }

      return request("/upload/complete", {
        method: "POST",
        body: JSON.stringify({
          filename: signed.filename,
          originalName: file.name,
          mimeType: file.type,
          size: file.size,
        }),
      });
    },
    list: () => request<any[]>("/uploads"),
  },
};
