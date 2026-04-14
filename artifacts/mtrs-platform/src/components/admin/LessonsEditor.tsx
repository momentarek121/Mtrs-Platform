import React, { useState, useRef } from "react";
import { Plus, Trash2, Upload, Link2, Video, Users, ChevronDown, ChevronUp, Save, X, GripVertical, Play } from "lucide-react";
import { toast } from "sonner";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

interface Lesson {
  id?: number;
  title: string;
  description?: string | null;
  videoType: string;
  videoUrl?: string | null;
  videoFilePath?: string | null;
  googleMeetLink?: string | null;
  liveSessionAt?: string | null;
  duration?: number | null;
  sortOrder: number;
  isFree: boolean;
}

interface LessonsEditorProps {
  courseId: number;
}

const VIDEO_TYPES = [
  { value: "url",          label: "رابط API / خارجي",   icon: Link2,    color: "text-blue-600" },
  { value: "upload",       label: "رفع فيديو",            icon: Upload,   color: "text-green-600" },
  { value: "google_meet",  label: "Google Meet",          icon: Users,    color: "text-red-600" },
];

function LessonRow({
  lesson, courseId, onSaved, onDeleted
}: {
  lesson: Lesson;
  courseId: number;
  onSaved: (l: Lesson) => void;
  onDeleted: (id: number) => void;
}) {
  const [expanded, setExpanded] = useState(!lesson.id);
  const [form, setForm] = useState<Lesson>({ ...lesson });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (k: keyof Lesson, v: any) => setForm(f => ({ ...f, [k]: v }));

  const handleUploadVideo = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`${BASE}/api/upload`, { method: "POST", credentials: "include", body: fd });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      set("videoFilePath", data.url);
      toast.success("تم رفع الفيديو بنجاح");
    } catch {
      toast.error("فشل رفع الفيديو");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!form.title.trim()) { toast.error("عنوان الدرس مطلوب"); return; }
    setSaving(true);
    try {
      const body = {
        title: form.title,
        description: form.description || null,
        videoType: form.videoType,
        videoUrl: form.videoUrl || null,
        videoFilePath: form.videoFilePath || null,
        googleMeetLink: form.googleMeetLink || null,
        liveSessionAt: form.liveSessionAt || null,
        duration: form.duration || null,
        sortOrder: form.sortOrder,
        isFree: form.isFree,
      };

      let res: Response;
      if (form.id) {
        res = await fetch(`${BASE}/api/courses/${courseId}/lessons/${form.id}`, {
          method: "PATCH", credentials: "include",
          headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
        });
      } else {
        res = await fetch(`${BASE}/api/courses/${courseId}/lessons`, {
          method: "POST", credentials: "include",
          headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
        });
      }

      if (!res.ok) throw new Error("Save failed");
      const saved = await res.json();
      onSaved({ ...form, id: saved.id });
      setForm(f => ({ ...f, id: saved.id }));
      setExpanded(false);
      toast.success(form.id ? "تم حفظ الدرس" : "تم إنشاء الدرس");
    } catch {
      toast.error("فشل حفظ الدرس");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!form.id) { onDeleted(-1); return; }
    if (!confirm("هل تريد حذف هذا الدرس؟")) return;
    try {
      await fetch(`${BASE}/api/courses/${courseId}/lessons/${form.id}`, {
        method: "DELETE", credentials: "include"
      });
      onDeleted(form.id);
      toast.success("تم حذف الدرس");
    } catch {
      toast.error("فشل الحذف");
    }
  };

  const vtype = VIDEO_TYPES.find(v => v.value === form.videoType) || VIDEO_TYPES[0];
  const VIcon = vtype.icon;

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
      <div
        className="flex items-center gap-3 p-3 cursor-pointer select-none hover:bg-gray-50 transition-colors"
        onClick={() => setExpanded(e => !e)}
      >
        <GripVertical size={16} className="text-gray-300 shrink-0" />
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center bg-gray-100 shrink-0`}>
          <VIcon size={14} className={vtype.color} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm text-gray-800 truncate">{form.title || "درس جديد"}</div>
          <div className="text-xs text-gray-400">
            {form.videoType === "url" && form.videoUrl && "📎 رابط مرفق"}
            {form.videoType === "upload" && form.videoFilePath && "🎬 فيديو مرفوع"}
            {form.videoType === "google_meet" && form.googleMeetLink && "📹 رابط Meet"}
            {form.isFree && <span className="ml-2 text-green-600 font-bold">• مجاني</span>}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={e => { e.stopPropagation(); handleDelete(); }}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-red-400 hover:bg-red-50 transition-colors"
          >
            <Trash2 size={14} />
          </button>
          {expanded ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gray-100 p-4 space-y-4 bg-gray-50/50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">عنوان الدرس *</label>
              <input
                value={form.title}
                onChange={e => set("title", e.target.value)}
                placeholder="مثال: الدرس الأول — مقدمة"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/30"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">مدة الدرس (دقائق)</label>
              <input
                type="number"
                value={form.duration || ""}
                onChange={e => set("duration", e.target.value ? parseInt(e.target.value) : null)}
                placeholder="45"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/30"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">وصف الدرس</label>
            <textarea
              value={form.description || ""}
              onChange={e => set("description", e.target.value)}
              rows={2}
              placeholder="ماذا سيتعلم الطالب في هذا الدرس؟"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/30 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-600 mb-2">نوع المحتوى</label>
            <div className="flex gap-2 flex-wrap">
              {VIDEO_TYPES.map(vt => {
                const Icon = vt.icon;
                return (
                  <button
                    key={vt.value}
                    type="button"
                    onClick={() => set("videoType", vt.value)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-all ${
                      form.videoType === vt.value
                        ? "border-red-500 bg-red-50 text-red-700"
                        : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                    }`}
                  >
                    <Icon size={14} className={form.videoType === vt.value ? "text-red-600" : vt.color} />
                    {vt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {form.videoType === "url" && (
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">رابط الفيديو (YouTube / Vimeo / API)</label>
              <input
                value={form.videoUrl || ""}
                onChange={e => set("videoUrl", e.target.value)}
                placeholder="https://www.youtube.com/embed/..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/30"
              />
              <p className="text-xs text-gray-400 mt-1">أي رابط YouTube أو Vimeo أو رابط API مباشر</p>
            </div>
          )}

          {form.videoType === "upload" && (
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-2">رفع ملف الفيديو</label>
              {form.videoFilePath ? (
                <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <Play size={16} className="text-green-600 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-green-800 truncate">{form.videoFilePath}</p>
                    <p className="text-xs text-green-600">تم رفع الفيديو بنجاح</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => set("videoFilePath", null)}
                    className="text-green-500 hover:text-red-500"
                  ><X size={14} /></button>
                </div>
              ) : (
                <div
                  onClick={() => fileRef.current?.click()}
                  className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center cursor-pointer hover:border-red-400 hover:bg-red-50/30 transition-all"
                >
                  {uploading ? (
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                      <p className="text-sm text-gray-500">جارٍ الرفع...</p>
                    </div>
                  ) : (
                    <>
                      <Upload size={24} className="mx-auto mb-2 text-gray-300" />
                      <p className="text-sm font-medium text-gray-600">اضغط لرفع فيديو</p>
                      <p className="text-xs text-gray-400 mt-1">MP4 — حد أقصى 500 ميجابايت</p>
                    </>
                  )}
                </div>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="video/mp4,video/*"
                className="hidden"
                onChange={e => {
                  const f = e.target.files?.[0];
                  if (f) handleUploadVideo(f);
                  e.target.value = "";
                }}
              />
            </div>
          )}

          {form.videoType === "google_meet" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">رابط Google Meet</label>
                <input
                  value={form.googleMeetLink || ""}
                  onChange={e => set("googleMeetLink", e.target.value)}
                  placeholder="https://meet.google.com/abc-defg-hij"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/30"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">موعد الجلسة</label>
                <input
                  type="datetime-local"
                  value={form.liveSessionAt ? form.liveSessionAt.slice(0, 16) : ""}
                  onChange={e => set("liveSessionAt", e.target.value ? new Date(e.target.value).toISOString() : null)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/30"
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFree}
                onChange={e => set("isFree", e.target.checked)}
                className="w-4 h-4 accent-red-600"
              />
              <span className="text-sm font-medium text-gray-700">درس مجاني (بدون تسجيل)</span>
            </label>
            <div className="flex-1" />
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 bg-[#E7000B] hover:bg-red-700 disabled:opacity-60 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors"
            >
              <Save size={14} />
              {saving ? "جارٍ الحفظ..." : "حفظ الدرس"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function LessonsEditor({ courseId }: LessonsEditorProps) {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loaded, setLoaded] = useState(false);

  React.useEffect(() => {
    fetch(`${BASE}/api/courses/${courseId}/lessons`, { credentials: "include" })
      .then(r => r.json())
      .then((data: Lesson[]) => {
        setLessons(data.sort((a, b) => a.sortOrder - b.sortOrder));
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, [courseId]);

  const addLesson = () => {
    setLessons(ls => [
      ...ls,
      {
        title: "",
        videoType: "url",
        sortOrder: ls.length,
        isFree: false,
      }
    ]);
  };

  const onSaved = (saved: Lesson, idx: number) => {
    setLessons(ls => ls.map((l, i) => (i === idx ? saved : l)));
  };

  const onDeleted = (id: number, idx: number) => {
    setLessons(ls => ls.filter((_, i) => (id === -1 ? i !== idx : true)).filter(l => l.id !== id));
  };

  if (!loaded) {
    return (
      <div className="p-6 text-center text-gray-400 text-sm">
        جارٍ تحميل الدروس...
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {lessons.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <Video size={32} className="mx-auto mb-2 text-gray-200" />
          <p className="text-sm">لا توجد دروس بعد — أضف درساً لتبدأ</p>
        </div>
      ) : (
        lessons.map((lesson, idx) => (
          <LessonRow
            key={lesson.id ?? `new-${idx}`}
            lesson={lesson}
            courseId={courseId}
            onSaved={saved => onSaved(saved, idx)}
            onDeleted={id => onDeleted(id, idx)}
          />
        ))
      )}
      <button
        type="button"
        onClick={addLesson}
        className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-gray-200 rounded-xl py-3 text-sm font-medium text-gray-500 hover:border-red-400 hover:text-red-600 hover:bg-red-50/30 transition-all"
      >
        <Plus size={16} />
        إضافة درس جديد
      </button>
    </div>
  );
}
