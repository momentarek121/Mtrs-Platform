import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, Instagram, Menu, X } from "lucide-react";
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
    teamPhotoAlt: "فريق MTR Academy مجتمعًا داخل صالة التدريب",
    kicker: "MTR · أكاديمية فنون قتالية",
    headlineA: "أكثر من تدريب.",
    headlineB: "معيار للتميّز.",
    intro: "نبني على الانضباط، ونقود بالذكاء، ونثبت وجودنا بالمنافسة. مرحبًا بك في أكاديمية MTR، حيث يتطور الرياضي، ويُتحدى البطل، ولكل رحلة هدف.",
    explore: "استكشف برامجنا",
    talk: "انضم إلى MTR",
    trust: "كل الطرق تؤدي إلى MTR",
    statOne: "2021",
    statOneText: "تأسيس الأكاديمية",
    statTwo: "1,000+",
    statTwoText: "لاعب تدربوا",
    statThree: "30+",
    statThreeText: "بطل دولي تم تطويرهم",
    storyLabel: "عن MTR",
    storyTitle: "منذ 2021، نبني بيئة تطوير رياضي حقيقية.",
    storyBody:
      "MTR ليست مجرد صالة رياضية. إنها أكاديمية فريق تطور الرياضيين حول الانضباط والتميّز التقني والتفكير الاستراتيجي والمنافسة والنمو الشخصي.",
    storyPointA: "التقييم الأساسي",
    storyPointB: "الأساس التقني وتطوير المهارة",
    storyPointC: "الوعي التكتيكي والإعداد البدني",
    programsLabel: "البرامج",
    programsTitle: "تدريب شامل. مسار واضح.",
    programNames: ["البرازيلي جوجيتسو", "الفنون القتالية المختلطة", "تطوير الرياضي"],
    programTexts: [
      "المراكز والتحكم والإنهاءات والدفاع والهروب والتفكير التكتيكي، مع تدريب Gi وNo-Gi.",
      "الضرب والمصارعة والإسقاط والسيطرة الأرضية والانتقالات والتأهيل البدني والتجهيز للمنافسة.",
      "التقييم والتأسيس التقني وتطوير المهارة والوعي التكتيكي والإعداد البدني والتقييم المستمر.",
    ],
    programAction: "اعرف التفاصيل",
    coachLabel: "المدرب المؤسس",
    coachName: "مؤمن طارق",
    coachRole: "حزام أسود BJJ · رياضي MMA · بطل AJP وADCC",
    coachBody:
      "مؤسس MTR ومدربها الرئيسي منذ 2019، ومدرب منتخب مصر للجرافلينج. تجمع خبرته بين المنافسة والتدريب وتطوير الرياضيين وفهم فنون القتال.",
    coachQuote: "فكّر قبل أن تتحرك.",
    resultsLabel: "إنجازات MTR",
    resultsTitle: "مسيرة حقيقية.",
    results: [
      ["2021", "تأسيس أكاديمية MTR"],
      ["30+", "بطل دولي تم تطويرهم"],
      ["1,000+", "لاعب تدربوا خلال الرحلة"],
      ["Africa #1", "إنجاز 2023"],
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
    kicker: "MTR · Martial Arts Academy",
    headlineA: "MORE THAN TRAINING.",
    headlineB: "A STANDARD OF EXCELLENCE.",
    intro: "Built on discipline, driven by intelligence, and proven through competition. Welcome to MTR Academy — where athletes are developed, champions are challenged, and every journey has a purpose.",
    explore: "EXPLORE OUR PROGRAMS",
    talk: "JOIN MTR",
    trust: "All roads lead to MTR",
    statOne: "2021",
    statOneText: "Academy founded",
    statTwo: "1,000+",
    statTwoText: "Athletes trained",
    statThree: "30+",
    statThreeText: "International champions developed",
    storyLabel: "About MTR",
    storyTitle: "Since 2021, we have built a serious athlete development environment.",
    storyBody:
      "MTR is a professional sports development team built around discipline, technical excellence, strategic thinking, competition, personal growth, and a strong team culture.",
    storyPointA: "Initial assessment",
    storyPointB: "Technical foundation and skill development",
    storyPointC: "Tactical awareness and physical preparation",
    programsLabel: "Choose your path",
    programsTitle: "Complete training. Clear direction.",
    programNames: ["Brazilian Jiu-Jitsu", "Mixed Martial Arts", "Athlete Development"],
    programTexts: [
      "Positioning, control, submissions, defensive skills, escapes, tactical thinking, and Gi or No-Gi training.",
      "Striking, grappling, takedowns, ground control, range transitions, conditioning, and competition preparation.",
      "Assessment, technical foundations, skill development, tactical awareness, physical preparation, and performance evaluation.",
    ],
    programAction: "View details",
    coachLabel: "Founder & head coach",
    coachName: "Moamen Tarek",
    coachRole: "BJJ Black Belt · MMA Athlete · AJP and ADCC Champion",
    coachBody:
      "Founder of MTR Academy, Head Coach since 2019, and Coach of the Egypt Grappling National Team. His competitive background and coaching work shape MTR's athlete development philosophy.",
    coachQuote: "Think before you move.",
    resultsLabel: "The MTR record",
    resultsTitle: "A record shaped by work.",
    results: [
      ["2021", "MTR Academy founded"],
      ["30+", "International champions developed"],
      ["1,000+", "Athletes trained throughout the journey"],
      ["Africa #1", "Achievement in 2023"],
    ],
    ctaTitle: "Are you ready?",
    ctaBody: "Port Said, Egypt. Take your first step and ask about the right program or a trial session.",
    ctaAction: "START YOUR JOURNEY",
  },
};

