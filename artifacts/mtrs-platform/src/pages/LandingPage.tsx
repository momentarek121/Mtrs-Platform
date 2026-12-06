import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, ArrowUpRight, BookOpen, Instagram, Menu, MessageCircle, PackageSearch, Phone, ShoppingBag, Users, X } from "lucide-react";
import { useSiteSettings } from "@/lib/site-settings";
import { useListProducts } from "@workspace/api-client-react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { CmsPageRenderer } from "@/components/cms/CmsPageRenderer";
import type { CmsPageContent } from "@/lib/admin-api";

const copy = {
  ar: {
    nav: [
      ["story", "عن الأكاديمية"],
      ["programs", "البرامج"],
      ["coach", "مؤمن طارق"],
      ["results", "الإنجازات"],
    ],
    join: "ابدأ رحلتك",
    heroEyebrow: "فريق واحد. انضباط واحد. هدف واحد.",
    teamPhotoAlt: "لاعبو أكاديمية MTR معًا في صالة التدريب",
    teamPosterAlt: "بوستر أكاديمية MTR للفريق وشعار الانضباط والتقنية والمنافسة وروح الفريق",
    kicker: "MTR · أكاديمية فنون قتالية",
    headlineA: "أكثر من تدريب.",
    headlineB: "معيار للتميّز.",
    intro: "نبني على الانضباط، ونقود بالذكاء، ونثبت وجودنا بالمنافسة. مرحبًا بك في أكاديمية MTR، حيث يتطور الرياضي، ويُتحدى البطل، ولكل رحلة هدف.",
    explore: "استكشف برامجنا",
    talk: "انضم إلى MTR",
    trust: "كل الطرق تؤدي إلى MTR",
    statOne: "2021",
    statOneText: "تأسيس الأكاديمية",
    statTwo: "800+",
    statTwoText: "لاعبًا في الأكاديمية",
    statThree: "60+",
    statThreeText: "بطلًا دوليًا",
    storyLabel: "عن MTR",
    storyTitle: "منذ 2021، نبني بيئة تطوير رياضي حقيقية.",
    storyBody:
      "MTR ليست مجرد صالة رياضية. إنها أكاديمية فريق تطور الرياضيين حول الانضباط والتميّز التقني والتفكير الاستراتيجي والمنافسة والنمو الشخصي.",
    storyPointA: "التقييم الأساسي",
    storyPointB: "الأساس التقني وتطوير المهارة",
    storyPointC: "الوعي التكتيكي والإعداد البدني",
    programsLabel: "البرامج",
    programsTitle: "منظومة واحدة لتطوير كل رياضي.",
    programsIntro: "التطوير الرياضي هو الأساس الذي يجمع بين الجوجيتسو والفنون القتالية المختلطة؛ تقييم وتأسيس وإعداد مستمر داخل مسار تدريبي واحد.",
    programNames: ["الجوجيتسو والفنون القتالية المختلطة"],
    programTexts: [
      "مسار واحد يضم الجوجيتسو بتدريب Gi وNo-Gi ومهارات الفنون القتالية المختلطة، من الضرب والمصارعة إلى الإسقاط والسيطرة الأرضية والإعداد للمنافسة.",
    ],
    developmentLabel: "رحلة التطوير الرياضي",
    developmentSteps: ["تقييم شامل", "تأسيس تقني", "إعداد بدني وتكتيكي", "تطوير وتقييم مستمر"],
    programAction: "اعرف التفاصيل",
    coachLabel: "المدرب المؤسس",
    coachName: "مؤمن طارق",
    coachRole: "حزام أسود في الجوجيتسو البرازيلية · لاعب MMA · بطل AJP وADCC",
    coachBody:
      "مؤسس أكاديمية MTR ومدربها الرئيسي منذ تأسيسها عام 2021، ومدرب منتخب مصر للجرافلينج. تجمع خبرته بين المنافسة والتدريب وتطوير الرياضيين وفهم فنون القتال.",
    coachQuote: "فكّر قبل أن تتحرك.",
    resultsLabel: "إنجازات MTR",
    resultsTitle: "مسيرة حقيقية.",
    results: [
      ["2021", "تأسيس أكاديمية MTR"],
      ["800+", "أكثر من 800 لاعب في الأكاديمية"],
      ["60+", "أكثر من 60 بطلًا دوليًا"],
      ["#1", "المركز الأول في مصر وأفريقيا · 2023"],
      ["TOP 5", "ضمن أفضل 5 في مصر · 2023، 2024، 2025"],
    ],
    ctaTitle: "هل أنت مستعد؟",
    ctaBody: "بورت سعيد، مصر. ابدأ أول خطوة وتواصل معنا لمعرفة البرنامج المناسب وطلب جلسة تجربة.",
    ctaAction: "انضم إلى MTR",
  },
  en: {
    nav: [
      ["story", "About MTR"],
      ["programs", "Programs"],
      ["coach", "Coach"],
      ["results", "Achievements"],
    ],
    join: "JOIN MTR",
    heroEyebrow: "ONE TEAM. ONE STANDARD. ONE PURPOSE.",
    teamPhotoAlt: "MTR Academy athletes standing together in their training gym",
    teamPosterAlt: "MTR Academy team poster celebrating discipline, technique, competition, and brotherhood",
    kicker: "MTR · Martial Arts Academy",
    headlineA: "MORE THAN TRAINING.",
    headlineB: "A STANDARD OF EXCELLENCE.",
    intro: "Built on discipline, driven by intelligence, and proven through competition. Welcome to MTR Academy — where athletes are developed, champions are challenged, and every journey has a purpose.",
    explore: "EXPLORE OUR PROGRAMS",
    talk: "JOIN MTR",
    trust: "All roads lead to MTR",
    statOne: "2021",
    statOneText: "Academy founded",
    statTwo: "800+",
    statTwoText: "Athletes trained",
    statThree: "60+",
    statThreeText: "International champions developed",
    storyLabel: "About MTR",
    storyTitle: "Since 2021, we have built a serious athlete development environment.",
    storyBody:
      "MTR is a professional sports development team built around discipline, technical excellence, strategic thinking, competition, personal growth, and a strong team culture.",
    storyPointA: "Initial assessment",
    storyPointB: "Technical foundation and skill development",
    storyPointC: "Tactical awareness and physical preparation",
    programsLabel: "Choose your path",
    programsTitle: "One system to develop every athlete.",
    programsIntro: "Athlete development connects Brazilian Jiu-Jitsu and mixed martial arts through one continuous path of assessment, fundamentals, preparation, and progress.",
    programNames: ["Jiu-Jitsu & Mixed Martial Arts"],
    programTexts: [
      "One development path combining Gi and No-Gi Jiu-Jitsu with MMA skills, from striking and grappling to takedowns, ground control, and competition preparation.",
    ],
    developmentLabel: "The athlete development journey",
    developmentSteps: ["Full assessment", "Technical foundation", "Physical and tactical preparation", "Ongoing growth and review"],
    programAction: "View details",
    coachLabel: "Founder & head coach",
    coachName: "Moamen Tarek",
    coachRole: "Brazilian Jiu-Jitsu Black Belt · MMA Athlete · AJP & ADCC Champion",
    coachBody:
      "Founder and Head Coach of MTR Academy since its founding in 2021, and Coach of the Egypt Grappling National Team. His competitive background and coaching work shape MTR's athlete development philosophy.",
    coachQuote: "Think before you move.",
    resultsLabel: "The MTR record",
    resultsTitle: "A record shaped by work.",
    results: [
      ["2021", "MTR Academy founded"],
      ["800+", "More than 800 athletes at the academy"],
      ["60+", "More than 60 international champions"],
      ["#1", "Ranked first in Egypt and Africa · 2023"],
      ["TOP 5", "Among Egypt's top five · 2023, 2024, 2025"],
    ],
    ctaTitle: "Are you ready?",
    ctaBody: "Port Said, Egypt. Take your first step and ask about the right program or a trial session.",
    ctaAction: "START YOUR JOURNEY",
  },
};

