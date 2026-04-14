import React, { useState, useEffect, useCallback } from "react";
import { Link } from "wouter";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { gymApi } from "@/lib/gym-api";
import {
  Calendar, Clock, Users, Plus, Search, Filter, Trash2, Edit,
  ChevronRight, CheckCircle, XCircle, AlertCircle, Loader2, MapPin,
  Dumbbell, BookOpen, X, Save
} from "lucide-react";
import { toast } from "sonner";

const TYPE_CONFIG: Record<string, { label: string; color: string; bg: string; emoji: string }> = {
  gi:      { label: "BJJ Gi",     color: "text-blue-700",   bg: "bg-blue-100",   emoji: "🥋" },
  nogi:    { label: "No-Gi",      color: "text-orange-700", bg: "bg-orange-100", emoji: "⚡" },
  mma:     { label: "MMA",        color: "text-red-700",    bg: "bg-red-100",    emoji: "🥊" },
  kids:    { label: "Kids BJJ",   color: "text-green-700",  bg: "bg-green-100",  emoji: "⭐" },
  fitness: { label: "Fitness",    color: "text-purple-700", bg: "bg-purple-100", emoji: "💪" },
  openmat: { label: "Open Mat",   color: "text-gray-700",   bg: "bg-gray-100",   emoji: "🤼" },
};

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  scheduled:  { label: "Scheduled",  color: "text-blue-700",  bg: "bg-blue-100",  icon: Clock },
  completed:  { label: "Completed",  color: "text-green-700", bg: "bg-green-100", icon: CheckCircle },
  cancelled:  { label: "Cancelled",  color: "text-red-700",   bg: "bg-red-100",   icon: XCircle },
};

const EMPTY_FORM = {
  name: "", type: "gi", instructor: "Coach Momen Tarek",
  scheduled_at: "", duration_minutes: 90, capacity: 20,
  location: "Main Mat", notes: "", status: "scheduled"
};