export function LandingPage() {
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const [cmsHome, setCmsHome] = useState<CmsPageContent | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("story");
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
  const instagramUrl = settings.instagram_url || "https://www.instagram.com/mtrs_bjj";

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
        onToggleLanguage={() => setLang((current) => current === "ar" ? "en" : "ar")}
      />
    );
  }

  return (
    <main className="mtr-page" dir={isArabic ? "rtl" : "ltr"}>
      <header className="mtr-header">
        <button className="mtr-brand" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="MTR home">
          <span className="mtr-brand-mark">M</span>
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
            onClick={() => setLang(isArabic ? "en" : "ar")}
            aria-label={isArabic ? "Switch to English" : "التبديل للعربية"}
          >
            {isArabic ? "EN" : "ع"}
          </button>
          <a className="mtr-header-cta" href={instagramUrl} target="_blank" rel="noreferrer">
            {t.join}
            <ArrowUpRight size={17} strokeWidth={2} />
          </a>
          <button
            className="mtr-menu-button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {menuOpen && (
          <nav className="mtr-mobile-menu" aria-label="Mobile navigation">
            {t.nav.map(([id, label]) => (
              <button key={id} onClick={() => scrollTo(id)}>{label}</button>
            ))}
            <a href={instagramUrl} target="_blank" rel="noreferrer">{t.join}</a>
          </nav>
        )}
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
          <motion.img
            src="/images/mtr-team-hero.png"
            alt={t.teamPhotoAlt}
            fetchPriority="high"
            initial={reducedMotion ? false : { opacity: 0.6, scale: 1.04 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: [1.04, 1.09] }}
            transition={reducedMotion
              ? { duration: 0 }
              : { opacity: { duration: 1.1 }, scale: { duration: 24, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" } }}
          />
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
              <button className="mtr-button mtr-button-primary" onClick={() => scrollTo("join")}>
                {t.ctaAction}
                <ArrowUpRight size={18} />
              </button>
              <button className="mtr-button mtr-button-secondary" onClick={() => scrollTo("programs")}>
                {t.explore}
                <ArrowLeft size={18} />
              </button>
            </div>
            <div className="mtr-hero-stats" aria-label={isArabic ? "إحصائيات الأكاديمية" : "Academy statistics"}>
              <div><strong>{t.statOne}</strong><span>{t.statOneText}</span></div>
              <div><strong>{t.statTwo}</strong><span>{t.statTwoText}</span></div>
              <div><strong>{t.statThree}</strong><span>{t.statThreeText}</span></div>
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
        <div className="mtr-program-grid">
          {[
            { name: t.programNames[0], text: t.programTexts[0], image: "/course-agility.png", number: "01" },
            { name: t.programNames[1], text: t.programTexts[1], image: "/course-strength.png", number: "02" },
            { name: t.programNames[2], text: t.programTexts[2], image: "/hero-bg.png", number: "03" },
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
      </section>

      <section className="mtr-coach" id="coach">
        <div className="mtr-coach-photo">
          <img src="/team.png" alt={t.coachName} loading="lazy" />
          <div className="mtr-coach-caption">
            <span>{t.coachLabel}</span>
            <b>{t.coachName}</b>
          </div>
        </div>
        <div className="mtr-coach-copy">
          <p className="mtr-coach-label">{t.coachLabel}</p>
          <h2>{t.coachName}</h2>
          <p className="mtr-coach-role">{t.coachRole}</p>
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
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>

      {storeProducts.length > 0 && (
        <section className="mtr-store-preview" id="store">
          <div className="mtr-store-heading">
            <div>
              <p>{isArabic ? "MTR OFFICIAL STORE" : "MTR OFFICIAL STORE"}</p>
              <h2>{isArabic ? "ارتدِ المعيار." : "WEAR THE STANDARD."}</h2>
            </div>
            <a href="/store">
              {isArabic ? "عرض المتجر" : "VISIT STORE"}
              {isArabic ? <ArrowLeft size={16} /> : <ArrowUpRight size={16} />}
            </a>
          </div>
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
        </section>
      )}

      <section className="mtr-lead" id="join">
        <div className="mtr-lead-copy">
          <p>{isArabic ? "انضم إلى MTR" : "JOIN MTR"}</p>
          <h2>{isArabic ? "ابدأ رحلتك الآن." : "START YOUR JOURNEY."}</h2>
          <span>{isArabic ? "سيصل تسجيل اهتمامك إلى فريق الأكاديمية وCRM مباشرة." : "Your interest goes directly to the MTR team and CRM."}</span>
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
        <Instagram size={28} />
        <h2>{t.ctaTitle}</h2>
        <p>{t.ctaBody}</p>
        <a href={instagramUrl} target="_blank" rel="noreferrer">
          {t.ctaAction}
          <ArrowUpRight size={18} />
        </a>
      </section>

      <footer className="mtr-footer">
        <button className="mtr-footer-brand" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          MTR
        </button>
        <nav className="mtr-footer-nav" aria-label={isArabic ? "صفحات الأكاديمية" : "Academy pages"}>
          <a href="/athletes">{isArabic ? "اللاعبون" : "Athletes"}</a>
          <a href="/coaches">{isArabic ? "المدربون" : "Coaches"}</a>
          <a href="/news">{isArabic ? "الأخبار" : "News"}</a>
        </nav>
        <p>© 2026 MTR Academy</p>
        <a href={instagramUrl} target="_blank" rel="noreferrer">Instagram</a>
      </footer>
    </main>
  );
}
