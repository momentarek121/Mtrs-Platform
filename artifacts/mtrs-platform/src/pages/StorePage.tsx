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
    intro: "ملابس ومعدات قتالية رسمية. صُممت للـMat، ومصممة لترافق رحلتك.",
    action: "تسوق المجموعة",
    browse: "تصفح",
    categories: "الفئات",
    all: "الكل",
    products: "منتجات",
    featured: "اختيارات MTR",
    featuredText: "قطع مختارة من المجموعات الرسمية.",
    noProducts: "لا توجد منتجات منشورة حاليًا",
    noProductsText: "سيتم عرض المجموعات الرسمية فور إضافتها.",
  },
  en: {
    kicker: "MTR OFFICIAL STORE",
    headline: "WEAR THE STANDARD.",
    intro: "Official combat sports apparel and essentials. Built for the Mat. Designed for the journey.",
    action: "SHOP THE COLLECTION",
    browse: "Browse",
    categories: "Categories",
    all: "All",
    products: "Products",
    featured: "MTR Selection",
    featuredText: "Selected pieces from the official MTR collections.",
    noProducts: "No published products",
    noProductsText: "Official collections will appear when they are added.",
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

  const scrollToProducts = () =>
    document.getElementById("store-products")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <Layout>
      <main className="store-page" dir={isArabic ? "rtl" : "ltr"}>
        <section className="store-hero">
          <img src="/team.png" alt="" fetchPriority="high" className="store-hero-image" />
          <div className="store-hero-shade" />
          <div className="store-hero-copy">
            <p className="store-kicker"><span />{t.kicker}</p>
            <h1>{t.headline}</h1>
            <p className="store-intro">{t.intro}</p>
            <button className="store-primary-button" onClick={scrollToProducts}>
              {t.action}
              {isArabic ? <ArrowLeft size={18} /> : <ArrowUpRight size={18} />}
            </button>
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
            <p>{isArabic ? "المجموعة الرسمية" : "THE OFFICIAL COLLECTION"}</p>
            <h2>{isArabic ? "صُممت للـMat. صُممت للرحلة." : "Built for the Mat. Designed for the Journey."}</h2>
          </div>
          <ul>
            {[isArabic ? "طباعة وألوان تحمل هوية MTR" : "MTR identity-led materials",
              isArabic ? "مصممة للاستخدام والتدريب اليومي" : "Designed for regular training",
              isArabic ? "توصيل متاح داخل مصر" : "Delivery across Egypt"].map((item) => (
              <li key={item}><Check size={16} />{item}</li>
            ))}
          </ul>
        </section>
      </main>
    </Layout>
  );
}
