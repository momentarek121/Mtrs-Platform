import React, { useState, useEffect } from "react";
import { Link } from "wouter";
import { Instagram, ChevronDown, Target, Users, Trophy, Star, Award, MessageCircle, Globe } from "lucide-react";
import { useSiteSettings } from "@/lib/site-settings";
import { useLang } from "@/lib/language";

const DEFAULT_TEAM_BG = "https://i.postimg.cc/CKzXPXd9/2.jpg";
const DEFAULT_TEAM_LOGO = "https://i.postimg.cc/VNpT3gbG/logo_of_team.jpg";
const TEAM_FULL = "https://i.postimg.cc/W4CKQ8kL/Whats_App_Image_2025_11_20_at_12_48_53_PM.jpg";

function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <button
      onClick={() => setLang(lang === "en" ? "ar" : "en")}
      className="flex items-center gap-1.5 text-gray-300 hover:text-white text-sm font-semibold tracking-wide transition-colors border border-white/20 hover:border-white/50 rounded-full px-3 py-1.5"
      title="Switch Language / تغيير اللغة"
    >
      <Globe size={14} />
      {lang === "en" ? "عربي" : "EN"}
    </button>
  );
}

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const settings = useSiteSettings();
  const { t } = useLang();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  const logoSrc = settings.site_logo_url || DEFAULT_TEAM_LOGO;
  const instagramUrl = settings.instagram_url || "https://www.instagram.com/mtrs_bjj";

  const navItems: [string, string][] = [
    ["about", t("nav.about")],
    ["journey", t("nav.journey")],
    ["coach", t("nav.coach")],
    ["contact", t("nav.contact")],
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-black/90 backdrop-blur-md shadow-lg" : "bg-transparent"}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16 md:h-20">
        <div className="flex items-center gap-3">
          <img src={logoSrc} alt="MTRS Logo" className="w-10 h-10 rounded-xl object-contain" />
          <span className="text-white font-black text-xl tracking-tight">TEAM MOMEN <span className="text-red-600">TAREK</span></span>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-5">
          {navItems.map(([id, label]) => (
            <button key={id} onClick={() => scrollTo(id)} className="text-gray-300 hover:text-white text-sm font-semibold tracking-wide transition-colors">
              {label}
            </button>
          ))}
          <Link href="/courses" className="text-gray-300 hover:text-white text-sm font-semibold tracking-wide transition-colors">
            {t("nav.courses")}
          </Link>
          <Link href="/store" className="text-gray-300 hover:text-white text-sm font-semibold tracking-wide transition-colors">
            {t("nav.store")}
          </Link>
          <Link href="/login" className="text-gray-300 hover:text-white text-sm font-semibold tracking-wide transition-colors">
            {t("nav.login")}
          </Link>
          <LangToggle />
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-full text-sm font-bold transition-all transform hover:scale-105"
          >
            <Instagram size={15} />
            {t("nav.follow")}
          </a>
        </div>

        {/* Mobile Hamburger */}
        <div className="md:hidden flex items-center gap-3">
          <LangToggle />
          <button onClick={() => setMenuOpen(!menuOpen)} className="text-white p-2">
            <div className={`w-6 h-0.5 bg-white mb-1.5 transition-all ${menuOpen ? "rotate-45 translate-y-2" : ""}`} />
            <div className={`w-6 h-0.5 bg-white mb-1.5 transition-all ${menuOpen ? "opacity-0" : ""}`} />
            <div className={`w-6 h-0.5 bg-white transition-all ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-black/95 backdrop-blur-md px-4 pb-6 space-y-1">
          {navItems.map(([id, label]) => (
            <button key={id} onClick={() => scrollTo(id)} className="block w-full text-left text-gray-300 hover:text-white text-sm font-semibold py-3 border-b border-white/10">
              {label}
            </button>
          ))}
          <Link href="/courses" className="block text-gray-300 hover:text-white text-sm font-semibold py-3 border-b border-white/10" onClick={() => setMenuOpen(false)}>
            {t("nav.courses")}
          </Link>
          <Link href="/store" className="block text-gray-300 hover:text-white text-sm font-semibold py-3 border-b border-white/10" onClick={() => setMenuOpen(false)}>
            {t("nav.store")}
          </Link>
          <Link href="/login" className="block text-gray-300 hover:text-white text-sm font-semibold py-3 border-b border-white/10" onClick={() => setMenuOpen(false)}>
            {t("nav.login")}
          </Link>
          <div className="pt-4">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-red-600 text-white px-4 py-3 rounded-xl text-sm font-bold w-full justify-center"
            >
              <Instagram size={15} /> {t("nav.follow")}
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}

export function LandingPage() {
  const settings = useSiteSettings();
  const { t, isAr } = useLang();

  const TEAM_BG = settings.hero_bg_url || DEFAULT_TEAM_BG;
  const TEAM_LOGO = settings.site_logo_url || DEFAULT_TEAM_LOGO;
  const heroSubtitle = settings.hero_subtitle || t("hero.subtitle");
  const instagramUrl = settings.instagram_url || "https://www.instagram.com/mtrs_bjj";
  const whatsappNumber = settings.contact_whatsapp || "";
  const whatsappLink = whatsappNumber
    ? `https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(isAr ? "مرحباً، أريد الاستفسار عن التدريب في فريق مومن طارق" : "Hello! I'd like to inquire about training at Team Momen Tarek.")}`
    : "https://wa.me/201000000000";

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />

      {/* ──────────────── HERO ──────────────── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={TEAM_BG} alt="Team Momen Tarek" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-br from-black/90 via-black/80 to-red-900/80" />
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
              backgroundSize: "50px 50px",
            }}
          />
          <div className="absolute top-0 left-1/4 w-px h-full bg-red-600 opacity-30 animate-pulse" />
          <div className="absolute top-0 right-1/4 w-px h-full bg-red-600 opacity-30 animate-pulse" />
        </div>

        <div className="relative z-10 text-center px-4 max-w-6xl mx-auto py-12 pt-28">
          <div className="mb-8 md:mb-10 flex justify-center">
            <div className="relative group">
              <div className="absolute inset-0 bg-red-600 rounded-full blur-2xl opacity-40 group-hover:opacity-60 transition-opacity duration-300" />
              <div className="relative bg-black/80 backdrop-blur-sm rounded-3xl p-6 md:p-8 border-4 border-red-600 shadow-2xl transform group-hover:scale-105 transition-transform duration-300">
                <img src={TEAM_LOGO} alt="Team Momen Tarek Logo" className="w-24 h-24 md:w-32 md:h-32 object-contain" />
              </div>
            </div>
          </div>

          <h1 className="mb-4 md:mb-6">
            <span className="block text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-wider drop-shadow-2xl">
              TEAM MOMEN
            </span>
            <span className="block text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-black text-red-600 tracking-wider mt-2 md:mt-3 drop-shadow-2xl animate-pulse">
              TAREK
            </span>
          </h1>

          <div className="flex justify-center mb-6">
            <div className="inline-block bg-red-600/20 backdrop-blur-sm border border-red-600/50 rounded-full px-6 py-3 md:px-8 md:py-4">
              <span className="text-white text-sm sm:text-base md:text-xl tracking-wide">
                {settings.site_tagline || t("hero.badge")}
              </span>
            </div>
          </div>

          <p className="text-gray-300 text-base sm:text-lg md:text-2xl mb-10 md:mb-14 px-2 tracking-wide">
            {heroSubtitle}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center px-4 mb-8">
            <button
              onClick={() => document.getElementById("journey")?.scrollIntoView({ behavior: "smooth" })}
              className="bg-red-600 hover:bg-red-700 text-white border-2 border-red-600 shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 w-full sm:w-auto min-w-[200px] px-8 py-4 rounded-full text-lg font-bold"
            >
              {t("hero.cta1")}
            </button>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-black text-white hover:bg-gray-900 border-2 border-white shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 w-full sm:w-auto min-w-[200px] px-8 py-4 rounded-full text-lg font-bold flex items-center justify-center gap-2"
            >
              <Instagram size={20} /> {t("hero.cta2")}
            </a>
          </div>

          <div className="hidden sm:block">
            <ChevronDown size={32} className="text-red-600 mx-auto animate-bounce drop-shadow-lg" />
          </div>
        </div>
      </section>

      {/* ──────────────── ABOUT ──────────────── */}
      <section id="about" className="py-16 md:py-24 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-4 md:mb-6 px-2">
              {t("about.title")} <span className="underline decoration-red-600 decoration-4 underline-offset-8">{t("about.us")}</span>
            </h2>
            <p className="text-gray-600 text-base md:text-lg max-w-3xl mx-auto px-4">
              {t("about.desc")}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
            {[
              { icon: Target, title: t("about.mission.title"), desc: t("about.mission.desc") },
              { icon: Trophy, title: t("about.excellence.title"), desc: t("about.excellence.desc") },
              { icon: Users, title: t("about.brotherhood.title"), desc: t("about.brotherhood.desc") },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="text-center group px-2">
                  <div className="mb-4 md:mb-6 flex justify-center">
                    <div className="bg-gray-800 group-hover:bg-red-600 transition-colors duration-300 rounded-xl md:rounded-2xl p-4 md:p-6 inline-block">
                      <Icon className="h-8 w-8 md:h-10 md:w-10 text-white" />
                    </div>
                  </div>
                  <h3 className="text-xl md:text-2xl font-black text-gray-900 mb-3 md:mb-4">{item.title}</h3>
                  <p className="text-gray-600 leading-relaxed text-sm md:text-base">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ──────────────── STATS ──────────────── */}
      <section className="py-12 md:py-16 px-4 bg-red-600">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 md:gap-8 text-center">
            {[
              { value: "200+", label: t("stats.medals"), desc: t("stats.medals.desc") },
              { value: "#1", label: t("stats.ranked"), desc: t("stats.ranked.desc") },
              { value: "300+", label: t("stats.athletes"), desc: t("stats.athletes.desc") },
            ].map((stat, i) => (
              <div key={i} className="col-span-1">
                <div className="text-4xl md:text-6xl font-black text-white mb-2">{stat.value}</div>
                <div className="text-white text-lg md:text-xl font-bold mb-1">{stat.label}</div>
                <div className="text-red-200 text-xs md:text-sm">{stat.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ──────────────── JOURNEY ──────────────── */}
      <section id="journey" className="py-16 md:py-24 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12 md:mb-16">
            <div className="flex justify-center mb-4 md:mb-6">
              <div className="bg-red-600 rounded-xl md:rounded-2xl p-3 md:p-4">
                <Trophy className="h-6 w-6 md:h-8 md:w-8 text-white" />
              </div>
            </div>
            <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-3 md:mb-4 px-2">
              <span className="text-red-600">{t("journey.title")}</span>
            </h2>
            <p className="text-gray-600 text-sm md:text-lg px-4">{t("journey.subtitle")}</p>
            <p className="text-gray-500 text-sm md:text-base mt-2 px-4">{t("journey.desc")}</p>
          </div>

          <div className="relative">
            <div className="hidden md:block absolute left-1/2 transform -translate-x-1/2 h-full w-1 bg-red-600" />
            <div className="md:hidden absolute left-4 top-0 bottom-0 w-0.5 bg-red-600" />

            <div className="space-y-10 md:space-y-16">
              {[
                { year: "2021", title: t("journey.2021.title"), desc: t("journey.2021.desc") },
                { year: "2022", title: t("journey.2022.title"), desc: t("journey.2022.desc") },
                { year: "2023", title: t("journey.2023.title"), desc: t("journey.2023.desc") },
                { year: "2024", title: t("journey.2024.title"), desc: t("journey.2024.desc") },
                { year: "2025", title: t("journey.2025.title"), desc: t("journey.2025.desc") },
              ].map((item, i) => (
                <div key={i} className={`relative flex items-center gap-4 md:gap-0 ${i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"}`}>
                  <div className={`pl-10 md:pl-0 flex-1 md:max-w-[45%] ${i % 2 === 0 ? "md:pr-16 md:text-right" : "md:pl-16 md:text-left"}`}>
                    <div className="bg-white rounded-2xl p-5 md:p-6 shadow-lg border border-gray-100 hover:border-red-200 transition-colors">
                      <div className="text-red-600 font-black text-2xl md:text-3xl mb-1">{item.year}</div>
                      <h3 className="text-lg md:text-xl font-black text-gray-900 mb-2">{item.title}</h3>
                      <p className="text-gray-600 text-sm md:text-base leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                  <div className="absolute left-4 md:left-1/2 md:-translate-x-1/2 w-4 h-4 rounded-full bg-red-600 border-4 border-white shadow-lg z-10" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────── COACH ──────────────── */}
      <section id="coach" className="py-16 md:py-24 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center">
            <div className="relative">
              <div className="absolute -inset-4 bg-red-600/20 rounded-3xl blur-xl" />
              <img
                src={TEAM_FULL}
                alt="Coach Momen Tarek"
                className="relative rounded-2xl shadow-2xl w-full object-cover aspect-[4/3]"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-black/70 backdrop-blur-sm rounded-xl px-4 py-3 text-center">
                <div className="text-white font-black text-lg">{t("coach.name")}</div>
                <div className="text-red-400 text-sm font-semibold">{t("coach.role")}</div>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-red-600 rounded-xl p-2">
                  <Award className="h-6 w-6 text-white" />
                </div>
                <span className="text-red-600 font-bold text-sm uppercase tracking-widest">{t("coach.badge")}</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-6">
                {t("coach.title")}<br />
                <span className="text-red-600">{t("coach.title2")}</span>
              </h2>

              <div className="space-y-4 md:space-y-6 mb-8 md:mb-12">
                {[
                  { icon: Star, title: t("coach.item1.title"), desc: t("coach.item1.desc") },
                  { icon: Users, title: t("coach.item2.title"), desc: t("coach.item2.desc") },
                  { icon: Trophy, title: t("coach.item3.title"), desc: t("coach.item3.desc") },
                  { icon: Award, title: t("coach.item4.title"), desc: t("coach.item4.desc") },
                ].map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <div key={i} className="flex gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                        <Icon className="h-5 w-5 text-red-600" />
                      </div>
                      <div>
                        <div className="font-black text-gray-900 mb-0.5">{item.title}</div>
                        <div className="text-gray-600 text-sm leading-relaxed">{item.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <blockquote className="border-l-4 border-red-600 pl-5 italic text-gray-700 text-base md:text-lg">
                {t("coach.quote")}
              </blockquote>
              <p className="text-gray-500 text-xs mt-3">{t("coach.stats")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────── INSTAGRAM ──────────────── */}
      <section className="py-16 md:py-24 px-4 bg-gray-900">
        <div className="max-w-6xl mx-auto text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 p-3 rounded-2xl">
              <Instagram className="h-8 w-8 text-white" />
            </div>
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-white mb-4">
            {t("insta.title")} <span className="text-red-600">{t("insta.title2")}</span>
          </h2>
          <p className="text-gray-400 text-base md:text-lg mb-10 max-w-2xl mx-auto">{t("insta.desc")}</p>

          <div className="relative rounded-3xl overflow-hidden shadow-2xl mb-10 max-w-3xl mx-auto">
            <img src={TEAM_BG} alt="Team Momen Tarek" className="w-full object-cover aspect-video" />
            <div className="absolute inset-0 bg-black/30 flex items-end">
              <div className="p-6 text-left">
                <div className="text-white font-black text-xl mb-1">Team Momen Tarek</div>
                <div className="text-gray-300 text-sm">United by passion, driven by excellence. Together we train, together we win, together we rise.</div>
              </div>
            </div>
          </div>

          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-700 text-white px-8 py-4 rounded-full font-bold text-lg hover:from-red-700 hover:to-red-800 transition-all transform hover:scale-105 shadow-xl"
          >
            <Instagram size={20} /> {t("insta.cta")}
          </a>
        </div>
      </section>

      {/* ──────────────── CONTACT ──────────────── */}
      <section id="contact" className="py-16 md:py-24 px-4 bg-black relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={TEAM_BG} alt="" className="w-full h-full object-cover opacity-10" />
          <div className="absolute inset-0 bg-black/90" />
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-red-600/20 border border-red-600/40 rounded-full px-5 py-2 text-red-400 text-sm font-semibold mb-6">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            {t("contact.badge")}
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-white mb-4">
            {t("contact.title")} <span className="text-red-600">{t("contact.title2")}</span>
          </h2>
          <p className="text-gray-400 text-base md:text-lg mb-10 max-w-2xl mx-auto">
            {t("contact.desc")}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-full font-bold text-lg transition-all transform hover:scale-105 shadow-xl"
            >
              <MessageCircle size={20} /> {t("contact.whatsapp")}
            </a>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-8 py-4 rounded-full font-bold text-lg transition-all transform hover:scale-105 shadow-xl"
            >
              <Instagram size={20} /> {t("contact.instagram")}
            </a>
            <Link
              href="/courses"
              className="inline-flex items-center justify-center gap-2 border-2 border-white/30 hover:border-white text-white px-8 py-4 rounded-full font-bold text-lg transition-all transform hover:scale-105"
            >
              {t("contact.courses")}
            </Link>
          </div>
        </div>
      </section>

      {/* ──────────────── FOOTER ──────────────── */}
      <footer className="bg-black border-t border-white/10 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={TEAM_LOGO} alt="MTRS" className="w-10 h-10 rounded-xl object-contain" />
            <div>
              <div className="text-white font-black tracking-tight">TEAM MOMEN <span className="text-red-600">TAREK</span></div>
              <div className="text-gray-500 text-xs">{t("footer.sub")}</div>
            </div>
          </div>
          <div className="text-gray-500 text-sm text-center">
            © {new Date().getFullYear()} Team Momen Tarek. {t("footer.rights")}
          </div>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-white transition-colors"
          >
            <Instagram size={22} />
          </a>
        </div>
      </footer>

      {/* ──────────────── WhatsApp Floating Button ──────────────── */}
      <a
        href={whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 bg-green-500 hover:bg-green-600 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all transform hover:scale-110"
        title={t("contact.whatsapp")}
      >
        <MessageCircle size={26} />
      </a>
    </div>
  );
}
