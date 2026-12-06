import type { CmsPageContent } from "@/lib/admin-api";

type Props = {
  content: CmsPageContent;
  lang: "ar" | "en";
  onToggleLanguage?: () => void;
};

export function CmsPageRenderer({ content, lang, onToggleLanguage }: Props) {
  const isArabic = lang === "ar";

  return (
    <main className="min-h-screen bg-[#090b0e] text-white" dir={isArabic ? "rtl" : "ltr"} lang={lang}>
      <header className="flex items-center justify-between border-b border-white/10 px-5 py-5 md:px-12">
        <a href="/" className="text-xl font-black tracking-[0.12em]">MTR<span className="text-red-500">.</span></a>
        <div className="flex items-center gap-4">
          <span className="text-sm font-bold text-white/65">{content.title[lang]}</span>
          {onToggleLanguage && (
            <button type="button" onClick={onToggleLanguage} className="rounded-full border border-white/20 px-3 py-1.5 text-xs font-bold">
              {isArabic ? "English" : "العربية"}
            </button>
          )}
        </div>
      </header>
      <div>
        {content.sections.filter((section) => section.enabled).map((section, index) => {
          const heading = section.heading[lang];
          const body = section.body[lang];
          const buttonLabel = section.buttonLabel[lang];
          const isHero = section.type === "hero" && index === 0;
          return (
            <section
              key={section.id}
              className={`relative overflow-hidden px-5 py-16 md:px-12 md:py-24 ${isHero ? "min-h-[65vh] md:min-h-[72vh]" : ""}`}
              style={{ backgroundColor: section.backgroundColor }}
            >
              {section.imageUrl && (
                <img
                  src={section.imageUrl}
                  alt={heading}
                  className={`absolute inset-0 h-full w-full object-cover ${isHero ? "opacity-45" : "opacity-90"}`}
                  loading={index === 0 ? "eager" : "lazy"}
                />
              )}
              {isHero && <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-black/20" />}
              <div className={`relative mx-auto max-w-6xl ${isHero ? "flex min-h-[50vh] items-center" : ""}`}>
                <div className={`${section.type === "image" ? "max-w-3xl" : "max-w-4xl"}`}>
                  {heading && (
                    <h1 className={`font-black leading-[1.05] ${isHero ? "text-4xl md:text-7xl" : "text-3xl md:text-5xl"}`}>
                      {heading}
                    </h1>
                  )}
                  {body && <p className="mt-5 max-w-3xl whitespace-pre-line text-base leading-8 text-white/75 md:text-lg">{body}</p>}
                  {buttonLabel && section.buttonUrl && (
                    <a href={section.buttonUrl} className="mt-8 inline-flex items-center rounded-full bg-[#e11d2e] px-6 py-3 text-sm font-black text-white transition hover:bg-red-700">
                      {buttonLabel}
                    </a>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>
      <footer className="border-t border-white/10 px-5 py-8 text-center text-xs font-semibold tracking-widest text-white/45">
        MTR ACADEMY · PORT SAID, EGYPT
      </footer>
    </main>
  );
}
