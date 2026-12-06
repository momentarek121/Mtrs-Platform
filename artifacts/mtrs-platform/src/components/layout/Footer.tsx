import React from "react";
import { Link } from "wouter";
import { Instagram, Youtube, Facebook } from "lucide-react";
import { useSiteSettings } from "@/lib/site-settings";

export function Footer() {
  const settings = useSiteSettings();
  const instagramUrl = settings.instagram_url || "https://www.instagram.com/mtraacdemy/";
  const tiktokUrl = settings.tiktok_url || "https://www.tiktok.com/@team_c.momentarek";
  const contactPhone = settings.contact_phone || "01033663854";
  const whatsappDigits = (settings.contact_whatsapp || contactPhone).replace(/\D/g, "");
  const whatsappNumber = whatsappDigits.startsWith("0") ? `2${whatsappDigits}` : whatsappDigits;

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    } else {
      window.location.href = `/#${id}`;
    }
  };

  return (
    <footer className="bg-[#101828] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-5 md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2">
              <img src="/images/mtr-wolf-emblem.png" alt="" className="w-10 h-10 object-contain mix-blend-screen" />
              <span className="text-3xl font-black tracking-tight text-white uppercase">MTRS</span>
              <span className="text-3xl font-black text-[#E7000B]">.</span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
              Elite Brazilian Jiu-Jitsu training. Professional courses, team merchandise, and a community built on dedication and respect.
            </p>
            <div className="flex gap-3 pt-2">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white/10 flex items-center justify-center text-white hover:bg-[#E7000B] transition-colors rounded-lg"
                title="Instagram"
              >
                <Instagram size={18} />
              </a>
              <a
                href={tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white/10 flex items-center justify-center text-white hover:bg-[#E7000B] transition-colors rounded-lg text-[10px] font-black"
                title="TikTok"
              >
                TikTok
              </a>
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white/10 flex items-center justify-center text-white hover:bg-[#E7000B] transition-colors rounded-lg text-[10px] font-black"
                title={`WhatsApp ${contactPhone}`}
              >
                WA
              </a>
              <a
                href="https://www.youtube.com/@mtrs_bjj"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white/10 flex items-center justify-center text-white hover:bg-[#E7000B] transition-colors rounded-lg"
                title="YouTube"
              >
                <Youtube size={18} />
              </a>
              <a
                href="https://www.facebook.com/mtrs.bjj"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white/10 flex items-center justify-center text-white hover:bg-[#E7000B] transition-colors rounded-lg"
                title="Facebook"
              >
                <Facebook size={18} />
              </a>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="text-white font-bold uppercase tracking-wider text-sm mb-5">Platform</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/courses" className="text-gray-400 hover:text-white text-sm transition-colors">
                  All Programs
                </Link>
              </li>
              <li>
                <Link href="/store" className="text-gray-400 hover:text-white text-sm transition-colors">
                  Team Shop
                </Link>
              </li>
              <li>
                <Link href="/courses" className="text-gray-400 hover:text-white text-sm transition-colors">
                  Schedule
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-gray-400 hover:text-white text-sm transition-colors">
                  Community
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect Links */}
          <div>
            <h4 className="text-white font-bold uppercase tracking-wider text-sm mb-5">Connect</h4>
            <ul className="space-y-3">
              <li>
                <button
                  onClick={() => scrollToSection("about")}
                  className="text-gray-400 hover:text-white text-sm transition-colors text-right"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection("coach")}
                  className="text-gray-400 hover:text-white text-sm transition-colors text-right"
                >
                  Our Coaches
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection("contact")}
                  className="text-gray-400 hover:text-white text-sm transition-colors text-right"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} MTRS. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link href="/privacy" className="text-gray-500 hover:text-gray-300 text-sm transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-gray-500 hover:text-gray-300 text-sm transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
