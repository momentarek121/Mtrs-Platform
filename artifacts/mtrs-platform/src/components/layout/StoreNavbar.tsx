import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingCart, Menu, X, User, LogOut, ChevronDown, PenLine } from "lucide-react";
import { useCart } from "@/lib/cart";
import { CartDrawer } from "@/components/ui/CartDrawer";
import { useSiteSettings } from "@/lib/site-settings";
import { useUserAuth } from "@/lib/user-auth";

const TEAM_LOGO = "https://i.postimg.cc/VNpT3gbG/logo_of_team.jpg";

export function StoreNavbar() {
  const { totalItems } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [location] = useLocation();
  const settings = useSiteSettings();
  const { user, logout } = useUserAuth();
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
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
    { href: "/store", label: "المنتجات" },
    { href: "/store/custom-order", label: "طلب مخصوص", icon: PenLine },
  ];

  const isActive = (href: string) => location === href || (href !== "/store" && location.startsWith(href));

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-[#101828]/98 backdrop-blur-md shadow-xl shadow-black/30" : "bg-[#101828] border-b border-white/10"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link href="/store" className="flex items-center gap-3 group">
              <img
                src={settings.site_logo_url || TEAM_LOGO}
                alt="MTRS Store"
                className="w-9 h-9 rounded-xl object-contain group-hover:scale-105 transition-transform"
              />
              <div className="hidden sm:block">
                <span className="text-white font-black text-base tracking-tight">MTRS</span>
                <span className="text-[#E7000B] font-black text-base">.</span>
                <span className="text-gray-400 text-xs font-medium ml-1.5 uppercase tracking-widest">Store</span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-2">
              {navLinks.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    isActive(href)
                      ? "bg-[#E7000B]/15 text-[#E7000B]"
                      : "text-gray-300 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {Icon && <Icon size={15} />}
                  {label}
                </Link>
              ))}
            </div>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center gap-3">
              {/* Cart */}
              <button
                onClick={() => setCartOpen(true)}
                className="relative p-2.5 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                aria-label="Cart"
              >
                <ShoppingCart size={20} />
                {totalItems > 0 && (
                  <span className="absolute top-1 right-1 bg-[#E7000B] text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </button>

              {/* User or Login */}
              {user ? (
                <div className="relative" ref={dropRef}>
                  <button
                    onClick={() => setUserMenu(v => !v)}
                    className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-3 py-2 rounded-lg transition-colors"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#E7000B] flex items-center justify-center text-white font-black text-xs">
                      {user.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <span className="text-white text-sm font-medium max-w-[80px] truncate">{user.name}</span>
                    <ChevronDown size={14} className="text-gray-400" />
                  </button>
                  {userMenu && (
                    <div className="absolute left-0 top-full mt-2 w-44 bg-[#1a2436] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50">
                      <button
                        onClick={() => { logout(); setUserMenu(false); }}
                        className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-400 hover:bg-white/5 transition-colors"
                      >
                        <LogOut size={15} /> تسجيل الخروج
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/store/login"
                  className="flex items-center gap-2 bg-[#E7000B] hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                >
                  <User size={16} /> دخول
                </Link>
              )}
            </div>

            {/* Mobile */}
            <div className="md:hidden flex items-center gap-2">
              <button
                onClick={() => setCartOpen(true)}
                className="relative p-2 text-gray-300"
              >
                <ShoppingCart size={20} />
                {totalItems > 0 && (
                  <span className="absolute top-0.5 right-0.5 bg-[#E7000B] text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </button>
              <button onClick={() => setIsOpen(v => !v)} className="p-2 text-gray-300">
                {isOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden bg-[#0c1525] border-t border-white/10 px-4 py-4 flex flex-col gap-2">
            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setIsOpen(false)}
                className={`py-3 px-4 rounded-xl text-sm font-semibold ${isActive(href) ? "bg-[#E7000B]/15 text-[#E7000B]" : "text-gray-300"}`}
              >
                {label}
              </Link>
            ))}
            {user ? (
              <button
                onClick={() => { logout(); setIsOpen(false); }}
                className="mt-2 py-3 px-4 rounded-xl text-sm font-bold text-red-400 border border-red-800/40 flex items-center gap-2"
              >
                <LogOut size={15} /> تسجيل الخروج ({user.name})
              </button>
            ) : (
              <Link
                href="/store/login"
                onClick={() => setIsOpen(false)}
                className="mt-2 bg-[#E7000B] text-white py-3 px-4 rounded-xl text-sm font-bold text-center"
              >
                دخول / تسجيل
              </Link>
            )}
          </div>
        )}
      </nav>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
