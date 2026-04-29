import React, { useState, useEffect } from "react";
import { Link } from "wouter";
import { Instagram, ChevronDown, Target, Users, Trophy, Star, Award, LayoutDashboard, LogIn } from "lucide-react";
import { useSiteSettings } from "@/lib/site-settings";

const DEFAULT_TEAM_BG = "https://i.postimg.cc/CKzXPXd9/2.jpg";
const DEFAULT_TEAM_LOGO = "https://i.postimg.cc/VNpT3gbG/logo_of_team.jpg";
const TEAM_FULL = "https://i.postimg.cc/W4CKQ8kL/Whats_App_Image_2025_11_20_at_12_48_53_PM.jpg";

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const settings = useSiteSettings();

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

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-black/90 backdrop-blur-md shadow-lg" : "bg-transparent"}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16 md:h-20">
        <div className="flex items-center gap-3">
          <img src={logoSrc} alt="MTRS Logo" className="w-10 h-10 rounded-xl object-contain" />
          <span className="text-white font-black text-xl tracking-tight">MTR</span>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-6">
          {[["about", "About"], ["journey", "Our Journey"], ["coach", "Coach"], ["contact", "Contact"]].map(([id, label]) => (
            <button key={id} onClick={() => scrollTo(id)} className="text-gray-300 hover:text-white text-sm font-semibold tracking-wide transition-colors">
              {label}
            </button>
          ))}
          <Link href="/courses" className="text-gray-300 hover:text-white text-sm font-semibold tracking-wide transition-colors">
            الكورسات
          </Link>
          <Link href="/store" className="text-gray-300 hover:text-white text-sm font-semibold tracking-wide transition-colors">
            المتجر
          </Link>
          <Link
            href="/login"
            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white px-4 py-2 rounded-full text-sm font-bold transition-all backdrop-blur-sm"
          >
            <LogIn size={15} />
            تسجيل الدخول
          </Link>
          <a
            href="https://www.instagram.com/mtrs_bjj"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-full text-sm font-bold transition-all transform hover:scale-105"
          >
            <Instagram size={15} />
            Follow Us
          </a>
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
        <div className="md:hidden bg-black/95 backdrop-blur-md px-4 pb-6 space-y-4">
          {[["about", "About"], ["journey", "Our Journey"], ["coach", "Coach"], ["contact", "Contact"]].map(([id, label]) => (
            <button key={id} onClick={() => scrollTo(id)} className="block w-full text-left text-gray-300 hover:text-white text-sm font-semibold py-2 border-b border-white/10">
              {label}
            </button>
          ))}
          <Link
            href="/login"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2 bg-white/10 border border-white/20 text-white px-4 py-3 rounded-xl text-sm font-bold w-full justify-center"
          >
            <LogIn size={15} /> تسجيل الدخول
          </Link>
          <a
            href="https://www.instagram.com/mtrs_bjj"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-red-600 text-white px-4 py-3 rounded-xl text-sm font-bold w-full justify-center"
          >
            <Instagram size={15} /> Follow on Instagram
          </a>
        </div>
      )}
    </nav>
  );
}

