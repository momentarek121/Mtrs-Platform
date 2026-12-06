import React, { useState, useEffect, useCallback } from "react";
import { Link, useLocation } from "wouter";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { adminApi } from "@/lib/admin-api";
import { useAdminAuth } from "@/lib/admin-auth";
import { toast } from "sonner";
import {
  Users, Plus, Search, Filter, Phone, Mail, MessageCircle,
  ChevronRight, Star, UserCheck, ShoppingBag, User, Loader2, Send
} from "lucide-react";

const TYPE_COLORS: Record<string, string> = {
  player: "bg-blue-100 text-blue-700",
  buyer: "bg-green-100 text-green-700",
  lead: "bg-yellow-100 text-yellow-700",
  general: "bg-gray-100 text-gray-700",
};

const STATUS_COLORS: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-700",
  inactive: "bg-gray-100 text-gray-500",
  lead: "bg-yellow-100 text-yellow-700",
  vip: "bg-purple-100 text-purple-700",
};

const LEAD_STAGES = [
  ["new", "New"],
  ["contacted", "Contacted"],
  ["interested", "Interested"],
  ["qualified", "Qualified"],
  ["trial_scheduled", "Trial scheduled"],
  ["converted", "Converted"],
  ["not_interested", "Not interested"],
  ["lost", "Lost"],
] as const;

