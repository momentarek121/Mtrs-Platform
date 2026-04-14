import React, { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "wouter";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { gymApi } from "@/lib/gym-api";
import { adminApi } from "@/lib/admin-api";
import {
  Users, CheckCircle, XCircle, Clock, AlertCircle, Plus, Search,
  ArrowLeft, Loader2, Save, UserPlus, X, Download
} from "lucide-react";
import { toast } from "sonner";

const STATUS_CONFIG = {
  present: { label: "Present",  color: "text-green-700", bg: "bg-green-100", icon: CheckCircle, border: "border-green-300" },
  absent:  { label: "Absent",   color: "text-red-700",   bg: "bg-red-100",   icon: XCircle,     border: "border-red-300" },
  late:    { label: "Late",     color: "text-yellow-700",bg: "bg-yellow-100",icon: Clock,        border: "border-yellow-300" },
  excused: { label: "Excused",  color: "text-blue-700",  bg: "bg-blue-100",  icon: AlertCircle, border: "border-blue-300" },
};

const BELT_COLORS: Record<string, string> = {
  white: "bg-gray-200 text-gray-800",
  blue: "bg-blue-600 text-white",
  purple: "bg-purple-600 text-white",
  brown: "bg-amber-800 text-white",
  black: "bg-black text-white",
};

type StatusKey = keyof typeof STATUS_CONFIG;

export function AttendancePage() {
  const { classId } = useParams<{ classId: string }>();
  const id = parseInt(classId || "0");
  const [cls, setCls] = useState<any>(null);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [addSearch, setAddSearch] = useState("");
  const [showAddPanel, setShowAddPanel] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [classData, cListResult] = await Promise.all([
        gymApi.classes.get(id),
        adminApi.customers.list({ limit: 500 }),
      ]);
      setCls(classData);
      setAttendance(classData.attendance || []);
      setCustomers(Array.isArray(cListResult) ? cListResult : (cListResult as any).customers || []);
    } catch (e: any) { toast.error(e.message); }
    setLoading(false);
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const updateStatus = (attendanceId: number, status: StatusKey) => {
    setAttendance(prev => prev.map(a => a.id === attendanceId ? { ...a, status } : a));
  };

  const saveAll = async () => {
    setSaving(true);
    try {
      await gymApi.attendance.mark(id, attendance.map(a => ({ id: a.id, status: a.status, notes: a.notes })));
      toast.success("Attendance saved!");
      load();
    } catch (e: any) { toast.error(e.message); }
    setSaving(false);
  };

  const addCustomer = async (customer: any) => {
    try {
      await gymApi.attendance.addMember(id, { customer_id: customer.id, status: "present" });
      toast.success(`${customer.name} added!`);
      setShowAddPanel(false);
      setAddSearch("");
      load();
    } catch (e: any) { toast.error(e.message); }
  };

  const removeAttendance = async (attendanceId: number) => {
    try {
      await gymApi.attendance.remove(attendanceId);
      setAttendance(prev => prev.filter(a => a.id !== attendanceId));
      toast.success("Removed");
    } catch (e: any) { toast.error(e.message); }
  };

  const filteredAttendance = attendance.filter(a =>
    !search || (a.customer_name || a.student_name || "").toLowerCase().includes(search.toLowerCase())
  );

  const notInClass = customers.filter(c =>
    !attendance.some(a => a.customer_id === c.id) &&
    (!addSearch || c.name.toLowerCase().includes(addSearch.toLowerCase()) || (c.phone || "").includes(addSearch))
  );

  const counts = {
    present: attendance.filter(a => a.status === "present").length,
    absent:  attendance.filter(a => a.status === "absent").length,
    late:    attendance.filter(a => a.status === "late").length,
    excused: attendance.filter(a => a.status === "excused").length,
  };

  if (loading) return (
    <AdminLayout>
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <Loader2 size={32} className="animate-spin text-[#E7000B]" />
      </div>
    </AdminLayout>
  );

  if (!cls) return (
    <AdminLayout>
      <div className="p-8 text-center">
        <div className="text-gray-400">Class not found</div>
        <Link href="/admin/gym" className="text-[#E7000B] mt-2 block">← Back to Classes</Link>
      </div>
    </AdminLayout>
  );

  const dt = new Date(cls.scheduled_at);

  return (
    <AdminLayout>
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <div className="mb-6">
          <Link href="/admin/gym" className="flex items-center gap-2 text-gray-400 hover:text-gray-600 text-sm mb-4 w-fit transition-colors">
            <ArrowLeft size={16} /> Back to Classes
          </Link>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black text-[#101828]">{cls.name}</h1>
              <div className="flex flex-wrap gap-3 text-sm text-gray-500 mt-1">
                <span>📅 {dt.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</span>
                <span>🕐 {dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · {cls.duration_minutes}min</span>
                <span>📍 {cls.location}</span>
                <span>👤 {cls.instructor}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowAddPanel(true)}
                className="border border-gray-200 hover:bg-gray-50 text-gray-700 px-3 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors">
                <UserPlus size={16} /> Add Member
              </button>
              <button onClick={saveAll} disabled={saving}
                className="bg-[#E7000B] hover:bg-red-700 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors">
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                Save Attendance
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {(Object.entries(STATUS_CONFIG) as [StatusKey, typeof STATUS_CONFIG[StatusKey]][]).map(([key, cfg]) => {
            const Icon = cfg.icon;
            return (
              <div key={key} className={`rounded-2xl border p-4 ${cfg.bg} ${cfg.border}`}>
                <div className="flex items-center gap-2 mb-1">
                  <Icon size={18} className={cfg.color} />
                  <span className={`text-xs font-bold ${cfg.color}`}>{cfg.label}</span>
                </div>
                <div className={`text-2xl font-black ${cfg.color}`}>{counts[key]}</div>
              </div>
            );
          })}
        </div>

        {/* Search */}
        <div className="bg-white border border-gray-100 rounded-2xl p-4 mb-4 flex gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search members..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-red-500" />
          </div>
          <div className="text-sm text-gray-400 flex items-center">{filteredAttendance.length} members</div>
        </div>

        {/* Attendance list */}
        {filteredAttendance.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
            <Users size={40} className="mx-auto text-gray-200 mb-3" />
            <div className="text-gray-400 mb-4">No members yet</div>
            <button onClick={() => setShowAddPanel(true)}
              className="bg-[#E7000B] text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 mx-auto">
              <UserPlus size={16} /> Add Members
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredAttendance.map(a => {
              const belt = a.belt_level || "white";
              const beltStyle = BELT_COLORS[belt] || "bg-gray-200 text-gray-800";
              return (
                <div key={a.id} className="bg-white border border-gray-100 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-[#101828] flex items-center justify-center text-white font-black text-sm flex-shrink-0">
                      {(a.customer_name || a.student_name || "?")[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-[#101828] text-sm">{a.customer_name || a.student_name || "Unknown"}</div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${beltStyle}`}>{belt} belt</span>
                        {a.membership_type && a.membership_type !== "none" && (
                          <span className="text-xs text-gray-400 capitalize">{a.membership_type}</span>
                        )}
                        {a.phone && <span className="text-xs text-gray-400">{a.phone}</span>}
                      </div>
                    </div>
                  </div>

                  {/* Status buttons */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(Object.entries(STATUS_CONFIG) as [StatusKey, typeof STATUS_CONFIG[StatusKey]][]).map(([key, cfg]) => {
                      const Icon = cfg.icon;
                      const active = a.status === key;
                      return (
                        <button key={key} onClick={() => updateStatus(a.id, key)}
                          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            active ? `${cfg.bg} ${cfg.color} ring-2 ring-current/30` : "bg-gray-50 text-gray-400 hover:bg-gray-100"
                          }`}>
                          <Icon size={12} /> {cfg.label}
                        </button>
                      );
                    })}
                    <button onClick={() => removeAttendance(a.id)}
                      className="p-1.5 text-gray-300 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50">
                      <X size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Member Panel */}
      {showAddPanel && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl w-full sm:max-w-md max-h-[70vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="font-black text-[#101828]">Add Member to Class</h3>
              <button onClick={() => { setShowAddPanel(false); setAddSearch(""); }} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="p-4 border-b">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={addSearch} onChange={e => setAddSearch(e.target.value)} placeholder="Search by name or phone..."
                  autoFocus
                  className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-red-500" />
              </div>
            </div>
            <div className="overflow-y-auto flex-1">
              {notInClass.slice(0, 30).map(c => (
                <button key={c.id} onClick={() => addCustomer(c)}
                  className="w-full flex items-center gap-3 p-4 hover:bg-gray-50 border-b border-gray-50 text-left transition-colors">
                  <div className="w-9 h-9 rounded-full bg-[#101828] flex items-center justify-center text-white font-black text-sm flex-shrink-0">
                    {c.name[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm text-[#101828] truncate">{c.name}</div>
                    <div className="text-xs text-gray-400">{c.phone} · {c.belt_level || "white"} belt · {c.status}</div>
                  </div>
                  <Plus size={16} className="text-gray-300 flex-shrink-0" />
                </button>
              ))}
              {notInClass.length === 0 && (
                <div className="text-center py-8 text-gray-400 text-sm">
                  {addSearch ? "No matches found" : "All members already in class"}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
