import React, { useState } from "react";
import { Link } from "wouter";
import { Layout } from "@/components/layout/Layout";
import { ProductCard } from "@/components/ui/ProductCard";
import { useListProducts } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ShieldCheck, Zap, ChevronRight, Package, Dumbbell, ShoppingBag } from "lucide-react";

const TEAM_LOGO = "https://i.postimg.cc/VNpT3gbG/logo_of_team.jpg";

const CATEGORIES = [
  { key: "all", label: "الكل" },
  { key: "ملابس", label: "ملابس" },
  { key: "راش جارد", label: "راش جارد" },
  { key: "اكسسوارات", label: "اكسسوارات" },
  { key: "مكملات", label: "مكملات" },
];

// Categories that have their own featured section
const FEATURED_CATEGORIES = ["راش جارد", "اكسسوارات", "مكملات"];

interface FeaturedSectionProps {
  title: React.ReactNode;
  subtitle: string;
  badge: string;
  badgeColor: string;
  category: string;
  products: any[];
  onShowAll: () => void;
  bg?: string;
}

function FeaturedSection({ title, subtitle, badge, badgeColor, category, products, onShowAll, bg = "bg-black" }: FeaturedSectionProps) {
  return (
    <div className={`${bg} border-b border-white/5`}>
      <div className="container px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-1 h-6 rounded-full`} style={{ backgroundColor: badgeColor }} />
              <span className="text-xs font-black uppercase tracking-widest" style={{ color: badgeColor }}>
                {badge}
              </span>
            </div>
            <h2 className="text-2xl md:text-4xl font-black text-white">{title}</h2>
            <p className="text-gray-500 text-sm mt-1">{subtitle}</p>
          </div>
          <button
            onClick={onShowAll}
            className="hidden md:flex items-center gap-1.5 text-sm font-bold hover:gap-2.5 transition-all"
            style={{ color: badgeColor }}
          >
            عرض الكل <ChevronRight size={16} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map(product => (
            <div key={product.id} className="relative">
              <div
                className="absolute top-3 left-3 z-10 text-white text-[11px] font-black px-2.5 py-1 rounded-full tracking-wide"
                style={{ backgroundColor: badgeColor }}
              >
                {category}
              </div>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function StorePage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const { data: products = [], isLoading } = useListProducts({ status: "active" });

  const rashGuards    = products.filter(p => p.category === "راش جارد");
  const accessories   = products.filter(p => p.category === "اكسسوارات");
  const supplements   = products.filter(p => p.category === "مكملات");

  const filtered =
    activeCategory === "all"
      ? products
      : products.filter(p => p.category === activeCategory);

  const showFeaturedSection = (cat: string) =>
    activeCategory === "all" || activeCategory === cat;

  const catCount = (cat: string) => products.filter(p => p.category === cat).length;

  return (
    <Layout>
      {/* ─── HERO ─── */}
      <div className="bg-[#101828] pt-20 pb-0 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: "linear-gradient(rgba(231,0,11,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(231,0,11,0.5) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-10 pointer-events-none hidden md:block bg-gradient-to-l from-[#E7000B]/30 to-transparent" />

        <div className="container px-4 relative z-10 pb-10">
          <div className="flex items-center gap-3 mb-4">
            <img src={TEAM_LOGO} alt="MTR" className="w-10 h-10 rounded-xl object-contain border-2 border-[#E7000B]" />
            <div>
              <div className="text-[#E7000B] text-xs font-black uppercase tracking-[0.3em]">Official</div>
              <div className="text-white font-black text-lg tracking-tight leading-none">MTR Store</div>
            </div>
          </div>

          <h1 className="text-5xl md:text-8xl font-black uppercase tracking-tighter mb-4 leading-none">
            <span className="text-white">Official </span>
            <span className="text-[#E7000B]">Gear</span>
          </h1>
          <p className="text-gray-400 text-base md:text-lg max-w-xl mb-8">
            ملابس ومعدات رياضية احترافية. مصممة للأداء، مصنوعة للأبطال.
          </p>

          <div className="flex flex-wrap gap-3 pb-8">
            {[
              { icon: ShieldCheck, text: "جودة عالية" },
              { icon: Zap, text: "شحن سريع" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-1.5 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 text-gray-300 text-sm font-semibold">
                <Icon size={14} className="text-[#E7000B]" />
                {text}
              </div>
            ))}
          </div>
        </div>

        {/* Category tabs */}
        <div className="border-t border-white/10 bg-[#0d1520]">
          <div className="container px-4">
            <div className="flex gap-1 overflow-x-auto scrollbar-hide">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.key}
                  onClick={() => setActiveCategory(cat.key)}
                  className={`whitespace-nowrap px-5 py-4 text-sm font-black transition-all border-b-2 -mb-px ${
                    activeCategory === cat.key
                      ? "text-white border-[#E7000B]"
                      : "text-gray-500 border-transparent hover:text-gray-300 hover:border-white/20"
                  }`}
                >
                  {cat.label}
                  {cat.key !== "all" && catCount(cat.key) > 0 && (
                    <span className="mr-1.5 bg-[#E7000B] text-white text-[10px] font-black px-1.5 py-0.5 rounded-full">
                      {catCount(cat.key)}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ─── RASH GUARD SECTION ─── */}
      {showFeaturedSection("راش جارد") && rashGuards.length > 0 && (
        <FeaturedSection
          title={<>راش جارد <span className="text-[#E7000B]">الجوجيتسو</span></>}
          subtitle="ملابس ضغط احترافية لتدريب الجوجيتسو والغراپلينج"
          badge="كولكشن مميز"
          badgeColor="#E7000B"
          category="راش جارد"
          products={rashGuards}
          onShowAll={() => setActiveCategory("راش جارد")}
          bg="bg-black"
        />
      )}

      {/* ─── ACCESSORIES SECTION ─── */}
      {showFeaturedSection("اكسسوارات") && accessories.length > 0 && (
        <FeaturedSection
          title={<>اكسسوارات <span style={{ color: "#F59E0B" }}>الرياضة</span></>}
          subtitle="حقائب، حماية، تيب، وكل ما تحتاجه لتدريب احترافي"
          badge="معدات التدريب"
          badgeColor="#F59E0B"
          category="اكسسوارات"
          products={accessories}
          onShowAll={() => setActiveCategory("اكسسوارات")}
          bg="bg-[#0a0f1a]"
        />
      )}

      {/* ─── SUPPLEMENTS SECTION ─── */}
      {showFeaturedSection("مكملات") && supplements.length > 0 && (
        <FeaturedSection
          title={<>مكملات <span style={{ color: "#22C55E" }}>رياضية</span></>}
          subtitle="بروتين، كرياتين، فيتامينات — كل ما يحتاجه الجسم للأداء الأمثل"
          badge="تغذية رياضية"
          badgeColor="#22C55E"
          category="مكملات"
          products={supplements}
          onShowAll={() => setActiveCategory("مكملات")}
          bg="bg-[#080e18]"
        />
      )}

      {/* ─── ALL / OTHER PRODUCTS ─── */}
      <div className="container px-4 py-12">
        {/* Show header only for non-featured categories */}
        {!FEATURED_CATEGORIES.includes(activeCategory) && (
          <div className="flex items-center gap-3 mb-8">
            <div className="w-1 h-6 bg-[#E7000B] rounded-full" />
            <h2 className="text-xl font-black text-foreground uppercase tracking-wide">
              {activeCategory === "all" ? "جميع المنتجات" : activeCategory}
            </h2>
            {!isLoading && (
              <span className="text-muted-foreground text-sm font-medium">({filtered.length} منتج)</span>
            )}
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className="space-y-4">
                <Skeleton className="h-[280px] w-full rounded-xl" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : FEATURED_CATEGORIES.includes(activeCategory) ? (
          /* When viewing a featured category — show all its products in big grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : activeCategory === "all" ? (
          /* "الكل" view — show the non-featured category items (ملابس) */
          (() => {
            const remaining = filtered.filter(p => !FEATURED_CATEGORIES.includes(p.category ?? ""));
            return remaining.length > 0 ? (
              <>
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-1 h-6 bg-[#E7000B] rounded-full" />
                  <h2 className="text-xl font-black text-foreground uppercase tracking-wide">ملابس</h2>
                  <span className="text-muted-foreground text-sm font-medium">({remaining.length} منتج)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {remaining.map(product => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </>
            ) : null;
          })()
        ) : (
          /* Other non-featured categories (ملابس) */
          filtered.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filtered.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-24 bg-card rounded-2xl border border-border border-dashed">
              <div className="text-4xl mb-3">🛒</div>
              <h3 className="text-xl font-bold mb-2">لا توجد منتجات</h3>
              <p className="text-muted-foreground text-sm">منتجات جديدة قريباً في هذا القسم</p>
            </div>
          )
        )}
      </div>

      {/* ─── FOOTER ─── */}
      <footer className="bg-[#101828] border-t border-white/10 py-8 px-4 mt-4">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={TEAM_LOGO} alt="MTR" className="w-9 h-9 rounded-xl object-contain border border-[#E7000B]/40" />
            <div>
              <div className="text-white font-black text-sm">MTR Store</div>
              <div className="text-gray-500 text-xs">المعدات الرسمية</div>
            </div>
          </div>
          <div className="text-gray-600 text-xs">© {new Date().getFullYear()} MTR. All rights reserved.</div>
          <Link href="/" className="text-gray-500 text-xs hover:text-white transition-colors">← العودة للرئيسية</Link>
        </div>
      </footer>
    </Layout>
  );
}
