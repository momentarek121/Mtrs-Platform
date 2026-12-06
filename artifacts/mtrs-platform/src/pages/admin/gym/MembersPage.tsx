import React, { useState, useEffect, useCallback } from "react";
import { Link } from "wouter";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { gymApi } from "@/lib/gym-api";
import {
  Users, Search, Filter, UserPlus, Phone, MessageCircle,
  Award, Clock, ChevronRight, Loader2, Edit2, X
} from "lucide-react";
import { toast } from "sonner";
import { useAdminAuth } from "@/lib/admin-auth";

const BELT_CONFIG: Record<string, { bg: string; text: string }> = {
  white:   { bg: "bg-gray-200",   text: "text-gray-800" },
  blue:    { bg: "bg-blue-600",   text: "text-white" },
  purple:  { bg: "bg-purple-600", text: "text-white" },
  brown:   { bg: "bg-amber-800",  text: "text-white" },
  black:   { bg: "bg-gray-900",   text: "text-white" },
};

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  active:   { label: "Active",   color: "text-green-700",  bg: "bg-green-100" },
  inactive: { label: "Inactive", color: "text-gray-500",   bg: "bg-gray-100" },
  lead:     { label: "Lead",     color: "text-yellow-700", bg: "bg-yellow-100" },
  vip:      { label: "VIP",      color: "text-purple-700", bg: "bg-purple-100" },
};

const MEMBERSHIP_CONFIG: Record<string, { label: string; color: string }> = {
  monthly:  { label: "Monthly",  color: "text-blue-600" },
  annual:   { label: "Annual",   color: "text-green-600" },
  trial:    { label: "Trial",    color: "text-orange-600" },
  vip:      { label: "VIP",      color: "text-purple-600" },
  none:     { label: "No Plan",  color: "text-gray-400" },
};

