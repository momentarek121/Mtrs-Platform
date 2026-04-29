import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { useUserAuth } from "@/lib/user-auth";
import { useAdminAuth } from "@/lib/admin-auth";
import { useSiteSettings } from "@/lib/site-settings";
import { Loader2, Eye, EyeOff, LogIn, UserPlus, ArrowLeft, LayoutDashboard } from "lucide-react";
import { toast } from "sonner";

const DEFAULT_LOGO = "https://i.postimg.cc/VNpT3gbG/logo_of_team.jpg";

export function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login: userLogin, register } = useUserAuth();
  const { login: adminLogin } = useAdminAuth();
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
        // ── Try admin login first ──────────────────────────────────
        try {
          await adminLogin(form.email, form.password);
          // Success → owner goes to dashboard
          toast.success("مرحباً بك! جارٍ التوجيه للوحة الإدارة…");
          navigate("/admin");
          return;
        } catch {
          // Not an admin → fall through to regular user login
        }

        // ── Regular user login ──────────────────────────────────────
        await userLogin(form.email, form.password);
        toast.success("مرحباً بك!");
        navigate("/courses");

      } else {
        // ── Register ────────────────────────────────────────────────
        if (!form.name)                          { toast.error("الاسم مطلوب"); return; }
        if (form.password !== form.confirm)      { toast.error("كلمتا المرور غير متطابقتين"); return; }
        if (form.password.length < 6)            { toast.error("كلمة المرور 6 أحرف على الأقل"); return; }

        await register(form.name, form.email, form.phone, form.password);
        toast.success("تم إنشاء حسابك بنجاح!");
        navigate("/courses");
      }
    } catch (err: any) {
      toast.error(err?.message || "فشل تسجيل الدخول، تحقق من البيانات");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101828] flex items-center justify-center p-4 relative">
      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(231,0,11,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(231,0,11,0.4) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      {/* Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-[#E7000B]/5 blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Back */}
        <Link href="/" className="flex items-center gap-2 text-gray-500 hover:text-white text-sm mb-6 w-fit transition-colors">
          <ArrowLeft size={15} /> العودة للرئيسية
        </Link>

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-[#101828] px-8 pt-8 pb-6 text-center">
            <img
              src={logo}
              alt="MTR"
              className="w-16 h-16 rounded-2xl object-contain mx-auto mb-3 border-2 border-[#E7000B] shadow-lg shadow-[#E7000B]/30"
            />
            <div className="text-white font-black text-xl tracking-tight">MTR</div>
            <div className="text-gray-400 text-sm mt-1">
              {mode === "login" ? "تسجيل الدخول لحسابك" : "إنشاء حساب جديد"}
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-100">
            <button
              onClick={() => setMode("login")}
              className={`flex-1 py-3.5 text-sm font-black flex items-center justify-center gap-2 transition-colors ${
                mode === "login"
                  ? "text-[#E7000B] border-b-2 border-[#E7000B]"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <LogIn size={15} /> تسجيل الدخول
            </button>
            <button
              onClick={() => setMode("register")}
              className={`flex-1 py-3.5 text-sm font-black flex items-center justify-center gap-2 transition-colors ${
                mode === "register"
                  ? "text-[#E7000B] border-b-2 border-[#E7000B]"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <UserPlus size={15} /> إنشاء حساب
            </button>
          </div>

          {/* Form */}
          <form onSubmit={submit} className="p-6 space-y-4">
            {mode === "register" && (
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1.5">
                  الاسم الكامل
                </label>
                <input
                  value={form.name}
                  onChange={e => set("name", e.target.value)}
                  placeholder="اسمك الكامل"
                  required
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#E7000B] focus:ring-2 focus:ring-[#E7000B]/10 transition-all"
                />
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1.5">
                البريد الإلكتروني
              </label>
              <input
                type="email"
                value={form.email}
                onChange={e => set("email", e.target.value)}
                placeholder="example@email.com"
                required
                autoComplete="email"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#E7000B] focus:ring-2 focus:ring-[#E7000B]/10 transition-all"
              />
            </div>

            {mode === "register" && (
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1.5">
                  رقم الهاتف <span className="text-gray-400 font-normal normal-case">(اختياري)</span>
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={e => set("phone", e.target.value)}
                  placeholder="01xxxxxxxxx"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#E7000B] focus:ring-2 focus:ring-[#E7000B]/10 transition-all"
                />
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1.5">
                كلمة المرور
              </label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={form.password}
                  onChange={e => set("password", e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:border-[#E7000B] focus:ring-2 focus:ring-[#E7000B]/10 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {mode === "register" && (
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1.5">
                  تأكيد كلمة المرور
                </label>
                <input
                  type="password"
                  value={form.confirm}
                  onChange={e => set("confirm", e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="new-password"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#E7000B] focus:ring-2 focus:ring-[#E7000B]/10 transition-all"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#E7000B] hover:bg-red-700 disabled:opacity-60 text-white rounded-xl py-3.5 font-black text-sm transition-all flex items-center justify-center gap-2 mt-2 shadow-lg shadow-[#E7000B]/20 active:scale-95"
            >
              {loading ? (
                <><Loader2 size={18} className="animate-spin" /> جارٍ المعالجة...</>
              ) : mode === "login" ? (
                <><LogIn size={18} /> دخول</>
              ) : (
                <><UserPlus size={18} /> إنشاء الحساب</>
              )}
            </button>

            {mode === "login" && (
              <p className="text-center text-xs text-gray-400 pt-1">
                ليس لديك حساب؟{" "}
                <button
                  type="button"
                  onClick={() => setMode("register")}
                  className="text-[#E7000B] font-bold hover:underline"
                >
                  سجّل الآن مجاناً
                </button>
              </p>
            )}
          </form>
        </div>

        {/* Admin access */}
        <div className="mt-5 text-center">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-300 text-xs transition-colors border border-white/10 hover:border-white/20 rounded-full px-4 py-2"
          >
            <LayoutDashboard size={13} />
            لوحة التحكم — للمشرفين فقط
          </Link>
        </div>
      </div>
    </div>
  );
}
