import React, { useState, useRef } from "react";
import { StoreLayout } from "@/components/layout/StoreLayout";
import { Upload, X, Send, CheckCircle2, Image, Phone, User, MessageSquare, Ruler, Hash, Wallet, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useSiteSettings } from "@/lib/site-settings";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

const GOVERNORATES = [
  "القاهرة","الجيزة","الإسكندرية","البحيرة","المنوفية","القليوبية","الشرقية","الدقهلية","الغربية",
  "كفر الشيخ","دمياط","بورسعيد","الإسماعيلية","السويس","شمال سيناء","جنوب سيناء",
  "الفيوم","بني سويف","المنيا","أسيوط","سوهاج","قنا","الأقصر","أسوان","البحر الأحمر",
  "الوادي الجديد","مطروح","أخرى",
];

interface UploadedImage {
  url: string;
  name: string;
}

export function CustomOrderPage() {
  const settings = useSiteSettings();
  const [form, setForm] = useState({
    customer_name: "",
    customer_phone: "",
    customer_email: "",
    governorate: "",
    city: "",
    description: "",
    size: "",
    quantity: "1",
    budget: "",
    notes: "",
  });
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const allowed = Array.from(files).filter(f => f.type.startsWith("image/")).slice(0, 5 - images.length);
    if (allowed.length === 0) { toast.error("أرفق صور فقط (jpg, png, webp)"); return; }
    setUploading(true);
    try {
      const uploaded: UploadedImage[] = [];
      for (const file of allowed) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch(`${BASE}/api/upload`, { method: "POST", credentials: "include", body: fd });
        const data = await res.json();
        if (data.url) uploaded.push({ url: data.url, name: file.name });
      }
      setImages(prev => [...prev, ...uploaded]);
      toast.success(`تم رفع ${uploaded.length} صورة`);
    } catch {
      toast.error("فشل رفع الصور، حاول مرة أخرى");
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (i: number) => setImages(prev => prev.filter((_, idx) => idx !== i));

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customer_name.trim()) { toast.error("الاسم مطلوب"); return; }
    if (!form.customer_phone.trim()) { toast.error("رقم الهاتف مطلوب"); return; }
    if (!form.description.trim()) { toast.error("وصف الطلب مطلوب"); return; }
    setSubmitting(true);
    try {
      const res = await fetch(`${BASE}/api/custom-orders`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, quantity: parseInt(form.quantity) || 1, image_urls: images.map(i => i.url) }),
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error || "حدث خطأ"); }
      setSuccess(true);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <StoreLayout>
        <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
          <div className="w-20 h-20 rounded-full bg-green-500/10 border-2 border-green-500 flex items-center justify-center mb-6 mx-auto">
            <CheckCircle2 size={40} className="text-green-500" />
          </div>
          <h1 className="text-3xl font-black text-gray-900 mb-3">تم إرسال طلبك!</h1>
          <p className="text-gray-500 max-w-sm mb-8">سيتواصل معك فريقنا على الهاتف خلال 24 ساعة لتأكيد تفاصيل طلبك المخصوص.</p>
          <a href="/store" className="bg-[#E7000B] text-white px-8 py-3 rounded-xl font-bold hover:bg-red-700 transition-colors">
            العودة للمتجر
          </a>
        </div>
      </StoreLayout>
    );
  }

  return (
    <StoreLayout>
      {/* Hero */}
      <div className="bg-[#101828] py-14 border-b border-white/10">
        <div className="container px-4 max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-[#E7000B]/15 text-[#E7000B] text-sm font-bold px-4 py-1.5 rounded-full mb-4">
            <MessageSquare size={15} /> طلب مخصوص
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight mb-4">
            اطلب بمقاسك <span className="text-[#E7000B]">وتصميمك</span>
          </h1>
          <p className="text-gray-400 max-w-xl mx-auto">
            مش لاقي اللي يناسبك؟ اطلب منا منتج مخصوص بالمقاس والتصميم اللي تريده، سنتواصل معك لتأكيد التفاصيل.
          </p>
        </div>
      </div>

      <div className="container px-4 max-w-3xl mx-auto py-12">
        <form onSubmit={handleSubmit} className="space-y-8">

          {/* Customer Info */}
          <section className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h2 className="font-black text-lg text-gray-900 mb-5 flex items-center gap-2">
              <User size={20} className="text-[#E7000B]" /> بيانات التواصل
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1.5">الاسم الكامل *</label>
                <input value={form.customer_name} onChange={e => set("customer_name", e.target.value)}
                  placeholder="اسمك الكامل" required
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#E7000B] focus:ring-2 focus:ring-[#E7000B]/10 transition-all"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1.5">رقم الهاتف *</label>
                <div className="relative">
                  <Phone size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="tel" value={form.customer_phone} onChange={e => set("customer_phone", e.target.value)}
                    placeholder="01xxxxxxxxx" required
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-10 text-sm focus:outline-none focus:border-[#E7000B] focus:ring-2 focus:ring-[#E7000B]/10 transition-all"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1.5">البريد الإلكتروني</label>
                <input type="email" value={form.customer_email} onChange={e => set("customer_email", e.target.value)}
                  placeholder="example@email.com"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#E7000B] focus:ring-2 focus:ring-[#E7000B]/10 transition-all"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1.5">المحافظة</label>
                <select value={form.governorate} onChange={e => set("governorate", e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#E7000B] focus:ring-2 focus:ring-[#E7000B]/10 transition-all bg-white">
                  <option value="">اختر المحافظة</option>
                  {GOVERNORATES.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1.5">المدينة / الحي</label>
                <input value={form.city} onChange={e => set("city", e.target.value)}
                  placeholder="مثال: مدينة نصر، الحي العاشر..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#E7000B] focus:ring-2 focus:ring-[#E7000B]/10 transition-all"
                />
              </div>
            </div>
          </section>

          {/* Order Details */}
          <section className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h2 className="font-black text-lg text-gray-900 mb-5 flex items-center gap-2">
              <MessageSquare size={20} className="text-[#E7000B]" /> تفاصيل الطلب
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1.5">وصف الطلب *</label>
                <textarea value={form.description} onChange={e => set("description", e.target.value)}
                  placeholder="اوصف الطلب اللي عايزه بالتفصيل... نوع المنتج، الألوان، الكتابات، أي تفصيلة مهمة"
                  required rows={4}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#E7000B] focus:ring-2 focus:ring-[#E7000B]/10 transition-all resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1.5 flex items-center gap-1">
                    <Ruler size={13} /> المقاس
                  </label>
                  <select value={form.size} onChange={e => set("size", e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#E7000B] focus:ring-2 focus:ring-[#E7000B]/10 transition-all bg-white">
                    <option value="">اختر المقاس</option>
                    {["XS","S","M","L","XL","XXL","XXXL","مقاس مخصوص"].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1.5 flex items-center gap-1">
                    <Hash size={13} /> الكمية
                  </label>
                  <input type="number" value={form.quantity} onChange={e => set("quantity", e.target.value)}
                    min={1} max={999}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#E7000B] focus:ring-2 focus:ring-[#E7000B]/10 transition-all"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1.5 flex items-center gap-1">
                    <Wallet size={13} /> الميزانية التقريبية
                  </label>
                  <input value={form.budget} onChange={e => set("budget", e.target.value)}
                    placeholder="مثال: 500-1000 ج.م"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#E7000B] focus:ring-2 focus:ring-[#E7000B]/10 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1.5">ملاحظات إضافية</label>
                <textarea value={form.notes} onChange={e => set("notes", e.target.value)}
                  placeholder="أي معلومة إضافية تريد إضافتها..."
                  rows={2}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#E7000B] focus:ring-2 focus:ring-[#E7000B]/10 transition-all resize-none"
                />
              </div>
            </div>
          </section>

          {/* Image Upload */}
          <section className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h2 className="font-black text-lg text-gray-900 mb-2 flex items-center gap-2">
              <Image size={20} className="text-[#E7000B]" /> صور مرجعية
            </h2>
            <p className="text-gray-500 text-sm mb-5">ارفع صور للتصميم اللي عايزه (حتى 5 صور)</p>

            {/* Drop Zone */}
            {images.length < 5 && (
              <div
                onDrop={handleDrop}
                onDragOver={e => e.preventDefault()}
                onClick={() => fileRef.current?.click()}
                className="border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center cursor-pointer hover:border-[#E7000B]/50 hover:bg-[#E7000B]/3 transition-all group"
              >
                {uploading ? (
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 size={32} className="text-[#E7000B] animate-spin" />
                    <span className="text-sm text-gray-500">جارٍ الرفع...</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-gray-50 group-hover:bg-[#E7000B]/10 flex items-center justify-center transition-colors">
                      <Upload size={24} className="text-gray-400 group-hover:text-[#E7000B] transition-colors" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-700 group-hover:text-[#E7000B] transition-colors">اضغط أو اسحب الصور هنا</p>
                      <p className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP — حتى {5 - images.length} صور</p>
                    </div>
                  </div>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={e => handleFiles(e.target.files)}
                />
              </div>
            )}

            {/* Preview Grid */}
            {images.length > 0 && (
              <div className="mt-4 grid grid-cols-3 sm:grid-cols-5 gap-3">
                {images.map((img, i) => (
                  <div key={i} className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
                    <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute top-1 right-1 w-6 h-6 bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting || uploading}
            className="w-full bg-[#E7000B] hover:bg-red-700 disabled:opacity-50 text-white font-black text-base py-4 rounded-2xl transition-colors flex items-center justify-center gap-3 shadow-lg shadow-red-600/20"
          >
            {submitting ? (
              <><Loader2 size={20} className="animate-spin" /> جارٍ الإرسال...</>
            ) : (
              <><Send size={20} /> إرسال الطلب</>
            )}
          </button>
        </form>
      </div>
    </StoreLayout>
  );
}
