import React, { useState, useEffect } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { adminApi } from "@/lib/admin-api";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { useAdminAuth } from "@/lib/admin-auth";
import { Save, Settings, Palette, Globe, MessageCircle, Phone, Link, Loader2, Check, Eye, RefreshCw, DollarSign } from "lucide-react";

const GROUPS = [
  { key: "general", label: "General", icon: Globe },
  { key: "design", label: "Design & Colors", icon: Palette },
  { key: "landing", label: "Landing Page", icon: Eye },
  { key: "contact", label: "Contact Info", icon: Phone },
  { key: "social", label: "Social Media", icon: Link },
  { key: "store", label: "Store Content", icon: Settings },
  { key: "payments", label: "Payments & Currency", icon: DollarSign },
  { key: "integrations", label: "Integrations", icon: MessageCircle },
];

interface SettingItem {
  value: string | null;
  type: string;
  label: string;
  group: string;
}

export function SiteSettingsPage() {
  const { hasPermission } = useAdminAuth();
  const [activeGroup, setActiveGroup] = useState("general");
  const [settings, setSettings] = useState<Record<string, SettingItem>>({});
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [whatsappStatus, setWhatsappStatus] = useState<{ configured: boolean; provider: string } | null>(null);
  const [testingWa, setTestingWa] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminApi.settings.get();
      setSettings(data);
      const vals: Record<string, string> = {};
      for (const [k, v] of Object.entries(data)) {
        vals[k] = v.value ?? "";
      }
      setValues(vals);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    setSaving(true);
    try {
      await adminApi.settings.update(values);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e: any) {
      alert("Error saving: " + e.message);
    }
    setSaving(false);
  };

  const testWa = async () => {
    setTestingWa(true);
    try {
      const result = await adminApi.whatsapp.testConfig();
      setWhatsappStatus(result);
    } catch {
      setWhatsappStatus({ configured: false, provider: "unknown" });
    }
    setTestingWa(false);
  };

  const update = (key: string, value: string) => {
    setValues(v => ({ ...v, [key]: value }));
  };

  const groupSettings = Object.entries(settings).filter(([, s]) => s.group === activeGroup);

  const renderField = (key: string, setting: SettingItem) => {
    const value = values[key] ?? "";
    const commonClass = "w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#E7000B] focus:ring-1 focus:ring-[#E7000B]/20 transition-all";

    if (setting.type === "image") {
      return (
        <ImageUpload
          key={key}
          value={value}
          onChange={url => update(key, url)}
          label={`Upload ${setting.label}`}
        />
      );
    }
    if (setting.type === "color") {
      return (
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={value || "#000000"}
            onChange={e => update(key, e.target.value)}
            className="w-12 h-10 rounded-lg border border-gray-200 cursor-pointer p-0.5"
          />
          <input
            type="text"
            value={value}
            onChange={e => update(key, e.target.value)}
            className={commonClass}
            placeholder="#E7000B"
          />
        </div>
      );
    }
    if (setting.type === "textarea") {
      return (
        <textarea
          value={value}
          onChange={e => update(key, e.target.value)}
          rows={3}
          className={commonClass + " resize-none"}
          placeholder={setting.label}
        />
      );
    }
    if (setting.type === "password") {
      return (
        <input
          type="password"
          value={value}
          onChange={e => update(key, e.target.value)}
          className={commonClass}
          placeholder="••••••••"
          autoComplete="new-password"
        />
      );
    }
    if (setting.type === "select") {
      if (key === "whatsapp_provider") return (
        <select value={value} onChange={e => update(key, e.target.value)} className={commonClass}>
          <option value="ultramsg">UltraMsg (Recommended for MENA)</option>
          <option value="callmebot">CallMeBot</option>
        </select>
      );
      if (key === "currency") return (
        <select value={value} onChange={e => update(key, e.target.value)} className={commonClass}>
          <option value="USD">USD — US Dollar</option>
          <option value="EGP">EGP — Egyptian Pound</option>
          <option value="EUR">EUR — Euro</option>
          <option value="SAR">SAR — Saudi Riyal</option>
          <option value="AED">AED — UAE Dirham</option>
          <option value="GBP">GBP — British Pound</option>
          <option value="KWD">KWD — Kuwaiti Dinar</option>
          <option value="QAR">QAR — Qatari Riyal</option>
        </select>
      );
      if (key === "payment_cod_enabled" || key === "payment_bank_enabled") return (
        <select value={value} onChange={e => update(key, e.target.value)} className={commonClass}>
          <option value="true">Enabled</option>
          <option value="false">Disabled</option>
        </select>
      );
    }
    return (
      <input
        type="text"
        value={value}
        onChange={e => update(key, e.target.value)}
        className={commonClass}
        placeholder={setting.label}
      />
    );
  };

  const canEdit = hasPermission("settings:write");

  return (
    <AdminLayout>
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-[#101828]">Site Settings</h1>
          <p className="text-gray-500 text-sm mt-1">Customize your website name, design, content, and integrations</p>
        </div>
        {canEdit && (
          <button
            onClick={save}
            disabled={saving}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all ${saved ? "bg-green-500 text-white" : "bg-[#E7000B] text-white hover:bg-[#c5000a]"} disabled:opacity-60`}
            data-testid="button-save-settings"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : saved ? <Check size={16} /> : <Save size={16} />}
            {saving ? "Saving..." : saved ? "Saved!" : "Save Changes"}
          </button>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar Tabs */}
        <div className="md:w-56 flex-shrink-0">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {GROUPS.map(g => {
              const Icon = g.icon;
              return (
                <button
                  key={g.key}
                  onClick={() => setActiveGroup(g.key)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 text-sm font-semibold transition-colors border-l-2 ${
                    activeGroup === g.key
                      ? "border-[#E7000B] text-[#E7000B] bg-red-50"
                      : "border-transparent text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <Icon size={16} />
                  {g.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            {loading ? (
              <div className="flex items-center justify-center h-48">
                <Loader2 className="animate-spin text-[#E7000B]" size={28} />
              </div>
            ) : (
              <>
                {/* WhatsApp Integration Help */}
                {activeGroup === "integrations" && (
                  <div className="mb-6 space-y-4">
                    <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                      <h4 className="font-bold text-green-800 text-sm mb-2 flex items-center gap-2">
                        <MessageCircle size={16} /> WhatsApp Integration Setup
                      </h4>
                      <ol className="text-xs text-green-700 space-y-1.5 list-decimal list-inside">
                        <li>Go to <a href="https://ultramsg.com" target="_blank" className="underline font-bold">ultramsg.com</a> and create an account</li>
                        <li>Create a new instance and scan the QR code with your WhatsApp</li>
                        <li>Copy your Instance ID and Token and paste them below</li>
                        <li>Click "Test Connection" to verify</li>
                      </ol>
                      <div className="flex items-center gap-3 mt-3">
                        <button
                          onClick={testWa}
                          disabled={testingWa}
                          className="flex items-center gap-1.5 bg-green-500 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-green-600 disabled:opacity-50"
                        >
                          {testingWa ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
                          Test Connection
                        </button>
                        {whatsappStatus && (
                          <span className={`text-xs font-bold flex items-center gap-1 ${whatsappStatus.configured ? "text-green-600" : "text-red-500"}`}>
                            {whatsappStatus.configured ? <Check size={12} /> : "✗"}
                            {whatsappStatus.configured ? `Connected (${whatsappStatus.provider})` : "Not configured"}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                      <h4 className="font-bold text-blue-800 text-sm mb-2">Gym Management System Integration</h4>
                      <p className="text-xs text-blue-700 mb-2">
                        Connect your existing gym management system via API. Enter your system's API URL and key. We'll sync member data automatically.
                      </p>
                      <div className="text-xs text-blue-600 font-mono bg-blue-100 rounded p-2">
                        Webhook URL: <span className="font-bold">{window.location.origin}/api/gym-webhook</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Store Info */}
                {activeGroup === "store" && (
                  <div className="mb-6 bg-orange-50 border border-orange-200 rounded-xl p-4">
                    <h4 className="font-bold text-orange-800 text-sm mb-2 flex items-center gap-2">
                      <Settings size={16} /> Store Content Customization
                    </h4>
                    <p className="text-xs text-orange-700">
                      Customize the store page title, subtitle, and badge labels. Changes appear immediately on the store page.
                    </p>
                  </div>
                )}

                {/* Payments Info */}
                {activeGroup === "payments" && (
                  <div className="mb-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
                    <h4 className="font-bold text-blue-800 text-sm mb-2 flex items-center gap-2">
                      <DollarSign size={16} /> Payments & Currency Setup
                    </h4>
                    <ul className="text-xs text-blue-700 space-y-1.5 list-disc list-inside">
                      <li>Select your currency and enter the correct symbol (e.g. ج.م for EGP, $ for USD)</li>
                      <li>Set shipping cost (set to 0 for free shipping)</li>
                      <li>Enable/disable Cash on Delivery and Bank Transfer</li>
                      <li>If Bank Transfer is enabled, enter your bank details — they'll be shown to customers at checkout</li>
                    </ul>
                  </div>
                )}

                {/* Design Color Preview */}
                {activeGroup === "design" && (
                  <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <p className="text-xs font-semibold text-gray-500 mb-3">Live Preview</p>
                    <div className="flex items-center gap-3">
                      <button
                        className="px-5 py-2 rounded-lg text-white text-sm font-bold transition-colors"
                        style={{ backgroundColor: values.color_primary || "#E7000B" }}
                      >
                        Primary Button
                      </button>
                      <div
                        className="w-12 h-8 rounded-lg border border-gray-200"
                        style={{ backgroundColor: values.color_secondary || "#101828" }}
                      />
                      <div className="text-sm font-bold" style={{ color: values.color_secondary || "#101828" }}>
                        {values.site_name || "MTRS"}.
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-6">
                  {groupSettings.length === 0 ? (
                    <p className="text-gray-400 text-sm text-center py-8">No settings in this group</p>
                  ) : (
                    groupSettings.map(([key, setting]) => (
                      <div key={key}>
                        <label className="block text-sm font-bold text-[#101828] mb-2">{setting.label}</label>
                        <div className={!canEdit ? "pointer-events-none opacity-60" : ""}>
                          {renderField(key, setting)}
                        </div>
                        <p className="text-xs text-gray-400 mt-1 font-mono">{key}</p>
                      </div>
                    ))
                  )}
                </div>

                {canEdit && (
                  <div className="mt-8 pt-6 border-t border-gray-100">
                    <button
                      onClick={save}
                      disabled={saving}
                      className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-sm ${saved ? "bg-green-500 text-white" : "bg-[#E7000B] text-white hover:bg-[#c5000a]"} disabled:opacity-60 transition-all`}
                    >
                      {saving ? <Loader2 size={16} className="animate-spin" /> : saved ? <Check size={16} /> : <Save size={16} />}
                      {saving ? "Saving..." : saved ? "Saved!" : "Save All Changes"}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
