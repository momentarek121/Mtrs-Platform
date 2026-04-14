import React, { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Instagram, BookOpen, ShoppingBag, Settings } from "lucide-react";
import { useSiteSettings } from "@/lib/site-settings";

const TEAM_LOGO = "https://i.postimg.cc/VNpT3gbG/logo_of_team.jpg";

export function MTRSNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [location] = useLocation();
  const settings = useSiteSettings();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/courses", label: "Courses", icon: BookOpen },
    { href: "/store", label: "Store", icon: ShoppingBag },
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
            <Instagram size={15} /> Follow Us
          </a>
          <Link
            href="/admin"
            className="flex items-center gap-1.5 text-gray-500 hover:text-gray-300 text-xs font-medium transition-colors ml-2 border border-white/10 px-3 py-1.5 rounded-full hover:border-white/30"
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
            <Link
              key={href}
              href={href}
              onClick={() => setMenuOpen(false)}
              className={`block text-sm font-semibold py-3 border-b border-white/10 ${location === href ? "text-red-500" : "text-gray-300"}`}
            >
              {label}
            </Link>
          ))}
          <a
            href={settings.instagram_url || "https://www.instagram.com/mtrs_bjj"}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-red-600 text-white px-4 py-3 rounded-xl text-sm font-bold w-full justify-center mt-2"
          >
            <Instagram size={15} /> Follow on Instagram
          </a>
          <Link
            href="/admin"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2 text-gray-500 text-xs py-2 justify-center"
          >
            <Settings size={12} /> Admin Panel
          </Link>
        </div>
      )}
    </nav>
  );
}
