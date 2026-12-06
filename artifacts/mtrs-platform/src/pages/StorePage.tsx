import { useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, ArrowUpRight, Check, ChevronDown, PackageSearch, ShoppingBag } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { useListProducts } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ui/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";

const copy = {
  ar: {
    kicker: "MTR OFFICIAL STORE",
    headline: "ارتدِ المعيار.",
    intro: "ملابس تدريب ومعدات للفنون القتالية، لتختار ما يناسب تمرينك.",
    action: "تسوق المجموعة",
    browse: "تصفح",
    categories: "الفئات",
    all: "الكل",
    products: "منتجات",
    featured: "اختيارات MTR",
    featuredText: "ملابس ومعدات مناسبة للتدريب والرياضات القتالية.",
    noProducts: "لا توجد منتجات منشورة حاليًا",
    noProductsText: "ستظهر المنتجات هنا فور إضافتها.",
  },
  en: {
    kicker: "MTR OFFICIAL STORE",
    headline: "WEAR THE STANDARD.",
    intro: "Training apparel and combat-sports gear to help you find the right kit for your sessions.",
    action: "SHOP THE COLLECTION",
    browse: "Browse",
    categories: "Categories",
    all: "All",
    products: "Products",
    featured: "MTR Selection",
    featuredText: "Apparel and gear for training and combat sports.",
    noProducts: "No published products",
    noProductsText: "Products will appear here once they are added.",
  },
};

export function StorePage() {
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const [category, setCategory] = useState("all");
  const { data: products = [], isLoading } = useListProducts({ status: "active" });
  const t = copy[lang];
  const isArabic = lang === "ar";

  const categories = useMemo(() => {
    const names = Array.from(new Set(products.map((product) => product.category).filter(Boolean))) as string[];
    return names.sort((a, b) => a.localeCompare(b, isArabic ? "ar" : "en"));
  }, [products, isArabic]);

  const filtered = category === "all"
    ? products
    : products.filter((product) => product.category === category);
  const heroProducts = products
    .filter((product) => /rash[\s-]?guard|راش[\s-]?جارد/iu.test(`${product.name} ${product.category ?? ""}`))
    .slice(0, 3);

  const scrollToProducts = () =>
    document.getElementById("store-products")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <Layout>
      <main className="store-page" dir={isArabic ? "rtl" : "ltr"}>
        <section className="store-hero">
          <div className="store-hero-layout">
            <div className="store-hero-copy">
              <p className="store-kicker"><span />{t.kicker}</p>
              <h1>{t.headline}</h1>
              <p className="store-intro">{t.intro}</p>
              <button className="store-primary-button" onClick={scrollToProducts}>
                {t.action}
                {isArabic ? <ArrowLeft size={18} /> : <ArrowUpRight size={18} />}
              </button>
            </div>
            <div
              className="store-hero-showcase"
              role="group"
              aria-label={isArabic
                ? (heroProducts.length > 0 ? "منتجات التدريب" : "نماذج تصميمات الراش جارد")
                : (heroProducts.length > 0 ? "Training products" : "Rash guard design references")}
            >
              {heroProducts.length > 0 ? heroProducts.map((product, index) => (
                <Link key={product.id} href={`/store/${product.id}`} className="store-hero-product">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      width={315}
                      height={420}
                      fetchPriority={index === 0 ? "high" : undefined}
                    />
                  ) : (
                    <span className="store-hero-product-fallback">MTR</span>
                  )}
                  <span>{product.name}</span>
                </Link>
              )) : (
                <>
                  <div className="store-hero-empty">
                    <ShoppingBag size={30} aria-hidden="true" />
                    <div>
                      <p>{isArabic ? "تصميمات راش جارد للجوجيتسو" : "JIU-JITSU RASH GUARD DESIGNS"}</p>
                      <span className="store-hero-empty-note">
                        {isArabic
                          ? "نماذج مرجعية فقط — ليست منتجات متاحة للبيع."
                          : "Design references only — not products available for sale."}
                      </span>
                    </div>
                    <div className="store-hero-tags">
                      {[isArabic ? "جوجيتسو" : "JIU-JITSU",
                        isArabic ? "ملابس تدريب" : "TRAINING APPAREL"].map((item) => (
                        <span key={item}>{item}</span>
                      ))}
                    </div>
                  </div>
                  {[
                    {
                      src: "/images/mtr-rashguard-black-gold.jpg",
                      alt: isArabic ? "راش جارد أسود بتفاصيل ذهبية، منظر أمامي وخلفي" : "Black rash guard with gold details, front and back views",
                      label: isArabic ? "أسود × ذهبي" : "BLACK × GOLD",
                    },
                    {
                      src: "/images/mtr-rashguard-black-red.jpg",
                      alt: isArabic ? "راش جارد أسود بتفاصيل حمراء، منظر أمامي وخلفي" : "Black rash guard with red details, front and back views",
                      label: isArabic ? "أسود × أحمر" : "BLACK × RED",
                    },
                  ].map((design, index) => (
                    <figure className="store-hero-product store-hero-concept" key={design.src}>
                      <img
                        src={design.src}
                        alt={design.alt}
                        width={315}
                        height={420}
                        fetchPriority={index === 0 ? "high" : undefined}
                      />
                      <figcaption>{design.label}</figcaption>
                    </figure>
                  ))}
                </>
              )}
            </div>
          </div>
          <button
            className="store-language"
            onClick={() => setLang(isArabic ? "en" : "ar")}
            aria-label={isArabic ? "Switch to English" : "التبديل للعربية"}
          >
            {isArabic ? "EN" : "ع"}
          </button>
        </section>

        <section className="store-category-strip" aria-label={t.categories}>
          <div className="store-category-inner">
            <button
              className={category === "all" ? "is-active" : ""}
              onClick={() => setCategory("all")}
            >
              {t.all}
            </button>
            {categories.map((name) => (
              <button
                key={name}
                className={category === name ? "is-active" : ""}
                onClick={() => setCategory(name)}
              >
                {name}
              </button>
            ))}
          </div>
        </section>

        <section className="store-products" id="store-products">
          <div className="store-section-heading">
            <div>
              <p>{t.featured}</p>
              <h2>{category === "all" ? t.featured : category}</h2>
            </div>
            <span>{filtered.length} {t.products}</span>
          </div>

          {isLoading ? (
            <div className="store-product-grid">
              {[1, 2, 3, 4].map((item) => (
                <Skeleton key={item} className="store-product-skeleton" />
              ))}
            </div>
          ) : filtered.length > 0 ? (
            <div className="store-product-grid">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="store-empty">
              <PackageSearch size={38} />
              <h2>{t.noProducts}</h2>
              <p>{t.noProductsText}</p>
              <Link href="/">{isArabic ? "العودة للرئيسية" : "Back to home"}</Link>
            </div>
          )}
        </section>

        <section className="store-standard">
          <div>
            <p>{isArabic ? "تجهيزات التدريب" : "TRAINING ESSENTIALS"}</p>
            <h2>{isArabic ? "جهّز نفسك لكل حصة." : "Gear up for every session."}</h2>
          </div>
          <ul>
            {[isArabic ? "ملابس ومعدات لرياضات القتال" : "Apparel and gear for combat sports",
            isArabic ? "خيارات تناسب احتياجات التدريب" : "Options for your training needs",
              isArabic ? "توصيل متاح داخل مصر" : "Delivery across Egypt"].map((item) => (
              <li key={item}><Check size={16} />{item}</li>
            ))}
          </ul>
        </section>
      </main>
    </Layout>
  );
}
