import React, { useState, useEffect } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { gymApi } from "@/lib/gym-api";
import {
  TrendingUp, Users, Calendar, CheckCircle, Trophy,
  BarChart3, Activity, Award, Clock, Loader2, ArrowUpRight
} from "lucide-react";

function StatCard({ icon: Icon, title, value, sub, color = "text-[#E7000B]" }: any) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color === "text-[#E7000B]" ? "bg-red-50" : color === "text-green-600" ? "bg-green-50" : color === "text-blue-600" ? "bg-blue-50" : "bg-purple-50"}`}>
          <Icon size={20} className={color} />
        </div>
        <ArrowUpRight size={16} className="text-gray-300" />
      </div>
      <div className={`text-3xl font-black ${color} mb-1`}>{value}</div>
      <div className="text-gray-500 text-sm font-medium">{title}</div>
      {sub && <div className="text-gray-400 text-xs mt-0.5">{sub}</div>}
    </div>
  );
}

function BeltBar({ belt, count, max }: { belt: string; count: number; max: number }) {
  const BELT_COLORS: Record<string, { bg: string; text: string; label: string }> = {
    white:   { bg: "bg-gray-200", text: "text-gray-800", label: "White" },
    blue:    { bg: "bg-blue-600", text: "text-white",    label: "Blue" },
    purple:  { bg: "bg-purple-600", text: "text-white",  label: "Purple" },
    brown:   { bg: "bg-amber-800", text: "text-white",   label: "Brown" },
    black:   { bg: "bg-gray-900", text: "text-white",    label: "Black" },
    unranked:{ bg: "bg-gray-100", text: "text-gray-500", label: "Unranked" },
  };
  const cfg = BELT_COLORS[belt] || { bg: "bg-gray-200", text: "text-gray-800", label: belt };
  const pct = max > 0 ? Math.round((count / max) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <div className={`text-xs font-bold px-2.5 py-1 rounded-full w-20 text-center ${cfg.bg} ${cfg.text}`}>{cfg.label}</div>
      <div className="flex-1 bg-gray-100 rounded-full h-2">
        <div className={`h-2 rounded-full transition-all ${cfg.bg}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="text-sm font-bold text-gray-700 w-6 text-right">{count}</div>
    </div>
  );
}

