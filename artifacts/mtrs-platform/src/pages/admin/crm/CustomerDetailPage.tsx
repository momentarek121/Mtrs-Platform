import React, { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { adminApi } from "@/lib/admin-api";
import { toast } from "sonner";
import {
  Phone, Mail, MessageCircle, ArrowLeft, User, MapPin,
  Calendar, Award, Send, Trash2, Plus, Loader2, Edit
} from "lucide-react";

const NOTE_TYPE_COLORS: Record<string, string> = {
  note: "bg-gray-100 text-gray-600",
  call: "bg-blue-100 text-blue-700",
  whatsapp: "bg-green-100 text-green-700",
  email: "bg-purple-100 text-purple-700",
  meeting: "bg-orange-100 text-orange-700",
};

export function CustomerDetailPage() {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [noteText, setNoteText] = useState("");
  const [noteType, setNoteType] = useState("note");
  const [addingNote, setAddingNote] = useState(false);
  const [waMessage, setWaMessage] = useState("");
  const [sendingWa, setSendingWa] = useState(false);
  const [waResult, setWaResult] = useState<string | null>(null);

  const load = async () => {
    setLoadError("");
    try {
      const data = await adminApi.customers.get(parseInt(id!));
      setCustomer(data);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not load this customer");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const addNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setAddingNote(true);
    try {
      await adminApi.customers.addNote(parseInt(id!), { content: noteText, type: noteType });
      setNoteText("");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save this activity");
    } finally {
      setAddingNote(false);
    }
  };

  const deleteNote = async (noteId: number) => {
    if (!confirm("Delete note?")) return;
    try {
      await adminApi.customers.deleteNote(parseInt(id!), noteId);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete this note");
    }
  };

  const sendWa = async () => {
    if (!waMessage.trim()) return;
    setSendingWa(true);
    try {
      await adminApi.whatsapp.send({
        phone: customer.whatsapp || customer.phone,
        message: waMessage,
        customerId: customer.id,
      });
      setWaResult("success");
      setWaMessage("");
      await load();
    } catch (err: any) {
      setWaResult("error: " + err.message);
    }
    setSendingWa(false);
  };

  if (loading) return (
    <AdminLayout>
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-[#E7000B]" size={28} />
      </div>
    </AdminLayout>
  );

  if (!customer) return (
    <AdminLayout>
      <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {loadError || "Customer not found"}
      </div>
      <button onClick={() => navigate("/admin/crm")} className="mt-4 text-sm font-bold text-[#E7000B]">
        Back to CRM
      </button>
    </AdminLayout>
  );

  const timeline = [
    ...(customer.notes ?? []).map((item: any) => ({ ...item, entryKind: "note" as const })),
    ...(customer.activities ?? []).map((item: any) => ({ ...item, entryKind: "activity" as const })),
  ].sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <AdminLayout>
      {loadError && (
        <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {loadError}
        </div>
      )}
      <button onClick={() => navigate("/admin/crm")} className="flex items-center gap-2 text-gray-500 hover:text-[#101828] mb-6 text-sm font-semibold transition-colors">
        <ArrowLeft size={16} /> Back to CRM
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Customer Profile */}
        <div className="lg:col-span-1 space-y-4">
          {/* Profile Card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center">
            <div className="w-20 h-20 rounded-full bg-[#E7000B] flex items-center justify-center text-white text-3xl font-black mx-auto mb-4">
              {customer.name[0].toUpperCase()}
            </div>
            <h2 className="text-xl font-black text-[#101828]">{customer.name}</h2>
            {customer.email && <p className="text-gray-500 text-sm">{customer.email}</p>}
            <div className="flex items-center justify-center gap-2 mt-3">
              <span className={`px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700`}>{customer.type}</span>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${customer.status === "active" ? "bg-green-100 text-green-700" : customer.status === "vip" ? "bg-purple-100 text-purple-700" : customer.status === "lead" ? "bg-yellow-100 text-yellow-700" : "bg-gray-100 text-gray-600"}`}>
                {customer.status}
              </span>
            </div>
          </div>

          {/* Details */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
            <h3 className="font-bold text-[#101828] text-sm uppercase tracking-wide mb-3">Details</h3>
            {customer.phone && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Phone size={15} className="text-gray-400 flex-shrink-0" />
                <a href={`tel:${customer.phone}`} className="hover:text-[#E7000B]">{customer.phone}</a>
              </div>
            )}
            {customer.whatsapp && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MessageCircle size={15} className="text-green-500 flex-shrink-0" />
                <span>{customer.whatsapp}</span>
              </div>
            )}
            {customer.email && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Mail size={15} className="text-gray-400 flex-shrink-0" />
                <a href={`mailto:${customer.email}`} className="hover:text-[#E7000B]">{customer.email}</a>
              </div>
            )}
            {customer.address && (
              <div className="flex items-start gap-2 text-sm text-gray-600">
                <MapPin size={15} className="text-gray-400 flex-shrink-0 mt-0.5" />
                <span>{customer.address}</span>
              </div>
            )}
            {customer.beltLevel && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Award size={15} className="text-[#E7000B] flex-shrink-0" />
                <span>{customer.beltLevel}</span>
              </div>
            )}
            {customer.gender && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <User size={15} className="text-gray-400 flex-shrink-0" />
                <span className="capitalize">{customer.gender}</span>
              </div>
            )}
            {customer.source && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span className="text-xs font-semibold uppercase">Source:</span>
                <span className="capitalize">{customer.source}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Calendar size={15} className="text-gray-400 flex-shrink-0" />
              <span>Added {new Date(customer.createdAt).toLocaleDateString()}</span>
            </div>
            {customer.gymSystemId && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span className="text-xs font-semibold uppercase">Gym ID:</span>
                <span>{customer.gymSystemId}</span>
              </div>
            )}
          </div>

          {/* WhatsApp Quick Send */}
          {(customer.whatsapp || customer.phone) && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <h3 className="font-bold text-[#101828] text-sm uppercase tracking-wide mb-3 flex items-center gap-2">
                <MessageCircle size={15} className="text-green-500" /> Send WhatsApp
              </h3>
              {waResult && (
                <div className={`p-2.5 rounded-lg text-xs mb-3 ${waResult === "success" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                  {waResult === "success" ? "✓ Message sent!" : waResult}
                </div>
              )}
              <textarea
                value={waMessage}
                onChange={e => setWaMessage(e.target.value)}
                placeholder="Type your message..."
                rows={3}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-green-400 resize-none mb-3"
              />
              <button
                onClick={sendWa}
                disabled={sendingWa || !waMessage.trim()}
                className="w-full bg-green-500 text-white py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-green-600 disabled:opacity-50"
              >
                {sendingWa ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                {sendingWa ? "Sending..." : "Send Message"}
              </button>
            </div>
          )}
        </div>

        {/* Right: Activity Feed */}
        <div className="lg:col-span-2 space-y-4">
          {/* Add Note */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="font-bold text-[#101828] text-sm uppercase tracking-wide mb-4 flex items-center gap-2">
              <Plus size={14} /> Add Activity
            </h3>
            <form onSubmit={addNote} className="flex flex-col gap-3">
              <div className="flex gap-2">
                {(["note", "call", "whatsapp", "email", "meeting"] as const).map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setNoteType(t)}
                    className={`px-3 py-1 rounded-full text-xs font-bold capitalize transition-colors ${noteType === t ? NOTE_TYPE_COLORS[t] + " ring-1 ring-current" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <textarea
                value={noteText}
                onChange={e => setNoteText(e.target.value)}
                placeholder="Add a note, log a call, or record a meeting..."
                rows={3}
                className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#E7000B] resize-none"
              />
              <button
                type="submit"
                disabled={addingNote || !noteText.trim()}
                className="self-end bg-[#101828] text-white px-5 py-2 rounded-xl font-bold text-sm hover:bg-[#1d2939] disabled:opacity-50 flex items-center gap-2"
              >
                {addingNote ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                Add
              </button>
            </form>
          </div>

          {/* Notes Timeline */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="font-bold text-[#101828] text-sm uppercase tracking-wide mb-4">Activity History</h3>
            {timeline.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-8">No activities yet</p>
            ) : (
              <div className="space-y-3">
                {timeline.map((entry: any) => (
                  <div key={`${entry.entryKind}-${entry.id}`} className="flex items-start gap-3 group">
                    <div className="mt-0.5 flex-shrink-0">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold ${NOTE_TYPE_COLORS[entry.type] || "bg-gray-100 text-gray-600"}`}>
                        {entry.type.replaceAll("_", " ")}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-700 leading-relaxed">{entry.content}</p>
                      <div className="text-xs text-gray-400 mt-1">
                        {entry.createdBy && <span>{entry.createdBy} · </span>}
                        {new Date(entry.createdAt).toLocaleString()}
                      </div>
                    </div>
                    {entry.entryKind === "note" && (
                      <button
                        onClick={() => deleteNote(entry.id)}
                        aria-label="Delete note"
                        className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-red-500 transition-all"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* WhatsApp Messages History */}
          {customer.messages && customer.messages.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <h3 className="font-bold text-[#101828] text-sm uppercase tracking-wide mb-4 flex items-center gap-2">
                <MessageCircle size={14} className="text-green-500" /> WhatsApp Messages
              </h3>
              <div className="space-y-3">
                {customer.messages.map((msg: any) => (
                  <div key={msg.id} className={`flex ${msg.direction === "outbound" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-xs rounded-2xl px-4 py-2.5 ${msg.direction === "outbound" ? "bg-green-500 text-white" : "bg-gray-100 text-gray-800"}`}>
                      <p className="text-sm">{msg.message}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-xs ${msg.direction === "outbound" ? "text-green-100" : "text-gray-400"}`}>
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                        <span className={`text-xs ${msg.status === "sent" ? (msg.direction === "outbound" ? "text-green-100" : "text-green-600") : "text-red-300"}`}>
                          {msg.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
