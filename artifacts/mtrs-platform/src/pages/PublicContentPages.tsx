import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { Link, useLocation, useParams } from "wouter";
import { ArrowLeft, ArrowRight, Loader2, Newspaper, Users, Trophy } from "lucide-react";
import { adminApi, type AthleteProfileContent, type CoachProfileContent, type NewsArticleContent } from "@/lib/admin-api";

type Language = "ar" | "en";
type PublicProfile<T> = { slug: string; content: T };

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
      <header className="border-b border-white/10 bg-[#0b0d10]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5">
          <Link href="/" className="text-xl font-black tracking-[0.12em]">MTR<span className="text-[#e11d2e]">.</span></Link>
          <nav aria-label={isArabic ? "التنقل الرئيسي" : "Primary navigation"} className="flex items-center gap-4 text-sm font-bold text-white/70">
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
  const [language, setLanguage] = useState<Language>("ar");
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
    <PublicShell language={language} onToggleLanguage={() => setLanguage((current) => current === "ar" ? "en" : "ar")}>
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

export function AthleteProfilePage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const [language, setLanguage] = useState<Language>("ar");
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
    <PublicShell language={language} onToggleLanguage={() => setLanguage((current) => current === "ar" ? "en" : "ar")}>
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
                  MTR ATHLETE · {localized(profile.content.program, language)}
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

export function PublicCoachesPage() {
  return <ProfileGridPage kind="coaches" />;
}

export function NewsroomPage() {
  const [language, setLanguage] = useState<Language>("ar");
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
    <PublicShell language={language} onToggleLanguage={() => setLanguage((current) => current === "ar" ? "en" : "ar")}>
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
  const [language, setLanguage] = useState<Language>("ar");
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
    <PublicShell language={language} onToggleLanguage={() => setLanguage((current) => current === "ar" ? "en" : "ar")}>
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
