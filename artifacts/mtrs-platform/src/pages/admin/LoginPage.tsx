import React, { useState } from "react";
import { useLocation } from "wouter";
import { useAdminAuth } from "@/lib/admin-auth";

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
      setError(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101828] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <span className="text-4xl font-black text-white uppercase tracking-tight">MTRS</span>
          <span className="text-4xl font-black text-[#E7000B]">.</span>
          <p className="text-gray-400 mt-2 text-sm font-semibold uppercase tracking-widest">Admin Panel</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
          <h2 className="text-xl font-black text-white mb-6">Sign in to your account</h2>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg px-4 py-3 text-sm mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-gray-400 text-sm font-semibold mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-[#E7000B] transition-colors"
                placeholder="admin@mtrs.app"
                required
                data-testid="input-email"
              />
            </div>
            <div>
              <label className="block text-gray-400 text-sm font-semibold mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-[#E7000B] transition-colors"
                placeholder="••••••••"
                required
                data-testid="input-password"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#E7000B] text-white py-3.5 font-bold uppercase tracking-wide rounded-lg hover:bg-[#c5000a] transition-colors disabled:opacity-60"
              data-testid="button-login"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="text-gray-600 text-xs text-center mt-6">
            Default: admin@mtrs.app / admin123
          </p>
        </div>
      </div>
    </div>
  );
}
