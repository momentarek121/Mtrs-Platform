import React, { useState } from "react";
import { Link } from "wouter";
import { MTRSNavbar } from "@/components/layout/MTRSNavbar";
import { useUserAuth } from "@/lib/user-auth";
import { Eye, EyeOff, Loader2, LogOut, LogIn, UserPlus, Bell, CheckCircle2, Sword, Shield, Trophy, Flame, BookOpen, Star } from "lucide-react";
import { toast } from "sonner";

const TEAM_BG   = "https://i.postimg.cc/CKzXPXd9/2.jpg";
const TEAM_LOGO = "https://i.postimg.cc/VNpT3gbG/logo_of_team.jpg";

/* ─── Login / Register panel ─── */
function LoginPanel() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { user, login, register, logout } = useUserAuth();
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      if (mode === "login") {
        await login(form.email, form.password);
        toast.success("مرحباً بك!");
      } else {
        if (!form.name)  { toast.error("الاسم مطلوب"); return; }
        if (form.password !== form.confirm) { toast.error("كلمتا المرور غير متطابقتين"); return; }
        if (form.password.length < 6) { toast.error("كلمة المرور 6 أحرف على الأقل"); return; }
        await register(form.name, form.email, form.phone, form.password);
        toast.success("تم إنشاء حسابك بنجاح!");
      }
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return (
      <div className="bg-[#101828]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#E7000B] flex items-center justify-center text-white font-black text-sm">
              {(user as any).name?.[0]?.toUpperCase() || "U"}
            </div>
            <div>
              <span className="text-white text-sm font-bold">{(user as any).name}</span>
              <span className="text-gray-400 text-xs block">{(user as any).email}</span>
            </div>
          </div>
          <button onClick={logout} className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-400 transition-colors">
            <LogOut size={14} /> تسجيل الخروج
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#101828] border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 pt-5 pb-0">
        <div className="flex gap-1 border-b border-white/10">
          {(["login","register"] as const).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-black transition-all border-b-2 -mb-px ${
                mode === m ? "text-white border-[#E7000B]" : "text-gray-500 border-transparent hover:text-gray-300"
              }`}
            >
              {m === "login" ? <><LogIn size={14} />تسجيل الدخول</> : <><UserPlus size={14} />إنشاء حساب</>}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="py-4">
          <div className="flex flex-wrap gap-3 items-end">
            {mode === "register" && (
              <div className="flex-1 min-w-[150px]">
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wide block mb-1">الاسم</label>
                <input value={form.name} onChange={e => set("name", e.target.value)} placeholder="الاسم الكامل" required
                  className="w-full bg-gray-900 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#E7000B]/60 transition-all" />
              </div>
            )}
            <div className="flex-1 min-w-[200px]">
              <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wide block mb-1">البريد الإلكتروني</label>
              <input type="email" value={form.email} onChange={e => set("email", e.target.value)} placeholder="example@email.com" required
                className="w-full bg-gray-900 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#E7000B]/60 transition-all" />
            </div>
            {mode === "register" && (
              <div className="flex-1 min-w-[130px]">
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wide block mb-1">الهاتف</label>
                <input type="tel" value={form.phone} onChange={e => set("phone", e.target.value)} placeholder="01xxxxxxxxx"
                  className="w-full bg-gray-900 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#E7000B]/60 transition-all" />
              </div>
            )}
            <div className="flex-1 min-w-[160px]">
              <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wide block mb-1">كلمة المرور</label>
              <div className="relative">
                <input type={showPass ? "text" : "password"} value={form.password} onChange={e => set("password", e.target.value)}
                  placeholder="••••••••" required minLength={6}
                  className="w-full bg-gray-900 border border-white/15 rounded-xl px-3 py-2.5 pr-10 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#E7000B]/60 transition-all" />
                <button type="button" onClick={() => setShowPass(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            {mode === "register" && (
              <div className="flex-1 min-w-[160px]">
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wide block mb-1">تأكيد المرور</label>
                <input type="password" value={form.confirm} onChange={e => set("confirm", e.target.value)} placeholder="••••••••" required
                  className="w-full bg-gray-900 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#E7000B]/60 transition-all" />
              </div>
            )}
            <button type="submit" disabled={loading}
              className="bg-[#E7000B] hover:bg-red-700 text-white rounded-xl px-6 py-2.5 font-black text-sm transition-colors flex items-center gap-2 whitespace-nowrap h-[42px] disabled:opacity-60">
              {loading ? <Loader2 size={16} className="animate-spin" /> : mode === "login" ? <><LogIn size={15} />دخول</> : <><UserPlus size={15} />سجّل</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─── Notify form ─── */
function NotifyForm() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "إشعار كورسات", email, phone: "", source: "courses_notify" }),
      });
    } catch {
      // fail silently — still show success
    } finally {
      setLoading(false);
    }
    setDone(true);
    toast.success("تم التسجيل! سنعلمك عند إطلاق الكورسات 🚀");
  };
  if (done) {
    return (
      <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/30 rounded-2xl px-6 py-4 text-green-400">
        <CheckCircle2 size={22} className="flex-shrink-0" />
        <div>
          <div className="font-black text-sm">تم التسجيل!</div>
          <div className="text-xs opacity-80">سنرسل لك إشعاراً فور إطلاق الكورسات</div>
        </div>
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="flex gap-2 w-full max-w-md">
      <input
        type="email" value={email} onChange={e => setEmail(e.target.value)}
        placeholder="بريدك الإلكتروني..."
        required
        className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-400 focus:outline-none focus:border-[#E7000B]/60 transition-all backdrop-blur-sm"
      />
      <button type="submit" disabled={loading}
        className="bg-[#E7000B] hover:bg-red-700 disabled:opacity-70 text-white rounded-xl px-5 py-3 font-black text-sm transition-colors flex items-center gap-2 whitespace-nowrap">
        {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Bell size={15} />}
        أعلمني
      </button>
    </form>
  );
}

/* ─── Main Page ─── */
export function CoursesPage() {
  const UPCOMING = [
    { icon: Sword,   title: "أساسيات الجوجيتسو",      sub: "مبتدئ",        color: "#22C55E", delay: "قريباً" },
    { icon: Shield,  title: "تقنيات الجاردينج",         sub: "متوسط",        color: "#F59E0B", delay: "قريباً" },
    { icon: Flame,   title: "التشوك والساب",            sub: "متوسط — متقدم", color: "#E7000B", delay: "قريباً" },
    { icon: Trophy,  title: "تدريب البطولات",           sub: "متقدم",        color: "#A855F7", delay: "قريباً" },
    { icon: BookOpen,title: "نظرية وتكتيكات الجوجيتسو", sub: "الكل",         color: "#06B6D4", delay: "قريباً" },
    { icon: Star,    title: "برنامج الأطفال والناشئين", sub: "أطفال",        color: "#F59E0B", delay: "قريباً" },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      <MTRSNavbar />

      <div className="pt-16 md:pt-20">
        <LoginPanel />
      </div>

      {/* ─── HERO ─── */}
      <section className="relative min-h-[680px] flex items-center justify-center overflow-hidden">
        {/* BG */}
        <div className="absolute inset-0">
          <img src={TEAM_BG} alt="" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/80 to-black" />
          {/* Grid lines */}
          <div className="absolute inset-0 opacity-[0.04]" style={{
            backgroundImage: "linear-gradient(#E7000B 1px, transparent 1px), linear-gradient(90deg, #E7000B 1px, transparent 1px)",
            backgroundSize: "60px 60px"
          }} />
          {/* Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[#E7000B]/5 blur-3xl pointer-events-none" />
        </div>

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-[#E7000B]/30 blur-xl scale-150" />
              <img src={TEAM_LOGO} alt="MTR" className="relative w-24 h-24 rounded-2xl border-2 border-[#E7000B] shadow-2xl shadow-[#E7000B]/40 object-contain" />
            </div>
          </div>

          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-[#E7000B]/20 border border-[#E7000B]/40 text-[#E7000B] text-sm font-black px-5 py-2 rounded-full mb-6 uppercase tracking-widest">
            <Flame size={14} className="animate-pulse" />
            قريباً — Coming Soon
          </div>

          {/* Title */}
          <h1 className="text-5xl md:text-8xl font-black uppercase tracking-tighter leading-none mb-6">
            <span className="text-white">MTR</span><br />
            <span className="text-[#E7000B]">Courses</span>
          </h1>

          <p className="text-gray-300 text-lg md:text-2xl max-w-2xl mx-auto leading-relaxed mb-4 font-medium">
            منصة تدريب BJJ الأولى في مصر
          </p>
          <p className="text-gray-500 text-sm md:text-base max-w-xl mx-auto mb-10">
            نحن نحضّر لك كورسات احترافية مع أبطال فريق MTR. سجّل بريدك الآن وكن أول من يعرف عند الإطلاق.
          </p>

          {/* Notify form */}
          <div className="flex justify-center mb-10">
            <NotifyForm />
          </div>

          {/* Stats */}
          <div className="flex flex-wrap justify-center gap-6 md:gap-10">
            {[
              { value: "200+", label: "ميدالية بطولات" },
              { value: "500+", label: "متدرب مسجل" },
            ].map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="text-3xl font-black text-[#E7000B]">{value}</div>
                <div className="text-gray-500 text-xs font-medium mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-40">
          <div className="w-px h-12 bg-gradient-to-b from-white/40 to-transparent" />
          <div className="w-4 h-4 border-2 border-white/40 rounded-full animate-bounce" />
        </div>
      </section>

      {/* ─── UPCOMING COURSES ─── */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 text-gray-400 text-xs font-bold px-4 py-2 rounded-full mb-4 uppercase tracking-widest">
            <BookOpen size={12} /> الكورسات القادمة
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-white mb-3">
            ماذا ستجد في <span className="text-[#E7000B]">MTR Courses</span>
          </h2>
          <p className="text-gray-500 text-sm md:text-base max-w-lg mx-auto">
            6 كورسات متكاملة تغطي كل مستويات الجوجيتسو — من المبتدئين إلى المحترفين
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {UPCOMING.map(({ icon: Icon, title, sub, color, delay }, i) => (
            <div
              key={i}
              className="relative group bg-gray-950 border border-white/10 rounded-2xl p-6 hover:border-white/20 hover:-translate-y-1 transition-all duration-300 overflow-hidden"
            >
              {/* BG glow */}
              <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-10 transition-opacity" style={{ backgroundColor: color }} />

              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: color + "20", border: `1px solid ${color}40` }}>
                  <Icon size={22} style={{ color }} />
                </div>
                <span className="bg-white/10 text-gray-400 text-[11px] font-bold px-3 py-1 rounded-full">{delay}</span>
              </div>

              <h3 className="font-black text-white text-base leading-tight mb-2 group-hover:text-white transition-colors">
                {title}
              </h3>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                <span className="text-xs font-medium" style={{ color }}>{sub}</span>
              </div>

              {/* Locked overlay */}
              <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="bg-white/5 border border-white/10 rounded-xl p-2 text-center text-xs text-gray-400 backdrop-blur-sm">
                  🔒 سيكون متاح قريباً
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="px-4 pb-20">
        <div className="max-w-3xl mx-auto relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#E7000B]/20 via-black to-black border border-[#E7000B]/30 p-10 md:p-14 text-center">
          <div className="absolute inset-0 opacity-5 pointer-events-none">
            <img src={TEAM_LOGO} alt="" className="w-full h-full object-contain scale-150" />
          </div>
          <div className="relative">
            <h2 className="text-2xl md:text-4xl font-black text-white mb-3">
              مستعد تبقى <span className="text-[#E7000B]">بطل؟</span>
            </h2>
            <p className="text-gray-400 text-sm md:text-base mb-8 max-w-lg mx-auto">
              سجّل بريدك دلوقتي وكن من أول 100 شخص يحصلوا على خصم 20% عند إطلاق الكورسات.
            </p>
            <div className="flex justify-center">
              <NotifyForm />
            </div>
            <div className="flex items-center justify-center gap-2 mt-4 text-gray-500 text-xs">
              <CheckCircle2 size={13} className="text-green-500" />
              بدون سبام — يمكنك إلغاء الاشتراك في أي وقت
            </div>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="bg-black border-t border-white/10 py-6 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-3">
            <img src={TEAM_LOGO} alt="MTR" className="w-8 h-8 rounded-lg object-contain" />
            <span className="text-white font-black text-sm">MTR</span>
          </Link>
          <div className="text-gray-600 text-xs">© {new Date().getFullYear()} MTR. All rights reserved.</div>
          <Link href="/store" className="text-gray-500 text-xs hover:text-white transition-colors">
            MTR Store ←
          </Link>
        </div>
      </footer>
    </div>
  );
}
