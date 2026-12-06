import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { Link, useLocation, useParams } from "wouter";
import { ArrowLeft, ArrowRight, Loader2, Newspaper, Users, Trophy } from "lucide-react";
import { adminApi, type AthleteProfileContent, type CoachProfileContent, type NewsArticleContent } from "@/lib/admin-api";
import { useUserAuth } from "@/lib/user-auth";

type Language = "ar" | "en";
type PublicProfile<T> = { slug: string; content: T };

function getInitialLanguage(): Language {
  if (typeof window === "undefined") return "ar";
  return window.localStorage.getItem("mtr-language") === "en" ? "en" : "ar";
}

function setSiteLanguage(language: Language) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem("mtr-language", language);
  window.dispatchEvent(new CustomEvent("mtr-language-change", { detail: language }));
}

function usePublicLanguage(initial: Language = getInitialLanguage()) {
  const [language, setLanguage] = useState<Language>(initial);
  useEffect(() => {
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = language;
  }, [language]);
  useEffect(() => {
    const sync = (event: Event) => {
      const next = (event as CustomEvent<Language>).detail;
      if (next === "ar" || next === "en") setLanguage(next);
    };
    window.addEventListener("mtr-language-change", sync);
    return () => window.removeEventListener("mtr-language-change", sync);
  }, []);
  const toggleLanguage = () => {
    const next = language === "ar" ? "en" : "ar";
    setLanguage(next);
    setSiteLanguage(next);
  };
  return [language, toggleLanguage] as const;
}

function localized(value: { ar: string; en: string }, language: Language): string {
  return value[language] || value[language === "ar" ? "en" : "ar"] || "";
}

function PublicShell({ children, language, onToggleLanguage }: {
  children: React.ReactNode;
  language: Language;
  onToggleLanguage: () => void;
}) {
  const isArabic = language === "ar";
  return (
    <div dir={isArabic ? "rtl" : "ltr"} lang={language} className="min-h-screen bg-[#0b0d10] text-[#f5f5f2]">
      <header className="mtr-public-header">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          <Link href="/" className="mtr-public-brand" aria-label="MTR Academy">
            <img src="/images/mtr-wolf-emblem.png" alt="" width={44} height={44} />
            <span>MTR<span>.</span></span>
          </Link>
          <nav aria-label={isArabic ? "التنقل الرئيسي" : "Primary navigation"} className="mtr-public-nav">
            <Link href="/athletes" className="hover:text-white">{isArabic ? "اللاعبون" : "Athletes"}</Link>
            <Link href="/coaches" className="hover:text-white">{isArabic ? "المدربون" : "Coaches"}</Link>
            <Link href="/news" className="hover:text-white">{isArabic ? "الأخبار" : "News"}</Link>
          </nav>
          <button type="button" onClick={onToggleLanguage} className="min-h-11 rounded-full border border-white/20 px-4 text-xs font-black hover:border-[#e11d2e]" aria-label={isArabic ? "Switch to English" : "التبديل إلى العربية"}>
            {isArabic ? "EN" : "ع"}
          </button>
        </div>
      </header>
      {children}
      <footer className="border-t border-white/10 px-5 py-8 text-center text-xs text-white/40">
        MTR Academy · Port Said, Egypt
      </footer>
    </div>
  );
}

