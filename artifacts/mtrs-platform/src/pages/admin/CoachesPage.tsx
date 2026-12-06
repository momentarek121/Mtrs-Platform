import { useEffect, useState } from "react";
import { Link } from "wouter";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { adminApi } from "@/lib/admin-api";
import { useAdminAuth } from "@/lib/admin-auth";
import { Loader2, Mail, ShieldCheck, UserRoundPlus, Users } from "lucide-react";
import { toast } from "sonner";

type CoachAccount = {
  id: number;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  lastLoginAt: string | null;
};

export function CoachesPage() {
  const { hasPermission } = useAdminAuth();
  const [coaches, setCoaches] = useState<CoachAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    adminApi.coaches.list()
      .then(setCoaches)
      .catch((error: Error) => {
        setLoadError(error.message);
        toast.error(error.message);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout>
      <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#E7000B]">MTR TEAM</p>
            <h1 className="mt-2 text-3xl font-black text-[#101828]">Coaches</h1>
            <p className="mt-1 text-sm text-gray-500">Coach accounts with access to the academy system.</p>
          </div>
          {hasPermission("users:write") && (
            <Link href="/admin/users" className="inline-flex items-center gap-2 rounded-xl bg-[#E7000B] px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700">
              <UserRoundPlus size={16} /> Add coach account
            </Link>
          )}
        </div>

        <div className="mb-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-5">
            <Users className="mb-3 text-[#E7000B]" size={20} />
            <p className="text-2xl font-black text-[#101828]">{coaches.length}</p>
            <p className="text-xs text-gray-500">Coach accounts</p>
          </div>
          <div className="rounded-2xl border border-gray-100 bg-white p-5">
            <ShieldCheck className="mb-3 text-green-600" size={20} />
            <p className="text-2xl font-black text-[#101828]">{coaches.filter(coach => coach.isActive).length}</p>
            <p className="text-xs text-gray-500">Active accounts</p>
          </div>
        </div>

        {loading ? (
          <div className="flex h-48 items-center justify-center rounded-2xl border border-gray-100 bg-white">
            <Loader2 className="animate-spin text-[#E7000B]" size={28} />
          </div>
        ) : loadError ? (
          <div role="alert" className="rounded-2xl border border-red-100 bg-red-50 px-5 py-8 text-center text-sm font-semibold text-red-700">{loadError}</div>
        ) : coaches.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <Users className="mx-auto mb-3 text-gray-300" size={36} />
            <h2 className="font-bold text-[#101828]">No coach accounts yet</h2>
            <p className="mt-1 text-sm text-gray-500">Add a system account and assign it the Coach role.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
            <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
              {coaches.map(coach => (
                <article key={coach.id} className="rounded-xl border border-gray-100 p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#101828] text-lg font-black text-white">
                      {coach.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate font-bold text-[#101828]">{coach.name}</h2>
                      <a className="mt-1 flex items-center gap-1.5 truncate text-xs text-gray-500 hover:text-[#E7000B]" href={`mailto:${coach.email}`}>
                        <Mail size={13} /> {coach.email}
                      </a>
                    </div>
                    <span className={`rounded-full px-2 py-1 text-[11px] font-bold ${coach.isActive ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                      {coach.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <p className="mt-4 border-t border-gray-100 pt-3 text-xs text-gray-400">
                    Last login: {coach.lastLoginAt ? new Date(coach.lastLoginAt).toLocaleDateString() : "Never"}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
