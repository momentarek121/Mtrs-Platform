import React, { useState } from "react";
import { Link } from "wouter";
import { MTRSNavbar } from "@/components/layout/MTRSNavbar";
import { useListCourses, useListCategories } from "@workspace/api-client-react";
import { useUserAuth } from "@/lib/user-auth";
import { Search, Clock, Star, Trophy, Users, BookOpen, LogIn, UserPlus, Eye, EyeOff, Loader2, LogOut, Filter, ArrowRight, ChevronRight } from "lucide-react";
import { toast } from "sonner";

const TEAM_BG = "https://i.postimg.cc/CKzXPXd9/2.jpg";
const TEAM_LOGO = "https://i.postimg.cc/VNpT3gbG/logo_of_team.jpg";

const LEVEL_MAP: Record<string, { label: string; color: string; bg: string }> = {
  beginner:     { label: "Beginner",     color: "text-green-400",  bg: "bg-green-500/20 border-green-500/40" },
  intermediate: { label: "Intermediate", color: "text-yellow-400", bg: "bg-yellow-500/20 border-yellow-500/40" },
  advanced:     { label: "Advanced",     color: "text-red-400",    bg: "bg-red-500/20 border-red-500/40" },
  all:          { label: "All Levels",   color: "text-blue-400",   bg: "bg-blue-500/20 border-blue-500/40" },
};