function ProfileGridPage({ kind }: { kind: "athletes" | "coaches" }) {
  const [language, toggleLanguage] = usePublicLanguage();
  const [, navigate] = useLocation();
  const [profiles, setProfiles] = useState<Array<PublicProfile<AthleteProfileContent | CoachProfileContent>>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const isArabic = language === "ar";

  useEffect(() => {
    let active = true;
    const load = kind === "athletes" ? adminApi.publicContent.athletes : adminApi.publicContent.coaches;
    load()
      .then((result) => { if (active) setProfiles(result); })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load profiles");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [kind]);

  const title = kind === "athletes"
    ? (isArabic ? "رياضيّو MTR" : "MTR Athletes")
    : (isArabic ? "المدربون" : "Our Coaches");

  return (
    <PublicShell language={language} onToggleLanguage={toggleLanguage}>
      <main className="mx-auto max-w-7xl px-5 py-16 md:py-24">
        <div className="mb-12 max-w-3xl">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#e11d2e]">MTR ACADEMY · PORT SAID</p>
          <h1 className="mt-4 text-4xl font-black leading-tight md:text-6xl">{title}</h1>
          <p className="mt-5 max-w-2xl leading-8 text-white/65">
            {kind === "athletes"
              ? (isArabic ? "مسارات رياضية مختلفة، يجمعها الالتزام والتطور المستمر. نعرض هنا الملفات التي أُجيز نشرها." : "Different athlete journeys, connected by commitment and continuous development. Only approved public profiles appear here.")
              : (isArabic ? "تعرف على فريق التدريب وخبراته كما قدمتها الأكاديمية واعتمدت نشرها." : "Meet the coaching team through experience and biographies submitted and approved by the academy.")}
          </p>
        </div>

        {loading ? (
          <div className="grid min-h-64 place-items-center"><Loader2 className="animate-spin text-[#e11d2e]" /></div>
        ) : error ? (
          <div role="alert" className="rounded-2xl border border-red-400/30 bg-red-950/30 p-5 text-sm text-red-200">{error}</div>
        ) : profiles.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-16 text-center">
            <Users className="mx-auto mb-4 text-white/25" size={38} />
            <p className="text-lg font-bold">{isArabic ? "سيتم إضافة الملفات المعتمدة قريبًا" : "Approved profiles will be added soon"}</p>
          </div>
        ) : (
          <div className="mtr-profile-grid">
            {profiles.map(({ slug, content }, profileIndex) => {
              const isAthlete = kind === "athletes";
              const athlete = content as AthleteProfileContent;
              const coach = content as CoachProfileContent;
              const name = content.displayName;
              const role = isAthlete ? localized(athlete.program, language) : localized(coach.title, language);
              const biography = localized(content.biography, language);
              const description = isAthlete
                ? localized(athlete.headline, language)
                : coach.specialties.map((item) => localized(item, language)).filter(Boolean).join(" · ");
              const card = (
                <article
                  className="mtr-profile-card h-full overflow-hidden"
                  style={{
                    "--mtr-card-delay": `${profileIndex * 45}ms`,
                    viewTransitionName: `athlete-${slug}`,
                  } as CSSProperties}
                >
                  {content.imageUrl ? (
                    <div className="mtr-profile-card-media">
                      <img src={content.imageUrl} alt={name} loading="lazy" width={600} height={760} />
                    </div>
                  ) : (
                    <div className="mtr-profile-card-media mtr-profile-card-fallback">{name.slice(0, 1)}</div>
                  )}
                  <div className="mtr-profile-card-copy">
                    <p className="mtr-profile-card-role">{role}</p>
                    <h2>{name}</h2>
                    {description && <p className="mtr-profile-card-description">{description}</p>}
                    {biography && <p className="mtr-profile-card-biography">{biography}</p>}
                    {isAthlete && athlete.achievements.length > 0 && (
                      <ul className="mtr-profile-card-achievements">
                        {athlete.achievements.map((achievement, index) => {
                          const text = localized(achievement, language);
                          return text ? <li key={`${slug}-achievement-${index}`}>• {text}</li> : null;
                        })}
                      </ul>
                    )}
                    {isAthlete && (
                      <span className="mtr-profile-card-action">
                        {isArabic ? "عرض ملف اللاعب" : "View athlete profile"}
                        {isArabic ? <ArrowLeft size={16} aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}
                      </span>
                    )}
                  </div>
                </article>
              );
              return isAthlete ? (
                <Link
                  key={slug}
                  href={`/athletes/${encodeURIComponent(slug)}`}
                  aria-label={isArabic ? `عرض ملف ${name}` : `View ${name}'s profile`}
                  className="group block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#e11d2e] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0b0d10]"
                  onClick={(event) => {
                    if (!document.startViewTransition) return;
                    event.preventDefault();
                    document.startViewTransition(() => {
                      navigate(`/athletes/${encodeURIComponent(slug)}`);
                    }).finished.finally(() => {
                      document.querySelector<HTMLElement>(".mtr-athlete-name")?.focus();
                    });
                  }}
                >
                  {card}
                </Link>
              ) : <div key={slug}>{card}</div>;
            })}
          </div>
        )}
      </main>
    </PublicShell>
  );
}

export function AthletesPage() {
  return <ProfileGridPage kind="athletes" />;
}

function DevelopmentRadar({ values, language }: {
  values: NonNullable<AthleteProfileContent["development"]>;
  language: Language;
}) {
  const labels = language === "ar"
    ? ["فني", "بطولات", "انضباط", "انتظام"]
    : ["Technical", "Competition", "Discipline", "Attendance"];
  const points = [
    [50, 10],
    [90, 50],
    [50, 90],
    [10, 50],
  ];
  const polygon = points.map(([x, y], index) => {
    const value = [values.technical, values.competition, values.discipline, values.attendance][index] / 100;
    const cx = 50;
    const cy = 50;
    return `${cx + (x - cx) * value},${cy + (y - cy) * value}`;
  }).join(" ");
  return (
    <section className="mtr-development-chart" aria-label={language === "ar" ? "مستوى تطور اللاعب" : "Athlete development level"}>
      <h2>{language === "ar" ? "خريطة التطور" : "Development Map"}</h2>
      <svg viewBox="0 0 100 100" role="img" aria-label="Development radar chart">
        {[25, 50, 75, 100].map((size) => (
          <rect key={size} x={50 - size / 4} y={50 - size / 4} width={size / 2} height={size / 2} transform="rotate(45 50 50)" fill="none" stroke="rgba(255,255,255,.10)" />
        ))}
        <polygon points={polygon} fill="rgba(225,29,46,.32)" stroke="#e11d2e" strokeWidth="1.5" />
        {points.map(([x, y], index) => (
          <circle key={labels[index]} cx={x} cy={y} r="1.8" fill="#fff" />
        ))}
      </svg>
      <div className="mtr-development-labels">
        {labels.map((label, index) => (
          <span key={label}>
            <b>{[values.technical, values.competition, values.discipline, values.attendance][index]}</b>
            {label}
          </span>
        ))}
      </div>
    </section>
  );
}

export function AthleteProfilePage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const [language, toggleLanguage] = usePublicLanguage();
  const [profile, setProfile] = useState<PublicProfile<AthleteProfileContent> | null>(null);
  const [previousProfile, setPreviousProfile] = useState<PublicProfile<AthleteProfileContent> | null>(null);
  const [nextProfile, setNextProfile] = useState<PublicProfile<AthleteProfileContent> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const isArabic = language === "ar";

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([
      adminApi.publicContent.athlete(slug),
      adminApi.publicContent.athletes(),
    ])
      .then(([result, athletes]) => {
        if (!active) return;
        setProfile(result);
        const currentIndex = athletes.findIndex((item) => item.slug === result.slug);
        if (currentIndex >= 0) {
          setPreviousProfile(athletes[currentIndex - 1] ?? null);
          setNextProfile(athletes[currentIndex + 1] ?? null);
        } else {
          setPreviousProfile(null);
          setNextProfile(null);
        }
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load athlete profile");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);

  return (
    <PublicShell language={language} onToggleLanguage={toggleLanguage}>
      <main className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-12">
        <Link href="/athletes" className="inline-flex min-h-11 items-center gap-2 rounded-full text-sm font-bold text-white/65 outline-none transition hover:text-white focus-visible:ring-2 focus-visible:ring-[#e11d2e]">
          {isArabic ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}
          {isArabic ? "كل اللاعبين" : "All athletes"}
        </Link>

        {loading ? (
          <div className="grid min-h-[60vh] place-items-center" role="status" aria-label={isArabic ? "جارٍ تحميل ملف اللاعب" : "Loading athlete profile"}>
            <Loader2 className="animate-spin text-[#e11d2e]" />
          </div>
        ) : error || !profile ? (
          <section className="mx-auto grid min-h-[55vh] max-w-xl content-center justify-items-center text-center">
            <Users className="mb-5 text-white/25" size={40} aria-hidden="true" />
            <h1 className="text-2xl font-black md:text-3xl">{isArabic ? "الملف غير متاح" : "Profile unavailable"}</h1>
            <p role="alert" className="mt-3 text-sm leading-7 text-white/60">
              {error
                ? (isArabic ? "تعذر تحميل هذا الملف الآن." : "This profile could not be loaded right now.")
                : (isArabic ? "هذا الملف غير موجود أو غير معتمد للنشر." : "This profile does not exist or is not approved for publication.")}
            </p>
            <Link href="/athletes" className="mt-7 inline-flex min-h-11 items-center rounded-full bg-[#e11d2e] px-6 text-sm font-black text-white transition hover:bg-[#c81927]">
              {isArabic ? "العودة للاعبين" : "Back to athletes"}
            </Link>
          </section>
        ) : (
          <article
            className="mtr-athlete-presentation mt-7 overflow-hidden"
            style={{ viewTransitionName: `athlete-${profile.slug}` }}
          >
            <div className="mtr-athlete-presentation-grid">
              <div className="mtr-athlete-visual">
                {profile.content.imageUrl ? (
                  <img
                    src={profile.content.imageUrl}
                    alt={profile.content.displayName}
                    fetchPriority="high"
                    width={900}
                    height={1100}
                    className="mtr-athlete-hero-image"
                  />
                ) : (
                  <div className="mtr-athlete-visual-fallback">
                    <span aria-hidden="true">{profile.content.displayName.slice(0, 1)}</span>
                  </div>
                )}
                <div className="mtr-athlete-visual-shade" />
                <p className="mtr-athlete-visual-label">
                  {isArabic ? "لاعب MTR" : "MTR ATHLETE"} · {localized(profile.content.program, language)}
                </p>
              </div>

              <div className="mtr-athlete-content">
                <p className="mtr-athlete-kicker">
                  {isArabic ? "لاعب من فريق MTR" : "MTR TEAM ATHLETE"}
                </p>
                <h1 className="mtr-athlete-name" tabIndex={-1}>
                  {profile.content.displayName}
                </h1>
                {localized(profile.content.headline, language) && (
                  <p className="mtr-athlete-headline">
                    {localized(profile.content.headline, language)}
                  </p>
                )}
                {localized(profile.content.biography, language) && (
                  <section className="mtr-athlete-section">
                    <h2>
                      {isArabic ? "عن اللاعب" : "ABOUT"}
                    </h2>
                    <p>
                      {localized(profile.content.biography, language)}
                    </p>
                  </section>
                )}
                {profile.content.achievements.some((item) => localized(item, language)) && (
                  <section className="mtr-athlete-section mtr-achievements-section">
                    <h2>
                      <Trophy size={15} aria-hidden="true" />
                      {isArabic ? "إنجازات معتمدة" : "ACHIEVEMENTS"}
                    </h2>
                    <ul>
                      {profile.content.achievements.map((achievement, index) => {
                        const text = localized(achievement, language);
                        return text ? (
                          <li key={`${profile.slug}-achievement-${index}`}>
                            <span aria-hidden="true" />
                            <span>{text}</span>
                          </li>
                        ) : null;
                      })}
                    </ul>
                  </section>
                )}
                {profile.content.development && (
                  <DevelopmentRadar values={profile.content.development} language={language} />
                )}
                {profile.content.stats && (
                  <section className="mtr-athlete-stats" aria-label={isArabic ? "إحصاءات اللاعب" : "Athlete statistics"}>
                    {[
                      [isArabic ? "انتصارات" : "Wins", profile.content.stats.wins],
                      [isArabic ? "تعادل" : "Draws", profile.content.stats.draws],
                      [isArabic ? "هزائم" : "Losses", profile.content.stats.losses],
                      [isArabic ? "ميداليات" : "Medals", profile.content.stats.medals],
                    ].map(([label, value]) => (
                      <div key={String(label)}>
                        <strong>{value}</strong>
                        <span>{label}</span>
                      </div>
                    ))}
                  </section>
                )}
                {profile.content.socialLinks && Object.values(profile.content.socialLinks).some(Boolean) && (
                  <section className="mtr-athlete-social" aria-label={isArabic ? "حسابات اللاعب" : "Athlete social accounts"}>
                    {[
                      ["Instagram", profile.content.socialLinks.instagram],
                      ["Facebook", profile.content.socialLinks.facebook],
                      ["TikTok", profile.content.socialLinks.tiktok],
                      ["YouTube", profile.content.socialLinks.youtube],
                    ].filter(([, url]) => Boolean(url)).map(([label, url]) => (
                      <a key={String(label)} href={String(url)} target="_blank" rel="noopener noreferrer">
                        {label}
                      </a>
                    ))}
                  </section>
                )}
              </div>
            </div>
          </article>
        )}
        {profile && (previousProfile || nextProfile) && (
          <nav className="mtr-profile-neighbors" aria-label={isArabic ? "الانتقال بين ملفات اللاعبين" : "Navigate athlete profiles"}>
            {previousProfile ? (
              <Link
                href={`/athletes/${encodeURIComponent(previousProfile.slug)}`}
                className="mtr-profile-neighbor mtr-profile-neighbor-prev"
                onClick={(event) => {
                  if (document.startViewTransition) {
                    event.preventDefault();
                    document.startViewTransition(() => {
                      window.location.assign(`/athletes/${encodeURIComponent(previousProfile.slug)}`);
                    });
                  }
                }}
              >
                <span>{isArabic ? "السابق" : "Previous"}</span>
                <strong>{previousProfile.content.displayName}</strong>
              </Link>
            ) : <span />}
            {nextProfile ? (
              <Link
                href={`/athletes/${encodeURIComponent(nextProfile.slug)}`}
                className="mtr-profile-neighbor mtr-profile-neighbor-next"
                onClick={(event) => {
                  if (document.startViewTransition) {
                    event.preventDefault();
                    document.startViewTransition(() => {
                      window.location.assign(`/athletes/${encodeURIComponent(nextProfile.slug)}`);
                    });
                  }
                }}
              >
                <span>{isArabic ? "التالي" : "Next"}</span>
                <strong>{nextProfile.content.displayName}</strong>
              </Link>
            ) : <span />}
          </nav>
        )}
      </main>
    </PublicShell>
  );
}

export function AthleteProfileEditor() {
  const { user, loading: authLoading } = useUserAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({
    displayName: "",
    headlineAr: "",
    headlineEn: "",
    biographyAr: "",
    biographyEn: "",
    imageUrl: "",
    instagram: "",
    facebook: "",
    tiktok: "",
    youtube: "",
    technical: 50,
    competition: 50,
    discipline: 50,
    attendance: 50,
    wins: 0,
    losses: 0,
    draws: 0,
    medals: 0,
  });

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      setError("يلزم تسجيل الدخول بحساب اللاعب.");
      return;
    }
    let active = true;
    fetch("/api/user/athlete-profile", { credentials: "include" })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "تعذر تحميل ملف اللاعب");
        return data.profile as { draftContent: AthleteProfileContent };
      })
      .then(({ draftContent }) => {
        if (!active) return;
        setForm({
          displayName: draftContent.displayName,
          headlineAr: draftContent.headline.ar,
          headlineEn: draftContent.headline.en,
          biographyAr: draftContent.biography.ar,
          biographyEn: draftContent.biography.en,
          imageUrl: draftContent.imageUrl,
          instagram: draftContent.socialLinks?.instagram ?? "",
          facebook: draftContent.socialLinks?.facebook ?? "",
          tiktok: draftContent.socialLinks?.tiktok ?? "",
          youtube: draftContent.socialLinks?.youtube ?? "",
          technical: draftContent.development?.technical ?? 50,
          competition: draftContent.development?.competition ?? 50,
          discipline: draftContent.development?.discipline ?? 50,
          attendance: draftContent.development?.attendance ?? 50,
          wins: draftContent.stats?.wins ?? 0,
          losses: draftContent.stats?.losses ?? 0,
          draws: draftContent.stats?.draws ?? 0,
          medals: draftContent.stats?.medals ?? 0,
        });
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "تعذر تحميل ملف اللاعب");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [authLoading, user]);

  const update = (key: keyof typeof form, value: string | number) =>
    setForm((current) => ({ ...current, [key]: value }));

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const response = await fetch("/api/user/athlete-profile", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: form.displayName,
          headlineAr: form.headlineAr,
          headlineEn: form.headlineEn,
          biographyAr: form.biographyAr,
          biographyEn: form.biographyEn,
          imageUrl: form.imageUrl,
          socialLinks: {
            instagram: form.instagram,
            facebook: form.facebook,
            tiktok: form.tiktok,
            youtube: form.youtube,
          },
          development: {
            technical: Number(form.technical),
            competition: Number(form.competition),
            discipline: Number(form.discipline),
            attendance: Number(form.attendance),
          },
          stats: {
            wins: Number(form.wins),
            losses: Number(form.losses),
            draws: Number(form.draws),
            medals: Number(form.medals),
          },
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "تعذر حفظ الملف");
      setSuccess("تم حفظ تعديلك كمسودة. النشر يحتاج اعتماد الإدارة.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "تعذر حفظ الملف");
    } finally {
      setSaving(false);
    }
  };

  return (
    <PublicShell language="ar" onToggleLanguage={() => {}}>
      <main className="mx-auto max-w-5xl px-5 py-12">
        <p className="text-xs font-black tracking-[0.18em] text-[#e11d2e]">MTR ATHLETE PROFILE</p>
        <h1 id="athlete-editor-title" className="mt-3 text-4xl font-black">تعديل ملف اللاعب</h1>
        {loading ? (
          <div className="grid min-h-64 place-items-center"><Loader2 className="animate-spin text-[#e11d2e]" /></div>
        ) : (
          <form onSubmit={save} aria-labelledby="athlete-editor-title" className="mt-8 grid gap-5 rounded-3xl border border-white/10 bg-white/[0.035] p-5 md:grid-cols-2 md:p-8">
            {error && <p role="alert" className="md:col-span-2 rounded-xl border border-red-400/30 bg-red-950/30 p-4 text-sm text-red-200">{error}</p>}
            {success && <p role="status" className="md:col-span-2 rounded-xl border border-green-400/30 bg-green-950/30 p-4 text-sm text-green-200">{success}</p>}
            {[
              ["displayName", "اسم العرض", "text"],
              ["headlineAr", "العنوان العربي", "text"],
              ["headlineEn", "English headline", "text"],
              ["biographyAr", "نبذة عربية", "textarea"],
              ["biographyEn", "English biography", "textarea"],
              ["imageUrl", "رابط الصورة المعتمدة", "text"],
              ["instagram", "رابط Instagram", "text"],
              ["facebook", "رابط Facebook", "text"],
              ["tiktok", "رابط TikTok", "text"],
              ["youtube", "رابط YouTube", "text"],
            ].map(([key, label, type]) => (
              <label key={key} htmlFor={`athlete-${key}`} className="grid gap-2 text-sm font-bold text-white/70">
                {label}
                {type === "textarea" ? (
                  <textarea id={`athlete-${key}`} name={key} value={String(form[key as keyof typeof form])} onChange={(event) => update(key as keyof typeof form, event.target.value)} rows={5} dir={key.endsWith("En") ? "ltr" : "rtl"} className="rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-[#e11d2e]" />
                ) : (
                  <input id={`athlete-${key}`} name={key} type={key === "imageUrl" || ["instagram", "facebook", "tiktok", "youtube"].includes(key) ? "text" : "text"} value={String(form[key as keyof typeof form])} onChange={(event) => update(key as keyof typeof form, event.target.value)} dir={key === "imageUrl" || ["instagram", "facebook", "tiktok", "youtube"].includes(key) ? "ltr" : key.endsWith("En") ? "ltr" : "rtl"} className="rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-[#e11d2e]" />
                )}
              </label>
            ))}
            {form.imageUrl && (
              <div className="md:col-span-2 flex items-center gap-4 rounded-2xl border border-white/10 bg-black/20 p-3">
                <img src={form.imageUrl} alt="" className="h-24 w-20 rounded-xl object-cover" />
                <button type="button" onClick={() => update("imageUrl", "")} className="min-h-11 rounded-xl border border-red-400/30 px-4 text-sm font-bold text-red-200 transition hover:bg-red-950/30">
                  إزالة الصورة
                </button>
              </div>
            )}
            {[
              ["technical", "المستوى الفني"],
              ["competition", "مستوى البطولات"],
              ["discipline", "انضباط التدريب"],
              ["attendance", "الانتظام والحضور"],
              ["wins", "الانتصارات"],
              ["losses", "الهزائم"],
              ["draws", "تعادل"],
              ["medals", "الميداليات"],
            ].map(([key, label]) => (
              <label key={key} htmlFor={`athlete-${key}`} className="grid gap-2 text-sm font-bold text-white/70">
                {label}
                {["technical", "competition", "discipline", "attendance"].includes(key) ? (
                  <span className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-4 py-3">
                    <input id={`athlete-${key}`} name={key} type="range" min="0" max="100" value={Number(form[key as keyof typeof form])} onChange={(event) => update(key as keyof typeof form, Number(event.target.value))} className="min-w-0 flex-1 accent-[#e11d2e]" />
                    <output htmlFor={`athlete-${key}`} className="min-w-8 text-center text-white">{Number(form[key as keyof typeof form])}</output>
                  </span>
                ) : (
                  <input id={`athlete-${key}`} name={key} type="number" min="0" max="10000" value={Number(form[key as keyof typeof form])} onChange={(event) => update(key as keyof typeof form, Number(event.target.value))} className="rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-[#e11d2e]" />
                )}
              </label>
            ))}
            <button type="submit" disabled={saving} className="md:col-span-2 min-h-12 rounded-xl bg-[#e11d2e] px-6 font-black text-white disabled:opacity-60">
              {saving ? "جارٍ الحفظ..." : "حفظ المسودة"}
            </button>
          </form>
        )}
      </main>
    </PublicShell>
  );
}

