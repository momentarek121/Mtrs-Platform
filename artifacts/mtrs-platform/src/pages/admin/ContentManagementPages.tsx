import { useCallback, useEffect, useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { adminApi, type AdminContentRecord, type AthleteProfileContent, type CoachProfileContent, type NewsArticleContent } from "@/lib/admin-api";
import { useAdminAuth } from "@/lib/admin-auth";
import { Loader2, Newspaper, Plus, Save, Send, Trash2, UserRound, X } from "lucide-react";
import { toast } from "sonner";

const fieldClass = "mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#e7000b] focus:outline-none focus:ring-2 focus:ring-red-100";

type ProfileKind = "athletes" | "coaches";
type ProfileForm = {
  id: number | null;
  slug: string;
  name: string;
  programAr: string;
  programEn: string;
  headlineAr: string;
  headlineEn: string;
  titleAr: string;
  titleEn: string;
  biographyAr: string;
  biographyEn: string;
  imageUrl: string;
  achievementsAr: string;
  achievementsEn: string;
  specialtiesAr: string;
  specialtiesEn: string;
  customerId: string;
  publicConsent: boolean;
  guardianConsent: boolean;
  displayOrder: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  youtube: string;
  technical: string;
  competition: string;
  discipline: string;
  attendance: string;
  wins: string;
  losses: string;
  draws: string;
  medals: string;
};

function emptyProfileForm(kind: ProfileKind): ProfileForm {
  return {
    id: null, slug: "", name: "", programAr: "", programEn: "", headlineAr: "", headlineEn: "",
    titleAr: kind === "coaches" ? "مدرب" : "", titleEn: kind === "coaches" ? "Coach" : "",
    biographyAr: "", biographyEn: "", imageUrl: "", achievementsAr: "", achievementsEn: "",
    specialtiesAr: "", specialtiesEn: "", customerId: "", publicConsent: false,
    guardianConsent: false, displayOrder: "0",
    instagram: "", facebook: "", tiktok: "", youtube: "",
    technical: "50", competition: "50", discipline: "50", attendance: "50",
    wins: "0", losses: "0", draws: "0", medals: "0",
  };
}

function lines(value: string): string[] {
  return value.split("\n").map((item) => item.trim()).filter(Boolean).slice(0, 12);
}

function localizedLines(ar: string, en: string) {
  const arLines = lines(ar);
  const enLines = lines(en);
  return Array.from({ length: Math.max(arLines.length, enLines.length) }, (_, index) => ({
    ar: arLines[index] ?? "",
    en: enLines[index] ?? "",
  }));
}

function profileFromRecord(kind: ProfileKind, record: AdminContentRecord<AthleteProfileContent | CoachProfileContent>): ProfileForm {
  if (kind === "athletes") {
    const content = record.draftContent as AthleteProfileContent;
    return {
      ...emptyProfileForm(kind),
      id: record.id,
      slug: record.slug,
      name: content.displayName,
      programAr: content.program.ar,
      programEn: content.program.en,
      headlineAr: content.headline.ar,
      headlineEn: content.headline.en,
      biographyAr: content.biography.ar,
      biographyEn: content.biography.en,
      imageUrl: content.imageUrl,
      achievementsAr: content.achievements.map((item) => item.ar).filter(Boolean).join("\n"),
      achievementsEn: content.achievements.map((item) => item.en).filter(Boolean).join("\n"),
      customerId: String(record.customerId ?? ""),
      publicConsent: record.publicConsent ?? false,
      guardianConsent: record.guardianConsent ?? false,
      displayOrder: String(record.displayOrder ?? 0),
      instagram: content.socialLinks?.instagram ?? "",
      facebook: content.socialLinks?.facebook ?? "",
      tiktok: content.socialLinks?.tiktok ?? "",
      youtube: content.socialLinks?.youtube ?? "",
      technical: String(content.development?.technical ?? 50),
      competition: String(content.development?.competition ?? 50),
      discipline: String(content.development?.discipline ?? 50),
      attendance: String(content.development?.attendance ?? 50),
      wins: String(content.stats?.wins ?? 0),
      losses: String(content.stats?.losses ?? 0),
      draws: String(content.stats?.draws ?? 0),
      medals: String(content.stats?.medals ?? 0),
    };
  }
  const content = record.draftContent as CoachProfileContent;
  return {
    ...emptyProfileForm(kind),
    id: record.id,
    slug: record.slug,
    name: content.displayName,
    titleAr: content.title.ar,
    titleEn: content.title.en,
    biographyAr: content.biography.ar,
    biographyEn: content.biography.en,
    imageUrl: content.imageUrl,
    specialtiesAr: content.specialties.map((item) => item.ar).filter(Boolean).join("\n"),
    specialtiesEn: content.specialties.map((item) => item.en).filter(Boolean).join("\n"),
    displayOrder: String(record.displayOrder ?? 0),
  };
}

function profileContent(kind: "athletes", form: ProfileForm): AthleteProfileContent;
function profileContent(kind: "coaches", form: ProfileForm): CoachProfileContent;
function profileContent(kind: ProfileKind, form: ProfileForm): AthleteProfileContent | CoachProfileContent {
  if (kind === "athletes") {
    return {
      displayName: form.name.trim(),
      program: { ar: form.programAr.trim(), en: form.programEn.trim() },
      headline: { ar: form.headlineAr.trim(), en: form.headlineEn.trim() },
      biography: { ar: form.biographyAr.trim(), en: form.biographyEn.trim() },
      imageUrl: form.imageUrl.trim(),
      achievements: localizedLines(form.achievementsAr, form.achievementsEn),
      socialLinks: {
        instagram: form.instagram.trim(),
        facebook: form.facebook.trim(),
        tiktok: form.tiktok.trim(),
        youtube: form.youtube.trim(),
      },
      development: {
        technical: Number(form.technical) || 0,
        competition: Number(form.competition) || 0,
        discipline: Number(form.discipline) || 0,
        attendance: Number(form.attendance) || 0,
      },
      stats: {
        wins: Number(form.wins) || 0,
        losses: Number(form.losses) || 0,
        draws: Number(form.draws) || 0,
        medals: Number(form.medals) || 0,
      },
    };
  }
  return {
    displayName: form.name.trim(),
    title: { ar: form.titleAr.trim(), en: form.titleEn.trim() },
    biography: { ar: form.biographyAr.trim(), en: form.biographyEn.trim() },
    imageUrl: form.imageUrl.trim(),
    specialties: localizedLines(form.specialtiesAr, form.specialtiesEn),
  };
}

export function ProfileManagementPage({ kind }: { kind: ProfileKind }) {
  const { hasPermission } = useAdminAuth();
  const canWrite = hasPermission(kind === "athletes" ? "athletes:write" : "coaches:write");
  const canPublish = hasPermission(kind === "athletes" ? "athletes:publish" : "coaches:publish");
  const [records, setRecords] = useState<Array<AdminContentRecord<AthleteProfileContent | CoachProfileContent>>>([]);
  const [players, setPlayers] = useState<Array<{ id: number; name: string }>>([]);
  const [form, setForm] = useState<ProfileForm>(() => emptyProfileForm(kind));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = kind === "athletes" ? await adminApi.content.athletes.list() : await adminApi.content.coaches.list();
      setRecords(result);
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : "Could not load profiles";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [kind]);

  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    if (kind !== "athletes") return;
    let active = true;
    adminApi.customers.list({ type: "player", limit: 200 })
      .then((result) => { if (active) setPlayers(result.customers.map(({ id, name }) => ({ id, name }))); })
      .catch((loadError: unknown) => {
        if (active) toast.error(loadError instanceof Error ? loadError.message : "Could not load player records");
      });
    return () => { active = false; };
  }, [kind]);

  const updateForm = <K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) => {
    setForm((current) => key === "customerId"
      ? { ...current, customerId: value as string, publicConsent: false, guardianConsent: false }
      : { ...current, [key]: value });
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const common = {
        slug: form.slug.trim().toLowerCase(),
        displayOrder: Number(form.displayOrder) || 0,
      };
      if (kind === "athletes") {
        const athleteData = {
          ...common,
          content: profileContent("athletes", form),
          customerId: form.customerId ? Number(form.customerId) : null,
          publicConsent: form.publicConsent,
          guardianConsent: form.guardianConsent,
        };
        if (form.id) await adminApi.content.athletes.update(form.id, athleteData);
        else await adminApi.content.athletes.create(athleteData);
      } else {
        const coachData = { ...common, content: profileContent("coaches", form), adminUserId: null };
        if (form.id) await adminApi.content.coaches.update(form.id, coachData);
        else await adminApi.content.coaches.create(coachData);
      }
      setForm(emptyProfileForm(kind));
      await load();
      toast.success("Profile draft saved");
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : "Could not save this profile";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const publish = async (record: AdminContentRecord<AthleteProfileContent | CoachProfileContent>) => {
    try {
      if (kind === "athletes") await adminApi.content.athletes.publish(record.id);
      else await adminApi.content.coaches.publish(record.id);
      await load();
      toast.success("Profile published");
    } catch (publishError) {
      toast.error(publishError instanceof Error ? publishError.message : "Could not publish this profile");
    }
  };

  const unpublish = async (record: AdminContentRecord<AthleteProfileContent | CoachProfileContent>) => {
    try {
      if (kind === "athletes") await adminApi.content.athletes.unpublish(record.id);
      else await adminApi.content.coaches.unpublish(record.id);
      await load();
      toast.success("Profile unpublished");
    } catch (publishError) {
      toast.error(publishError instanceof Error ? publishError.message : "Could not unpublish this profile");
    }
  };

  const remove = async (record: AdminContentRecord<AthleteProfileContent | CoachProfileContent>) => {
    if (!window.confirm(`حذف ملف "${record.draftContent.displayName}" نهائيًا؟ لا يمكن التراجع عن هذا الإجراء.`)) return;
    try {
      if (kind === "athletes") await adminApi.content.athletes.delete(record.id);
      else await adminApi.content.coaches.delete(record.id);
      await load();
      setForm(emptyProfileForm(kind));
      toast.success("تم حذف الملف");
    } catch (deleteError) {
      toast.error(deleteError instanceof Error ? deleteError.message : "تعذر حذف الملف");
    }
  };

  const isAthlete = kind === "athletes";

  return (
    <AdminLayout>
      <main className="mx-auto max-w-7xl p-4 md:p-7">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#e7000b]">MTR TEAM</p>
            <h1 className="mt-2 text-3xl font-black text-[#101828]">{isAthlete ? "Athlete profiles" : "Coach profiles"}</h1>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              {isAthlete
                ? "Create public-ready profiles separately from private CRM records. Publishing requires recorded athlete consent."
                : "Manage public coaching biographies separately from system access accounts."}
            </p>
          </div>
        </div>

        {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}

        {canWrite && (
          <form onSubmit={save} className="mb-8 space-y-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-black text-[#101828]">{form.id ? "Edit draft profile" : "Create profile draft"}</h2>
              {form.id && <button type="button" onClick={() => setForm(emptyProfileForm(kind))} className="inline-flex items-center gap-1 text-sm font-bold text-gray-500"><X size={15} /> Clear</button>}
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Public display name" value={form.name} onChange={(value) => updateForm("name", value)} required maxLength={120} />
              <Field label="URL slug (English letters, numbers, hyphens)" value={form.slug} onChange={(value) => updateForm("slug", value)} required maxLength={100} dir="ltr" />
              {isAthlete ? (
                <>
                  <SelectField label="Private player record" value={form.customerId} onChange={(value) => updateForm("customerId", value)} required>
                    <option value="">Select a player record</option>
                    {players.map((player) => <option key={player.id} value={player.id}>{player.name} · ID {player.id}</option>)}
                  </SelectField>
                  <Field label="Program (Arabic)" value={form.programAr} onChange={(value) => updateForm("programAr", value)} required dir="rtl" />
                  <Field label="Program (English)" value={form.programEn} onChange={(value) => updateForm("programEn", value)} required dir="ltr" />
                  <Field label="Public headline (Arabic)" value={form.headlineAr} onChange={(value) => updateForm("headlineAr", value)} dir="rtl" />
                  <Field label="Public headline (English)" value={form.headlineEn} onChange={(value) => updateForm("headlineEn", value)} dir="ltr" />
                </>
              ) : (
                <>
                  <Field label="Public role (Arabic)" value={form.titleAr} onChange={(value) => updateForm("titleAr", value)} required dir="rtl" />
                  <Field label="Public role (English)" value={form.titleEn} onChange={(value) => updateForm("titleEn", value)} required dir="ltr" />
                </>
              )}
              <TextAreaField label="Biography (Arabic)" value={form.biographyAr} onChange={(value) => updateForm("biographyAr", value)} rows={4} dir="rtl" />
              <TextAreaField label="Biography (English)" value={form.biographyEn} onChange={(value) => updateForm("biographyEn", value)} rows={4} dir="ltr" />
              <Field label="Approved image URL" value={form.imageUrl} onChange={(value) => updateForm("imageUrl", value)} maxLength={2048} dir="ltr" hint="Use an approved MTR media URL or an HTTPS image URL." />
              {isAthlete && (
                <>
                  <Field label="Instagram URL" value={form.instagram} onChange={(value) => updateForm("instagram", value)} maxLength={2048} dir="ltr" />
                  <Field label="Facebook URL" value={form.facebook} onChange={(value) => updateForm("facebook", value)} maxLength={2048} dir="ltr" />
                  <Field label="TikTok URL" value={form.tiktok} onChange={(value) => updateForm("tiktok", value)} maxLength={2048} dir="ltr" />
                  <Field label="YouTube URL" value={form.youtube} onChange={(value) => updateForm("youtube", value)} maxLength={2048} dir="ltr" />
                  <Field label="Technical level (0-100)" value={form.technical} onChange={(value) => updateForm("technical", value)} type="number" min="0" max="100" />
                  <Field label="Competition level (0-100)" value={form.competition} onChange={(value) => updateForm("competition", value)} type="number" min="0" max="100" />
                  <Field label="Discipline level (0-100)" value={form.discipline} onChange={(value) => updateForm("discipline", value)} type="number" min="0" max="100" />
                  <Field label="Attendance level (0-100)" value={form.attendance} onChange={(value) => updateForm("attendance", value)} type="number" min="0" max="100" />
                  <Field label="Wins" value={form.wins} onChange={(value) => updateForm("wins", value)} type="number" min="0" />
                  <Field label="Losses" value={form.losses} onChange={(value) => updateForm("losses", value)} type="number" min="0" />
                  <Field label="Draws" value={form.draws} onChange={(value) => updateForm("draws", value)} type="number" min="0" />
                  <Field label="Medals" value={form.medals} onChange={(value) => updateForm("medals", value)} type="number" min="0" />
                </>
              )}
              <Field label="Display order" value={form.displayOrder} onChange={(value) => updateForm("displayOrder", value)} type="number" min="0" max="10000" />
              {isAthlete ? (
                <>
                  <TextAreaField label="Verified achievements (Arabic, one per line)" value={form.achievementsAr} onChange={(value) => updateForm("achievementsAr", value)} rows={3} dir="rtl" />
                  <TextAreaField label="Verified achievements (English, one per line)" value={form.achievementsEn} onChange={(value) => updateForm("achievementsEn", value)} rows={3} dir="ltr" />
                  <label className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50/60 p-4 text-sm leading-6 text-gray-700 md:col-span-2">
                    <input type="checkbox" checked={form.publicConsent} onChange={(event) => updateForm("publicConsent", event.target.checked)} className="mt-1 h-4 w-4 accent-[#e7000b]" />
                    <span>I confirm the athlete has approved public use of this profile and its image. For minors, I have separately confirmed guardian approval.</span>
                  </label>
                  <label className="flex items-start gap-3 rounded-xl border border-gray-100 p-4 text-sm leading-6 text-gray-700 md:col-span-2">
                    <input type="checkbox" checked={form.guardianConsent} onChange={(event) => updateForm("guardianConsent", event.target.checked)} className="mt-1 h-4 w-4 accent-[#e7000b]" />
                    <span>Guardian consent has been confirmed when required (including when age or date of birth is unknown).</span>
                  </label>
                </>
              ) : (
                <>
                  <TextAreaField label="Coaching specialties (Arabic, one per line)" value={form.specialtiesAr} onChange={(value) => updateForm("specialtiesAr", value)} rows={3} dir="rtl" />
                  <TextAreaField label="Coaching specialties (English, one per line)" value={form.specialtiesEn} onChange={(value) => updateForm("specialtiesEn", value)} rows={3} dir="ltr" />
                </>
              )}
            </div>
            <div className="flex justify-end">
              <button type="submit" disabled={saving} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#101828] px-5 text-sm font-bold text-white disabled:opacity-60">
                {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} Save draft
              </button>
            </div>
          </form>
        )}

        <section aria-labelledby="profile-list-heading">
          <h2 id="profile-list-heading" className="mb-4 text-xl font-black text-[#101828]">All profiles</h2>
          {loading ? (
            <div className="grid min-h-44 place-items-center rounded-2xl bg-white"><Loader2 className="animate-spin text-[#e7000b]" /></div>
          ) : records.length ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {records.map((record) => (
                <article key={record.id} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gray-100 text-[#101828]"><UserRound size={18} /></span>
                      <div className="min-w-0">
                        <h3 className="truncate font-black text-[#101828]">{record.draftContent.displayName}</h3>
                        <p className="truncate text-xs text-gray-500">/{record.slug}</p>
                      </div>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${record.isPublished ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                      {record.isPublished ? "Published" : "Draft"}
                    </span>
                  </div>
                  {isAthlete && <p className="mt-3 text-xs text-gray-500">Consent: {(record as AdminContentRecord<AthleteProfileContent>).publicConsent ? "confirmed" : "missing"}</p>}
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                    {canWrite && <button type="button" onClick={() => setForm(profileFromRecord(kind, record))} className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-bold text-[#101828] hover:bg-gray-50">Edit draft</button>}
                    {canPublish && (
                      record.isPublished
                        ? <button type="button" onClick={() => void unpublish(record)} className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-bold text-gray-600">Unpublish</button>
                        : <button type="button" onClick={() => void publish(record)} className="inline-flex items-center gap-1 rounded-lg bg-[#e7000b] px-3 py-2 text-xs font-bold text-white"><Send size={13} /> Publish</button>
                    )}
                    {canWrite && <button type="button" onClick={() => void remove(record)} className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50"><Trash2 size={13} /> Delete</button>}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center text-sm text-gray-500">
              No profile drafts yet.
            </div>
          )}
        </section>
      </main>
    </AdminLayout>
  );
}

type NewsForm = {
  id: number | null;
  slug: string;
  titleAr: string;
  titleEn: string;
  excerptAr: string;
  excerptEn: string;
  bodyAr: string;
  bodyEn: string;
  coverImageUrl: string;
  categoryAr: string;
  categoryEn: string;
  authorAr: string;
  authorEn: string;
};

function emptyNewsForm(): NewsForm {
  return { id: null, slug: "", titleAr: "", titleEn: "", excerptAr: "", excerptEn: "", bodyAr: "", bodyEn: "", coverImageUrl: "", categoryAr: "", categoryEn: "", authorAr: "", authorEn: "" };
}

function newsFormFromRecord(record: AdminContentRecord<NewsArticleContent>): NewsForm {
  return {
    id: record.id,
    slug: record.slug,
    titleAr: record.draftContent.title.ar,
    titleEn: record.draftContent.title.en,
    excerptAr: record.draftContent.excerpt.ar,
    excerptEn: record.draftContent.excerpt.en,
    bodyAr: record.draftContent.body.ar,
    bodyEn: record.draftContent.body.en,
    coverImageUrl: record.draftContent.coverImageUrl,
    categoryAr: record.draftContent.category.ar,
    categoryEn: record.draftContent.category.en,
    authorAr: record.draftContent.author.ar,
    authorEn: record.draftContent.author.en,
  };
}

export function NewsManagementPage() {
  const { hasPermission } = useAdminAuth();
  const canWrite = hasPermission("news:write");
  const canPublish = hasPermission("news:publish");
  const [articles, setArticles] = useState<Array<AdminContentRecord<NewsArticleContent>>>([]);
  const [form, setForm] = useState<NewsForm>(emptyNewsForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setArticles(await adminApi.content.news.list());
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : "Could not load articles";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const updateForm = <K extends keyof NewsForm>(key: K, value: NewsForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    const data = {
      slug: form.slug.trim().toLowerCase(),
      content: {
        title: { ar: form.titleAr.trim(), en: form.titleEn.trim() },
        excerpt: { ar: form.excerptAr.trim(), en: form.excerptEn.trim() },
        body: { ar: form.bodyAr.trim(), en: form.bodyEn.trim() },
        coverImageUrl: form.coverImageUrl.trim(),
        category: { ar: form.categoryAr.trim(), en: form.categoryEn.trim() },
        author: { ar: form.authorAr.trim(), en: form.authorEn.trim() },
      },
    };
    try {
      if (form.id) await adminApi.content.news.update(form.id, data);
      else await adminApi.content.news.create(data);
      setForm(emptyNewsForm());
      await load();
      toast.success("Article draft saved");
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : "Could not save article";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const publish = async (article: AdminContentRecord<NewsArticleContent>) => {
    try {
      await adminApi.content.news.publish(article.id);
      await load();
      toast.success("Article published");
    } catch (publishError) {
      toast.error(publishError instanceof Error ? publishError.message : "Could not publish article");
    }
  };

  const unpublish = async (article: AdminContentRecord<NewsArticleContent>) => {
    try {
      await adminApi.content.news.unpublish(article.id);
      await load();
      toast.success("Article unpublished");
    } catch (publishError) {
      toast.error(publishError instanceof Error ? publishError.message : "Could not unpublish article");
    }
  };

  return (
    <AdminLayout>
      <main className="mx-auto max-w-7xl p-4 md:p-7">
        <div className="mb-7">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#e7000b]">MTR JOURNAL</p>
          <h1 className="mt-2 text-3xl font-black text-[#101828]">Newsroom</h1>
          <p className="mt-1 text-sm text-gray-500">Write and review bilingual stories. Only published content appears on the public site.</p>
        </div>
        {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}
        {canWrite && (
          <form onSubmit={save} className="mb-8 space-y-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-black text-[#101828]">{form.id ? "Edit article draft" : "Create article draft"}</h2>
              {form.id && <button type="button" onClick={() => setForm(emptyNewsForm())} className="inline-flex items-center gap-1 text-sm font-bold text-gray-500"><X size={15} /> Clear</button>}
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Article URL slug" value={form.slug} onChange={(value) => updateForm("slug", value)} required maxLength={100} dir="ltr" />
              <Field label="Category (Arabic)" value={form.categoryAr} onChange={(value) => updateForm("categoryAr", value)} required dir="rtl" maxLength={80} />
              <Field label="Category (English)" value={form.categoryEn} onChange={(value) => updateForm("categoryEn", value)} required dir="ltr" maxLength={80} />
              <Field label="Title (Arabic)" value={form.titleAr} onChange={(value) => updateForm("titleAr", value)} required dir="rtl" maxLength={200} />
              <Field label="Title (English)" value={form.titleEn} onChange={(value) => updateForm("titleEn", value)} required dir="ltr" maxLength={200} />
              <TextAreaField label="Short intro (Arabic)" value={form.excerptAr} onChange={(value) => updateForm("excerptAr", value)} rows={3} dir="rtl" />
              <TextAreaField label="Short intro (English)" value={form.excerptEn} onChange={(value) => updateForm("excerptEn", value)} rows={3} dir="ltr" />
              <TextAreaField label="Story (Arabic)" value={form.bodyAr} onChange={(value) => updateForm("bodyAr", value)} rows={7} required dir="rtl" />
              <TextAreaField label="Story (English)" value={form.bodyEn} onChange={(value) => updateForm("bodyEn", value)} rows={7} required dir="ltr" />
              <Field label="Approved cover image URL" value={form.coverImageUrl} onChange={(value) => updateForm("coverImageUrl", value)} maxLength={2048} dir="ltr" />
              <Field label="Author display (Arabic, optional)" value={form.authorAr} onChange={(value) => updateForm("authorAr", value)} maxLength={120} dir="rtl" />
              <Field label="Author display (English, optional)" value={form.authorEn} onChange={(value) => updateForm("authorEn", value)} maxLength={120} dir="ltr" />
            </div>
            <p className="text-xs leading-5 text-gray-500">Use verified facts and approved images only. Do not enter private contact details or unconfirmed competition results.</p>
            <div className="flex justify-end">
              <button type="submit" disabled={saving} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#101828] px-5 text-sm font-bold text-white disabled:opacity-60">
                {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} Save draft
              </button>
            </div>
          </form>
        )}
        <section aria-labelledby="articles-heading">
          <h2 id="articles-heading" className="mb-4 text-xl font-black text-[#101828]">All articles</h2>
          {loading ? (
            <div className="grid min-h-44 place-items-center rounded-2xl bg-white"><Loader2 className="animate-spin text-[#e7000b]" /></div>
          ) : articles.length ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {articles.map((article) => (
                <article key={article.id} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gray-100 text-[#101828]"><Newspaper size={18} /></span>
                      <div className="min-w-0">
                        <h3 className="line-clamp-2 font-black text-[#101828]">{article.draftContent.title.en || article.draftContent.title.ar}</h3>
                        <p className="truncate text-xs text-gray-500">/{article.slug}</p>
                      </div>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${article.status === "published" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                      {article.status === "published" ? "Published" : "Draft"}
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                    {canWrite && <button type="button" onClick={() => setForm(newsFormFromRecord(article))} className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-bold text-[#101828] hover:bg-gray-50">Edit draft</button>}
                    {canPublish && (
                      article.status === "published"
                        ? <button type="button" onClick={() => void unpublish(article)} className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-bold text-gray-600">Unpublish</button>
                        : <button type="button" onClick={() => void publish(article)} className="inline-flex items-center gap-1 rounded-lg bg-[#e7000b] px-3 py-2 text-xs font-bold text-white"><Send size={13} /> Publish</button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center text-sm text-gray-500">No article drafts yet.</div>
          )}
        </section>
      </main>
    </AdminLayout>
  );
}

function Field({ label, value, onChange, required, maxLength, type = "text", dir, min, max, hint }: {
  label: string; value: string; onChange: (value: string) => void; required?: boolean;
  maxLength?: number; type?: string; dir?: "ltr" | "rtl"; min?: string; max?: string; hint?: string;
}) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <label htmlFor={id} className="block text-xs font-bold text-gray-600">
      {label}
      <input id={id} className={fieldClass} value={value} onChange={(event) => onChange(event.target.value)} required={required} maxLength={maxLength} type={type} dir={dir} min={min} max={max} />
      {hint && <span className="mt-1 block font-normal text-gray-400">{hint}</span>}
    </label>
  );
}

function TextAreaField({ label, value, onChange, required, rows, dir }: {
  label: string; value: string; onChange: (value: string) => void; required?: boolean; rows: number; dir?: "ltr" | "rtl";
}) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <label htmlFor={id} className="block text-xs font-bold text-gray-600">
      {label}
      <textarea id={id} className={fieldClass} value={value} onChange={(event) => onChange(event.target.value)} required={required} maxLength={30000} rows={rows} dir={dir} />
    </label>
  );
}

function SelectField({ label, value, onChange, required, children }: {
  label: string; value: string; onChange: (value: string) => void; required?: boolean; children: React.ReactNode;
}) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <label htmlFor={id} className="block text-xs font-bold text-gray-600">
      {label}
      <select id={id} className={fieldClass} value={value} onChange={(event) => onChange(event.target.value)} required={required}>{children}</select>
    </label>
  );
}