export function ReportsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    gymApi.reports()
      .then((gymData) => {
        setData(gymData);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <AdminLayout>
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <Loader2 size={32} className="animate-spin text-[#E7000B]" />
      </div>
    </AdminLayout>
  );

  const maxBelt = Math.max(...(data?.beltDistribution || []).map((b: any) => parseInt(b.count)), 1);

  return (
    <AdminLayout>
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-black text-[#101828]">Reports & Analytics</h1>
          <p className="text-gray-500 text-sm mt-0.5">Upper management overview — key metrics across the entire platform</p>
        </div>

        {/* Top KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard icon={Users} title="Total Members" value={data?.members?.total || 0} sub={`${data?.members?.active || 0} active`} color="text-[#E7000B]" />
          <StatCard icon={Calendar} title="Total Classes" value={data?.classes?.total || 0} sub={`${data?.classes?.upcoming || 0} upcoming`} color="text-blue-600" />
          <StatCard icon={CheckCircle} title="Attendance Rate" value={`${data?.attendanceRate || 0}%`} sub="avg per class" color="text-green-600" />
          <StatCard icon={TrendingUp} title="Total Enrollments" value={stats?.totalEnrollments || 0} sub={`${stats?.totalRevenue ? `${stats.totalRevenue} EGP` : "this period"}`} color="text-purple-600" />
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Member Overview */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5">
            <h2 className="font-black text-[#101828] mb-4 flex items-center gap-2">
              <Users size={18} className="text-[#E7000B]" /> Member Overview
            </h2>
            <div className="space-y-3">
              {[
                { label: "Active Members",     value: data?.members?.active || 0,          color: "text-green-600", bg: "bg-green-50" },
                { label: "Monthly Members",    value: data?.members?.monthly_members || 0, color: "text-blue-600",  bg: "bg-blue-50" },
                { label: "VIP Members",        value: data?.members?.vip || 0,             color: "text-purple-600", bg: "bg-purple-50" },
                { label: "Leads (Prospects)",  value: data?.members?.leads || 0,           color: "text-yellow-600", bg: "bg-yellow-50" },
              ].map(row => (
                <div key={row.label} className={`flex items-center justify-between px-3 py-2.5 rounded-xl ${row.bg}`}>
                  <span className="text-sm font-medium text-gray-700">{row.label}</span>
                  <span className={`font-black ${row.color}`}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Belt Distribution */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5">
            <h2 className="font-black text-[#101828] mb-4 flex items-center gap-2">
              <Award size={18} className="text-[#E7000B]" /> Belt Distribution
            </h2>
            <div className="space-y-3">
              {(data?.beltDistribution || []).map((b: any) => (
                <BeltBar key={b.belt} belt={b.belt} count={parseInt(b.count)} max={maxBelt} />
              ))}
              {(!data?.beltDistribution || data.beltDistribution.length === 0) && (
                <div className="text-gray-400 text-sm text-center py-4">No data yet</div>
              )}
            </div>
          </div>

          {/* Class Stats */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5">
            <h2 className="font-black text-[#101828] mb-4 flex items-center gap-2">
              <Calendar size={18} className="text-[#E7000B]" /> Class Statistics
            </h2>
            <div className="space-y-3">
              {[
                { label: "Total Classes",  value: data?.classes?.total || 0,     color: "text-[#101828]", bg: "bg-gray-50" },
                { label: "Completed",      value: data?.classes?.completed || 0, color: "text-green-600", bg: "bg-green-50" },
                { label: "Upcoming",       value: data?.classes?.upcoming || 0,  color: "text-blue-600",  bg: "bg-blue-50" },
                { label: "Cancelled",      value: data?.classes?.cancelled || 0, color: "text-red-600",   bg: "bg-red-50" },
              ].map(row => (
                <div key={row.label} className={`flex items-center justify-between px-3 py-2.5 rounded-xl ${row.bg}`}>
                  <span className="text-sm font-medium text-gray-700">{row.label}</span>
                  <span className={`font-black ${row.color}`}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Attendees */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 mb-6">
          <h2 className="font-black text-[#101828] mb-4 flex items-center gap-2">
            <Trophy size={18} className="text-[#E7000B]" /> Top Attendees
          </h2>
          {(data?.topAttendees || []).length === 0 ? (
            <div className="text-gray-400 text-sm text-center py-6">No attendance data yet</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-xs font-bold text-gray-400 uppercase tracking-wide border-b border-gray-100">
                    <th className="text-left pb-2 pl-2">#</th>
                    <th className="text-left pb-2">Member</th>
                    <th className="text-left pb-2">Belt</th>
                    <th className="text-right pb-2">Sessions</th>
                    <th className="text-right pb-2 pr-2">Present</th>
                  </tr>
                </thead>
                <tbody>
                  {data.topAttendees.map((a: any, i: number) => (
                    <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="py-2.5 pl-2 text-sm font-bold text-gray-400">#{i + 1}</td>
                      <td className="py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-[#101828] flex items-center justify-center text-white text-xs font-black">
                            {a.name[0]}
                          </div>
                          <span className="text-sm font-semibold text-[#101828]">{a.name}</span>
                        </div>
                      </td>
                      <td className="py-2.5">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full capitalize
                          ${a.belt_level === "blue" ? "bg-blue-100 text-blue-700" :
                            a.belt_level === "purple" ? "bg-purple-100 text-purple-700" :
                            a.belt_level === "brown" ? "bg-amber-100 text-amber-700" :
                            a.belt_level === "black" ? "bg-gray-800 text-white" :
                            "bg-gray-100 text-gray-600"}`}>
                          {a.belt_level || "white"}
                        </span>
                      </td>
                      <td className="py-2.5 text-right text-sm font-semibold text-gray-700">{a.sessions}</td>
                      <td className="py-2.5 pr-2 text-right">
                        <span className="text-sm font-black text-green-600">{a.present}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Completed Classes */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5">
          <h2 className="font-black text-[#101828] mb-4 flex items-center gap-2">
            <Activity size={18} className="text-[#E7000B]" /> Recent Classes
          </h2>
          {(data?.recentClasses || []).length === 0 ? (
            <div className="text-gray-400 text-sm text-center py-6">No completed classes yet</div>
          ) : (
            <div className="space-y-3">
              {data.recentClasses.map((cls: any) => {
                const dt = new Date(cls.scheduled_at);
                const pct = cls.capacity > 0 ? Math.round((parseInt(cls.present_count) / cls.capacity) * 100) : 0;
                return (
                  <div key={cls.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                    <div className="text-center min-w-[50px]">
                      <div className="text-xs font-bold text-gray-400">{dt.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm text-[#101828] truncate">{cls.name}</div>
                      <div className="text-xs text-gray-400">{cls.instructor}</div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-sm font-black text-[#101828]">{cls.present_count}/{cls.capacity}</div>
                      <div className="text-xs text-gray-400">{pct}% filled</div>
                    </div>
                    <div className="w-16">
                      <div className="bg-gray-100 rounded-full h-1.5">
                        <div className={`h-1.5 rounded-full ${pct >= 80 ? "bg-green-500" : pct >= 50 ? "bg-yellow-500" : "bg-red-400"}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