export function PublicCoachesPage() {
  return <ProfileGridPage kind="coaches" />;
}

export function NewsroomPage() {
  const [language, toggleLanguage] = usePublicLanguage();
  const [articles, setArticles] = useState<Array<{ slug: string; content: NewsArticleContent; publishedAt: string | null }>>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const isArabic = language === "ar";

  useEffect(() => {
    let active = true;
    adminApi.publicContent.news()
      .then((result) => {
        if (active) {
          setArticles(result);
          setHasMore(result.length === 12);
        }
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load news");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const result = await adminApi.publicContent.news(nextPage);
      setArticles((current) => [...current, ...result]);
      setPage(nextPage);
      setHasMore(result.length === 12);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load more stories");
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <PublicShell language={language} onToggleLanguage={toggleLanguage}>
      <main className="mx-auto max-w-7xl px-5 py-16 md:py-24">
        <div className="mb-12 max-w-3xl">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#e11d2e]">MTR JOURNAL</p>
          <h1 className="mt-4 text-4xl font-black md:text-6xl">{isArabic ? "أخبار الأكاديمية" : "MTR Newsroom"}</h1>
          <p className="mt-5 leading-8 text-white/65">{isArabic ? "آخر أخبار الفريق والبرامج والأنشطة المعتمدة للنشر." : "Verified updates from the team, programs, and academy activities."}</p>
        </div>
        {loading ? (
          <div className="grid min-h-64 place-items-center"><Loader2 className="animate-spin text-[#e11d2e]" /></div>
        ) : error ? (
          <div role="alert" className="rounded-2xl border border-red-400/30 bg-red-950/30 p-5 text-sm text-red-200">{error}</div>
        ) : articles.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-16 text-center">
            <Newspaper className="mx-auto mb-4 text-white/25" size={38} />
            <p className="text-lg font-bold">{isArabic ? "لا توجد أخبار منشورة حاليًا" : "No published stories yet"}</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <article key={article.slug} className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035]">
                <Link href={`/news/${article.slug}`} className="block">
                  {article.content.coverImageUrl
                    ? <img src={article.content.coverImageUrl} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" />
                    : <div className="grid aspect-[16/10] place-items-center bg-white/[0.04]"><Newspaper className="text-white/25" /></div>}
                  <div className="p-5">
                    <p className="text-xs font-black uppercase tracking-wide text-[#e11d2e]">{localized(article.content.category, language)}</p>
                    <h2 className="mt-3 text-xl font-black leading-snug">{localized(article.content.title, language)}</h2>
                    <p className="mt-3 line-clamp-3 text-sm leading-7 text-white/60">{localized(article.content.excerpt, language)}</p>
                    {article.publishedAt && <time className="mt-5 block text-xs text-white/40" dateTime={article.publishedAt}>{new Date(article.publishedAt).toLocaleDateString(language === "ar" ? "ar-EG" : "en-US")}</time>}
                    <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-white">
                      {isArabic ? "اقرأ الخبر" : "Read story"} {isArabic ? <ArrowLeft size={15} /> : <ArrowRight size={15} />}
                    </span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        )}
        {hasMore && !loading && (
          <div className="mt-8 text-center">
            <button type="button" onClick={() => void loadMore()} disabled={loadingMore} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-5 text-sm font-bold hover:border-[#e11d2e] disabled:opacity-60">
              {loadingMore && <Loader2 className="animate-spin" size={15} />}
              {isArabic ? "عرض المزيد" : "Load more"}
            </button>
          </div>
        )}
      </main>
    </PublicShell>
  );
}

export function NewsArticlePage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const [language, toggleLanguage] = usePublicLanguage();
  const [article, setArticle] = useState<{ slug: string; content: NewsArticleContent; publishedAt: string | null } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const isArabic = language === "ar";

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    adminApi.publicContent.article(slug)
      .then((result) => { if (active) setArticle(result); })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load article");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);

  return (
    <PublicShell language={language} onToggleLanguage={toggleLanguage}>
      <main className="mx-auto max-w-4xl px-5 py-16 md:py-24">
        <Link href="/news" className="inline-flex items-center gap-2 text-sm font-bold text-white/60 hover:text-white">
          {isArabic ? <ArrowRight size={16} /> : <ArrowLeft size={16} />} {isArabic ? "العودة للأخبار" : "Back to news"}
        </Link>
        {loading ? (
          <div className="grid min-h-64 place-items-center"><Loader2 className="animate-spin text-[#e11d2e]" /></div>
        ) : error || !article ? (
          <div role="alert" className="mt-8 rounded-2xl border border-red-400/30 bg-red-950/30 p-5 text-sm text-red-200">{error || (isArabic ? "الخبر غير موجود" : "Article not found")}</div>
        ) : (
          <article className="mt-8">
            <p className="text-xs font-black uppercase tracking-wide text-[#e11d2e]">{localized(article.content.category, language)}</p>
            <h1 className="mt-4 text-3xl font-black leading-tight md:text-5xl">{localized(article.content.title, language)}</h1>
            {article.publishedAt && <time className="mt-4 block text-sm text-white/45" dateTime={article.publishedAt}>{new Date(article.publishedAt).toLocaleDateString(language === "ar" ? "ar-EG" : "en-US")}</time>}
            {article.content.coverImageUrl && <img src={article.content.coverImageUrl} alt="" className="mt-8 max-h-[34rem] w-full rounded-2xl object-cover" />}
            {localized(article.content.excerpt, language) && <p className="mt-8 text-lg font-semibold leading-8 text-white/80">{localized(article.content.excerpt, language)}</p>}
            <div className="mt-6 whitespace-pre-line text-base leading-8 text-white/70">{localized(article.content.body, language)}</div>
            {localized(article.content.author, language) && <p className="mt-10 border-t border-white/10 pt-5 text-sm text-white/50">{isArabic ? "بقلم " : "By "}{localized(article.content.author, language)}</p>}
          </article>
        )}
      </main>
    </PublicShell>
  );
}
