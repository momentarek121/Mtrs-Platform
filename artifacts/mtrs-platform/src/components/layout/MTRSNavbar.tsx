import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { Instagram, BookOpen, ShoppingBag, Settings, LogIn, LogOut, User, ChevronDown } from "lucide-react";
import { useSiteSettings } from "@/lib/site-settings";
import { useUserAuth } from "@/lib/user-auth";

const TEAM_LOGO = "https://i.postimg.cc/VNpT3gbG/logo_of_team.jpg";

export function MTRSNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const [location] = useLocation();
  const settings = useSiteSettings();
  const { user, logout } = useUserAuth();
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) setUserMenu(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const navLinks = [
    { href: "/", label: "الرئيسية" },
    { href: "/courses", label: "الكورسات", icon: BookOpen },
    { href: "/store", label: "المتجر", icon: ShoppingBag },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-black/95 backdrop-blur-md shadow-xl" : "bg-black/80 backdrop-blur-sm"}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16 md:h-20">
        <Link href="/" className="flex items-center gap-3 group">
          <img
            src={settings.site_logo_url || TEAM_LOGO}
            alt={settings.site_name || "MTRS"}
            className="w-10 h-10 rounded-xl object-contain group-hover:scale-105 transition-transform"
          />
          <span className="text-white font-black text-lg tracking-tight hidden sm:block">
            TEAM MOMEN <span className="text-red-600">TAREK</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`text-sm font-semibold tracking-wide transition-colors ${location === href ? "text-red-500" : "text-gray-300 hover:text-white"}`}
            >
              {label}
            </Link>
          ))}
          <a
            href={settings.instagram_url || "https://www.instagram.com/mtrs_bjj"}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-full text-sm font-bold transition-all transform hover:scale-105"
          >
            <Instagram size={15} /> تابعنا
          </a>

          {/* User Auth */}
          {user ? (
            <div className="relative" ref={dropRef}>
              <button onClick={() => setUserMenu(s => !s)}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white px-3 py-2 rounded-full text-sm font-semibold transition-all">
                <div className="w-6 h-6 rounded-full bg-[#E7000B] flex items-center justify-center text-xs font-black">
                  {user.name[0].toUpperCase()}
                </div>
                <span className="max-w-20 truncate">{user.name.split(" ")[0]}</span>
                <ChevronDown size={14} className={`transition-transform ${userMenu ? "rotate-180" : ""}`} />
              </button>
              {userMenu && (
                <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-50">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <div className="font-bold text-sm text-gray-900">{user.name}</div>
                    <div className="text-xs text-gray-400 truncate">{user.email}</div>
                  </div>
                  <Link href="/courses" onClick={() => setUserMenu(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors">
                    <BookOpen size={15} /> كورساتي
                  </Link>
                  <button onClick={() => { logout(); setUserMenu(false); }}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 w-full transition-colors">
                    <LogOut size={15} /> تسجيل الخروج
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login"
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white px-4 py-2 rounded-full text-sm font-bold transition-all">
              <LogIn size={15} /> دخول
            </Link>
          )}

          <Link
            href="/admin"
            className="flex items-center gap-1.5 text-gray-500 hover:text-gray-300 text-xs font-medium transition-colors ml-1 border border-white/10 px-3 py-1.5 rounded-full hover:border-white/30"
          >
            <Settings size={12} /> Admin
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-white p-2">
          <div className={`w-6 h-0.5 bg-white mb-1.5 transition-all ${menuOpen ? "rotate-45 translate-y-2" : ""}`} />
          <div className={`w-6 h-0.5 bg-white mb-1.5 transition-all ${menuOpen ? "opacity-0" : ""}`} />
          <div className={`w-6 h-0.5 bg-white transition-all ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-black/98 backdrop-blur-md px-4 pb-6 space-y-2 border-t border-white/10">
          {navLinks.map(({ href, label }) => (
            <Link key={href} href={href} onClick={() => setMenuOpen(false)}
              className={`block text-sm font-semibold py-3 border-b border-white/10 ${location === href ? "text-red-500" : "text-gray-300"}`}>
              {label}
            </Link>
          ))}
          {user ? (
            <>
              <div className="flex items-center gap-3 py-3 border-b border-white/10">
                <div className="w-9 h-9 rounded-full bg-[#E7000B] flex items-center justify-center text-white font-black">
                  {user.name[0].toUpperCase()}
                </div>
                <div>
                  <div className="text-white font-bold text-sm">{user.name}</div>
                  <div className="text-gray-400 text-xs">{user.email}</div>
                </div>
              </div>
              <button onClick={() => { logout(); setMenuOpen(false); }}
                className="flex items-center gap-2 text-red-400 text-sm py-2 w-full">
                <LogOut size={15} /> تسجيل الخروج
              </button>
            </>
          ) : (
            <Link href="/login" onClick={() => setMenuOpen(false)}
              className="flex items-center justify-center gap-2 bg-[#E7000B] text-white px-4 py-3 rounded-xl text-sm font-bold w-full mt-2">
              <LogIn size={16} /> تسجيل الدخول / إنشاء حساب
            </Link>
          )}
          <a href={settings.instagram_url || "https://www.instagram.com/mtrs_bjj"}
            target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-2 bg-white/10 text-white px-4 py-3 rounded-xl text-sm font-bold w-full justify-center">
            <Instagram size={15} /> تابعنا على انستجرام
          </a>
          <Link href="/admin" onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2 text-gray-500 text-xs py-2 justify-center">
            <Settings size={12} /> Admin Panel
          </Link>
        </div>
      )}
    </nav>
  );
}
