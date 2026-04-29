import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAdminAuth } from "@/lib/admin-auth";
import { Loader2, ArrowRight } from "lucide-react";

export function AdminLoginPage() {
  const { login } = useAdminAuth();
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("admin@mtrs.app");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/admin");
    } catch (err: any) {
      setError(err.message || "بيانات دخول خاطئة");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101828] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Back to user login */}
        <Link
          href="/login"
          className="flex items-center gap-2 text-gray-500 hover:text-gray-300 text-sm mb-6 w-fit transition-colors"
        >
          <ArrowRight size={15} /> العودة لتسجيل الدخول
        </Link>

        <div className="text-center mb-8">
          <img
            src="https://i.postimg.cc/VNpT3gbG/logo_of_team.jpg"
            alt="MTR"
            className="w-16 h-16 rounded-2xl object-contain mx-auto mb-4 border-2 border-[#E7000B] shadow-lg shadow-[#E7000B]/30"
          />
          <div className="flex items-center justify-center gap-0.5">
            <span className="text-3xl font-black text-white uppercase tracking-tight">MTRS</span>
            <span className="text-3xl font-black text-[#E7000B]">.</span>
          </div>
          <p className="text-gray-400 mt-2 text-xs font-bold uppercase tracking-widest">لوحة التحكم</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
          <h2 className="text-xl font-black text-white mb-6 text-center">دخول المشرفين</h2>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-4 py-3 text-sm mb-5 text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" dir="rtl">
            <div>
              <label className="block text-gray-400 text-xs font-bold mb-2 uppercase tracking-wide">
                البريد الإلكتروني
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-[#E7000B] focus:ring-2 focus:ring-[#E7000B]/20 transition-all"
                placeholder="admin@mtrs.app"
                required
                data-testid="input-email"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-gray-400 text-xs font-bold mb-2 uppercase tracking-wide">
                كلمة المرور
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-[#E7000B] focus:ring-2 focus:ring-[#E7000B]/20 transition-all"
                placeholder="••••••••"
                required
                autoComplete="current-password"
                data-testid="input-password"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#E7000B] text-white py-3.5 font-black rounded-xl hover:bg-red-700 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
              data-testid="button-login"
            >
              {loading ? (
                <><Loader2 size={18} className="animate-spin" /> جارٍ الدخول...</>
              ) : (
                "دخول لوحة التحكم"
              )}
            </button>
          </form>

          <p className="text-gray-600 text-xs text-center mt-6 font-mono">
            admin@mtrs.app / admin123
          </p>
        </div>
      </div>
    </div>
  );
}
