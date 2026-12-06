import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, BookOpen, ShoppingBag, Users, ShoppingCart, List,
  LogOut, Settings, UserCog, Menu, X, MessageCircle, ChevronDown, ChevronRight,
  Dumbbell, CalendarCheck, BarChart3, UserCheck, ClipboardList, PanelsTopLeft, Images,
  Newspaper, ContactRound
} from "lucide-react";
import { useAdminAuth } from "@/lib/admin-auth";

const navGroups = [
  {
    label: "Overview",
    links: [
      { icon: LayoutDashboard, label: "Dashboard",  href: "/admin" },
      { icon: BarChart3,       label: "Reports",    href: "/admin/reports", perm: "gym:read" },
    ],
  },
  {
    label: "Gym Management",
    links: [
      { icon: CalendarCheck, label: "Classes & Schedule", href: "/admin/gym",     perm: "gym:read" },
      { icon: UserCheck,     label: "Members",            href: "/admin/members", perm: "players:read" },
      { icon: UserCheck,     label: "Players",            href: "/admin/players", perm: "players:read" },
      { icon: Dumbbell,      label: "Coaches",            href: "/admin/coaches", perm: "coaches:read" },
      { icon: ContactRound, label: "Athlete profiles", href: "/admin/athlete-profiles", perm: "athletes:read" },
      { icon: ContactRound, label: "Coach profiles", href: "/admin/coach-profiles", perm: "coaches:read" },
    ],
  },
  {
    label: "Website",
    links: [
      { icon: PanelsTopLeft, label: "Page editor", href: "/admin/website", perm: "website:read" },
      { icon: Images, label: "Media library", href: "/admin/media", perm: "media:read" },
      { icon: Newspaper, label: "Newsroom", href: "/admin/news", perm: "news:read" },
    ],
  },
  {
    label: "CRM",
    links: [
      { icon: Users, label: "All Customers", href: "/admin/crm", perm: "customers:read" },
    ],
  },
  {
    label: "Content",
    links: [
      { icon: BookOpen, label: "Courses",    href: "/admin/courses",    perm: "courses:read" },
      { icon: List,     label: "Categories", href: "/admin/categories", perm: "courses:read" },
      { icon: ShoppingBag, label: "Products", href: "/admin/products",  perm: "products:read" },
    ],
  },
  {
    label: "Sales",
    links: [
      { icon: Users,        label: "Enrollments", href: "/admin/enrollments", perm: "enrollments:read" },
      { icon: ShoppingCart, label: "Orders",      href: "/admin/orders",      perm: "orders:read" },
      { icon: Settings,     label: "Store Settings", href: "/admin/store/settings", perm: "settings:read" },
    ],
  },
  {
    label: "System",
    links: [
      { icon: LayoutDashboard, label: "Control Room", href: "/admin/control-room", perm: "control:read" },
      { icon: UserCog,  label: "Admin Users",   href: "/admin/users",    perm: "users:read" },
      { icon: Settings, label: "Site Settings", href: "/admin/settings", perm: "settings:read" },
    ],
  },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, logout, hasPermission } = useAdminAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/admin") return location === "/admin";
    return location.startsWith(href);
  };

  const NavContent = () => (
    <>
      {/* Logo */}
      <div className="h-16 border-b border-white/10 flex items-center px-5 flex-shrink-0">
        <Link href="/" className="flex items-center gap-0" onClick={() => setMobileOpen(false)}>
          <span className="text-2xl font-black tracking-tight text-white uppercase">MTRS</span>
          <span className="text-2xl font-black text-[#E7000B]">.</span>
          <span className="text-gray-400 text-xs ml-2 font-bold uppercase tracking-widest">Admin</span>
        </Link>
      </div>

      {/* Nav Groups */}
      <div className="flex-1 overflow-y-auto py-4 px-3">
        {navGroups.map(group => {
          const visibleLinks = group.links.filter(l => !l.perm || hasPermission(l.perm));
          if (!visibleLinks.length) return null;
          return (
            <div key={group.label} className="mb-4">
              <p className="text-xs font-bold uppercase tracking-widest text-gray-500 px-3 mb-1.5">{group.label}</p>
              {visibleLinks.map(link => {
                const Icon = link.icon;
                const active = isActive(link.href);
                return (
                  <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)}>
                    <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm transition-all mb-0.5 ${
                      active
                        ? "bg-[#E7000B] text-white shadow-sm"
                        : "text-gray-400 hover:bg-white/5 hover:text-white"
                    }`}>
                      <Icon size={17} />
                      {link.label}
                    </div>
                  </Link>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* User Footer */}
      {user && (
        <div className="p-3 border-t border-white/10">
          <div className="flex items-center gap-3 px-2 py-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-[#E7000B] flex items-center justify-center text-white text-sm font-black flex-shrink-0">
              {user.name[0]}
            </div>
            <div className="min-w-0">
              <div className="text-white text-sm font-bold truncate">{user.name}</div>
              <div className="text-gray-500 text-xs capitalize">{user.role}</div>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 text-sm font-semibold transition-colors"
          >
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      )}
    </>
  );

  return (
    <div className="min-h-[100dvh] flex bg-gray-50">
      {/* Desktop Sidebar */}
      <aside className="w-60 bg-[#101828] hidden md:flex flex-col h-[100dvh] sticky top-0 flex-shrink-0">
        <NavContent />
      </aside>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-[#101828] flex flex-col">
            <NavContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <main className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Bar */}
        <header className="h-14 bg-white border-b border-gray-100 flex items-center justify-between px-4 md:px-8 sticky top-0 z-20 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 text-gray-500 hover:text-[#101828]"
              aria-label="Open admin navigation"
              aria-expanded={mobileOpen}
            >
              <Menu size={22} />
            </button>
            <span className="text-sm font-bold text-gray-400 capitalize">
              {location.split("/").filter(Boolean).join(" / ") || "dashboard"}
            </span>
          </div>
          {user && (
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-gray-600 hidden md:block">{user.name}</span>
              <div className="w-8 h-8 rounded-full bg-[#E7000B] flex items-center justify-center text-white text-sm font-black">
                {user.name[0]}
              </div>
            </div>
          )}
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
