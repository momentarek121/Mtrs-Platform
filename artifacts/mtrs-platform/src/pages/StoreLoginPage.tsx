import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { useUserAuth } from "@/lib/user-auth";
import { useSiteSettings } from "@/lib/site-settings";
import { Loader2, Eye, EyeOff, LogIn, UserPlus, ShoppingBag, ArrowRight } from "lucide-react";
import { toast } from "sonner";

const DEFAULT_LOGO = "https://i.postimg.cc/VNpT3gbG/logo_of_team.jpg";

export function StoreLoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, register } = useUserAuth();
  const settings = useSiteSettings();
  const [, navigate] = useLocation();

  const logo = settings.site_logo_url || DEFAULT_LOGO;
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      if (mode === "login") {
        await login(form.email, form.password);
        toast.success("مرحباً بك في المتجر!");
        navigate("/store");
      } else {
        if (!form.name.trim()) { toast.error("الاسم مطلوب"); setLoading(false); return; }
        if (form.password !== form.confirm) { toast.error("كلمتا المرور غير متطابقتين"); setLoading(false); return; }
        if (form.password.length < 6) { toast.error("كلمة المرور 6 أحرف على الأقل"); setLoading(false); return; }
        await register(form.name, form.email, form.phone, form.password);
        toast.success("تم إنشاء حسابك!");
        navigate("/store");
      }
    } catch (e: any) {
      toast.error(e.message || "حدث خطأ، حاول مرة أخرى");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101828] flex flex-col items-center justify-center p-4 relative">
      <div className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(rgba(231,0,11,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(231,0,11,0.5) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="w-full max-w-md relative z-10">
        {/* Back */}
        <Link href="/store" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-6 w-fit transition-colors group">
          <ShoppingBag size={16} className="group-hover:text-[#E7000B] transition-colors" />
          العودة للمتجر
          <ArrowRight size={14} />
        </Link>

        {/* Admin shortcut */}
        <a href="/admin/login" className="flex items-center justify-center gap-2 text-xs text-gray-600 hover:text-gray-400 mb-3 transition-colors">
          <span className="border border-gray-700 rounded px-2 py-0.5">مدير الموقع؟ ادخل من هنا</span>
        </a>

        <div className="bg-[#1a2436] rounded-3xl shadow-2xl overflow-hidden border border-white/10">
          {/* Header */}
          <div className="bg-gradient-to-br from-[#0c1525] to-[#1a2436] p-8 text-center border-b border-white/10">
            <img src={logo} alt="MTRS" className="w-16 h-16 rounded-2xl object-contain mx-auto mb-3 border-2 border-[#E7000B]" />
            <div className="text-white font-black text-xl">MTRS <span className="text-[#E7000B]">Store</span></div>
            <div className="text-gray-400 text-sm mt-1">
              {mode === "login" ? "سجّل دخولك لمتابعة طلباتك" : "إنشاء حساب جديد في المتجر"}
            </div>
          </div>

          {/* Toggle */}
          <div className="flex border-b border-white/10">
            <button onClick={() => setMode("login")}
              className={`flex-1 py-3.5 text-sm font-black flex items-center justify-center gap-2 transition-colors
                ${mode === "login" ? "text-[#E7000B] border-b-2 border-[#E7000B] bg-[#E7000B]/5" : "text-gray-500 hover:text-gray-300"}`}>
              <LogIn size={16} /> تسجيل الدخول
            </button>
            <button onClick={() => setMode("register")}
              className={`flex-1 py-3.5 text-sm font-black flex items-center justify-center gap-2 transition-colors
                ${mode === "register" ? "text-[#E7000B] border-b-2 border-[#E7000B] bg-[#E7000B]/5" : "text-gray-500 hover:text-gray-300"}`}>
              <UserPlus size={16} /> حساب جديد
            </button>
          </div>

          <form onSubmit={submit} className="p-6 space-y-4">
            {mode === "register" && (
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wide block mb-1.5">الاسم الكامل</label>
                <input value={form.name} onChange={e => set("name", e.target.value)}
                  placeholder="اسمك الكامل" required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#E7000B] focus:ring-2 focus:ring-[#E7000B]/20 transition-all"
                />
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wide block mb-1.5">البريد الإلكتروني</label>
              <input type="email" value={form.email} onChange={e => set("email", e.target.value)}
                placeholder="example@email.com" required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#E7000B] focus:ring-2 focus:ring-[#E7000B]/20 transition-all"
              />
            </div>

            {mode === "register" && (
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wide block mb-1.5">رقم الهاتف</label>
                <input type="tel" value={form.phone} onChange={e => set("phone", e.target.value)}
                  placeholder="01xxxxxxxxx" required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#E7000B] focus:ring-2 focus:ring-[#E7000B]/20 transition-all"
                />
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wide block mb-1.5">كلمة المرور</label>
              <div className="relative">
                <input type={showPass ? "text" : "password"}
                  value={form.password} onChange={e => set("password", e.target.value)}
                  placeholder="••••••••" required minLength={6}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 pr-12 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#E7000B] focus:ring-2 focus:ring-[#E7000B]/20 transition-all"
                />
                <button type="button" onClick={() => setShowPass(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {mode === "register" && (
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wide block mb-1.5">تأكيد كلمة المرور</label>
                <input type="password" value={form.confirm} onChange={e => set("confirm", e.target.value)}
                  placeholder="••••••••" required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#E7000B] focus:ring-2 focus:ring-[#E7000B]/20 transition-all"
                />
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full bg-[#E7000B] hover:bg-red-700 disabled:opacity-50 text-white rounded-xl py-3.5 font-black text-sm transition-colors flex items-center justify-center gap-2 mt-2">
              {loading ? (
                <><Loader2 size={18} className="animate-spin" /> جارٍ المعالجة...</>
              ) : mode === "login" ? (
                <><LogIn size={18} /> تسجيل الدخول</>
              ) : (
                <><UserPlus size={18} /> إنشاء الحساب</>
              )}
            </button>

            {mode === "login" && (
              <p className="text-center text-xs text-gray-500 pt-1">
                ليس لديك حساب؟{" "}
                <button type="button" onClick={() => setMode("register")} className="text-[#E7000B] font-bold hover:underline">
                  سجّل الآن
                </button>
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