function EditMemberModal({ member, onClose, onSave }: { member: any; onClose: () => void; onSave: () => void }) {
  const [form, setForm] = useState({
    belt_level: member.belt_level || "white",
    membership_type: member.membership_type || "none",
    monthly_fee: member.monthly_fee || 0,
    status: member.status || "active",
    join_date: member.join_date || "",
    emergency_contact: member.emergency_contact || "",
    notes: member.notes || "",
  });
  const [saving, setSaving] = useState(false);
  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  const save = async () => {
    setSaving(true);
    try {
      await gymApi.updateMember(member.id, form);
      toast.success("Member updated!");
      onSave();
      onClose();
    } catch (e: any) { toast.error(e.message); }
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b">
          <h3 className="font-black text-[#101828]">Edit Member: {member.name}</h3>
          <button onClick={onClose}><X size={20} className="text-gray-400" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Belt Level</label>
              <select value={form.belt_level} onChange={e => set("belt_level", e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-500">
                <option value="white">🤍 White</option>
                <option value="blue">💙 Blue</option>
                <option value="purple">💜 Purple</option>
                <option value="brown">🤎 Brown</option>
                <option value="black">🖤 Black</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Status</label>
              <select value={form.status} onChange={e => set("status", e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-500">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="lead">Lead</option>
                <option value="vip">VIP</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Membership</label>
              <select value={form.membership_type} onChange={e => set("membership_type", e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-500">
                <option value="none">No Plan</option>
                <option value="monthly">Monthly</option>
                <option value="annual">Annual</option>
                <option value="trial">Trial</option>
                <option value="vip">VIP</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Monthly Fee (EGP)</label>
              <input type="number" min="0" value={form.monthly_fee} onChange={e => set("monthly_fee", Number(e.target.value || 0))}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-500" />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Join Date</label>
            <input type="date" value={form.join_date} onChange={e => set("join_date", e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-500" />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Emergency Contact</label>
            <input value={form.emergency_contact} onChange={e => set("emergency_contact", e.target.value)}
              placeholder="Name - Phone"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-500" />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Notes</label>
            <textarea value={form.notes} onChange={e => set("notes", e.target.value)} rows={2}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-500" />
          </div>
        </div>
        <div className="p-5 border-t flex gap-3">
          <button onClick={onClose} className="flex-1 border border-gray-200 rounded-xl py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50">Cancel</button>
          <button onClick={save} disabled={saving}
            className="flex-1 bg-[#E7000B] text-white rounded-xl py-2.5 text-sm font-bold flex items-center justify-center gap-2">
            {saving ? <Loader2 size={14} className="animate-spin" /> : null} Save
          </button>
        </div>
      </div>
    </div>
  );
}

export function MembersPage({ playerOnly = false }: { playerOnly?: boolean }) {
  const { hasPermission } = useAdminAuth();
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [beltFilter, setBeltFilter] = useState("all");
  const [editMember, setEditMember] = useState<any>(null);
  const [loadError, setLoadError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const params: any = {};
      if (search) params.search = search;
      if (statusFilter !== "all") params.status = statusFilter;
      if (beltFilter !== "all") params.belt = beltFilter;
      if (playerOnly) params.type = "player";
      const data = await gymApi.members(params);
      setMembers(data);
    } catch (e: any) {
      setLoadError(e.message);
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, beltFilter, playerOnly]);

  useEffect(() => {
    const t = setTimeout(() => load(), 300);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <AdminLayout>
      <div className="p-4 md:p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-black text-[#101828]">{playerOnly ? "Players" : "Members"}</h1>
            <p className="text-gray-500 text-sm mt-0.5">
              {playerOnly ? "Player records, training status, and attendance" : "Manage gym members, belts, and memberships"}
            </p>
          </div>
          {hasPermission("customers:write") && (
            <Link href="/admin/crm"
              className="bg-[#E7000B] text-white px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-red-700 transition-colors">
              <UserPlus size={16} /> Add Member
            </Link>
          )}
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Total Members", value: members.length, color: "text-[#101828]" },
            { label: "Active", value: members.filter(m => m.status === "active").length, color: "text-green-600" },
            { label: "Monthly Plan", value: members.filter(m => m.membership_type === "monthly").length, color: "text-blue-600" },
            { label: "Total Sessions", value: members.reduce((s, m) => s + parseInt(m.present_sessions || 0), 0), color: "text-[#E7000B]" },
          ].map(s => (
            <div key={s.label} className="bg-white border border-gray-100 rounded-2xl p-4">
              <div className={`text-2xl font-black ${s.color}`}>{s.value}</div>
              <div className="text-gray-400 text-xs mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-white border border-gray-100 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or phone..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-red-500" />
          </div>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-500">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="lead">Leads</option>
            <option value="vip">VIP</option>
            <option value="inactive">Inactive</option>
          </select>
          <select value={beltFilter} onChange={e => setBeltFilter(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-500">
            <option value="all">All Belts</option>
            <option value="white">⬜ White</option>
            <option value="blue">🔵 Blue</option>
            <option value="purple">🟣 Purple</option>
            <option value="brown">🟫 Brown</option>
            <option value="black">⬛ Black</option>
          </select>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1,2,3,4].map(i => <div key={i} className="h-20 bg-gray-100 rounded-2xl animate-pulse" />)}
          </div>
        ) : loadError ? (
          <div role="alert" className="rounded-2xl border border-red-100 bg-red-50 px-5 py-8 text-center text-sm font-semibold text-red-700">{loadError}</div>
        ) : members.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
            <Users size={40} className="mx-auto text-gray-200 mb-3" />
            <div className="text-gray-400">No members found</div>
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr className="text-xs font-bold text-gray-400 uppercase tracking-wide">
                    <th className="text-left p-4">Member</th>
                    <th className="text-left p-4">Belt</th>
                    <th className="text-left p-4">Status</th>
                    <th className="text-left p-4">Membership</th>
                    <th className="text-right p-4">Sessions</th>
                    <th className="text-right p-4">Last Visit</th>
                    <th className="text-right p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map(m => {
                    const belt = BELT_CONFIG[m.belt_level || "white"] || BELT_CONFIG["white"];
                    const status = STATUS_CONFIG[m.status] || STATUS_CONFIG["active"];
                    const membership = MEMBERSHIP_CONFIG[m.membership_type || "none"] || MEMBERSHIP_CONFIG["none"];
                    const lastVisit = m.last_attendance ? new Date(m.last_attendance).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "—";
                    return (
                      <tr key={m.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-[#101828] flex items-center justify-center text-white font-black text-sm flex-shrink-0">
                              {m.name[0].toUpperCase()}
                            </div>
                            <div>
                              <div className="font-semibold text-sm text-[#101828]">{m.name}</div>
                              <div className="text-xs text-gray-400">{m.phone || m.email || "—"}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`text-xs font-bold px-2 py-1 rounded-full capitalize ${belt.bg} ${belt.text}`}>
                            {m.belt_level || "white"}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`text-xs font-bold px-2 py-1 rounded-full ${status.bg} ${status.color}`}>
                            {status.label}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`text-xs font-semibold ${membership.color}`}>{membership.label}</span>
                          {m.monthly_fee > 0 && <span className="text-xs text-gray-400 ml-1">· {m.monthly_fee} EGP</span>}
                        </td>
                        <td className="p-4 text-right">
                          <span className="font-bold text-sm text-[#101828]">{m.present_sessions || 0}</span>
                          <span className="text-xs text-gray-400 ml-1">/ {m.total_sessions || 0}</span>
                        </td>
                        <td className="p-4 text-right text-xs text-gray-400">{lastVisit}</td>
                        <td className="p-4 text-right">
                          <div className="flex items-center gap-1 justify-end">
                            {(hasPermission("customers:write") || (playerOnly && hasPermission("players:write"))) && (
                              <button onClick={() => setEditMember(m)}
                                className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                aria-label={`Edit ${m.name}`}>
                                <Edit2 size={14} />
                              </button>
                            )}
                            <Link href={`/admin/crm/${m.id}`}
                              className="p-1.5 text-gray-400 hover:text-[#101828] hover:bg-gray-100 rounded-lg transition-colors">
                              <ChevronRight size={14} />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {editMember && (
        <EditMemberModal member={editMember} onClose={() => setEditMember(null)} onSave={load} />
      )}
    </AdminLayout>
  );
}
