import React, { useState, useEffect } from "react";
import { Link } from "wouter";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { gymApi } from "@/lib/gym-api";
import { adminApi } from "@/lib/admin-api";
import { useLang } from "@/lib/language";
import {
  Users, Calendar, BarChart3, DollarSign, BookOpen,
  ShoppingBag, CheckCircle, UserCheck, Settings, Plus,
  Award, CalendarCheck, MessageCircle, Globe, TrendingUp,
  ShoppingCart, ClipboardList, Package, ArrowUpRight,
  Dumbbell, Star, Zap, Bell, RefreshCw
} from "lucide-react";
import { useAdminAuth } from "@/lib/admin-auth";

/* ─── translations ─── */
const T = {
  ar: {
    greet_morning: "صباح الخير",
    greet_afternoon: "مساء الخير",
    greet_evening: "مساء النور",
    subtitle: "لوحة تحكم المالك — نظرة شاملة على كل العمليات",
    add_class: "إضافة حصة",
    refresh: "تحديث",
    kpi: "الأرقام الرئيسية",
    total_members: "إجمالي الأعضاء",
    active_members: "نشط",
    scheduled_classes: "الحصص المجدولة",
    today: "اليوم",
    attendance_rate: "معدل الحضور",
    avg_per_class: "متوسط لكل حصة",
    total_classes: "إجمالي الحصص",
    completed: "مكتملة",
    store_orders: "طلبات المتجر",
    total_orders: "إجمالي",
    custom_orders: "طلبات مخصصة",
    pending: "معلق",
    total_courses: "الكورسات",
    active_courses: "نشط",
    crm_customers: "العملاء",
    leads: "عميل محتمل",
    quick_actions: "الإجراءات السريعة",
    schedule: "الجدول",
    members: "الأعضاء",
    reports: "التقارير",
    customers: "العملاء",
    whatsapp: "واتساب",
    settings: "الإعدادات",
    courses: "الكورسات",
    store: "المتجر",
    orders: "الطلبات",
    enrollments: "التسجيلات",
    upcoming_classes: "الحصص القادمة",
    view_all: "عرض الكل",
    no_classes: "لا توجد حصص مجدولة",
    add_new_class: "إضافة حصة جديدة",
    members_overview: "نظرة على الأعضاء",
    active: "نشط",
    monthly: "اشتراك شهري",
    vip: "VIP",
    top_attendees: "الأكثر حضوراً",
    quick_links: "روابط سريعة",
    classes_manage: "إدارة الحصص",
    members_manage: "إدارة الأعضاء",
    crm_manage: "CRM — العملاء",
    courses_manage: "الكورسات",
    products_manage: "المتجر",
    settings_label: "الإعدادات",
    gym_section: "الجيم",
    platform_section: "المنصة",
    sales_section: "المبيعات",
    belt_dist: "توزيع الأحزمة",
    member_label: "عضو",
    min_label: "دقيقة",
    lang_toggle: "English",
    owner_panel: "لوحة المالك",
    live_site: "الموقع",
    date_locale: "ar-EG",
  },
  en: {
    greet_morning: "Good Morning",
    greet_afternoon: "Good Afternoon",
    greet_evening: "Good Evening",
    subtitle: "Owner Control Panel — Full Platform Overview",
    add_class: "Add Class",
    refresh: "Refresh",
    kpi: "Key Metrics",
    total_members: "Total Members",
    active_members: "Active",
    scheduled_classes: "Scheduled Classes",
    today: "Today",
    attendance_rate: "Attendance Rate",
    avg_per_class: "avg per class",
    total_classes: "Total Classes",
    completed: "Completed",
    store_orders: "Store Orders",
    total_orders: "Total",
    custom_orders: "Custom Orders",
    pending: "Pending",
    total_courses: "Courses",
    active_courses: "Active",
    crm_customers: "CRM Customers",
    leads: "Leads",
    quick_actions: "Quick Actions",
    schedule: "Schedule",
    members: "Members",
    reports: "Reports",
    customers: "Customers",
    whatsapp: "WhatsApp",
    settings: "Settings",
    courses: "Courses",
    store: "Store",
    orders: "Orders",
    enrollments: "Enrollments",
    upcoming_classes: "Upcoming Classes",
    view_all: "View All",
    no_classes: "No scheduled classes",
    add_new_class: "Add New Class",
    members_overview: "Members Overview",
    active: "Active",
    monthly: "Monthly Sub",
    vip: "VIP",
    top_attendees: "Top Attendees",
    quick_links: "Quick Links",
    classes_manage: "Manage Classes",
    members_manage: "Manage Members",
    crm_manage: "CRM — Customers",
    courses_manage: "Courses",
    products_manage: "Store",
    settings_label: "Settings",
    gym_section: "Gym",
    platform_section: "Platform",
    sales_section: "Sales",
    belt_dist: "Belt Distribution",
    member_label: "members",
    min_label: "min",
    lang_toggle: "العربية",
    owner_panel: "Owner Panel",
    live_site: "Site",
    date_locale: "en-US",
  },
};

