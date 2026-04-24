import React, { useState, useEffect } from "react";
import { Link } from "wouter";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { gymApi } from "@/lib/gym-api";
import { adminApi } from "@/lib/admin-api";
import {
  Users, Calendar, BarChart3, TrendingUp, DollarSign, BookOpen,
  ShoppingBag, CheckCircle, Clock, UserCheck, Zap, ArrowRight,
  CalendarCheck, MessageCircle, Settings, Plus, Activity,
  Award, AlertCircle, Loader2
} from "lucide-react";
import { useAdminAuth } from "@/lib/admin-auth";

function KpiCard({
  icon: Icon, title, value, sub, color, href
}: { icon: any; title: string; value: any; sub?: string; color: string; href?: string }) {
  const cls = "block bg-white border border-gray-100 rounded-2xl p-5 hover:shadow-md hover:border-gray-200 transition-all";
  const inner = (
    <div className="flex items-start justify-between">
      <div>
        <div className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">{title}</div>
        <div className={`text-3xl font-black ${color}`}>{value ?? "—"}</div>
        {sub && <div className="text-gray-400 text-xs mt-1">{sub}</div>}
      </div>
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0
        ${color === "text-[#E7000B]" ? "bg-red-50" :
          color === "text-green-600" ? "bg-green-50" :
          color === "text-blue-600" ? "bg-blue-50" :
          color === "text-purple-600" ? "bg-purple-50" :
          color === "text-yellow-600" ? "bg-yellow-50" :
          "bg-gray-50"}`}>
        <Icon size={22} className={color} />
      </div>
    </div>
  );
  return href ? <Link href={href} className={cls}>{inner}</Link> : <div className={cls}>{inner}</div>;
}

function QuickAction({ icon: Icon, label, href, color = "#101828" }: any) {
  return (
    <Link href={href}
      className="flex flex-col items-center gap-2 p-4 bg-white border border-gray-100 rounded-2xl hover:shadow-md hover:border-gray-200 transition-all group">
      <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
        style={{ background: `${color}15` }}>
        <Icon size={22} style={{ color }} />
      </div>
      <span className="text-xs font-bold text-gray-600 text-center leading-tight">{label}</span>
    </Link>
  );
}

const CLASS_TYPE_EMOJI: Record<string, string> = {
  gi: "🥋", nogi: "⚡", mma: "🥊", kids: "⭐", fitness: "💪", openmat: "🤼"
};

export function AdminDashboard() {
  const { user } = useAdminAuth();
  const [gymData, setGymData] = useState<any>(null);
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const todayStr = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    Promise.all([
      gymApi.reports().catch(() => null),
      gymApi.classes.list().catch(() => []),
    ]).then(([rep, cls]) => {
      setGymData(rep);
      setClasses(cls || []);
    }).finally(() => setLoading(false));
  }, []);

  const todayClasses = classes.filter(c => {
    const d = new Date(c.scheduled_at).toISOString().slice(0, 10);
    return d === todayStr;
  });

  const upcomingClasses = classes
    .filter(c => c.status === "scheduled" && new Date(c.scheduled_at) > new Date())
    .sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime())
    .slice(0, 5);

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "صباح الخير" : hour < 17 ? "مساء الخير" : "مساء النور";

  return (
    <AdminLayout>
      <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">

        {/* Welcome Header */}
        <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="text-gray-400 text-sm font-medium mb-1">
              {now.toLocaleDateString("ar-EG", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-[#101828]">
              {greeting}، {user?.name || "Coach"} 👋
            </h1>
            <p className="text-gray-400 text-sm mt-1">لوحة تحكم نظام MTRS — نظرة شاملة على كل العمليات</p>
          </div>
          <div className="flex gap-2">
            <Link href="/admin/gym"
              className="bg-[#E7000B] hover:bg-red-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors">
              <Plus size={16} /> إضافة حصة
            </Link>
          </div>
        </div>

        {/* KPI Cards — Gym */}
        <div className="mb-6">
          <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">📊 الأرقام الرئيسية</h2>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1,2,3,4].map(i => <div key={i} className="h-28 bg-gray-100 rounded-2xl animate-pulse" />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <KpiCard
                icon={Users} title="إجمالي الأعضاء"
                value={gymData?.members?.total || 0}
                sub={`${gymData?.members?.active || 0} نشط`}
                color="text-[#E7000B]" href="/admin/members"
              />
              <KpiCard
                icon={CalendarCheck} title="الحصص المجدولة"
                value={gymData?.classes?.upcoming || 0}
                sub={`${todayClasses.length} اليوم`}
                color="text-blue-600" href="/admin/gym"
              />
              <KpiCard
                icon={CheckCircle} title="معدل الحضور"
                value={`${gymData?.attendanceRate || 0}%`}
                sub="متوسط لكل حصة"
                color="text-green-600" href="/admin/reports"
              />
              <KpiCard
                icon={Award} title="إجمالي الحصص"
                value={gymData?.classes?.total || 0}
                sub={`${gymData?.classes?.completed || 0} مكتملة`}
                color="text-purple-600" href="/admin/reports"
              />
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">⚡ الإجراءات السريعة</h2>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            <QuickAction icon={CalendarCheck} label="جدول الحصص"   href="/admin/gym"       color="#E7000B" />
            <QuickAction icon={UserCheck}     label="الأعضاء"       href="/admin/members"  color="#2563eb" />
            <QuickAction icon={BarChart3}     label="التقارير"      href="/admin/reports"  color="#7c3aed" />
            <QuickAction icon={Users}         label="العملاء"       href="/admin/crm"      color="#059669" />
            <QuickAction icon={MessageCircle} label="واتساب"        href="/admin/crm"      color="#25D366" />
            <QuickAction icon={Settings}      label="الإعدادات"     href="/admin/settings" color="#6b7280" />
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">

          {/* Today's Classes */}
          <div className="lg:col-span-2">
            <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between p-5 border-b border-gray-50">
                <h2 className="font-black text-[#101828] flex items-center gap-2">
                  <Calendar size={18} className="text-[#E7000B]" /> الحصص القادمة
                </h2>
                <Link href="/admin/gym" className="text-xs text-gray-400 hover:text-[#E7000B] flex items-center gap-1 transition-colors font-semibold">
                  عرض الكل <ArrowRight size={12} />
                </Link>
              </div>

              {loading ? (
                <div className="p-4 space-y-3">
                  {[1,2,3].map(i => <div key={i} className="h-16 bg-gray-50 rounded-xl animate-pulse" />)}
                </div>
              ) : upcomingClasses.length === 0 ? (
                <div className="p-8 text-center">
                  <Calendar size={32} className="mx-auto text-gray-200 mb-3" />
                  <div className="text-gray-400 text-sm">لا توجد حصص مجدولة</div>
                  <Link href="/admin/gym"
                    className="mt-3 inline-flex items-center gap-1.5 text-[#E7000B] text-sm font-bold hover:underline">
                    <Plus size={14} /> إضافة حصة جديدة
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {upcomingClasses.map(cls => {
                    const dt = new Date(cls.scheduled_at);
                    const isToday = dt.toISOString().slice(0,10) === todayStr;
                    const emoji = CLASS_TYPE_EMOJI[cls.type] || "🥋";
                    return (
                      <div key={cls.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50/50 transition-colors">
                        <div className="text-2xl flex-shrink-0">{emoji}</div>
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-[#101828] text-sm">{cls.name}</div>
                          <div className="text-xs text-gray-400 mt-0.5">
                            {isToday ? (
                              <span className="text-green-600 font-semibold">اليوم</span>
                            ) : (
                              <span>{dt.toLocaleDateString("ar-EG", { weekday: "short", month: "short", day: "numeric" })}</span>
                            )}
                            {" · "}
                            {dt.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })}
                            {" · "}
                            {cls.duration_minutes} دقيقة
                            {" · "}
                            <span className="text-gray-500">{cls.location}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 flex-shrink-0">
                          <div className="text-right">
                            <div className="text-xs font-bold text-gray-700">{cls.present_count || 0}/{cls.capacity}</div>
                            <div className="text-xs text-gray-400">عضو</div>
                          </div>
                          <Link href={`/admin/attendance/${cls.id}`}
                            className="bg-[#101828] text-white text-xs px-3 py-1.5 rounded-lg font-bold hover:bg-gray-800 transition-colors">
                            حضور
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Belt Distribution */}
            {!loading && gymData?.beltDistribution?.length > 0 && (
              <div className="bg-white border border-gray-100 rounded-2xl p-5 mt-4">
                <h2 className="font-black text-[#101828] mb-4 flex items-center gap-2">
                  <Award size={18} className="text-[#E7000B]" /> توزيع الأحزمة
                </h2>
                <div className="flex flex-wrap gap-3">
                  {gymData.beltDistribution.map((b: any) => {
                    const COLORS: Record<string,string> = {
                      white: "bg-gray-100 text-gray-700",
                      blue: "bg-blue-600 text-white",
                      purple: "bg-purple-600 text-white",
                      brown: "bg-amber-800 text-white",
                      black: "bg-gray-900 text-white",
                      unranked: "bg-gray-100 text-gray-400",
                    };
                    return (
                      <div key={b.belt} className={`px-4 py-2 rounded-xl text-sm font-black ${COLORS[b.belt] || "bg-gray-100 text-gray-600"}`}>
                        {b.belt} · {b.count}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Column */}
          <div className="space-y-4">

            {/* Member Overview */}
            <div className="bg-white border border-gray-100 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-black text-[#101828] flex items-center gap-2 text-sm">
                  <Users size={16} className="text-[#E7000B]" /> الأعضاء
                </h2>
                <Link href="/admin/members" className="text-xs text-gray-400 hover:text-[#E7000B] transition-colors font-semibold">
                  عرض الكل →
                </Link>
              </div>
              {loading ? (
                <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-8 bg-gray-50 rounded-lg animate-pulse" />)}</div>
              ) : (
                <div className="space-y-2">
                  {[
                    { label: "نشط",           value: gymData?.members?.active || 0,          color: "text-green-600",  bg: "bg-green-50" },
                    { label: "اشتراك شهري",   value: gymData?.members?.monthly_members || 0, color: "text-blue-600",   bg: "bg-blue-50" },
                    { label: "VIP",            value: gymData?.members?.vip || 0,             color: "text-purple-600", bg: "bg-purple-50" },
                    { label: "عملاء محتملون", value: gymData?.members?.leads || 0,           color: "text-yellow-600", bg: "bg-yellow-50" },
                  ].map(r => (
                    <div key={r.label} className={`flex justify-between items-center px-3 py-2 rounded-xl ${r.bg}`}>
                      <span className="text-xs font-semibold text-gray-600">{r.label}</span>
                      <span className={`font-black text-sm ${r.color}`}>{r.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Top Attendees */}
            {!loading && gymData?.topAttendees?.length > 0 && (
              <div className="bg-white border border-gray-100 rounded-2xl p-5">
                <h2 className="font-black text-[#101828] mb-4 flex items-center gap-2 text-sm">
                  🏆 الأكثر حضوراً
                </h2>
                <div className="space-y-2.5">
                  {gymData.topAttendees.slice(0, 5).map((a: any, i: number) => (
                    <div key={i} className="flex items-center gap-2.5">
                      <div className="text-xs font-black text-gray-300 w-4">#{i+1}</div>
                      <div className="w-8 h-8 rounded-full bg-[#101828] flex items-center justify-center text-white text-xs font-black flex-shrink-0">
                        {a.name[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-[#101828] truncate">{a.name}</div>
                        <div className="text-xs text-gray-400">{a.belt_level || "white"} belt</div>
                      </div>
                      <div className="text-sm font-black text-green-600">{a.present}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Navigation Shortcuts */}
            <div className="bg-[#101828] rounded-2xl p-5">
              <h2 className="font-black text-white mb-4 text-sm">🔗 روابط سريعة</h2>
              <div className="space-y-2">
                {[
                  { href: "/admin/gym",      label: "إدارة الحصص",    icon: CalendarCheck },
                  { href: "/admin/members",  label: "إدارة الأعضاء",  icon: UserCheck },
                  { href: "/admin/reports",  label: "التقارير",        icon: BarChart3 },
                  { href: "/admin/crm",      label: "CRM - العملاء",   icon: Users },
                  { href: "/admin/courses",  label: "الكورسات",        icon: BookOpen },
                  { href: "/admin/products", label: "المتجر",          icon: ShoppingBag },
                  { href: "/admin/settings", label: "الإعدادات",       icon: Settings },
                ].map(({ href, label, icon: Icon }) => (
                  <Link key={href} href={href}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-colors text-sm font-semibold">
                    <Icon size={15} className="text-[#E7000B]" />
                    {label}
                    <ArrowRight size={13} className="ml-auto opacity-40" />
                  </Link>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