function CourseCard({ course }: { course: any }) {
  const level = LEVEL_MAP[course.level] || LEVEL_MAP["all"];
  const isDiscounted = course.discountPrice !== null && course.discountPrice !== undefined && course.discountPrice < course.price;

  return (
    <Link href={`/courses/${course.id}`} className="group block">
      <div className="bg-gray-900 border border-white/10 rounded-2xl overflow-hidden hover:border-red-600/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-red-600/10 h-full flex flex-col">
        {/* Thumbnail */}
        <div className="relative aspect-video overflow-hidden bg-gray-800">
          <img
            src={course.thumbnailUrl || "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800&q=80"}
            alt={course.title}
            className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900/90 via-gray-900/30 to-transparent" />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex gap-2">
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full border backdrop-blur-sm ${level.bg} ${level.color}`}>
              {level.label}
            </span>
            {course.featured && (
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-red-600/90 text-white border border-red-500 backdrop-blur-sm">
                ⭐ Featured
              </span>
            )}
          </div>

          {/* Duration & Rating */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
            {course.duration ? (
              <div className="flex items-center gap-1.5 text-white/90 text-xs font-medium bg-black/60 backdrop-blur-sm px-2 py-1 rounded-full">
                <Clock size={12} className="text-red-400" />
                {course.duration}h
              </div>
            ) : <div />}
            {course.rating ? (
              <div className="flex items-center gap-1 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-bold text-yellow-400">
                <Star size={12} className="fill-current" />
                {course.rating.toFixed(1)}
              </div>
            ) : (
              <div className="bg-black/60 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-bold text-gray-400">New</div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col flex-1">
          <h3 className="font-black text-white text-base md:text-lg leading-tight mb-2 group-hover:text-red-400 transition-colors line-clamp-2">
            {course.title}
          </h3>
          {course.description && (
            <p className="text-gray-400 text-sm leading-relaxed mb-4 line-clamp-2 flex-1">
              {course.description}
            </p>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/10">
            <div>
              {isDiscounted ? (
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-black text-red-500">{course.discountPrice} EGP</span>
                  <span className="text-sm text-gray-500 line-through">{course.price} EGP</span>
                </div>
              ) : (
                <span className="text-xl font-black text-white">{course.price > 0 ? `${course.price} EGP` : "Free"}</span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-red-500 group-hover:text-red-400 text-sm font-bold transition-colors">
              Enroll <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-gray-900 border border-white/10 rounded-2xl overflow-hidden animate-pulse">
      <div className="aspect-video bg-gray-800" />
      <div className="p-5 space-y-3">
        <div className="h-5 bg-gray-800 rounded-lg w-3/4" />
        <div className="h-4 bg-gray-800 rounded w-full" />
        <div className="h-4 bg-gray-800 rounded w-2/3" />
        <div className="h-px bg-white/5 my-2" />
        <div className="flex justify-between items-center">
          <div className="h-6 bg-gray-800 rounded w-24" />
          <div className="h-4 bg-gray-800 rounded w-16" />
        </div>
      </div>
    </div>
  );
}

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
        if (!form.name) { toast.error("الاسم مطلوب"); setLoading(false); return; }
        if (form.password !== form.confirm) { toast.error("كلمتا المرور غير متطابقتين"); setLoading(false); return; }
        if (form.password.length < 6) { toast.error("كلمة المرور 6 أحرف على الأقل"); setLoading(false); return; }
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
      <div className="bg-[#101828]/80 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-white font-black text-sm">
              {(user as any).name?.[0]?.toUpperCase() || "U"}
            </div>
            <div>
              <span className="text-white text-sm font-bold">{(user as any).name}</span>
              <span className="text-gray-400 text-xs block">{(user as any).email}</span>
            </div>
          </div>
          <button onClick={() => logout()} className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-400 transition-colors">
            <LogOut size={14} /> تسجيل الخروج
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#101828] border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 pt-6 pb-0">
        {/* Tabs */}
        <div className="flex gap-1 border-b border-white/10 mb-0">
          <button
            onClick={() => setMode("login")}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-black transition-all border-b-2 -mb-px ${
              mode === "login"
                ? "text-white border-[#E7000B]"
                : "text-gray-500 border-transparent hover:text-gray-300"
            }`}
          >
            <LogIn size={15} /> تسجيل الدخول
          </button>
          <button
            onClick={() => setMode("register")}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-black transition-all border-b-2 -mb-px ${
              mode === "register"
                ? "text-white border-[#E7000B]"
                : "text-gray-500 border-transparent hover:text-gray-300"
            }`}
          >
            <UserPlus size={15} /> إنشاء حساب
          </button>
        </div>

        {/* Form */}
        <form onSubmit={submit} className="py-5">
          <div className="flex flex-wrap gap-3 items-end">
            {mode === "register" && (
              <div className="flex-1 min-w-[160px]">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide block mb-1">الاسم</label>
                <input
                  value={form.name} onChange={e => set("name", e.target.value)}
                  placeholder="الاسم الكامل" required
                  className="w-full bg-gray-900 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#E7000B]/60 focus:ring-1 focus:ring-[#E7000B]/30 transition-all"
                />
              </div>
            )}
            <div className="flex-1 min-w-[200px]">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide block mb-1">البريد الإلكتروني</label>
              <input
                type="email" value={form.email} onChange={e => set("email", e.target.value)}
                placeholder="example@email.com" required
                className="w-full bg-gray-900 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#E7000B]/60 focus:ring-1 focus:ring-[#E7000B]/30 transition-all"
              />
            </div>
            {mode === "register" && (
              <div className="flex-1 min-w-[140px]">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide block mb-1">الهاتف (اختياري)</label>
                <input
                  type="tel" value={form.phone} onChange={e => set("phone", e.target.value)}
                  placeholder="01xxxxxxxxx"
                  className="w-full bg-gray-900 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#E7000B]/60 focus:ring-1 focus:ring-[#E7000B]/30 transition-all"
                />
              </div>
            )}
            <div className="flex-1 min-w-[160px]">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide block mb-1">كلمة المرور</label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={form.password} onChange={e => set("password", e.target.value)}
                  placeholder="••••••••" required minLength={6}
                  className="w-full bg-gray-900 border border-white/15 rounded-xl px-3 py-2.5 pr-10 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#E7000B]/60 focus:ring-1 focus:ring-[#E7000B]/30 transition-all"
                />
                <button type="button" onClick={() => setShowPass(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            {mode === "register" && (
              <div className="flex-1 min-w-[160px]">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wide block mb-1">تأكيد المرور</label>
                <input
                  type="password" value={form.confirm} onChange={e => set("confirm", e.target.value)}
                  placeholder="••••••••" required
                  className="w-full bg-gray-900 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#E7000B]/60 focus:ring-1 focus:ring-[#E7000B]/30 transition-all"
                />
              </div>
            )}
            <button type="submit" disabled={loading}
              className="bg-[#E7000B] hover:bg-red-700 text-white rounded-xl px-6 py-2.5 font-black text-sm transition-colors flex items-center gap-2 whitespace-nowrap h-[42px]">
              {loading ? <Loader2 size={16} className="animate-spin" /> : mode === "login" ? <><LogIn size={15} /> دخول</> : <><UserPlus size={15} /> سجّل</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function CoursesPage() {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");

  const { data: courses = [], isLoading } = useListCourses({ status: "published" });
  const { data: categories = [] } = useListCategories();

  const filtered = courses.filter((c) => {
    const q = search.toLowerCase();
    const matchSearch = !q || c.title.toLowerCase().includes(q) || (c.description || "").toLowerCase().includes(q);
    const matchCat = categoryFilter === "all" || c.categoryId?.toString() === categoryFilter;
    const matchLevel = levelFilter === "all" || c.level === levelFilter;
    return matchSearch && matchCat && matchLevel;
  });

  return (
    <div className="min-h-screen bg-black text-white">
      <MTRSNavbar />

      {/* ─── LOGIN PANEL ─── */}
      <div className="pt-16 md:pt-20">
        <LoginPanel />
      </div>

      {/* ─── HERO ─── */}
      <section className="relative pt-14 pb-16 px-4 overflow-hidden">
        <div className="absolute inset-0">
          <img src={TEAM_BG} alt="" className="w-full h-full object-cover opacity-15" />
          <div className="absolute inset-0 bg-gradient-to-b from-black via-black/90 to-black" />
          <div className="absolute top-0 left-1/3 w-px h-full bg-red-600 opacity-20" />
          <div className="absolute top-0 right-1/3 w-px h-full bg-red-600 opacity-20" />
        </div>

        <div className="relative max-w-6xl mx-auto text-center">
          <div className="flex justify-center mb-6">
            <div className="bg-red-600/20 border border-red-600/40 rounded-full px-5 py-2 flex items-center gap-2 text-red-400 text-sm font-semibold">
              <BookOpen size={15} /> Training Programs
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-black mb-4">
            MTR <span className="text-red-600">Courses</span>
          </h1>
          <p className="text-gray-400 text-base md:text-xl max-w-2xl mx-auto mb-6">
            Join Egypt's top BJJ team and train like a champion. Courses designed by world-class coaches.
          </p>

          {/* Stats bar */}
          <div className="flex flex-wrap justify-center gap-8 mt-8">
            {[
              { icon: Trophy, value: "200+", label: "Medals Won" },
              { icon: Users, value: `${courses.length}+`, label: "Active Courses" },
              { icon: Star, value: "4.9", label: "Avg Rating" },
            ].map(({ icon: Icon, value, label }) => (
              <div key={label} className="text-center">
                <div className="text-2xl font-black text-red-500">{value}</div>
                <div className="text-gray-500 text-xs font-medium">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FILTER BAR ─── */}
      <div className="sticky top-16 md:top-20 z-30 bg-black/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
            <input
              type="text"
              placeholder="Search courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-gray-900 border border-white/15 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-red-600/50 focus:ring-1 focus:ring-red-600/30 transition-all"
            />
          </div>

          {/* Category filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-gray-900 border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-red-600/50 cursor-pointer"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id.toString()}>{cat.name}</option>
            ))}
          </select>

          {/* Level filter */}
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="bg-gray-900 border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-red-600/50 cursor-pointer"
          >
            <option value="all">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
            <option value="all">All Levels</option>
          </select>

          {(search || categoryFilter !== "all" || levelFilter !== "all") && (
            <button
              onClick={() => { setSearch(""); setCategoryFilter("all"); setLevelFilter("all"); }}
              className="text-gray-400 hover:text-red-500 text-xs font-medium transition-colors whitespace-nowrap px-2"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* ─── COURSES GRID ─── */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => <SkeletonCard key={i} />)}
          </div>
        ) : filtered.length > 0 ? (
          <>
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-400 text-sm">
                Showing <span className="text-white font-semibold">{filtered.length}</span> {filtered.length === 1 ? "course" : "courses"}
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((c) => <CourseCard key={c.id} course={c} />)}
            </div>
          </>
        ) : (
          <div className="text-center py-24 border border-white/10 rounded-2xl">
            <Filter className="mx-auto h-12 w-12 text-gray-600 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No courses found</h3>
            <p className="text-gray-500 mb-6">Try adjusting your filters or search query.</p>
            <button
              onClick={() => { setSearch(""); setCategoryFilter("all"); setLevelFilter("all"); }}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-bold text-sm transition-colors"
            >
              Clear filters
            </button>
          </div>
        )}
      </section>

      {/* ─── CTA BANNER ─── */}
      <section className="px-4 pb-16">
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-red-900/40 to-gray-900/60 border border-red-600/30 rounded-3xl p-8 md:p-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-5">
            <img src={TEAM_LOGO} alt="" className="w-full h-full object-contain" />
          </div>
          <h2 className="relative text-2xl md:text-4xl font-black text-white mb-3">
            Ready to become a <span className="text-red-500">champion?</span>
          </h2>
          <p className="relative text-gray-400 mb-8 max-w-lg mx-auto">
            Join Team Momen Tarek and train with Egypt's elite BJJ team. Your journey to the top starts here.
          </p>
          <Link
            href="/courses"
            className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-8 py-4 rounded-full font-bold text-base transition-all transform hover:scale-105 shadow-xl"
          >
            Browse All Courses <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="bg-black border-t border-white/10 py-6 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-3">
            <img src={TEAM_LOGO} alt="MTRS" className="w-8 h-8 rounded-lg object-contain" />
            <span className="text-white font-black text-sm">TEAM MOMEN <span className="text-red-600">TAREK</span></span>
          </Link>
          <div className="text-gray-600 text-xs">© {new Date().getFullYear()} Team Momen Tarek. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}
