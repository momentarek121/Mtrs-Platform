import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { adminApi } from "@/lib/admin-api";
import { useAdminAuth } from "@/lib/admin-auth";
import { ImagePlus, Loader2, Search, Save } from "lucide-react";
import { toast } from "sonner";

type MediaAsset = {
  id: number;
  originalName: string;
  url: string;
  mimeType: string | null;
  size: number | null;
  altText: string | null;
  category: string;
  tags: string[];
  uploadedBy: string | null;
  createdAt: string;
  usageCount: number;
};

const fieldClass = "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#e7000b] focus:outline-none focus:ring-2 focus:ring-red-100";

export function MediaLibraryPage() {
  const { hasPermission } = useAdminAuth();
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const load = async (term = search) => {
    setLoading(true);
    setError("");
    try {
      setAssets(await adminApi.media.list({ search: term }));
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : "Could not load media";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(""); }, []);

  const upload = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      await adminApi.upload.single(file);
      await load();
      toast.success("Media uploaded");
    } catch (uploadError) {
      const message = uploadError instanceof Error ? uploadError.message : "Upload failed";
      setError(message);
      toast.error(message);
    } finally {
      setUploading(false);
    }
  };

  const save = async (asset: MediaAsset, altText: string, category: string, tags: string) => {
    try {
      await adminApi.media.update(asset.id, {
        altText: altText.trim() || null,
        category: category.trim() || "general",
        tags: [...new Set(tags.split(",").map((tag) => tag.trim()).filter(Boolean))],
      });
      toast.success("Media details saved");
      await load();
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : "Could not save media details";
      setError(message);
      toast.error(message);
    }
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-7xl p-4 md:p-7">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#e7000b]">MTR ASSETS</p>
            <h1 className="mt-2 text-3xl font-black text-[#101828]">Media library</h1>
            <p className="mt-1 text-sm text-gray-500">Search assets, add accessible alt text, and organize media with categories and tags.</p>
            <p className="mt-2 max-w-3xl rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
              File deletion is intentionally unavailable while legacy product, course, and settings references are not fully tracked. Usage counts show known CMS and profile/news references only.
            </p>
          </div>
          {hasPermission("media:write") && (
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#e7000b] px-4 py-2.5 text-sm font-bold text-white">
              {uploading ? <Loader2 className="animate-spin" size={16} /> : <ImagePlus size={16} />}
              Upload media
              <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,application/pdf" disabled={uploading} onChange={(event) => { void upload(event.target.files?.[0]); event.currentTarget.value = ""; }} />
            </label>
          )}
        </div>
        <form onSubmit={(event) => { event.preventDefault(); void load(); }} className="mb-5 flex gap-2 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
          <label className="sr-only" htmlFor="media-search">Search media</label>
          <input id="media-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search filenames or alt text" className={fieldClass} />
          <button type="submit" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#101828] px-4 text-sm font-bold text-white"><Search size={16} /> Search</button>
        </form>
        {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}
        {loading ? (
          <div className="grid min-h-64 place-items-center rounded-2xl bg-white"><Loader2 className="animate-spin text-[#e7000b]" /></div>
        ) : assets.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {assets.map((asset) => (
              <MediaCard key={asset.id} asset={asset} canWrite={hasPermission("media:write")} onSave={save} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center text-sm text-gray-500">No media assets match this search.</div>
        )}
      </div>
    </AdminLayout>
  );
}

function MediaCard({ asset, canWrite, onSave }: {
  asset: MediaAsset;
  canWrite: boolean;
  onSave: (asset: MediaAsset, altText: string, category: string, tags: string) => Promise<void>;
}) {
  const [altText, setAltText] = useState(asset.altText ?? "");
  const [category, setCategory] = useState(asset.category);
  const [tags, setTags] = useState(asset.tags.join(", "));
  const isImage = asset.mimeType?.startsWith("image/");

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="grid h-48 place-items-center bg-[#101216]">
        {isImage ? (
          <img src={asset.url} alt={altText || ""} className="h-full w-full object-contain" loading="lazy" />
        ) : asset.mimeType?.startsWith("video/") ? (
          <video src={asset.url} controls className="h-full max-w-full" />
        ) : (
          <a href={asset.url} target="_blank" rel="noreferrer" className="text-sm font-bold text-white underline">Open document</a>
        )}
      </div>
      <form onSubmit={(event) => { event.preventDefault(); void onSave(asset, altText, category, tags); }} className="space-y-3 p-4">
        <div>
          <p className="truncate text-sm font-black text-[#101828]" title={asset.originalName}>{asset.originalName}</p>
          <p className="mt-1 text-xs text-gray-500">{asset.mimeType || "Unknown type"} · {asset.size ? `${Math.ceil(asset.size / 1024)} KB` : "Size unknown"} · {asset.usageCount} tracked uses</p>
        </div>
        <label className="block text-xs font-bold text-gray-600">Alt text
          <input className={`${fieldClass} mt-1`} value={altText} onChange={(event) => setAltText(event.target.value)} maxLength={500} disabled={!canWrite} />
        </label>
        <label className="block text-xs font-bold text-gray-600">Category
          <input className={`${fieldClass} mt-1`} value={category} onChange={(event) => setCategory(event.target.value)} maxLength={80} disabled={!canWrite} />
        </label>
        <label className="block text-xs font-bold text-gray-600">Tags · comma separated
          <input className={`${fieldClass} mt-1`} value={tags} onChange={(event) => setTags(event.target.value)} disabled={!canWrite} />
        </label>
        {canWrite && <button type="submit" className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-bold text-[#101828] hover:bg-gray-50"><Save size={14} /> Save details</button>}
      </form>
    </article>
  );
}