export function LandingPage() {
  const [lang, setLang] = useState<"ar" | "en">(() =>
    typeof window !== "undefined" && window.localStorage.getItem("mtr-language") === "en" ? "en" : "ar"
  );
  const [cmsHome, setCmsHome] = useState<CmsPageContent | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("story");
  const mobileMenuRef = useRef<HTMLDialogElement | null>(null);
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadInterest, setLeadInterest] = useState("bjj");
  const [leadSending, setLeadSending] = useState(false);
  const [leadSent, setLeadSent] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const heroRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroParallaxY = useTransform(scrollYProgress, [0, 1], [0, 52]);
  const settings = useSiteSettings();
  const { data: storeProducts = [] } = useListProducts({ status: "active", featured: true });
  const t = copy[lang];
  const isArabic = lang === "ar";
  const instagramUrl = settings.instagram_url || "https://www.instagram.com/mtraacdemy/";
  const tiktokUrl = settings.tiktok_url || "https://www.tiktok.com/@team_c.momentarek";
  const contactPhone = settings.contact_phone || "01033663854";
  const contactWhatsApp = (settings.contact_whatsapp || contactPhone).replace(/\D/g, "");
  const whatsappNumber = contactWhatsApp.startsWith("0") ? `2${contactWhatsApp}` : contactWhatsApp;
  const whatsappUrl = `https://wa.me/${whatsappNumber}`;
  const pageLinks = [
    { href: "/courses", label: isArabic ? "الكورسات" : "Courses", icon: BookOpen },
    { href: "/athletes", label: isArabic ? "اللاعبون" : "Athletes", icon: Users },
    { href: "/coaches", label: isArabic ? "المدربون" : "Coaches", icon: Users },
    { href: "/store", label: isArabic ? "المتجر" : "Store", icon: ShoppingBag },
    { href: "/news", label: isArabic ? "الأخبار" : "News", icon: BookOpen },
  ];
  const toggleLanguage = () => {
    const next = isArabic ? "en" : "ar";
    setLang(next);
    window.localStorage.setItem("mtr-language", next);
    window.dispatchEvent(new CustomEvent("mtr-language-change", { detail: next }));
  };

  useEffect(() => {
    const sync = (event: Event) => {
      const next = (event as CustomEvent<"ar" | "en">).detail;
      if (next === "ar" || next === "en") setLang(next);
    };
    window.addEventListener("mtr-language-change", sync);
    return () => window.removeEventListener("mtr-language-change", sync);
  }, []);

  useEffect(() => {
    const dialog = mobileMenuRef.current;
    if (!dialog) return;
    if (menuOpen && !dialog.open) dialog.showModal();
    if (!menuOpen && dialog.open) dialog.close();
  }, [menuOpen]);

  useEffect(() => {
    let active = true;
    fetch("/api/pages/public/home")
      .then(async (response) => {
        if (response.status === 404) return null;
        if (!response.ok) throw new Error(`Homepage CMS request failed (${response.status})`);
        return response.json() as Promise<{ content: CmsPageContent }>;
      })
      .then((page) => {
        if (active && page?.content) setCmsHome(page.content);
      })
      .catch((error: unknown) => {
        console.error("Could not load the published MTR homepage", error);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const updateViewport = () => setIsMobile(mediaQuery.matches);
    updateViewport();
    mediaQuery.addEventListener("change", updateViewport);
    return () => mediaQuery.removeEventListener("change", updateViewport);
  }, []);

  useEffect(() => {
    document.documentElement.dir = isArabic ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [isArabic, lang]);

  useEffect(() => {
    const ids = t.nav.map(([id]) => id);
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => Boolean(section));

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActiveSection(visible.target.id);
      },
      { rootMargin: "-35% 0px -55%", threshold: [0.1, 0.35] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [t.nav]);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setMenuOpen(false);
  };

  const submitLead = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!leadName.trim() || !leadPhone.trim()) return;
    setLeadSending(true);
    try {
      await fetch("/api/leads", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: leadName.trim(),
          email: leadEmail.trim() || null,
          phone: leadPhone.trim(),
          whatsapp: leadPhone.trim(),
          type: "lead",
          status: "lead",
          source: "landing_page",
          tags: [leadInterest],
          notes: isArabic ? "تسجيل اهتمام من الصفحة الرئيسية" : "Lead submitted from landing page",
        }),
      });
      setLeadSent(true);
      setLeadName("");
      setLeadPhone("");
      setLeadEmail("");
    } finally {
      setLeadSending(false);
    }
  };

  if (cmsHome) {
    return (
      <CmsPageRenderer
        content={cmsHome}
        lang={lang}
        onToggleLanguage={toggleLanguage}
      />
    );
  }

  return (
    <main className="mtr-page" dir={isArabic ? "rtl" : "ltr"}>
      <header className="mtr-header">
        <button className="mtr-brand" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="MTR home">
          <img className="mtr-brand-mark" src="/images/mtr-wolf-emblem.png" alt="" />
          <span className="mtr-brand-text">MTR</span>
        </button>

        <nav className="mtr-nav" aria-label="Primary navigation">
          {t.nav.map(([id, label]) => (
            <button
              key={id}
              className={activeSection === id ? "is-active" : ""}
              onClick={() => scrollTo(id)}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="mtr-header-actions">
          <button
            className="mtr-language"
            onClick={toggleLanguage}
            aria-label={isArabic ? "Switch to English" : "التبديل للعربية"}
          >
            {isArabic ? "EN" : "ع"}
          </button>
          <a className="mtr-header-cta" href={whatsappUrl} target="_blank" rel="noreferrer">
            {t.join}
            <ArrowUpRight size={17} strokeWidth={2} />
          </a>
          <button
            className="mtr-menu-button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mtr-mobile-menu"
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>

        <nav className="mtr-mobile-top-nav" aria-label={isArabic ? "روابط الموقع" : "Site links"}>
          {[
            ...pageLinks.filter(({ href }) => href === "/athletes" || href === "/coaches" || href === "/news"),
            ...pageLinks.filter(({ href }) => href === "/courses" || href === "/store"),
          ].map(({ href, label }) => (
            <Link key={href} href={href}>{label}</Link>
          ))}
        </nav>

        <dialog
          ref={mobileMenuRef}
          id="mtr-mobile-menu"
          className="mtr-mobile-menu"
          aria-label={isArabic ? "قائمة التنقل" : "Main menu"}
          onClick={(event) => {
            if (event.target === event.currentTarget) setMenuOpen(false);
          }}
          onCancel={() => setMenuOpen(false)}
        >
          <div className="mtr-mobile-menu-content">
            <div className="mtr-mobile-menu-heading">
              <div>
                <p>{isArabic ? "أكاديمية MTR" : "MTR ACADEMY"}</p>
                <span>{isArabic ? "كل الطرق تؤدي إلى MTR" : "ALL ROADS LEAD TO MTR"}</span>
              </div>
              <button
                type="button"
                className="mtr-mobile-menu-close"
                onClick={() => setMenuOpen(false)}
                aria-label={isArabic ? "إغلاق القائمة" : "Close menu"}
              >
                <X size={20} />
              </button>
            </div>

            <p className="mtr-mobile-menu-label">{isArabic ? "اكتشف MTR" : "EXPLORE MTR"}</p>
            <div className="mtr-mobile-page-links">
              {pageLinks.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} onClick={() => setMenuOpen(false)}>
                  <Icon size={19} aria-hidden="true" />
                  <span>{label}</span>
                  {isArabic ? <ArrowLeft size={16} aria-hidden="true" /> : <ArrowUpRight size={16} aria-hidden="true" />}
                </Link>
              ))}
            </div>

            <p className="mtr-mobile-menu-label">{isArabic ? "عن الأكاديمية" : "THE ACADEMY"}</p>
            <nav className="mtr-mobile-section-links" aria-label={isArabic ? "أقسام الأكاديمية" : "Academy sections"}>
              {t.nav.map(([id, label]) => (
                <button key={id} onClick={() => scrollTo(id)}>{label}</button>
              ))}
            </nav>

            <div className="mtr-mobile-contact-links">
              <a href={whatsappUrl} target="_blank" rel="noreferrer" className="mtr-mobile-whatsapp">
                <Phone size={17} aria-hidden="true" />
                <span>{isArabic ? "تواصل معنا على واتساب" : "Chat with MTR on WhatsApp"}</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <div>
                <a href={instagramUrl} target="_blank" rel="noreferrer"><Instagram size={16} aria-hidden="true" /> Instagram</a>
                <a href={tiktokUrl} target="_blank" rel="noreferrer">TikTok</a>
                <a href={`tel:${contactPhone.replace(/[^\d+]/g, "")}`}>{contactPhone}</a>
              </div>
            </div>
          </div>
        </dialog>
      </header>

      <motion.section
        ref={heroRef}
        className="mtr-hero mtr-team-hero"
        aria-labelledby="hero-title"
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.9 }}
      >
        <motion.div
          className="mtr-team-visual"
          style={{ y: !isMobile && !reducedMotion ? heroParallaxY : 0 }}
        >
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={isArabic ? "ابدأ رحلتك مع MTR عبر واتساب" : "Start your MTR journey on WhatsApp"}
          >
            <motion.img
              src="/images/mtr-team-hero.png"
              alt={t.teamPosterAlt}
              width={1365}
              height={768}
              fetchPriority="high"
              initial={reducedMotion ? false : { opacity: 0.6, scale: 1.005 }}
              animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: [1.005, 1.015] }}
              transition={reducedMotion
                ? { duration: 0 }
                : { opacity: { duration: 1.1 }, scale: { duration: 24, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" } }}
            />
          </a>
        </motion.div>

        <motion.div
          className="mtr-team-copy"
          initial={reducedMotion ? false : { opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.75, delay: reducedMotion ? 0 : 0.2 }}
        >
          <div className="mtr-team-watermark" aria-hidden="true" />
          <div className="mtr-team-copy-content">
            <p className="mtr-kicker"><span />{t.heroEyebrow}<span /></p>
            <h1 id="hero-title">
              <span>{t.headlineA}</span>
              <strong>{t.headlineB}</strong>
            </h1>
            <p className="mtr-intro">{t.intro}</p>
            <div className="mtr-hero-actions">
              <a className="mtr-button mtr-button-primary" href={whatsappUrl} target="_blank" rel="noreferrer">
                {t.ctaAction}
                <ArrowUpRight size={18} />
              </a>
              <button className="mtr-button mtr-button-secondary" onClick={() => scrollTo("programs")}>
                {t.explore}
                <ArrowLeft size={18} />
              </button>
            </div>
            <div className="mtr-hero-stats" aria-label={isArabic ? "إحصائيات الأكاديمية" : "Academy statistics"}>
              <div><strong dir="ltr">{t.statOne}</strong><span>{t.statOneText}</span></div>
              <div><strong dir="ltr">{t.statTwo}</strong><span>{t.statTwoText}</span></div>
              <div><strong dir="ltr">{t.statThree}</strong><span>{t.statThreeText}</span></div>
            </div>
          </div>
        </motion.div>
      </motion.section>

      <section className="mtr-story" id="story">
        <div className="mtr-section-heading">
          <p>{t.storyLabel}</p>
          <span>01</span>
        </div>
        <div className="mtr-story-grid">
          <h2>{t.storyTitle}</h2>
          <div>
            <p>{t.storyBody}</p>
            <ul>
              {[t.storyPointA, t.storyPointB, t.storyPointC].map((point) => (
                <li key={point}><span /><b>{point}</b></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mtr-programs" id="programs">
        <div className="mtr-section-heading mtr-section-heading-dark">
          <p>{t.programsLabel}</p>
          <span>02</span>
        </div>
        <h2>{t.programsTitle}</h2>
        <p className="mtr-program-intro">{t.programsIntro}</p>
        <div className="mtr-program-grid">
          {[
            { name: t.programNames[0], text: t.programTexts[0], image: "/images/mtr-academy-team.jpg", number: "01" },
          ].map((program) => (
            <article className="mtr-program-card" key={program.number}>
              <img src={program.image} alt="" loading="lazy" />
              <div className="mtr-program-shade" />
              <span className="mtr-program-number">{program.number}</span>
              <div className="mtr-program-content">
                <h3>{program.name}</h3>
                <p>{program.text}</p>
                <a href={instagramUrl} target="_blank" rel="noreferrer">
                  {t.programAction}
                  <ArrowUpRight size={16} />
                </a>
              </div>
            </article>
          ))}
        </div>
        <div className="mtr-development-path">
          <p>{t.developmentLabel}</p>
          <ol>
            {t.developmentSteps.map((step, index) => (
              <li key={step}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <b>{step}</b>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mtr-coach" id="coach">
        <div className="mtr-coach-photo">
          <figure className="mtr-coach-portrait">
            <img
              src="/images/moamen-tarek.png"
              alt={t.coachName}
              width={755}
              height={1112}
              loading="lazy"
            />
            <figcaption className="mtr-coach-caption">
              <span>{t.coachLabel}</span>
              <b>{t.coachName}</b>
            </figcaption>
          </figure>
        </div>
        <div className="mtr-coach-copy">
          <p className="mtr-coach-label">{t.coachLabel}</p>
          <h2>{t.coachName}</h2>
          <p className="mtr-coach-role" dir="auto">{t.coachRole}</p>
          <p className="mtr-coach-body">{t.coachBody}</p>
          <blockquote>“{t.coachQuote}”</blockquote>
        </div>
      </section>

      <section className="mtr-results" id="results">
        <div className="mtr-section-heading">
          <p>{t.resultsLabel}</p>
          <span>04</span>
        </div>
        <h2>{t.resultsTitle}</h2>
        <div className="mtr-results-grid">
          {t.results.map(([value, label]) => (
            <div key={label}>
              <strong dir="ltr">{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mtr-store-preview" id="store">
        <div className="mtr-store-heading">
          <div>
            <p>MTR OFFICIAL STORE</p>
            <h2>{isArabic ? "ارتدِ المعيار." : "WEAR THE STANDARD."}</h2>
          </div>
          <a href="/store">
            {isArabic ? "عرض المتجر" : "VISIT STORE"}
            {isArabic ? <ArrowLeft size={16} /> : <ArrowUpRight size={16} />}
          </a>
        </div>
        {storeProducts.length > 0 ? (
          <div className="mtr-store-grid">
            {storeProducts.slice(0, 4).map((product) => (
              <a key={product.id} href={`/store/${product.id}`} className="mtr-store-card">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} loading="lazy" />
                ) : (
                  <div className="mtr-store-card-fallback">MTR</div>
                )}
                <div>
                  <span>{product.category || (isArabic ? "منتج رسمي" : "Official product")}</span>
                  <h3>{product.name}</h3>
                  <strong>{(product.discountPrice ?? product.price).toLocaleString(isArabic ? "ar-EG" : "en-EG")} EGP</strong>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className="mtr-store-empty">
            <PackageSearch size={30} aria-hidden="true" />
            <p>{isArabic ? "ستظهر منتجات MTR الرسمية هنا بعد اعتمادها." : "Official MTR products will appear here once approved."}</p>
            <a href="/store">{isArabic ? "استكشف المتجر" : "Explore the store"}</a>
          </div>
        )}
      </section>

      <section className="mtr-lead" id="join">
        <div className="mtr-lead-copy">
          <p>{isArabic ? "انضم إلى MTR" : "JOIN MTR"}</p>
          <h2>{isArabic ? "ابدأ رحلتك الآن." : "START YOUR JOURNEY."}</h2>
          <span>{isArabic ? "سيتواصل معك فريق الأكاديمية لمساعدتك في اختيار البرنامج المناسب." : "The MTR Academy team will help you choose the right program."}</span>
        </div>
        {leadSent ? (
          <div className="mtr-lead-success" role="status">
            <strong>{isArabic ? "تم استلام طلبك" : "Your request has been received"}</strong>
            <button type="button" onClick={() => setLeadSent(false)}>
              {isArabic ? "إرسال طلب جديد" : "Send another request"}
            </button>
          </div>
        ) : (
          <form className="mtr-lead-form" onSubmit={submitLead}>
            <input
              value={leadName}
              onChange={(event) => setLeadName(event.target.value)}
              placeholder={isArabic ? "الاسم الكامل" : "Full name"}
              required
              minLength={2}
            />
            <input
              value={leadPhone}
              onChange={(event) => setLeadPhone(event.target.value)}
              placeholder={isArabic ? "رقم الهاتف" : "Phone number"}
              required
              inputMode="tel"
            />
            <input
              value={leadEmail}
              onChange={(event) => setLeadEmail(event.target.value)}
              placeholder={isArabic ? "البريد الإلكتروني (اختياري)" : "Email (optional)"}
              type="email"
            />
            <select value={leadInterest} onChange={(event) => setLeadInterest(event.target.value)}>
              <option value="bjj">{isArabic ? "البرازيلي جوجيتسو" : "Brazilian Jiu-Jitsu"}</option>
              <option value="mma">{isArabic ? "الفنون القتالية المختلطة" : "MMA"}</option>
              <option value="youth">{isArabic ? "الناشئين" : "Youth"}</option>
              <option value="competition">{isArabic ? "المنافسة" : "Competition"}</option>
              <option value="fitness">{isArabic ? "اللياقة البدنية" : "Fitness"}</option>
            </select>
            <button type="submit" disabled={leadSending}>
              {leadSending
                ? (isArabic ? "جارٍ الإرسال..." : "Sending...")
                : (isArabic ? "إرسال إلى MTR" : "SEND TO MTR")}
            </button>
          </form>
        )}
      </section>

      <section className="mtr-final">
        <MessageCircle size={28} />
        <h2>{t.ctaTitle}</h2>
        <p>{t.ctaBody}</p>
        <a href={whatsappUrl} target="_blank" rel="noreferrer">
          {t.ctaAction}
          <ArrowUpRight size={18} />
        </a>
      </section>

      <footer className="mtr-footer">
        <button className="mtr-footer-brand" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          <img className="mtr-footer-wolf" src="/images/mtr-wolf-emblem.png" alt="" />
          <span>MTR</span>
        </button>
        <nav className="mtr-footer-nav" aria-label={isArabic ? "صفحات الأكاديمية" : "Academy pages"}>
          <a href="/athletes">{isArabic ? "اللاعبون" : "Athletes"}</a>
          <a href="/coaches">{isArabic ? "المدربون" : "Coaches"}</a>
          <a href="/news">{isArabic ? "الأخبار" : "News"}</a>
          <a href="/courses">{isArabic ? "الكورسات" : "Courses"}</a>
          <a href="/store">{isArabic ? "المتجر" : "Store"}</a>
        </nav>
        <p>© 2026 MTR Academy</p>
        <a href={instagramUrl} target="_blank" rel="noreferrer">Instagram</a>
        <a href={tiktokUrl} target="_blank" rel="noreferrer">TikTok</a>
        <a href={whatsappUrl} target="_blank" rel="noreferrer">WhatsApp · {contactPhone}</a>
      </footer>
    </main>
  );
}