const CLASS_TYPE_EMOJI: Record<string, string> = {
  gi: "🥋", nogi: "⚡", mma: "🥊", kids: "⭐", fitness: "💪", openmat: "🤼"
};

const BELT_COLORS: Record<string, string> = {
  white: "bg-gray-100 text-gray-700 border border-gray-200",
  blue: "bg-blue-600 text-white",
  purple: "bg-purple-600 text-white",
  brown: "bg-amber-800 text-white",
  black: "bg-gray-900 text-white",
  unranked: "bg-gray-100 text-gray-400",
};

/* ─── sub-components ─── */
function KpiCard({
  icon: Icon, title, value, sub, color, bg, href
}: { icon: any; title: string; value: any; sub?: string; color: string; bg: string; href?: string }) {
  const inner = (
    <div className="flex items-start justify-between">
      <div className="flex-1 min-w-0">
        <div className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-2 truncate">{title}</div>
        <div className={`text-3xl font-black ${color}`}>{value ?? "—"}</div>
        {sub && <div className="text-gray-400 text-xs mt-1">{sub}</div>}
      </div>
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ml-3 ${bg}`}>
        <Icon size={22} className={color} />
      </div>
    </div>
  );
  const cls = "block bg-white border border-gray-100 rounded-2xl p-5 hover:shadow-lg hover:border-gray-200 transition-all duration-200 cursor-pointer";
  return href
    ? <Link href={href} className={cls}>{inner}</Link>
    : <div className={cls}>{inner}</div>;
}

function QuickAction({ icon: Icon, label, href, color = "#101828", badge }: any) {
  return (
    <Link href={href}
      className="relative flex flex-col items-center gap-2 p-4 bg-white border border-gray-100 rounded-2xl hover:shadow-lg hover:border-gray-200 transition-all duration-200 group">
      {badge && (
        <span className="absolute top-2 right-2 bg-[#E7000B] text-white text-[9px] font-black px-1.5 py-0.5 rounded-full leading-none">
          {badge}
        </span>
      )}
      <div className="w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110"
        style={{ background: `${color}18` }}>
        <Icon size={22} style={{ color }} />
      </div>
      <span className="text-xs font-bold text-gray-600 text-center leading-tight group-hover:text-gray-900 transition-colors">{label}</span>
    </Link>
  );
}

function SectionBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block bg-[#E7000B]/10 text-[#E7000B] text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full mr-2">
      {children}
    </span>
  );
}

/* ─── main component ─── */
export function AdminDashboard() {
  const { user } = useAdminAuth();
  const { lang, setLang } = useLang();
  const [gymData, setGymData] = useState<any>(null);
  const [classes, setClasses] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [customOrders, setCustomOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const L = T[lang as "ar" | "en"];
  const isAr = lang === "ar";

  const todayStr = new Date().toISOString().slice(0, 10);

  const fetchAll = async (quiet = false) => {
    if (!quiet) setLoading(true);
    else setRefreshing(true);
    await Promise.all([
      gymApi.reports().catch(() => null),
      gymApi.classes.list().catch(() => []),
      fetch("/api/orders").then(r => r.json()).catch(() => []),
      fetch("/api/courses").then(r => r.json()).catch(() => []),
      fetch("/api/custom-orders").then(r => r.json()).catch(() => []),
    ]).then(([rep, cls, ord, crs, co]) => {
      setGymData(rep);
      setClasses(cls || []);
      setOrders(Array.isArray(ord) ? ord : []);
      setCourses(Array.isArray(crs) ? crs : []);
      setCustomOrders(Array.isArray(co) ? co : []);
    });
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const todayClasses = classes.filter(c =>
    new Date(c.scheduled_at).toISOString().slice(0, 10) === todayStr
  );

  const upcomingClasses = classes
    .filter(c => c.status === "scheduled" && new Date(c.scheduled_at) > new Date())
    .sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime())
    .slice(0, 5);

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? L.greet_morning : hour < 17 ? L.greet_afternoon : L.greet_evening;

  const dateStr = now.toLocaleDateString(L.date_locale, {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  });

  const pendingOrders = orders.filter(o => o.status === "pending").length;
  const activeCourses = courses.filter(c => c.status === "active" || !c.status).length;
  const pendingCustom = customOrders.filter(o => o.status === "pending").length;

  return (
    <AdminLayout>
      <div dir={isAr ? "rtl" : "ltr"} className={`p-4 md:p-6 lg:p-8 max-w-7xl mx-auto ${isAr ? "font-arabic" : ""}`}>

        {/* ── Header ── */}
        <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-[#101828] text-white text-[10px] font-black px-2.5 py-1 rounded-lg tracking-widest uppercase flex items-center gap-1.5">
                <Star size={10} className="text-[#E7000B]" /> {L.owner_panel}
              </span>
              <span className="text-gray-400 text-xs">{dateStr}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-[#101828]">
              {greeting}، {user?.name || "Coach"} 👋
            </h1>
            <p className="text-gray-500 text-sm mt-1">{L.subtitle}</p>
          </div>

          <div className={`flex items-center gap-2 ${isAr ? "flex-row-reverse" : ""}`}>
            {/* Language Toggle */}
            <button
              onClick={() => setLang(isAr ? "en" : "ar")}
              className="flex items-center gap-2 bg-white border border-gray-200 hover:border-gray-300 text-gray-700 hover:text-[#101828] px-4 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm hover:shadow">
              <Globe size={15} />
              {L.lang_toggle}
            </button>

            {/* Refresh */}
            <button
              onClick={() => fetchAll(true)}
              disabled={refreshing}
              className="flex items-center gap-2 bg-white border border-gray-200 hover:border-gray-300 text-gray-600 px-3 py-2.5 rounded-xl text-sm transition-all shadow-sm">
              <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
            </button>

            {/* Add Class */}
            <Link href="/admin/gym"
              className="bg-[#E7000B] hover:bg-red-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors shadow-sm">
              <Plus size={15} /> {L.add_class}
            </Link>

            {/* Live Site */}
            <a href="/" target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-gray-400 hover:text-[#101828] text-xs font-semibold border border-gray-200 px-3 py-2.5 rounded-xl bg-white transition-all">
              <ArrowUpRight size={13} /> {L.live_site}
            </a>
          </div>
        </div>

        {/* ── KPI Grid ── */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest">📊 {L.kpi}</h2>
          </div>

          {/* Gym KPIs */}
          <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-2 flex items-center gap-1">
            <SectionBadge>{L.gym_section}</SectionBadge>
          </p>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              {[1,2,3,4].map(i => <div key={i} className="h-28 bg-gray-100 rounded-2xl animate-pulse" />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <KpiCard icon={Users} title={L.total_members}
                value={gymData?.members?.total || 0}
                sub={`${gymData?.members?.active || 0} ${L.active_members}`}
                color="text-[#E7000B]" bg="bg-red-50" href="/admin/members" />
              <KpiCard icon={CalendarCheck} title={L.scheduled_classes}
                value={gymData?.classes?.upcoming || 0}
                sub={`${todayClasses.length} ${L.today}`}
                color="text-blue-600" bg="bg-blue-50" href="/admin/gym" />
              <KpiCard icon={CheckCircle} title={L.attendance_rate}
                value={`${gymData?.attendanceRate || 0}%`}
                sub={L.avg_per_class}
                color="text-green-600" bg="bg-green-50" href="/admin/reports" />
              <KpiCard icon={Award} title={L.total_classes}
                value={gymData?.classes?.total || 0}
                sub={`${gymData?.classes?.completed || 0} ${L.completed}`}
                color="text-purple-600" bg="bg-purple-50" href="/admin/reports" />
            </div>
          )}

          {/* Platform & Sales KPIs */}
          <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-2 flex items-center gap-1">
            <SectionBadge>{L.platform_section}</SectionBadge>
            <span className="mx-1 text-gray-200">·</span>
            <SectionBadge>{L.sales_section}</SectionBadge>
          </p>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1,2,3,4].map(i => <div key={i} className="h-28 bg-gray-100 rounded-2xl animate-pulse" />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <KpiCard icon={ShoppingCart} title={L.store_orders}
                value={orders.length}
                sub={`${pendingOrders} ${L.pending}`}
                color="text-orange-600" bg="bg-orange-50" href="/admin/orders" />
              <KpiCard icon={Package} title={L.custom_orders}
                value={customOrders.length}
                sub={`${pendingCustom} ${L.pending}`}
                color="text-yellow-600" bg="bg-yellow-50" href="/admin/orders" />
              <KpiCard icon={BookOpen} title={L.total_courses}
                value={courses.length}
                sub={`${activeCourses} ${L.active_courses}`}
                color="text-indigo-600" bg="bg-indigo-50" href="/admin/courses" />
              <KpiCard icon={Users} title={L.crm_customers}
                value={gymData?.members?.total || 0}
                sub={`${gymData?.members?.leads || 0} ${L.leads}`}
                color="text-teal-600" bg="bg-teal-50" href="/admin/crm" />
            </div>
          )}
        </div>

        {/* ── Quick Actions ── */}
        <div className="mb-8">
          <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">⚡ {L.quick_actions}</h2>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
            <QuickAction icon={CalendarCheck} label={L.schedule}     href="/admin/gym"         color="#E7000B" />
            <QuickAction icon={UserCheck}     label={L.members}      href="/admin/members"     color="#2563eb" />
            <QuickAction icon={BarChart3}     label={L.reports}      href="/admin/reports"     color="#7c3aed" />
            <QuickAction icon={Users}         label={L.customers}    href="/admin/crm"         color="#059669" />
            <QuickAction icon={MessageCircle} label={L.whatsapp}     href="/admin/crm"         color="#25D366" />
            <QuickAction icon={BookOpen}      label={L.courses}      href="/admin/courses"     color="#4f46e5" />
            <QuickAction icon={ShoppingBag}   label={L.store}        href="/admin/products"    color="#d97706"
              badge={pendingOrders > 0 ? String(pendingOrders) : undefined} />
            <QuickAction icon={Settings}      label={L.settings}     href="/admin/settings"    color="#6b7280" />
          </div>
        </div>

        {/* ── Main Content Grid ── */}
        <div className="grid lg:grid-cols-3 gap-6">

          {/* Left/Center: Upcoming Classes */}
          <div className="lg:col-span-2 space-y-4">

            <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
              <div className="flex items-center justify-between p-5 border-b border-gray-50">
                <h2 className="font-black text-[#101828] flex items-center gap-2">
                  <Calendar size={18} className="text-[#E7000B]" /> {L.upcoming_classes}
                </h2>
                <Link href="/admin/gym" className="text-xs text-gray-400 hover:text-[#E7000B] flex items-center gap-1 transition-colors font-semibold">
                  {L.view_all} <ArrowUpRight size={12} />
                </Link>
              </div>

              {loading ? (
                <div className="p-4 space-y-3">
                  {[1,2,3].map(i => <div key={i} className="h-16 bg-gray-50 rounded-xl animate-pulse" />)}
                </div>
              ) : upcomingClasses.length === 0 ? (
                <div className="p-8 text-center">
                  <Calendar size={32} className="mx-auto text-gray-200 mb-3" />
                  <div className="text-gray-400 text-sm">{L.no_classes}</div>
                  <Link href="/admin/gym"
                    className="mt-3 inline-flex items-center gap-1.5 text-[#E7000B] text-sm font-bold hover:underline">
                    <Plus size={14} /> {L.add_new_class}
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
                              <span className="text-green-600 font-semibold">{L.today}</span>
                            ) : (
                              <span>{dt.toLocaleDateString(L.date_locale, { weekday: "short", month: "short", day: "numeric" })}</span>
                            )}
                            {" · "}{dt.toLocaleTimeString(L.date_locale, { hour: "2-digit", minute: "2-digit" })}
                            {" · "}{cls.duration_minutes} {L.min_label}
                            {" · "}<span className="text-gray-500">{cls.location}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 flex-shrink-0">
                          <div className="text-right">
                            <div className="text-xs font-bold text-gray-700">{cls.present_count || 0}/{cls.capacity}</div>
                            <div className="text-xs text-gray-400">{L.member_label}</div>
                          </div>
                          <Link href={`/admin/attendance/${cls.id}`}
                            className="bg-[#101828] text-white text-xs px-3 py-1.5 rounded-lg font-bold hover:bg-gray-800 transition-colors">
                            {isAr ? "حضور" : "Attend"}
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
              <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
                <h2 className="font-black text-[#101828] mb-4 flex items-center gap-2">
                  <Award size={18} className="text-[#E7000B]" /> {L.belt_dist}
                </h2>
                <div className="flex flex-wrap gap-3">
                  {gymData.beltDistribution.map((b: any) => (
                    <div key={b.belt} className={`px-4 py-2 rounded-xl text-sm font-black ${BELT_COLORS[b.belt] || "bg-gray-100 text-gray-600"}`}>
                      {b.belt} · {b.count}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Orders snapshot */}
            {!loading && orders.length > 0 && (
              <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
                <div className="flex items-center justify-between p-5 border-b border-gray-50">
                  <h2 className="font-black text-[#101828] flex items-center gap-2 text-sm">
                    <ShoppingCart size={16} className="text-orange-500" /> {isAr ? "آخر الطلبات" : "Recent Orders"}
                  </h2>
                  <Link href="/admin/orders" className="text-xs text-gray-400 hover:text-orange-500 flex items-center gap-1 font-semibold transition-colors">
                    {L.view_all} <ArrowUpRight size={12} />
                  </Link>
                </div>
                <div className="divide-y divide-gray-50">
                  {orders.slice(0, 4).map((o: any) => (
                    <div key={o.id} className="flex items-center justify-between px-5 py-3 hover:bg-gray-50/50 transition-colors">
                      <div>
                        <div className="text-sm font-bold text-[#101828]">{o.customer_name || "—"}</div>
                        <div className="text-xs text-gray-400">{o.customer_phone || o.customer_email || "—"}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-black text-green-600">{o.total_amount} {o.currency || "EGP"}</div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          o.status === "pending" ? "bg-yellow-100 text-yellow-700" :
                          o.status === "confirmed" ? "bg-blue-100 text-blue-700" :
                          o.status === "delivered" ? "bg-green-100 text-green-700" :
                          "bg-gray-100 text-gray-500"
                        }`}>
                          {o.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column */}
          <div className="space-y-4">

            {/* Members Overview */}
            <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-black text-[#101828] flex items-center gap-2 text-sm">
                  <Users size={16} className="text-[#E7000B]" /> {L.members_overview}
                </h2>
                <Link href="/admin/members" className="text-xs text-gray-400 hover:text-[#E7000B] transition-colors font-semibold">
                  {L.view_all} →
                </Link>
              </div>
              {loading ? (
                <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-8 bg-gray-50 rounded-lg animate-pulse" />)}</div>
              ) : (
                <div className="space-y-2">
                  {[
                    { label: L.active,   value: gymData?.members?.active || 0,          color: "text-green-600",  bg: "bg-green-50" },
                    { label: L.monthly,  value: gymData?.members?.monthly_members || 0, color: "text-blue-600",   bg: "bg-blue-50" },
                    { label: L.vip,      value: gymData?.members?.vip || 0,             color: "text-purple-600", bg: "bg-purple-50" },
                    { label: L.leads,    value: gymData?.members?.leads || 0,           color: "text-yellow-600", bg: "bg-yellow-50" },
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
              <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
                <h2 className="font-black text-[#101828] mb-4 flex items-center gap-2 text-sm">
                  🏆 {L.top_attendees}
                </h2>
                <div className="space-y-2.5">
                  {gymData.topAttendees.slice(0, 5).map((a: any, i: number) => (
                    <div key={i} className="flex items-center gap-2.5">
                      <div className="text-xs font-black text-gray-300 w-4">#{i+1}</div>
                      <div className="w-8 h-8 rounded-full bg-[#101828] flex items-center justify-center text-white text-xs font-black flex-shrink-0">
                        {a.name?.[0] || "?"}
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

            {/* Quick Links dark card */}
            <div className="bg-[#101828] rounded-2xl p-5 shadow-sm">
              <h2 className="font-black text-white mb-4 text-sm flex items-center gap-2">
                <Zap size={14} className="text-[#E7000B]" /> {L.quick_links}
              </h2>
              <div className="space-y-1.5">
                {[
                  { href: "/admin/gym",         label: L.classes_manage,  icon: CalendarCheck },
                  { href: "/admin/members",      label: L.members_manage,  icon: UserCheck },
                  { href: "/admin/reports",      label: L.reports,         icon: BarChart3 },
                  { href: "/admin/crm",          label: L.crm_manage,      icon: Users },
                  { href: "/admin/courses",      label: L.courses_manage,  icon: BookOpen },
                  { href: "/admin/products",     label: L.products_manage, icon: ShoppingBag },
                  { href: "/admin/orders",       label: L.orders,          icon: ShoppingCart },
                  { href: "/admin/enrollments",  label: L.enrollments,     icon: ClipboardList },
                  { href: "/admin/settings",     label: L.settings_label,  icon: Settings },
                ].map(({ href, label, icon: Icon }) => (
                  <Link key={href} href={href}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-colors text-sm font-semibold group">
                    <Icon size={14} className="text-[#E7000B] group-hover:scale-110 transition-transform" />
                    <span className="flex-1">{label}</span>
                    <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-40 transition-opacity" />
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