export function LandingPage() {
  const settings = useSiteSettings();
  const TEAM_BG = settings.hero_bg_url || DEFAULT_TEAM_BG;
  const TEAM_LOGO = settings.site_logo_url || DEFAULT_TEAM_LOGO;
  const heroTitle = settings.hero_title || "MTR";
  const heroSubtitle = settings.hero_subtitle || "Champions Rise. Legends Are Made. Victory Is Ours.";
  const instagramUrl = settings.instagram_url || "https://www.instagram.com/mtrs_bjj";

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />

      {/* ──────────────── HERO ──────────────── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0">
          <img src={TEAM_BG} alt="MTR" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-br from-black/90 via-black/80 to-red-900/80" />
          {/* Grid pattern */}
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
              backgroundSize: "50px 50px",
            }}
          />
          {/* Animated red lines */}
          <div className="absolute top-0 left-1/4 w-px h-full bg-red-600 opacity-30 animate-pulse" />
          <div className="absolute top-0 right-1/4 w-px h-full bg-red-600 opacity-30 animate-pulse" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 text-center px-4 max-w-6xl mx-auto py-12 pt-28">
          {/* Logo */}
          <div className="mb-8 md:mb-10 flex justify-center">
            <div className="relative group">
              <div className="absolute inset-0 bg-red-600 rounded-full blur-2xl opacity-40 group-hover:opacity-60 transition-opacity duration-300" />
              <div className="relative bg-black/80 backdrop-blur-sm rounded-3xl p-6 md:p-8 border-4 border-red-600 shadow-2xl transform group-hover:scale-105 transition-transform duration-300">
                <img src={TEAM_LOGO} alt="MTR Logo" className="w-24 h-24 md:w-32 md:h-32 object-contain" />
              </div>
            </div>
          </div>

          {/* Title */}
          <h1 className="mb-4 md:mb-6">
            <span className="block text-6xl sm:text-8xl md:text-9xl lg:text-[12rem] font-black tracking-wider drop-shadow-2xl text-red-600 animate-pulse">
              MTR
            </span>
          </h1>

          {/* Badge */}
          <div className="flex justify-center mb-6">
            <div className="inline-block bg-red-600/20 backdrop-blur-sm border border-red-600/50 rounded-full px-6 py-3 md:px-8 md:py-4">
              <span className="text-white text-sm sm:text-base md:text-xl tracking-wide">
                {settings.site_tagline || "Elite Brazilian Jiu-Jitsu Training | Mixed Martial Arts Excellence"}
              </span>
            </div>
          </div>

          {/* Tagline */}
          <p className="text-gray-300 text-base sm:text-lg md:text-2xl mb-10 md:mb-14 px-2 tracking-wide">
            {heroSubtitle}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center px-4 mb-8">
            <button
              onClick={() => document.getElementById("journey")?.scrollIntoView({ behavior: "smooth" })}
              className="bg-red-600 hover:bg-red-700 text-white border-2 border-red-600 shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 w-full sm:w-auto min-w-[200px] px-8 py-4 rounded-full text-lg font-bold"
            >
              Our Legacy
            </button>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-black text-white hover:bg-gray-900 border-2 border-white shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 w-full sm:w-auto min-w-[200px] px-8 py-4 rounded-full text-lg font-bold flex items-center justify-center gap-2"
            >
              <Instagram size={20} /> Follow Us
            </a>
          </div>

          {/* Scroll arrow */}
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
              About <span className="underline decoration-red-600 decoration-4 underline-offset-8">Us</span>
            </h2>
            <p className="text-gray-600 text-base md:text-lg max-w-3xl mx-auto px-4">
              MTR is a community of dedicated athletes committed to pushing boundaries and achieving greatness together.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
            {[
              {
                icon: Target,
                title: "Our Mission",
                desc: "To inspire and empower athletes to reach their full potential through dedication, teamwork, and relentless pursuit of excellence.",
              },
              {
                icon: Trophy,
                title: "Excellence",
                desc: "We strive for excellence in every training session, every competition, and every moment. Success is built on consistent effort.",
              },
              {
                icon: Users,
                title: "Brotherhood",
                desc: "More than a team, we're a family. We support, motivate, and push each other to become the best versions of ourselves.",
              },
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
              { value: "200+", label: "Medals Won", desc: "in national and international competitions since 2021" },
              { value: "#1", label: "Egypt's Top Ranked", desc: "champion in the Middle East" },
              { value: "300+", label: "Athletes Trained", desc: "with world-class coaching and programs" },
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

      {/* ──────────────── JOURNEY / TIMELINE ──────────────── */}
      <section id="journey" className="py-16 md:py-24 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12 md:mb-16">
            <div className="flex justify-center mb-4 md:mb-6">
              <div className="bg-red-600 rounded-xl md:rounded-2xl p-3 md:p-4">
                <Trophy className="h-6 w-6 md:h-8 md:w-8 text-white" />
              </div>
            </div>
            <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-3 md:mb-4 px-2">
              <span className="text-red-600">CHAMPIONSHIP</span> JOURNEY
            </h2>
            <p className="text-gray-600 text-sm md:text-lg px-4">
              A legacy built on victories, dedication, and unwavering pursuit of excellence
            </p>
            <p className="text-gray-500 text-sm md:text-base mt-2 px-4">
              From humble beginnings to championship glory — the journey of MTR
            </p>
          </div>

          <div className="relative">
            {/* Timeline line - desktop */}
            <div className="hidden md:block absolute left-1/2 transform -translate-x-1/2 h-full w-1 bg-red-600" />
            {/* Timeline line - mobile */}
            <div className="md:hidden absolute left-4 top-0 bottom-0 w-0.5 bg-red-600" />

            <div className="space-y-10 md:space-y-16">
              {[
                {
                  year: "2021",
                  title: "The Beginning",
                  desc: "MTR was founded with a vision to create champions and inspire excellence in athletic performance.",
                },
                {
                  year: "2022",
                  title: "Building Champions",
                  desc: "Rapid growth with athletes winning medals in local and regional competitions. Our training methods prove successful.",
                },
                {
                  year: "2023",
                  title: "International Recognition",
                  desc: "Breaking into international competitions with athletes representing Egypt on the world stage. Training over 200 people.",
                },
                {
                  year: "2024",
                  title: "Elite Status",
                  desc: "Over 200 medals won, 10+ international athletes, 30+ local champions. Training 300+ people with Egypt's #1 ranked champion.",
                },
                {
                  year: "2025",
                  title: "Championship Glory",
                  desc: "Dominating the competition with victories at AJP and National Championships. Our athletes continue to set new standards of excellence.",
                },
              ].map((item, i) => (
                <div key={i} className={`relative flex items-center gap-4 md:gap-0 ${i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"}`}>
                  {/* Content */}
                  <div className={`pl-10 md:pl-0 flex-1 md:max-w-[45%] ${i % 2 === 0 ? "md:pr-16 md:text-right" : "md:pl-16 md:text-left"}`}>
                    <div className="bg-white rounded-2xl p-5 md:p-6 shadow-lg border border-gray-100 hover:border-red-200 transition-colors">
                      <div className="text-red-600 font-black text-2xl md:text-3xl mb-1">{item.year}</div>
                      <h3 className="text-lg md:text-xl font-black text-gray-900 mb-2">{item.title}</h3>
                      <p className="text-gray-600 text-sm md:text-base leading-relaxed">{item.desc}</p>
                    </div>
                  </div>

                  {/* Center dot */}
                  <div className="absolute left-4 md:left-1/2 md:-translate-x-1/2 w-4 h-4 rounded-full bg-red-600 border-4 border-white shadow-lg z-10" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────── COACH ──────────────── */}
      <section id="coach" className="py-16 md:py-24 px-4 bg-white">
        <div className="max-w-5xl mx-auto">

          {/* Section header */}
          <div className="text-center mb-10 md:mb-14">
            <div className="inline-flex items-center gap-2 bg-red-50 border border-red-100 rounded-full px-5 py-2 text-red-600 text-sm font-bold mb-4">
              <Award className="h-4 w-4" /> The Visionary Leader
            </div>
            <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-3">
              The leader behind <span className="text-red-600">MTR</span>
            </h2>
            <p className="text-gray-500 text-base max-w-xl mx-auto">
              Over 200 medals · 300+ athletes trained · 40+ champions · Egypt's #1 ranked coach
            </p>
          </div>

          {/* Photo — centered */}
          <div className="flex justify-center mb-10 md:mb-14">
            <div className="relative w-full max-w-lg">
              <div className="absolute -inset-4 bg-red-600/15 rounded-3xl blur-2xl" />
              <img
                src={TEAM_FULL}
                alt="Coach Momen Tarek"
                className="relative rounded-3xl shadow-2xl w-full object-cover object-top aspect-[3/4] md:aspect-[4/3]"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-black/70 backdrop-blur-sm rounded-2xl px-5 py-4 text-center">
                <div className="text-white font-black text-xl">مؤمن طارق</div>
                <div className="text-red-400 text-sm font-semibold mt-0.5">Coach Momen Tarek · Master Trainer</div>
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            {[
              { n: "200+", label: "ميدالية" },
              { n: "150+", label: "منافسة" },
              { n: "300+", label: "لاعب تدرب" },
              { n: "40+", label: "بطل" },
            ].map((s) => (
              <div key={s.label} className="bg-gray-50 rounded-2xl p-4 text-center border border-gray-100">
                <div className="text-2xl font-black text-[#E7000B]">{s.n}</div>
                <div className="text-gray-500 text-sm mt-0.5 font-semibold">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Achievements grid */}
          <div className="grid md:grid-cols-2 gap-4 md:gap-6">
            {[
              {
                icon: Star,
                title: "Competitive Excellence",
                desc: "Won double gold medals consistently, competing in over 150 fights across Egypt's top BJJ competitions.",
              },
              {
                icon: Users,
                title: "Coaching Path",
                desc: "Began training career as assistant coach, sharing knowledge and experience with the next generation.",
              },
              {
                icon: Trophy,
                title: "Team Founder",
                desc: "Founded MTR, building one of Egypt's most successful athletic programs.",
              },
              {
                icon: Award,
                title: "Championship Titles",
                desc: "Won AJP championships in both Gi and No-Gi divisions, plus SSBJJ victory.",
              },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="flex gap-4 bg-gray-50 border border-gray-100 rounded-2xl p-5">
                  <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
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

          {/* Quote */}
          <div className="mt-10 border-l-4 border-red-600 pl-5 italic text-gray-700 text-base md:text-lg max-w-2xl mx-auto text-center">
            "Champions are not born, they are made through dedication, discipline, and the relentless pursuit of excellence."
          </div>

        </div>
      </section>

      {/* ──────────────── INSTAGRAM / GALLERY ──────────────── */}
      <section className="py-16 md:py-24 px-4 bg-gray-900">
        <div className="max-w-6xl mx-auto text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 p-3 rounded-2xl">
              <Instagram className="h-8 w-8 text-white" />
            </div>
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-white mb-4">
            Follow Our <span className="text-red-600">Journey</span>
          </h2>
          <p className="text-gray-400 text-base md:text-lg mb-10 max-w-2xl mx-auto">
            Follow us on Instagram to see our latest training sessions, achievements, and team moments.
          </p>

          {/* Team Photo */}
          <div className="relative rounded-3xl overflow-hidden shadow-2xl mb-10 max-w-3xl mx-auto">
            <img
              src={TEAM_BG}
              alt="MTR Team"
              className="w-full object-cover aspect-video"
            />
            <div className="absolute inset-0 bg-black/30 flex items-end">
              <div className="p-6 text-left">
                <div className="text-white font-black text-xl mb-1">MTR</div>
                <div className="text-gray-300 text-sm">United by passion, driven by excellence. Together we train, together we win, together we rise.</div>
              </div>
            </div>
          </div>

          <a
            href="https://www.instagram.com/mtrs_bjj"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-700 text-white px-8 py-4 rounded-full font-bold text-lg hover:from-red-700 hover:to-red-800 transition-all transform hover:scale-105 shadow-xl"
          >
            <Instagram size={20} /> View More on Instagram
          </a>
        </div>
      </section>

      {/* ──────────────── CONTACT / CTA ──────────────── */}
      <section id="contact" className="py-16 md:py-24 px-4 bg-black relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <img src={TEAM_BG} alt="" className="w-full h-full object-cover opacity-10" />
          <div className="absolute inset-0 bg-black/90" />
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-red-600/20 border border-red-600/40 rounded-full px-5 py-2 text-red-400 text-sm font-semibold mb-6">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            Get In Touch
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-white mb-4">
            Ready to push your <span className="text-red-600">limits?</span>
          </h2>
          <p className="text-gray-400 text-base md:text-lg mb-10 max-w-2xl mx-auto">
            Join our community of dedicated athletes and take your training to the next level. Get in touch with us today.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="https://www.instagram.com/mtrs_bjj"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-8 py-4 rounded-full font-bold text-lg transition-all transform hover:scale-105 shadow-xl"
            >
              <Instagram size={20} /> Follow Us on Instagram
            </a>
          </div>
        </div>
      </section>

      {/* ──────────────── FOOTER ──────────────── */}
      <footer className="bg-black border-t border-white/10 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={TEAM_LOGO} alt="MTRS" className="w-10 h-10 rounded-xl object-contain" />
            <div>
              <div className="text-white font-black tracking-tight">MTR</div>
              <div className="text-gray-500 text-xs">Elite Brazilian Jiu-Jitsu</div>
            </div>
          </div>
          <div className="text-gray-500 text-sm">
            © {new Date().getFullYear()} MTR. All rights reserved.
          </div>
          <a
            href="https://www.instagram.com/mtrs_bjj"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-white transition-colors"
          >
            <Instagram size={22} />
          </a>
        </div>
      </footer>
    </div>
  );
}
