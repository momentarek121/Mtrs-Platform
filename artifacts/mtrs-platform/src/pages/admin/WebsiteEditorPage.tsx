import { useEffect, useMemo, useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { CmsPageRenderer } from "@/components/cms/CmsPageRenderer";
import { adminApi, type CmsPage, type CmsPageContent, type CmsPageSection, type CmsPageSummary } from "@/lib/admin-api";
import { useAdminAuth } from "@/lib/admin-auth";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Eye, EyeOff, FilePlus2, ImagePlus, Loader2, Pencil, Plus, RotateCcw, Save, Send, Trash2 } from "lucide-react";

type Revision = { id: number; version: number; action: string; createdAt: string };

const fieldClass = "mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#e7000b] focus:outline-none focus:ring-2 focus:ring-red-100";

function emptySection(type: CmsPageSection["type"]): CmsPageSection {
  return {
    id: crypto.randomUUID(),
    type,
    enabled: true,
    heading: { ar: "", en: "" },
    body: { ar: "", en: "" },
    imageUrl: "",
    buttonLabel: { ar: "", en: "" },
    buttonUrl: "",
    backgroundColor: type === "hero" ? "#101216" : "#16191e",
  };
}

function initialContent(titleAr: string, titleEn: string): CmsPageContent {
  return { title: { ar: titleAr, en: titleEn }, sections: [] };
}