function ClassForm({ initial, onSave, onClose }: { initial?: any; onSave: (d: any) => void; onClose: () => void }) {
  const [form, setForm] = useState(initial ? {
    ...initial,
    scheduled_at: initial.scheduled_at ? new Date(initial.scheduled_at).toISOString().slice(0, 16) : "",
  } : EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  const submit = async () => {
    if (!form.name || !form.scheduled_at) { toast.error("Name and time are required"); return; }
    setSaving(true);
    try {
      await onSave(form);
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="text-lg font-black text-gray-900">{initial ? "Edit Class" : "New Class"}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 block">Class Name *</label>
            <input value={form.name} onChange={e => set("name", e.target.value)}
              placeholder="e.g. BJJ Gi - Beginners"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500/20" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 block">Type</label>
              <select value={form.type} onChange={e => set("type", e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-500">
                {Object.entries(TYPE_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.emoji} {v.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 block">Status</label>
              <select value={form.status} onChange={e => set("status", e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-500">
                <option value="scheduled">Scheduled</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 block">Date & Time *</label>
            <input type="datetime-local" value={form.scheduled_at} onChange={e => set("scheduled_at", e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-500" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 block">Duration (min)</label>
              <input type="number" value={form.duration_minutes} onChange={e => set("duration_minutes", parseInt(e.target.value))}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-500" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 block">Capacity</label>
              <input type="number" value={form.capacity} onChange={e => set("capacity", parseInt(e.target.value))}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-500" />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 block">Instructor</label>
            <input value={form.instructor} onChange={e => set("instructor", e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-500" />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 block">Location</label>
            <input value={form.location} onChange={e => set("location", e.target.value)}
              placeholder="Main Mat"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-500" />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 block">Notes</label>
            <textarea value={form.notes} onChange={e => set("notes", e.target.value)} rows={2}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-500" />
          </div>
        </div>
        <div className="p-5 border-t flex gap-3">
          <button onClick={onClose} className="flex-1 border border-gray-200 rounded-xl py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
          <button onClick={submit} disabled={saving}
            className="flex-1 bg-[#E7000B] hover:bg-red-700 text-white rounded-xl py-2.5 text-sm font-bold transition-colors flex items-center justify-center gap-2">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {initial ? "Save Changes" : "Create Class"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminClassesPage() {
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editingClass, setEditingClass] = useState<any>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (statusFilter !== "all") params.status = statusFilter;
      if (typeFilter !== "all") params.type = typeFilter;
      const data = await gymApi.classes.list(params);
      setClasses(data);
    } catch { toast.error("Failed to load classes"); }
    setLoading(false);
  }, [typeFilter, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const filtered = classes.filter(c =>
    !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.instructor?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async (data: any) => {
    try {
      if (editingClass) {
        await gymApi.classes.update(editingClass.id, data);
        toast.success("Class updated!");
      } else {
        await gymApi.classes.create(data);
        toast.success("Class created!");
      }
      setShowForm(false);
      setEditingClass(null);
      load();
    } catch (e: any) { toast.error(e.message); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this class?")) return;
    try {
      await gymApi.classes.delete(id);
      toast.success("Deleted");
      load();
    } catch (e: any) { toast.error(e.message); }
  };

  return (
    <AdminLayout>
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-black text-[#101828]">Class Schedule</h1>
            <p className="text-gray-500 text-sm mt-0.5">Manage training sessions and schedule</p>
          </div>
          <button onClick={() => { setEditingClass(null); setShowForm(true); }}
            className="bg-[#E7000B] hover:bg-red-700 text-white px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-colors">
            <Plus size={16} /> New Class
          </button>
        </div>

        {/* Stats strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Total Classes", value: classes.length, color: "text-[#101828]" },
            { label: "Upcoming", value: classes.filter(c => c.status === "scheduled").length, color: "text-blue-600" },
            { label: "Completed", value: classes.filter(c => c.status === "completed").length, color: "text-green-600" },
            { label: "Total Attended", value: classes.reduce((s, c) => s + parseInt(c.present_count || 0), 0), color: "text-[#E7000B]" },
          ].map(s => (
            <div key={s.label} className="bg-white border border-gray-100 rounded-2xl p-4">
              <div className={`text-2xl font-black ${s.color}`}>{s.value}</div>
              <div className="text-gray-500 text-xs mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-white border border-gray-100 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search classes..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-red-500" />
          </div>
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-500">
            <option value="all">All Types</option>
            {Object.entries(TYPE_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.emoji} {v.label}</option>)}
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-500">
            <option value="all">All Status</option>
            <option value="scheduled">Scheduled</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* Classes List */}
        {loading ? (
          <div className="space-y-3">
            {[1,2,3].map(i => <div key={i} className="h-24 bg-gray-100 rounded-2xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
            <Calendar size={40} className="mx-auto text-gray-300 mb-3" />
            <div className="text-gray-500">No classes found</div>
            <button onClick={() => setShowForm(true)} className="mt-4 bg-[#E7000B] text-white px-4 py-2 rounded-xl text-sm font-bold">Add First Class</button>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(cls => {
              const type = TYPE_CONFIG[cls.type] || TYPE_CONFIG["gi"];
              const status = STATUS_CONFIG[cls.status] || STATUS_CONFIG["scheduled"];
              const StatusIcon = status.icon;
              const dt = new Date(cls.scheduled_at);
              const presentPct = cls.capacity > 0 ? Math.round(parseInt(cls.present_count || 0) / cls.capacity * 100) : 0;

              return (
                <div key={cls.id} className="bg-white border border-gray-100 rounded-2xl p-4 hover:border-gray-200 transition-colors">
                  <div className="flex items-start gap-4">
                    {/* Type emoji */}
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl flex-shrink-0 ${type.bg}`}>
                      {type.emoji}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-black text-[#101828] text-base">{cls.name}</span>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${type.bg} ${type.color}`}>{type.label}</span>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${status.bg} ${status.color}`}>
                          <StatusIcon size={11} /> {status.label}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                        <span className="flex items-center gap-1"><Calendar size={11} /> {dt.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</span>
                        <span className="flex items-center gap-1"><Clock size={11} /> {dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · {cls.duration_minutes}min</span>
                        <span className="flex items-center gap-1"><MapPin size={11} /> {cls.location}</span>
                        <span className="flex items-center gap-1"><Users size={11} /> {cls.present_count || 0}/{cls.capacity}</span>
                      </div>
                      {cls.instructor && <div className="text-xs text-gray-400 mt-0.5">👤 {cls.instructor}</div>}

                      {/* Attendance bar */}
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex-1 bg-gray-100 rounded-full h-1.5 max-w-32">
                          <div className="bg-[#E7000B] h-1.5 rounded-full transition-all" style={{ width: `${presentPct}%` }} />
                        </div>
                        <span className="text-xs text-gray-400">{presentPct}% full</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Link href={`/admin/attendance/${cls.id}`}
                        className="bg-[#101828] hover:bg-gray-800 text-white text-xs px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 transition-colors">
                        <Users size={12} /> Attendance
                      </Link>
                      <button onClick={() => { setEditingClass(cls); setShowForm(true); }}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Edit size={15} />
                      </button>
                      <button onClick={() => handleDelete(cls.id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {(showForm || editingClass) && (
        <ClassForm
          initial={editingClass}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditingClass(null); }}
        />
      )}
    </AdminLayout>
  );
}