function toLocalDateTime(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

function SendWhatsAppModal({ customer, onClose }: { customer: any; onClose: () => void }) {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const send = async () => {
    const phone = customer.whatsapp || customer.phone;
    if (!phone || !message.trim()) return;
    setSending(true);
    try {
      await adminApi.whatsapp.send({ phone, message: message.trim(), customerId: customer.id });
      setResult("success");
    } catch (err: any) {
      setResult("error: " + err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-black text-[#101828]">WhatsApp Message</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">×</button>
        </div>
        <div className="mb-4 p-3 bg-gray-50 rounded-lg text-sm">
          <div className="font-semibold text-[#101828]">{customer.name}</div>
          <div className="text-gray-500">{customer.whatsapp || customer.phone || "No phone number"}</div>
        </div>
        {result ? (
          <div className={`p-3 rounded-lg text-sm mb-4 ${result === "success" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
            {result === "success" ? "✓ Message sent successfully!" : result}
          </div>
        ) : (
          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder="Type your message..."
            rows={4}
            className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:border-[#E7000B] resize-none mb-4"
          />
        )}
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-lg font-semibold text-sm hover:bg-gray-50">
            Cancel
          </button>
          {!result && (
            <button
              onClick={send}
              disabled={sending || !message.trim() || !(customer.whatsapp || customer.phone)}
              className="flex-1 bg-green-500 text-white py-2.5 rounded-lg font-bold text-sm flex items-center justify-center gap-2 hover:bg-green-600 disabled:opacity-50"
            >
              {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              Send
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function CustomerModal({ customer, onClose, onSave }: { customer?: any; onClose: () => void; onSave: () => void }) {
  const [form, setForm] = useState({
    name: customer?.name || "",
    email: customer?.email || "",
    phone: customer?.phone || "",
    whatsapp: customer?.whatsapp || "",
    city: customer?.city || "",
    type: customer?.type || "general",
    status: customer?.status || "lead",
    leadStatus: customer?.leadStatus || "new",
    followUpAt: toLocalDateTime(customer?.followUpAt),
    source: customer?.source || "website",
    beltLevel: customer?.beltLevel || "",
    notes: customer?.notes || "",
    address: customer?.address || "",
    gender: customer?.gender || "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        email: form.email.trim() || null,
        phone: form.phone.trim() || null,
        whatsapp: form.whatsapp.trim() || null,
        followUpAt: form.followUpAt ? new Date(form.followUpAt).toISOString() : null,
      };
      if (customer?.id) {
        await adminApi.customers.update(customer.id, payload);
      } else {
        await adminApi.customers.create(payload);
      }
      onSave();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const field = (key: string) => ({
    value: (form as any)[key],
    onChange: (e: any) => setForm(f => ({ ...f, [key]: e.target.value })),
    className: "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#E7000B]",
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl my-4 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-black text-[#101828]">{customer?.id ? "Edit Customer" : "Add Customer"}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
        </div>
        {error && <div className="bg-red-50 text-red-600 rounded-lg p-3 text-sm mb-4">{error}</div>}
        <form onSubmit={save} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="text-xs font-semibold text-gray-500 block mb-1">Full Name *</label>
              <input {...field("name")} required placeholder="Ahmed Al-Rashid" />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 block mb-1">Email</label>
              <input type="email" {...field("email")} placeholder="ahmed@example.com" />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 block mb-1">Phone</label>
              <input {...field("phone")} placeholder="+201001234567" />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 block mb-1">WhatsApp</label>
              <input {...field("whatsapp")} placeholder="+201001234567" />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 block mb-1">City</label>
              <input {...field("city")} maxLength={120} />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 block mb-1">Type</label>
              <select {...field("type")} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#E7000B]">
                <option value="general">General</option>
                <option value="player">Player</option>
                <option value="buyer">Buyer</option>
                <option value="lead">Lead</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 block mb-1">Status</label>
              <select {...field("status")} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#E7000B]">
                <option value="lead">Lead</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="vip">VIP</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 block mb-1">Lead stage</label>
              <select {...field("leadStatus")} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#E7000B]">
                {LEAD_STAGES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 block mb-1">Follow-up</label>
              <input type="datetime-local" {...field("followUpAt")} />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 block mb-1">Source</label>
              <select {...field("source")} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#E7000B]">
                <option value="website">Website</option>
                <option value="instagram">Instagram</option>
                <option value="referral">Referral</option>
                <option value="direct">Direct</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 block mb-1">Belt Level</label>
              <select {...field("beltLevel")} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#E7000B]">
                <option value="">—</option>
                <option value="White Belt">White Belt</option>
                <option value="Blue Belt">Blue Belt</option>
                <option value="Purple Belt">Purple Belt</option>
                <option value="Brown Belt">Brown Belt</option>
                <option value="Black Belt">Black Belt</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 block mb-1">Gender</label>
              <select {...field("gender")} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#E7000B]">
                <option value="">—</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="text-xs font-semibold text-gray-500 block mb-1">Notes</label>
              <textarea {...field("notes")} rows={3} placeholder="Internal notes..." className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#E7000B] resize-none" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-xl font-semibold text-sm hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="flex-1 bg-[#E7000B] text-white py-3 rounded-xl font-bold text-sm hover:bg-[#c5000a] disabled:opacity-60">
              {saving ? "Saving..." : customer?.id ? "Update" : "Add Customer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AdminCRMPage() {
  const { hasPermission } = useAdminAuth();
  const [, navigate] = useLocation();
  const [customers, setCustomers] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [leadStageFilter, setLeadStageFilter] = useState("");
  const [assignees, setAssignees] = useState<Array<{ id: number; name: string }>>([]);
  const [loadError, setLoadError] = useState("");
  const [modal, setModal] = useState<{ open: boolean; customer?: any }>({ open: false });
  const [waModal, setWaModal] = useState<any>(null);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [bulkMsg, setBulkMsg] = useState(false);
  const [bulkMessage, setBulkMessage] = useState("");
  const [bulkSending, setBulkSending] = useState(false);
  const [bulkResult, setBulkResult] = useState<any>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (typeFilter) params.type = typeFilter;
      if (statusFilter) params.status = statusFilter;
      if (leadStageFilter) params.leadStatus = leadStageFilter;
      const [data, statsData] = await Promise.all([
        adminApi.customers.list(params),
        adminApi.customers.stats(),
      ]);
      setCustomers(data.customers);
      setTotal(data.total);
      setStats(statsData);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not load CRM records";
      setLoadError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter, statusFilter, leadStageFilter]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    adminApi.customers.assignees()
      .then(setAssignees)
      .catch((error: Error) => toast.error(`Could not load CRM assignees: ${error.message}`));
  }, []);

  const updateCustomer = async (id: number, patch: Record<string, unknown>) => {
    try {
      await adminApi.customers.update(id, patch);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update this CRM record");
    }
  };

  const deleteCustomer = async (id: number) => {
    if (!confirm("Delete this customer?")) return;
    try {
      await adminApi.customers.delete(id);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete this customer");
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const sendBulk = async () => {
    if (!bulkMessage.trim() || selectedIds.size === 0) return;
    setBulkSending(true);
    try {
      const result = await adminApi.whatsapp.sendBulk({
        customerIds: Array.from(selectedIds),
        message: bulkMessage,
      }) as any;
      setBulkResult(result.results);
    } catch (err: any) {
      setBulkResult([{ error: err.message }]);
    }
    setBulkSending(false);
  };

  return (
    <AdminLayout>
      {modal.open && (
        <CustomerModal
          customer={modal.customer}
          onClose={() => setModal({ open: false })}
          onSave={load}
        />
      )}
      {waModal && <SendWhatsAppModal customer={waModal} onClose={() => setWaModal(null)} />}

      {/* Header */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-[#101828]">CRM — Customers</h1>
          <p className="text-gray-500 text-sm mt-1">Manage players, buyers, and leads</p>
        </div>
        {hasPermission("crm:write") && (
          <button
            onClick={() => setModal({ open: true })}
            className="flex items-center gap-2 bg-[#E7000B] text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-[#c5000a] transition-colors"
            data-testid="button-add-customer"
          >
            <Plus size={16} /> Add Customer
          </button>
        )}
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {[
            { label: "Total", value: stats.total, icon: Users, color: "text-[#101828]" },
            { label: "Players", value: stats.players, icon: UserCheck, color: "text-blue-600" },
            { label: "Buyers", value: stats.buyers, icon: ShoppingBag, color: "text-green-600" },
            { label: "Leads", value: stats.leads, icon: User, color: "text-yellow-600" },
            { label: "Active", value: stats.active, icon: Star, color: "text-purple-600" },
          ].map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                <div className="flex items-center gap-2 mb-1">
                  <Icon size={16} className={s.color} />
                  <span className="text-xs font-semibold text-gray-500">{s.label}</span>
                </div>
                <div className="text-2xl font-black text-[#101828]">{s.value}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, email, phone..."
              className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#E7000B]"
              data-testid="input-search"
            />
          </div>
          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#E7000B]"
          >
            <option value="">All Types</option>
            <option value="player">Players</option>
            <option value="buyer">Buyers</option>
            <option value="lead">Leads</option>
            <option value="general">General</option>
          </select>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#E7000B]"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="lead">Lead</option>
            <option value="vip">VIP</option>
            <option value="inactive">Inactive</option>
          </select>
          <label className="sr-only" htmlFor="lead-stage-filter">Filter by lead stage</label>
          <select
            id="lead-stage-filter"
            value={leadStageFilter}
            onChange={(event) => setLeadStageFilter(event.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#E7000B]"
          >
            <option value="">All lead stages</option>
            {LEAD_STAGES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
      </div>

      {/* Bulk WhatsApp */}
      {selectedIds.size > 0 && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4 mb-4 flex flex-col md:flex-row gap-3 items-start md:items-center">
          <div className="text-sm font-semibold text-green-700 flex items-center gap-2">
            <MessageCircle size={16} />
            {selectedIds.size} customer(s) selected
          </div>
          {!bulkMsg ? (
            <button
              onClick={() => setBulkMsg(true)}
              className="bg-green-500 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-green-600 flex items-center gap-2"
            >
              <Send size={14} /> Send WhatsApp to All
            </button>
          ) : (
            <div className="flex-1 flex flex-col md:flex-row gap-2">
              <textarea
                value={bulkMessage}
                onChange={e => setBulkMessage(e.target.value)}
                placeholder="Type your message..."
                rows={2}
                className="flex-1 border border-green-300 rounded-xl px-3 py-2 text-sm focus:outline-none resize-none"
              />
              <div className="flex gap-2">
                <button
                  onClick={sendBulk}
                  disabled={bulkSending || !bulkMessage.trim()}
                  className="bg-green-500 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-green-600 disabled:opacity-50 flex items-center gap-2"
                >
                  {bulkSending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                  Send
                </button>
                <button
                  onClick={() => { setBulkMsg(false); setBulkResult(null); }}
                  className="border border-gray-200 text-gray-600 px-3 py-2 rounded-xl text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
          {bulkResult && (
            <div className="text-xs text-green-700">
              {bulkResult.filter((r: any) => r.status === "sent").length} sent, {bulkResult.filter((r: any) => r.status === "failed").length} failed
            </div>
          )}
        </div>
      )}

      {loadError && !loading && (
        <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-semibold text-red-700">
          {loadError}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <Loader2 className="animate-spin text-[#E7000B]" size={28} />
          </div>
        ) : customers.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Users size={40} className="mx-auto mb-3 opacity-30" />
            <p className="font-semibold">No customers found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="w-10 px-4 py-3">
                    <input type="checkbox" onChange={e => {
                      if (e.target.checked) setSelectedIds(new Set(customers.map(c => c.id)));
                      else setSelectedIds(new Set());
                    }} className="rounded" />
                  </th>
                  <th className="text-left text-xs font-bold uppercase tracking-wider text-gray-500 px-4 py-3">Customer</th>
                  <th className="text-left text-xs font-bold uppercase tracking-wider text-gray-500 px-4 py-3">Contact</th>
                  <th className="text-left text-xs font-bold uppercase tracking-wider text-gray-500 px-4 py-3">Type</th>
                  <th className="text-left text-xs font-bold uppercase tracking-wider text-gray-500 px-4 py-3">Status</th>
                  <th className="text-left text-xs font-bold uppercase tracking-wider text-gray-500 px-4 py-3">Pipeline stage</th>
                  <th className="text-left text-xs font-bold uppercase tracking-wider text-gray-500 px-4 py-3">Assigned to</th>
                  <th className="text-left text-xs font-bold uppercase tracking-wider text-gray-500 px-4 py-3">Follow-up</th>
                  <th className="text-left text-xs font-bold uppercase tracking-wider text-gray-500 px-4 py-3">Belt</th>
                  <th className="text-left text-xs font-bold uppercase tracking-wider text-gray-500 px-4 py-3">Source</th>
                  <th className="text-right text-xs font-bold uppercase tracking-wider text-gray-500 px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {customers.map(c => (
                  <tr key={c.id} className={`hover:bg-gray-50/50 transition-colors ${selectedIds.has(c.id) ? "bg-red-50/30" : ""}`}>
                    <td className="px-4 py-3">
                      <input type="checkbox" checked={selectedIds.has(c.id)} onChange={() => toggleSelect(c.id)} className="rounded" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#E7000B] flex items-center justify-center text-white font-black text-sm flex-shrink-0">
                          {c.name[0].toUpperCase()}
                        </div>
                        <div>
                          <Link href={`/admin/crm/${c.id}`} className="font-bold text-[#101828] text-sm hover:text-[#E7000B] transition-colors">
                            {c.name}
                          </Link>
                          <div className="text-xs text-gray-400">{c.email || "—"}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        {c.phone && (
                          <a href={`tel:${c.phone}`} className="text-xs text-gray-600 flex items-center gap-1 hover:text-[#E7000B]">
                            <Phone size={11} /> {c.phone}
                          </a>
                        )}
                        {c.whatsapp && (
                          <button
                            onClick={() => setWaModal(c)}
                            className="text-xs text-green-600 flex items-center gap-1 hover:text-green-700"
                          >
                            <MessageCircle size={11} /> WhatsApp
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${TYPE_COLORS[c.type] || "bg-gray-100 text-gray-600"}`}>
                        {c.type}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_COLORS[c.status] || "bg-gray-100 text-gray-600"}`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Lead stage for ${c.name}`}
                        value={c.leadStatus || "new"}
                        disabled={!hasPermission("crm:write")}
                        onChange={(event) => void updateCustomer(c.id, { leadStatus: event.target.value })}
                        className="max-w-40 rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs disabled:bg-gray-50"
                      >
                        {LEAD_STAGES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Assignee for ${c.name}`}
                        value={c.assignedAdminId ?? ""}
                        disabled={!hasPermission("crm:write")}
                        onChange={(event) => void updateCustomer(c.id, { assignedAdminId: event.target.value ? Number(event.target.value) : null })}
                        className="max-w-40 rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs disabled:bg-gray-50"
                      >
                        <option value="">Unassigned</option>
                        {assignees.map((assignee) => <option key={assignee.id} value={assignee.id}>{assignee.name}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <input
                        aria-label={`Follow-up date for ${c.name}`}
                        type="datetime-local"
                        value={toLocalDateTime(c.followUpAt)}
                        disabled={!hasPermission("crm:write")}
                        onChange={(event) => void updateCustomer(c.id, { followUpAt: event.target.value ? new Date(event.target.value).toISOString() : null })}
                        className="w-44 rounded-lg border border-gray-200 px-2 py-1.5 text-xs disabled:bg-gray-50"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-gray-500">{c.beltLevel || "—"}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-gray-400 capitalize">{c.source || "—"}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/admin/crm/${c.id}`} className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-[#101828]">
                          <ChevronRight size={16} />
                        </Link>
                        {hasPermission("crm:write") && (
                          <button onClick={() => setModal({ open: true, customer: c })} className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-[#101828] text-xs font-bold">
                            Edit
                          </button>
                        )}
                        {hasPermission("customers:delete") && (
                          <button onClick={() => deleteCustomer(c.id)} className="p-2 hover:bg-red-50 rounded-lg transition-colors text-gray-400 hover:text-[#E7000B] text-xs font-bold">
                            Del
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && customers.length > 0 && (
          <div className="px-6 py-3 border-t border-gray-100 text-xs text-gray-400">
            Showing {customers.length} of {total} customers
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
