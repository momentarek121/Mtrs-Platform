import { useEffect, useState } from "react";
import { Link } from "wouter";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { adminApi } from "@/lib/admin-api";
import { useAdminAuth } from "@/lib/admin-auth";
import {
  Activity, ArrowUpRight, CalendarCheck, LockKeyhole, Settings2, ShieldCheck, Users,
} from "lucide-react";
import { toast } from "sonner";

export function ControlRoomPage() {
  const { user, hasPermission } = useAdminAuth();
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    adminApi.controlRoom.summary()
      .then(setSummary)
      .catch((error: Error) => {
        setLoadError(error.message);
        toast.error(error.message);
      })
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { title: "Players", value: summary?.players ?? "—", detail: `${summary?.activePlayers ?? "—"} active`, icon: Users, href: "/admin/players", permission: "players:read" },
    { title: "Coach accounts", value: summary?.coaches ?? "—", detail: "Active coach system accounts", icon: ShieldCheck, href: "/admin/coaches", permission: "coaches:read" },
    { title: "Scheduled classes", value: summary?.upcomingClasses ?? "—", detail: `${summary?.totalClasses ?? "—"} total classes`, icon: CalendarCheck, href: "/admin/gym", permission: "gym:read" },
    { title: "System accounts", value: summary?.users ?? "—", detail: "Registered admin and staff accounts", icon: LockKeyhole, href: "/admin/users", permission: "users:read" },
  ];

  return (
    <AdminLayout>
      <div className="mx-auto max-w-7xl p-4 md:p-6 lg:p-8">
        <div className="mb-8 rounded-3xl bg-[#101828] p-6 text-white md:p-9">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-red-400">SYSTEM OWNER</p>
          <h1 className="mt-3 text-3xl font-black md:text-4xl">Control room</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-300">
            System overview and access management for {user?.name || "the MTR team"}.
          </p>
        </div>

        <section aria-label="System overview" className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map(({ title, value, detail, icon: Icon, href, permission }) => {
            const content = (
              <>
                <div className="mb-5 flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-red-50 text-[#E7000B]"><Icon size={20} /></span>
                  {hasPermission(permission) && <ArrowUpRight size={17} className="text-gray-300 transition group-hover:text-[#E7000B]" />}
                </div>
                <p className="text-3xl font-black text-[#101828]">{loading ? "…" : value}</p>
                <p className="mt-1 font-bold text-[#101828]">{title}</p>
                <p className="mt-1 text-xs text-gray-500">{loading ? "Loading current data" : detail}</p>
              </>
            );
            return hasPermission(permission) ? (
              <Link key={title} href={href} className="group rounded-2xl border border-gray-100 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md">{content}</Link>
            ) : (
              <div key={title} className="rounded-2xl border border-gray-100 bg-white p-5">{content}</div>
            );
          })}
        </section>
        {loadError && (
          <div role="alert" className="mb-8 rounded-xl border border-red-100 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700">
            Could not load the latest system metrics: {loadError}
          </div>
        )}

        <section>
          <div className="mb-4">
            <p className="text-xs font-black uppercase tracking-[0.16em] text-[#E7000B]">Administration</p>
            <h2 className="mt-1 text-xl font-black text-[#101828]">People, access & settings</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {hasPermission("users:read") && (
              <Link href="/admin/users" className="flex items-start gap-4 rounded-2xl border border-gray-100 bg-white p-5 hover:border-gray-300">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gray-100 text-[#101828]"><LockKeyhole size={20} /></span>
                <span><strong className="block text-[#101828]">Users & permissions</strong><span className="mt-1 block text-sm text-gray-500">Manage accounts, roles, and individual access rights.</span></span>
              </Link>
            )}
            {hasPermission("coaches:read") && (
              <Link href="/admin/coaches" className="flex items-start gap-4 rounded-2xl border border-gray-100 bg-white p-5 hover:border-gray-300">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gray-100 text-[#101828]"><Activity size={20} /></span>
                <span><strong className="block text-[#101828]">Coach accounts</strong><span className="mt-1 block text-sm text-gray-500">Review the coaches with system access.</span></span>
              </Link>
            )}
            {hasPermission("settings:read") && (
              <Link href="/admin/settings" className="flex items-start gap-4 rounded-2xl border border-gray-100 bg-white p-5 hover:border-gray-300">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gray-100 text-[#101828]"><Settings2 size={20} /></span>
                <span><strong className="block text-[#101828]">Application settings</strong><span className="mt-1 block text-sm text-gray-500">Manage the existing academy website settings.</span></span>
              </Link>
            )}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