export function WebsiteEditorPage() {
  const { hasPermission } = useAdminAuth();
  const [pages, setPages] = useState<CmsPageSummary[]>([]);
  const [page, setPage] = useState<CmsPage | null>(null);
  const [content, setContent] = useState<CmsPageContent | null>(null);
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [slug, setSlug] = useState("");
  const [titleAr, setTitleAr] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(false);
  const [previewLang, setPreviewLang] = useState<"ar" | "en">("ar");
  const [draggedSection, setDraggedSection] = useState<string | null>(null);

  const canWrite = hasPermission("website:write");
  const canPublish = hasPermission("website:publish");
  const selectedSummary = useMemo(() => pages.find((item) => item.id === selectedId), [pages, selectedId]);

  const loadPages = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await adminApi.pages.list();
      setPages(result);
      if (selectedId && result.some((item) => item.id === selectedId)) {
        const [loadedPage, history] = await Promise.all([
          adminApi.pages.get(selectedId),
          adminApi.pages.revisions(selectedId),
        ]);
        setPage(loadedPage);
        setContent(loadedPage.draftContent);
        setRevisions(history);
      } else {
        setSelectedId(null);
        setPage(null);
        setContent(null);
        setRevisions([]);
      }
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : "Could not load pages";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPages();
  }, []);

  const selectPage = async (id: number) => {
    setBusy(true);
    setError("");
    try {
      const [loadedPage, history] = await Promise.all([
        adminApi.pages.get(id),
        adminApi.pages.revisions(id),
      ]);
      setSelectedId(id);
      setPage(loadedPage);
      setContent(loadedPage.draftContent);
      setRevisions(history);
      setPreview(false);
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : "Could not load this page";
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const createPage = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const created = await adminApi.pages.create({
        slug: slug.trim().toLowerCase(),
        content: initialContent(titleAr.trim(), titleEn.trim()),
      });
      setSlug("");
      setTitleAr("");
      setTitleEn("");
      const result = await adminApi.pages.list();
      setPages(result);
      await selectPage(created.id);
      toast.success("Draft page created");
    } catch (createError) {
      const message = createError instanceof Error ? createError.message : "Could not create the page";
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const updateContent = (update: (current: CmsPageContent) => CmsPageContent) => {
    setContent((current) => current ? update(current) : current);
  };

  const updateSection = (sectionId: string, update: (section: CmsPageSection) => CmsPageSection) => {
    updateContent((current) => ({
      ...current,
      sections: current.sections.map((section) => section.id === sectionId ? update(section) : section),
    }));
  };

  const moveSection = (sectionId: string, targetId: string) => {
    updateContent((current) => {
      const from = current.sections.findIndex((section) => section.id === sectionId);
      const to = current.sections.findIndex((section) => section.id === targetId);
      if (from < 0 || to < 0 || from === to) return current;
      const sections = [...current.sections];
      const [moved] = sections.splice(from, 1);
      sections.splice(to, 0, moved);
      return { ...current, sections };
    });
  };

  const saveDraft = async (event?: React.FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    if (!page || !content) return;
    setBusy(true);
    setError("");
    try {
      const saved = await adminApi.pages.saveDraft(page.id, content);
      setPage(saved);
      setContent(saved.draftContent);
      setRevisions(await adminApi.pages.revisions(page.id));
      setPages(await adminApi.pages.list());
      toast.success("Draft saved");
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : "Could not save this draft";
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const publish = async () => {
    if (!page || !content) return;
    if (!content.sections.some((section) => section.enabled && (section.heading.ar || section.heading.en || section.body.ar || section.body.en))) {
      setError("Add at least one visible section with content before publishing.");
      return;
    }
    if (!window.confirm(`Publish "${content.title.en}" now? This replaces the public version.`)) return;
    setBusy(true);
    setError("");
    try {
      await adminApi.pages.saveDraft(page.id, content);
      const published = await adminApi.pages.publish(page.id);
      setPage(published);
      setContent(published.draftContent);
      setRevisions(await adminApi.pages.revisions(page.id));
      setPages(await adminApi.pages.list());
      toast.success("Page published");
    } catch (publishError) {
      const message = publishError instanceof Error ? publishError.message : "Could not publish this page";
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const restoreRevision = async (revision: Revision) => {
    if (!page || !window.confirm(`Restore version ${revision.version} as a new draft? The live page will not change.`)) return;
    setBusy(true);
    setError("");
    try {
      const restored = await adminApi.pages.restore(page.id, revision.id);
      setPage(restored);
      setContent(restored.draftContent);
      setRevisions(await adminApi.pages.revisions(page.id));
      setPages(await adminApi.pages.list());
      setPreview(false);
      toast.success("Revision restored as a draft");
    } catch (restoreError) {
      const message = restoreError instanceof Error ? restoreError.message : "Could not restore this revision";
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const uploadSectionImage = async (sectionId: string, file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      const uploaded = await adminApi.upload.single(file);
      updateSection(sectionId, (section) => ({ ...section, imageUrl: uploaded.url }));
      toast.success("Image uploaded. Save the draft to keep the change.");
    } catch (uploadError) {
      const message = uploadError instanceof Error ? uploadError.message : "Image upload failed";
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const addSection = (type: CmsPageSection["type"]) => {
    updateContent((current) => ({ ...current, sections: [...current.sections, emptySection(type)] }));
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-[1500px] p-4 md:p-7">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#e7000b]">MTR WEBSITE</p>
            <h1 className="mt-2 text-3xl font-black text-[#101828]">Page editor</h1>
            <p className="mt-1 text-sm text-gray-500">Build bilingual page sections, preview drafts, and publish deliberately.</p>
          </div>
          {content && (
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setPreview((value) => !value)} className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold text-gray-700">
                <Eye size={16} /> {preview ? "Edit draft" : "Preview draft"}
              </button>
              {canWrite && !preview && (
                <button type="button" onClick={() => void saveDraft()} disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-[#101828] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">
                  <Save size={16} /> Save draft
                </button>
              )}
              {canPublish && !preview && (
                <button type="button" onClick={() => void publish()} disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-[#e7000b] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">
                  <Send size={16} /> Publish
                </button>
              )}
            </div>
          )}
        </div>

        {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}

        {loading ? (
          <div className="grid min-h-64 place-items-center rounded-2xl bg-white"><Loader2 className="animate-spin text-[#e7000b]" /></div>
        ) : (
          <div className="grid items-start gap-6 xl:grid-cols-[270px_minmax(0,1fr)]">
            <aside className="space-y-4">
              <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                <h2 className="mb-3 text-sm font-black text-[#101828]">Pages</h2>
                <div className="space-y-2">
                  {pages.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => void selectPage(item.id)}
                      className={`w-full rounded-xl border p-3 text-left transition ${selectedId === item.id ? "border-red-300 bg-red-50" : "border-gray-100 hover:border-gray-300"}`}
                    >
                      <span className="flex items-center justify-between gap-2 text-sm font-bold text-[#101828]">
                        {item.title.en || item.slug}
                        {item.isPublished ? <span className="text-[10px] font-black uppercase text-green-700">Live</span> : <span className="text-[10px] font-black uppercase text-amber-700">Draft</span>}
                      </span>
                      <span className="mt-1 block text-xs text-gray-500">/{item.slug}</span>
                    </button>
                  ))}
                  {!pages.length && <p className="text-xs leading-5 text-gray-500">No CMS pages yet. Your existing homepage remains visible until a CMS homepage is published.</p>}
                </div>
              </section>

              {canWrite && (
                <form onSubmit={createPage} className="space-y-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                  <h2 className="flex items-center gap-2 text-sm font-black text-[#101828]"><FilePlus2 size={16} /> Create a draft page</h2>
                  <label className="block text-xs font-bold text-gray-600">Page slug
                    <input className={fieldClass} value={slug} onChange={(event) => setSlug(event.target.value)} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={80} required placeholder="home" />
                  </label>
                  <label className="block text-xs font-bold text-gray-600">Arabic page title
                    <input className={fieldClass} value={titleAr} onChange={(event) => setTitleAr(event.target.value)} maxLength={200} required />
                  </label>
                  <label className="block text-xs font-bold text-gray-600">English page title
                    <input className={fieldClass} value={titleEn} onChange={(event) => setTitleEn(event.target.value)} maxLength={200} required />
                  </label>
                  <button type="submit" disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#e7000b] px-3 py-2.5 text-sm font-bold text-white disabled:opacity-50">
                    <Plus size={16} /> Create draft
                  </button>
                </form>
              )}
            </aside>

            <section className="min-w-0">
              {!content || !page ? (
                <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                  <Pencil className="mx-auto mb-3 text-gray-300" size={34} />
                  <h2 className="font-black text-[#101828]">Choose a page or create one</h2>
                  <p className="mt-2 text-sm text-gray-500">Drafts stay private until an authorized manager publishes them.</p>
                </div>
              ) : preview ? (
                <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
                  <div className="flex items-center justify-between gap-3 border-b border-gray-100 p-3">
                    <p className="text-xs font-bold text-gray-600">Draft preview · not visible to the public</p>
                    <button type="button" onClick={() => setPreviewLang((value) => value === "ar" ? "en" : "ar")} className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-bold">
                      {previewLang === "ar" ? "Preview English" : "معاينة العربية"}
                    </button>
                  </div>
                  <CmsPageRenderer content={content} lang={previewLang} />
                </div>
              ) : (
                <form onSubmit={(event) => void saveDraft(event)} className="space-y-5">
                  <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="text-lg font-black text-[#101828]">{selectedSummary?.title.en || content.title.en}</h2>
                        <p className="text-xs text-gray-500">/{page.slug} · {page.publishedAt ? "Published version exists" : "Not published"}</p>
                      </div>
                      <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">Draft changes are private</span>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="text-xs font-bold text-gray-600">Page title · Arabic
                        <input className={fieldClass} value={content.title.ar} maxLength={200} onChange={(event) => updateContent((current) => ({ ...current, title: { ...current.title, ar: event.target.value } }))} required />
                      </label>
                      <label className="text-xs font-bold text-gray-600">Page title · English
                        <input className={fieldClass} value={content.title.en} maxLength={200} onChange={(event) => updateContent((current) => ({ ...current, title: { ...current.title, en: event.target.value } }))} required />
                      </label>
                    </div>
                  </section>

                  <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-black text-[#101828]">Sections</h2>
                        <p className="text-xs text-gray-500">Drag to reorder or use the move buttons. Hidden sections stay in the draft.</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {(["hero", "story", "programs", "image", "text", "cta"] as const).map((type) => (
                          <button key={type} type="button" onClick={() => addSection(type)} className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-bold capitalize hover:border-red-300">
                            + {type}
                          </button>
                        ))}
                      </div>
                    </div>

                    {content.sections.map((section, index) => (
                      <article
                        key={section.id}
                        draggable
                        onDragStart={() => setDraggedSection(section.id)}
                        onDragEnd={() => setDraggedSection(null)}
                        onDragOver={(event) => event.preventDefault()}
                        onDrop={(event) => { event.preventDefault(); if (draggedSection) moveSection(draggedSection, section.id); setDraggedSection(null); }}
                        className={`rounded-2xl border bg-white p-5 shadow-sm ${draggedSection === section.id ? "border-red-400 opacity-60" : "border-gray-100"}`}
                      >
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gray-100 text-xs font-black text-gray-700">{index + 1}</span>
                            <div>
                              <h3 className="font-black capitalize text-[#101828]">{section.type} section</h3>
                              <p className="text-xs text-gray-500">Drag this card to change its position</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <button type="button" aria-label="Move section up" disabled={index === 0} onClick={() => moveSection(section.id, content.sections[index - 1]?.id ?? section.id)} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-30"><ArrowUp size={16} /></button>
                            <button type="button" aria-label="Move section down" disabled={index === content.sections.length - 1} onClick={() => moveSection(section.id, content.sections[index + 1]?.id ?? section.id)} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-30"><ArrowDown size={16} /></button>
                            <button type="button" onClick={() => updateSection(section.id, (current) => ({ ...current, enabled: !current.enabled }))} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100" aria-label={section.enabled ? "Hide section" : "Show section"}>
                              {section.enabled ? <Eye size={16} /> : <EyeOff size={16} />}
                            </button>
                            <button type="button" onClick={() => { if (window.confirm("Remove this section from the draft?")) updateContent((current) => ({ ...current, sections: current.sections.filter((item) => item.id !== section.id) })); }} className="rounded-lg p-2 text-red-600 hover:bg-red-50" aria-label="Remove section"><Trash2 size={16} /></button>
                          </div>
                        </div>
                        <fieldset disabled={!canWrite || busy} className="grid gap-4 sm:grid-cols-2">
                          <legend className="sr-only">Edit bilingual section content</legend>
                          <label className="text-xs font-bold text-gray-600">Heading · Arabic
                            <input className={fieldClass} value={section.heading.ar} maxLength={300} onChange={(event) => updateSection(section.id, (current) => ({ ...current, heading: { ...current.heading, ar: event.target.value } }))} />
                          </label>
                          <label className="text-xs font-bold text-gray-600">Heading · English
                            <input className={fieldClass} value={section.heading.en} maxLength={300} onChange={(event) => updateSection(section.id, (current) => ({ ...current, heading: { ...current.heading, en: event.target.value } }))} />
                          </label>
                          <label className="text-xs font-bold text-gray-600">Text · Arabic
                            <textarea className={fieldClass} value={section.body.ar} maxLength={4000} rows={4} onChange={(event) => updateSection(section.id, (current) => ({ ...current, body: { ...current.body, ar: event.target.value } }))} />
                          </label>
                          <label className="text-xs font-bold text-gray-600">Text · English
                            <textarea className={fieldClass} value={section.body.en} maxLength={4000} rows={4} onChange={(event) => updateSection(section.id, (current) => ({ ...current, body: { ...current.body, en: event.target.value } }))} />
                          </label>
                          <label className="text-xs font-bold text-gray-600">Image URL
                            <input className={fieldClass} type="text" value={section.imageUrl} maxLength={2048} onChange={(event) => updateSection(section.id, (current) => ({ ...current, imageUrl: event.target.value }))} placeholder="/uploads/..." />
                          </label>
                          <label className="flex cursor-pointer items-center justify-center gap-2 self-end rounded-lg border border-dashed border-gray-300 px-3 py-2.5 text-sm font-bold text-gray-600 hover:border-red-300 hover:text-[#e7000b]">
                            <ImagePlus size={16} /> Upload image
                            <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={!canWrite || busy} onChange={(event) => { void uploadSectionImage(section.id, event.target.files?.[0]); event.currentTarget.value = ""; }} />
                          </label>
                          <label className="text-xs font-bold text-gray-600">Button label · Arabic
                            <input className={fieldClass} value={section.buttonLabel.ar} maxLength={120} onChange={(event) => updateSection(section.id, (current) => ({ ...current, buttonLabel: { ...current.buttonLabel, ar: event.target.value } }))} />
                          </label>
                          <label className="text-xs font-bold text-gray-600">Button label · English
                            <input className={fieldClass} value={section.buttonLabel.en} maxLength={120} onChange={(event) => updateSection(section.id, (current) => ({ ...current, buttonLabel: { ...current.buttonLabel, en: event.target.value } }))} />
                          </label>
                          <label className="text-xs font-bold text-gray-600">Button URL
                            <input className={fieldClass} type="text" value={section.buttonUrl} maxLength={2048} onChange={(event) => updateSection(section.id, (current) => ({ ...current, buttonUrl: event.target.value }))} placeholder="/register or https://..." />
                          </label>
                          <label className="text-xs font-bold text-gray-600">Section background
                            <div className="mt-1 flex items-center gap-3">
                              <input aria-label="Section background color" type="color" value={section.backgroundColor} onChange={(event) => updateSection(section.id, (current) => ({ ...current, backgroundColor: event.target.value }))} className="h-10 w-14 rounded border border-gray-200 p-1" />
                              <span className="font-mono text-xs">{section.backgroundColor}</span>
                            </div>
                          </label>
                        </fieldset>
                      </article>
                    ))}
                    {!content.sections.length && <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">Add a section to begin. The published page remains unchanged until you publish.</div>}
                  </section>
                </form>
              )}

              {page && !preview && (
                <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                  <h2 className="mb-4 flex items-center gap-2 font-black text-[#101828]"><RotateCcw size={17} /> Revision history</h2>
                  {!revisions.length ? <p className="text-sm text-gray-500">No saved revisions yet.</p> : (
                    <ol className="space-y-2">
                      {revisions.map((revision) => (
                        <li key={revision.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-100 px-3 py-2.5">
                          <div>
                            <p className="text-sm font-bold text-[#101828]">Version {revision.version} · {revision.action.replaceAll("-", " ")}</p>
                            <time className="text-xs text-gray-500" dateTime={revision.createdAt}>{new Date(revision.createdAt).toLocaleString()}</time>
                          </div>
                          {canWrite && <button type="button" onClick={() => void restoreRevision(revision)} disabled={busy} className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-bold hover:bg-gray-50 disabled:opacity-50">Restore as draft</button>}
                        </li>
                      ))}
                    </ol>
                  )}
                  {busy && <p className="mt-3 flex items-center gap-2 text-xs text-gray-500"><Loader2 size={14} className="animate-spin" /> Saving changes…</p>}
                </section>
              )}
            </section>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
